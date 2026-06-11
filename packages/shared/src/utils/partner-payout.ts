/** Partner payout: item sourcing cost + 70% of delivery fee (CLAUDE.md §10.3) */
export function calculatePartnerPayout(
  items: { quantity: number; partnerCost: number | null }[],
  deliveryFee: number,
): number {
  const itemMargin = items.reduce(
    (sum, item) => sum + (item.partnerCost ?? 0) * item.quantity,
    0,
  );
  const deliveryShare = Math.floor(deliveryFee * 0.7);
  return itemMargin + deliveryShare;
}
