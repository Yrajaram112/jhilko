import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
import { TrackingService } from './tracking.service';

interface SocketAuth {
  userId?: string;
  partnerId?: string;
  type: 'user' | 'partner';
}

interface LocationPayload {
  orderId: string;
  lat: number;
  lng: number;
}

@WebSocketGateway({
  namespace: '/tracking',
  cors: {
    origin:
      process.env.NODE_ENV !== 'production'
        ? ['http://localhost:3000', 'http://localhost:3001']
        : [
            'https://jhilko.com.np',
            'https://www.jhilko.com.np',
            'https://admin.jhilko.com.np',
          ],
    credentials: true,
  },
})
export class TrackingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(TrackingGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
    private readonly tracking: TrackingService,
    private readonly config: ConfigService,
  ) {}

  handleConnection(client: Socket) {
    const auth = this.authenticate(client);
    if (!auth) {
      client.disconnect(true);
      return;
    }
    Object.assign(client.data as { auth?: SocketAuth }, { auth });
  }

  handleDisconnect() {
    /* noop */
  }

  @SubscribeMessage('join_order')
  async joinOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { orderId?: string; guestPhone?: string },
  ) {
    const auth = (client.data as { auth?: SocketAuth }).auth;
    if (!auth?.userId && !body.guestPhone) {
      return { success: false, error: 'Unauthorized' };
    }

    const orderId = body.orderId;
    if (!orderId) return { success: false, error: 'orderId required' };

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { userId: true, senderPhone: true },
    });

    if (!order) return { success: false, error: 'Order not found' };

    const allowed =
      (auth?.userId && order.userId === auth.userId) ||
      (body.guestPhone && order.senderPhone === body.guestPhone);

    if (!allowed) return { success: false, error: 'Forbidden' };

    await client.join(`order:${orderId}`);
    return { success: true, data: { orderId } };
  }

  @SubscribeMessage('location_update')
  async locationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: LocationPayload,
  ) {
    const auth = (client.data as { auth?: SocketAuth }).auth;
    if (auth?.type !== 'partner' || !auth.partnerId) {
      return { success: false, error: 'Partner auth required' };
    }

    const { orderId, lat, lng } = body;
    if (!orderId || typeof lat !== 'number' || typeof lng !== 'number') {
      return { success: false, error: 'Invalid payload' };
    }

    if (await this.tracking.isRateLimited(auth.partnerId)) {
      return { success: false, error: 'Rate limited' };
    }

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { partnerId: true, status: true },
    });

    if (
      !order ||
      order.partnerId !== auth.partnerId ||
      order.status !== 'OUT_FOR_DELIVERY'
    ) {
      return { success: false, error: 'Invalid order state' };
    }

    const ping = {
      lat,
      lng,
      timestamp: Date.now(),
      partnerId: auth.partnerId,
    };

    await this.tracking.saveLocation(orderId, ping);
    this.server
      .to(`order:${orderId}`)
      .emit('location_update', { orderId, ...ping });

    return { success: true };
  }

  private authenticate(client: Socket): SocketAuth | null {
    const raw =
      (client.handshake.auth?.token as string | undefined) ??
      client.handshake.headers.authorization?.replace(/^Bearer\s+/i, '');

    if (!raw) return null;

    try {
      const payload = this.jwt.verify<{ sub: string; type: string }>(raw, {
        secret: this.config.getOrThrow<string>('JWT_SECRET'),
      });

      if (payload.type === 'partner_access') {
        return { partnerId: payload.sub, type: 'partner' };
      }
      if (payload.type === 'access') {
        return { userId: payload.sub, type: 'user' };
      }
      return null;
    } catch {
      this.logger.warn(`Socket auth failed for ${client.id}`);
      return null;
    }
  }
}
