import {
  BadRequestException,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Request } from 'express';
import { PartnerJwtGuard } from '../partners/guards/partner-jwt.guard';
import { CloudinaryService, type KycDocType } from './cloudinary.service';

type PartnerReq = Request & { user: { partnerId: string } };

@Controller('upload')
export class UploadController {
  constructor(private readonly cloudinary: CloudinaryService) {}

  @Post('kyc')
  @UseGuards(PartnerJwtGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadKyc(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: PartnerReq,
  ) {
    if (!file?.buffer) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Image file is required',
      });
    }

    const docType = (req.body as { docType?: string }).docType as
      | KycDocType
      | undefined;
    if (
      !docType ||
      !['citizenship_front', 'citizenship_back', 'selfie'].includes(docType)
    ) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Invalid docType',
        field: 'docType',
      });
    }

    const publicId = await this.cloudinary.uploadKycDocument(
      file.buffer,
      file.mimetype,
      req.user.partnerId,
      docType,
    );

    return { data: { publicId, docType } };
  }

  @Post('delivery-proof')
  @UseGuards(PartnerJwtGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadDeliveryProof(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: PartnerReq,
  ) {
    if (!file?.buffer) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Image file is required',
      });
    }

    const publicId = await this.cloudinary.uploadKycDocument(
      file.buffer,
      file.mimetype,
      req.user.partnerId,
      'delivery_proof',
    );

    return { data: { publicId } };
  }
}
