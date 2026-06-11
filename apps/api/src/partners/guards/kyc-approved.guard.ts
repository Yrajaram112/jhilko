import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class KycApprovedGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<{ user?: { partnerId: string } }>();
    const partnerId = req.user?.partnerId;
    if (!partnerId) return false;

    const partner = await this.prisma.partner.findUnique({
      where: { id: partnerId },
      select: { kycStatus: true, isActive: true },
    });

    if (!partner) return false;

    if (
      partner.kycStatus === 'PENDING' ||
      partner.kycStatus === 'UNDER_REVIEW'
    ) {
      throw new ForbiddenException({
        code: 'AUTH_PARTNER_KYC_PENDING',
        message: 'Your KYC is under review. We will notify you once approved',
      });
    }

    if (partner.kycStatus === 'REJECTED' || partner.kycStatus === 'SUSPENDED') {
      throw new ForbiddenException({
        code: 'AUTH_PARTNER_SUSPENDED',
        message: 'Your partner account is not active',
      });
    }

    if (!partner.isActive) {
      throw new ForbiddenException({
        code: 'AUTH_PARTNER_KYC_PENDING',
        message: 'Partner account not yet activated',
      });
    }

    return true;
  }
}
