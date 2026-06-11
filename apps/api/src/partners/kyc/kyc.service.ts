import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { PartnerKycSubmitInput } from '@jhilko/shared';
import { createHash } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class KycService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  hashCitizenshipNumber(raw: string): string {
    const normalized = raw.trim().toUpperCase().replace(/-/g, '');
    const salt = this.config.get<string>('KYC_HASH_SALT') ?? 'dev-kyc-salt';
    return createHash('sha256')
      .update(normalized + salt)
      .digest('hex');
  }

  async checkDuplicate(citizenshipNumber: string): Promise<boolean> {
    const hash = this.hashCitizenshipNumber(citizenshipNumber);
    const existing = await this.prisma.partner.findFirst({
      where: { citizenshipHash: hash },
    });
    return !!existing;
  }

  async submit(
    partnerId: string,
    input: PartnerKycSubmitInput,
    clientIp?: string,
  ) {
    const partner = await this.prisma.partner.findUnique({
      where: { id: partnerId },
    });
    if (!partner) {
      throw new NotFoundException({
        code: 'PARTNER_NOT_FOUND',
        message: 'Partner not found',
      });
    }

    if (partner.kycStatus === 'APPROVED') {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'KYC already approved',
      });
    }

    if (await this.checkDuplicate(input.citizenshipNumber)) {
      throw new BadRequestException({
        code: 'PARTNER_DUPLICATE',
        message: 'Citizenship number already registered',
      });
    }

    const hash = this.hashCitizenshipNumber(input.citizenshipNumber);

    const updated = await this.prisma.partner.update({
      where: { id: partnerId },
      data: {
        citizenshipHash: hash,
        citizenshipNumber: null,
        dateOfBirth: new Date(input.dateOfBirth),
        permanentAddress: input.permanentAddress,
        bankName: input.bankName,
        bankAccountNumber: input.bankAccountNumber,
        bankBranch: input.bankBranch,
        emergencyContactName: input.emergencyContactName,
        emergencyContactPhone: input.emergencyContactPhone,
        citizenshipFrontPublicId: input.citizenshipFrontPublicId,
        citizenshipBackPublicId: input.citizenshipBackPublicId,
        selfiePublicId: input.selfiePublicId,
        agreementSignedAt: new Date(),
        agreementSignedIp: clientIp,
        agreementVersion: '1.0',
        kycStatus: 'UNDER_REVIEW',
      },
      select: { id: true, kycStatus: true, name: true },
    });

    return { data: updated };
  }
}
