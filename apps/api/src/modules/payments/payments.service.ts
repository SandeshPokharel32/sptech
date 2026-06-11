import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import type { EsewaFormPayload } from '@gadgethub/shared';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { EsewaService, formatAmount } from './esewa.service';

interface PaymentRow {
  id: string;
  orderId: string;
  amount: unknown;
  status: string;
  transactionUuid: string;
  order: {
    id: string;
    userId: string;
    status: string;
    items: Array<{ productId: string; quantity: number }>;
  };
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly esewa: EsewaService,
    private readonly config: ConfigService,
  ) {}

  private get apiUrl(): string {
    return this.config.get('API_URL') ?? 'http://localhost:4000';
  }

  private get appUrl(): string {
    return this.config.get('APP_URL') ?? 'http://localhost:3000';
  }

  /**
   * Returns the signed eSewa form for a PENDING order. Rotates transaction_uuid on
   * every attempt — eSewa requires a unique uuid per request, and this enables retries.
   */
  async initiate(userId: string, orderId: string): Promise<EsewaFormPayload> {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { payment: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.status !== 'PENDING') {
      throw new BadRequestException(`Order is ${String(order.status).toLowerCase()} — payment not required`);
    }

    // Alphanumeric + hyphen only.
    const transactionUuid = `${order.orderNumber}-${randomBytes(3).toString('hex').toUpperCase()}`;
    await this.prisma.payment.update({
      where: { orderId: order.id },
      data: { transactionUuid, status: 'INITIATED' },
    });

    const subtotalPlusNothing = formatAmount(order.subtotal);
    const fields = this.esewa.buildFormFields({
      amount: subtotalPlusNothing,
      deliveryCharge: formatAmount(order.deliveryCharge),
      totalAmount: formatAmount(order.total),
      transactionUuid,
      successUrl: `${this.apiUrl}/api/payments/esewa/callback`,
      failureUrl: `${this.apiUrl}/api/payments/esewa/failure?oid=${order.id}`,
    });

    return { actionUrl: this.esewa.formUrl, fields };
  }

  /**
   * Success-URL callback. The redirect alone never marks the order PAID: we verify
   * the payload signature AND confirm via the server-side status-check API, then
   * decrement stock + flip statuses in one transaction. Idempotent.
   */
  async handleCallback(dataB64: string | undefined): Promise<string> {
    if (!dataB64) return `${this.appUrl}/checkout/failure`;

    let data: Record<string, unknown>;
    try {
      data = JSON.parse(Buffer.from(dataB64, 'base64').toString('utf8'));
    } catch {
      return `${this.appUrl}/checkout/failure`;
    }

    const transactionUuid = String(data.transaction_uuid ?? '');
    const payment = (await this.prisma.payment.findUnique({
      where: { transactionUuid },
      include: { order: { include: { items: { select: { productId: true, quantity: true } } } } },
    })) as PaymentRow | null;
    if (!payment) return `${this.appUrl}/checkout/failure`;

    const successUrl = `${this.appUrl}/checkout/success?order=${payment.orderId}`;
    const failureUrl = `${this.appUrl}/checkout/failure?order=${payment.orderId}`;

    // Idempotency: a re-visited success URL must not double-process.
    if (payment.status === 'COMPLETE') return successUrl;

    if (!this.esewa.verifyResponse(data)) {
      this.logger.warn(`Invalid eSewa signature for ${transactionUuid}`);
      return failureUrl;
    }

    const confirmed = await this.confirmAndFinalize(payment, data);
    return confirmed ? successUrl : failureUrl;
  }

  /** Failure-URL redirect: mark the attempt failed (order stays PENDING for retry). */
  async handleFailure(orderId: string | undefined): Promise<string> {
    if (orderId) {
      await this.prisma.payment.updateMany({
        where: { orderId, status: 'INITIATED' },
        data: { status: 'FAILED' },
      });
      return `${this.appUrl}/checkout/failure?order=${orderId}`;
    }
    return `${this.appUrl}/checkout/failure`;
  }

  /**
   * Safety net: reconcile INITIATED payments older than 15 minutes against the
   * status-check API (covers lost redirects / closed tabs).
   */
  @Cron(CronExpression.EVERY_10_MINUTES)
  async reconcilePending(): Promise<void> {
    const cutoff = new Date(Date.now() - 15 * 60 * 1000);
    const stale = (await this.prisma.payment.findMany({
      where: { status: 'INITIATED', createdAt: { lt: cutoff }, transactionUuid: { not: { startsWith: 'init-' } } },
      include: { order: { include: { items: { select: { productId: true, quantity: true } } } } },
      take: 20,
    })) as PaymentRow[];

    for (const payment of stale) {
      const confirmed = await this.confirmAndFinalize(payment, null);
      this.logger.log(`Reconciled ${payment.transactionUuid}: ${confirmed ? 'COMPLETE' : 'still pending/failed'}`);
    }
  }

  /** Status-check confirmation + atomic finalization. */
  private async confirmAndFinalize(
    payment: PaymentRow,
    rawCallback: Record<string, unknown> | null,
  ): Promise<boolean> {
    const status = await this.esewa.statusCheck(formatAmount(payment.amount), payment.transactionUuid);
    if (!status) return false;

    const amountMatches =
      Number(String(status.totalAmount ?? '').replace(/,/g, '')) === Number(payment.amount);

    if (status.status === 'COMPLETE' && amountMatches) {
      await this.prisma.$transaction(async (tx: Pick<PrismaService, 'payment' | 'order' | 'product'>) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETE',
            transactionCode: status.refId ?? (rawCallback?.transaction_code as string | undefined) ?? null,
            rawResponse: (rawCallback ?? { reconciled: true, statusCheck: status }) as object,
          },
        });
        await tx.order.update({ where: { id: payment.orderId }, data: { status: 'PAID' } });
        for (const item of payment.order.items) {
          // Never go below zero even if overlapping orders raced.
          const updated = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (updated.count === 0) {
            await tx.product.update({ where: { id: item.productId }, data: { stock: 0 } });
          }
        }
      });
      return true;
    }

    if (['CANCELED', 'NOT_FOUND', 'FULL_REFUND'].includes(status.status)) {
      await this.prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
    }
    return false;
  }
}
