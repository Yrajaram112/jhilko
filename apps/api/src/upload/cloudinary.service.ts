import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

export type KycDocType =
  | 'citizenship_front'
  | 'citizenship_back'
  | 'selfie'
  | 'delivery_proof';

function toUploadError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === 'string') return new Error(value);
  return new Error('Cloudinary upload failed');
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly configured: boolean;

  constructor(private readonly config: ConfigService) {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');
    this.configured = !!(cloudName && apiKey && apiSecret);

    if (this.configured) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
    }
  }

  async uploadKycDocument(
    buffer: Buffer,
    mimeType: string,
    partnerId: string,
    docType: KycDocType,
  ): Promise<string> {
    if (!this.configured) {
      const devId = `dev/kyc/${partnerId}/${docType}_${Date.now()}`;
      this.logger.log(
        `[DEV KYC upload] ${devId} (${mimeType}, ${buffer.length} bytes)`,
      );
      return devId;
    }

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `kyc/${partnerId}`,
          public_id: `${docType}_${Date.now()}`,
          resource_type: 'image',
          type: 'authenticated',
          overwrite: false,
        },
        (err, result) => {
          if (err) {
            reject(toUploadError(err));
            return;
          }
          resolve(result!.public_id);
        },
      );
      stream.end(buffer);
    });
  }

  getSignedViewUrl(publicId: string, expiresInSec = 3600): string {
    if (!this.configured || publicId.startsWith('dev/')) {
      return `dev://authenticated/${publicId}`;
    }
    return cloudinary.url(publicId, {
      type: 'authenticated',
      sign_url: true,
      expires_at: Math.floor(Date.now() / 1000) + expiresInSec,
      secure: true,
    });
  }
}
