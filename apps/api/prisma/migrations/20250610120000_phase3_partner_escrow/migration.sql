-- Phase 3: Partner auth/KYC fields + order escrow/delivery OTP

ALTER TABLE "Partner" ADD COLUMN "passwordHash" TEXT;
ALTER TABLE "Partner" ADD COLUMN "citizenshipFrontPublicId" TEXT;
ALTER TABLE "Partner" ADD COLUMN "citizenshipBackPublicId" TEXT;
ALTER TABLE "Partner" ADD COLUMN "selfiePublicId" TEXT;
ALTER TABLE "Partner" ADD COLUMN "citizenshipHash" TEXT;
ALTER TABLE "Partner" ADD COLUMN "phoneVerifiedAt" TIMESTAMP(3);
ALTER TABLE "Partner" ADD COLUMN "agreementSignedIp" TEXT;

CREATE UNIQUE INDEX "Partner_citizenshipHash_key" ON "Partner"("citizenshipHash");
CREATE INDEX "Partner_citizenshipHash_idx" ON "Partner"("citizenshipHash");

ALTER TABLE "Order" ADD COLUMN "deliveryProofPublicId" TEXT;
ALTER TABLE "Order" ADD COLUMN "deliveryOtpHash" TEXT;
ALTER TABLE "Order" ADD COLUMN "deliveryOtpVerifiedAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "hasDispute" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Order" ADD COLUMN "disputeRaisedAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "escrowReleaseAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "codCollected" BOOLEAN NOT NULL DEFAULT false;
