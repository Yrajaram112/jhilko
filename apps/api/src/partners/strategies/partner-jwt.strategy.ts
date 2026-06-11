import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { PartnerJwtPayload } from '../partner-auth.types';

@Injectable()
export class PartnerJwtStrategy extends PassportStrategy(
  Strategy,
  'partner-jwt',
) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  validate(payload: PartnerJwtPayload) {
    if (payload.type !== 'partner_access') {
      throw new UnauthorizedException({ code: 'AUTH_UNAUTHORIZED' });
    }
    return { partnerId: payload.sub };
  }
}
