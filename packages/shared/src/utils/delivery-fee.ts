/** Default NPR delivery fee when no zone is configured (rupees, integer). */
export const DEFAULT_DELIVERY_FEE_NPR = 100;

export function calculateDeliveryFee(
  baseZoneFee: number,
  itemCount: number,
  isUrgent = false,
): number {
  const bulkMultiplier = itemCount > 3 ? 1.2 : 1.0;
  const urgencyMultiplier = isUrgent ? 1.5 : 1.0;
  return Math.ceil(baseZoneFee * bulkMultiplier * urgencyMultiplier);
}
