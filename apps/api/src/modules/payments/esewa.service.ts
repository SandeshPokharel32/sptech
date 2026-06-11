import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';

/**
 * eSewa ePay v2 primitives (ARCHITECTURE.md §5, https://developer.esewa.com.np/pages/Epay-V2).
 * Signature = HMAC-SHA256 (base64) over `total_amount=X,transaction_uuid=Y,product_code=Z`
 * in exactly that order.
 */

export interface EsewaStatusResponse {
  status: 'PENDING' | 'COMPLETE' | 'FULL_REFUND' | 'PARTIAL_REFUND' | 'AMBIGUOUS' | 'NOT_FOUND' | 'CANCELED';
  totalAmount?: number;
  refId?: string | null;
}

@Injectable()
export class EsewaService {
  constructor(private readonly config: ConfigService) {}

  get productCode(): string {
    return this.config.get('ESEWA_PRODUCT_CODE') ?? 'EPAYTEST';
  }

  get formUrl(): string {
    return this.config.get('ESEWA_FORM_URL') ?? 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
  }

  private get secretKey(): string {
    return this.config.getOrThrow('ESEWA_SECRET_KEY');
  }

  sign(message: string): string {
    return createHmac('sha256', this.secretKey).update(message).digest('base64');
  }

  requestSignature(totalAmount: string, transactionUuid: string): string {
    return this.sign(
      `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${this.productCode}`,
    );
  }

  /**
   * Verifies the base64 callback payload's signature. The message is rebuilt from
   * the fields listed in `signed_field_names`, in that order.
   */
  verifyResponse(data: Record<string, unknown>): boolean {
    const signedFieldNames = String(data.signed_field_names ?? '');
    if (!signedFieldNames || typeof data.signature !== 'string') return false;
    const message = signedFieldNames
      .split(',')
      .map((field) => `${field}=${String(data[field] ?? '')}`)
      .join(',');
    return this.sign(message) === data.signature;
  }

  /** All form fields must be non-empty; "0" for unused charges. */
  buildFormFields(input: {
    amount: string;
    deliveryCharge: string;
    totalAmount: string;
    transactionUuid: string;
    successUrl: string;
    failureUrl: string;
  }): Record<string, string> {
    return {
      amount: input.amount,
      tax_amount: '0',
      product_service_charge: '0',
      product_delivery_charge: input.deliveryCharge,
      total_amount: input.totalAmount,
      transaction_uuid: input.transactionUuid,
      product_code: this.productCode,
      success_url: input.successUrl,
      failure_url: input.failureUrl,
      signed_field_names: 'total_amount,transaction_uuid,product_code',
      signature: this.requestSignature(input.totalAmount, input.transactionUuid),
    };
  }

  /**
   * Server-side status check — the source of truth for marking an order PAID.
   * A success redirect alone is never trusted.
   */
  async statusCheck(totalAmount: string, transactionUuid: string): Promise<EsewaStatusResponse | null> {
    const base = this.config.get('ESEWA_STATUS_URL') ?? 'https://uat.esewa.com.np/api/epay/transaction/status/';
    const url = `${base}?product_code=${encodeURIComponent(this.productCode)}&total_amount=${encodeURIComponent(totalAmount)}&transaction_uuid=${encodeURIComponent(transactionUuid)}`;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      return (await res.json()) as EsewaStatusResponse;
    } catch {
      return null;
    }
  }
}

/** Format a Decimal/number as eSewa expects: no trailing zeros ("110", "110.5"). */
export function formatAmount(value: unknown): string {
  const num = Number(value);
  return Number.isInteger(num) ? String(num) : String(num.toFixed(2)).replace(/0+$/, '').replace(/\.$/, '');
}
