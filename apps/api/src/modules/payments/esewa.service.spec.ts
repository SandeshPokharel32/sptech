import { ConfigService } from '@nestjs/config';
import { EsewaService, formatAmount } from './esewa.service';

/** Fixture straight from the official docs (developer.esewa.com.np/pages/Epay-V2). */
const UAT_SECRET = '8gBm/:&EnhH.1/q(';

function makeService(): EsewaService {
  const config = {
    get: (key: string) =>
      ({ ESEWA_PRODUCT_CODE: 'EPAYTEST', ESEWA_SECRET_KEY: UAT_SECRET }) [key],
    getOrThrow: (key: string) => {
      const value = { ESEWA_PRODUCT_CODE: 'EPAYTEST', ESEWA_SECRET_KEY: UAT_SECRET }[key];
      if (!value) throw new Error(`Missing ${key}`);
      return value;
    },
  } as unknown as ConfigService;
  return new EsewaService(config);
}

describe('EsewaService', () => {
  const service = makeService();

  it('signs the documented message format (regression vector)', () => {
    // Message format from the official docs: total_amount=X,transaction_uuid=Y,product_code=Z.
    // Note: the docs' own sample output isn't reproducible from its stated inputs (their demo
    // response uses a different merchant code), so this pins an independently computed
    // HMAC-SHA256/base64 vector for the UAT secret to catch regressions.
    expect(service.requestSignature('100', '11-201-13')).toBe(
      '+jWFkfo8GeBSZ0iFw2O2QQ/hwHAjSPo7Tlbf/HWw50A=',
    );
  });

  it('verifies a response payload signed over signed_field_names order', () => {
    const data: Record<string, unknown> = {
      transaction_code: '0004T5I',
      status: 'COMPLETE',
      total_amount: '110',
      transaction_uuid: 'test-uuid-1',
      product_code: 'EPAYTEST',
      signed_field_names:
        'transaction_code,status,total_amount,transaction_uuid,product_code,signed_field_names',
    };
    const message =
      `transaction_code=${data.transaction_code},status=${data.status},` +
      `total_amount=${data.total_amount},transaction_uuid=${data.transaction_uuid},` +
      `product_code=${data.product_code},signed_field_names=${data.signed_field_names}`;
    data.signature = service.sign(message);

    expect(service.verifyResponse(data)).toBe(true);
    expect(service.verifyResponse({ ...data, total_amount: '99999' })).toBe(false);
    expect(service.verifyResponse({ ...data, signature: 'tampered' })).toBe(false);
  });

  it('builds complete form fields with no empty values', () => {
    const fields = service.buildFormFields({
      amount: '1000',
      deliveryCharge: '100',
      totalAmount: '1100',
      transactionUuid: 'GH-TEST-1',
      successUrl: 'http://localhost:4000/api/payments/esewa/callback',
      failureUrl: 'http://localhost:4000/api/payments/esewa/failure?oid=x',
    });
    expect(Object.values(fields).every((v) => v !== '' && v !== undefined)).toBe(true);
    expect(fields.signed_field_names).toBe('total_amount,transaction_uuid,product_code');
    expect(fields.tax_amount).toBe('0');
  });

  it('formats amounts without trailing zeros', () => {
    expect(formatAmount(110)).toBe('110');
    expect(formatAmount('110.00')).toBe('110');
    expect(formatAmount(110.5)).toBe('110.5');
  });
});
