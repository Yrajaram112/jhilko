export function getIdempotencyKey(): string {
  if (typeof window === 'undefined') {
    return `${Date.now()}-${crypto.randomUUID()}`;
  }
  const existing = sessionStorage.getItem('payment_key');
  if (existing) return existing;
  const key = `${Date.now()}-${crypto.randomUUID()}`;
  sessionStorage.setItem('payment_key', key);
  return key;
}

export function clearIdempotencyKey() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('payment_key');
  }
}
