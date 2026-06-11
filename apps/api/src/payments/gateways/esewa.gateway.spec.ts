import { createHmac } from 'crypto';
import { describe, expect, it } from 'vitest';

const SECRET = '8gBm/:&EnhH.1/q';

function signEsewaFields(
  fields: Record<string, string | number>,
  signedFieldNames: string,
) {
  const message = signedFieldNames
    .split(',')
    .map((f) => `${f}=${fields[f]}`)
    .join(',');
  return createHmac('sha256', SECRET).update(message).digest('base64');
}

describe('eSewa HMAC signature', () => {
  it('produces deterministic base64 signature for signed fields', () => {
    const fields = {
      total_amount: 950,
      transaction_uuid: 'order-abc-123',
      product_code: 'EPAYTEST',
    };
    const signed = signEsewaFields(
      fields,
      'total_amount,transaction_uuid,product_code',
    );
    expect(signed).toMatch(/^[A-Za-z0-9+/]+=*$/);
    expect(
      signEsewaFields(fields, 'total_amount,transaction_uuid,product_code'),
    ).toBe(signed);
  });

  it('fails verification when total_amount is tampered', () => {
    const fields = {
      total_amount: 950,
      transaction_uuid: 'order-abc-123',
      product_code: 'EPAYTEST',
    };
    const signature = signEsewaFields(
      fields,
      'total_amount,transaction_uuid,product_code',
    );

    const tampered = { ...fields, total_amount: 1 };
    const badSig = signEsewaFields(
      tampered,
      'total_amount,transaction_uuid,product_code',
    );
    expect(badSig).not.toBe(signature);
  });
});
