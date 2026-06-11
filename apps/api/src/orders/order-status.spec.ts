import { describe, expect, it } from 'vitest';
import { isValidOrderTransition, VALID_TRANSITIONS } from '@jhilko/shared';

describe('order state machine', () => {
  it('allows PLACED → PAYMENT_PENDING', () => {
    expect(isValidOrderTransition('PLACED', 'PAYMENT_PENDING')).toBe(true);
  });

  it('allows COD path PLACED → PAYMENT_CONFIRMED', () => {
    expect(isValidOrderTransition('PLACED', 'PAYMENT_CONFIRMED')).toBe(true);
  });

  it('allows PAYMENT_CONFIRMED → PARTNER_NOTIFIED', () => {
    expect(
      isValidOrderTransition('PAYMENT_CONFIRMED', 'PARTNER_NOTIFIED'),
    ).toBe(true);
  });

  it('rejects skipping PAYMENT_CONFIRMED', () => {
    expect(isValidOrderTransition('PLACED', 'PARTNER_NOTIFIED')).toBe(false);
  });

  it('rejects transitions from terminal CANCELLED', () => {
    expect(VALID_TRANSITIONS.CANCELLED).toEqual([]);
    expect(isValidOrderTransition('CANCELLED', 'PLACED')).toBe(false);
  });

  it('rejects DELIVERED → OUT_FOR_DELIVERY', () => {
    expect(isValidOrderTransition('DELIVERED', 'OUT_FOR_DELIVERY')).toBe(false);
  });
});
