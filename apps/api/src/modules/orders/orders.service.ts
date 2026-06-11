import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { CheckoutInput, OrderDetailDto, OrderSummaryDto, PaymentStatus } from '@gadgethub/shared';
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD } from '@gadgethub/shared';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';

/* Structural row types so the API typechecks before `prisma generate` runs. */
interface OrderRow {
  id: string;
  orderNumber: string;
  status: OrderDetailDto['status'];
  subtotal: unknown;
  deliveryCharge: unknown;
  total: unknown;
  createdAt: Date;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  items: Array<{
    productId: string;
    name: string;
    price: unknown;
    quantity: number;
    product: { slug: string; images: string[] } | null;
  }>;
  payment: { status: OrderDetailDto['status'] | string; transactionCode: string | null } | null;
}

const detailInclude = {
  items: { include: { product: { select: { slug: true, images: true } } } },
  payment: { select: { status: true, transactionCode: true } },
};

function orderNumber(): string {
  // GH-<base36 timestamp>-<random>: unique, sortable enough, URL-safe.
  return `GH-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`;
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a PENDING order from the user's server cart.
   * Totals are recomputed from DB prices — client amounts are never trusted.
   */
  async create(userId: string, input: CheckoutInput): Promise<OrderDetailDto> {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Your cart is empty');
    }

    type CartRow = { productId: string; quantity: number; product: { name: string; price: unknown; stock: number } };
    const lines = (cart.items as CartRow[]).map((item) => {
      const quantity = Math.min(item.quantity, item.product.stock);
      return { ...item, quantity };
    });
    if (lines.every((l) => l.quantity < 1)) {
      throw new BadRequestException('All items in your cart are out of stock');
    }

    const subtotal = lines.reduce((sum, l) => sum + Number(l.product.price) * l.quantity, 0);
    const deliveryCharge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const total = subtotal + deliveryCharge;

    const order = (await this.prisma.$transaction(async (tx: Pick<PrismaService, 'order' | 'cartItem'>) => {
      const created = await tx.order.create({
        data: {
          orderNumber: orderNumber(),
          userId,
          subtotal,
          deliveryCharge,
          total,
          ...input,
          items: {
            create: lines
              .filter((l) => l.quantity > 0)
              .map((l) => ({
                productId: l.productId,
                name: l.product.name,
                price: Number(l.product.price),
                quantity: l.quantity,
              })),
          },
          payment: {
            create: {
              transactionUuid: `init-${randomBytes(8).toString('hex')}`,
              amount: total,
            },
          },
        },
        include: detailInclude,
      });
      // Cart is cleared once the order exists; a failed payment can be retried from the order page.
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return created;
    })) as unknown as OrderRow;

    return this.toDetail(order);
  }

  async listForUser(userId: string): Promise<OrderSummaryDto[]> {
    const orders = (await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { payment: { select: { status: true, transactionCode: true } } },
    })) as Array<Omit<OrderRow, 'items'>>;

    return orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      total: Number(o.total),
      createdAt: o.createdAt.toISOString(),
      paymentStatus: (o.payment?.status as OrderSummaryDto['paymentStatus']) ?? null,
    }));
  }

  async detailForUser(userId: string, orderId: string): Promise<OrderDetailDto> {
    const order = (await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: detailInclude,
    })) as OrderRow | null;
    if (!order) throw new NotFoundException('Order not found');
    return this.toDetail(order);
  }

  private toDetail(order: OrderRow): OrderDetailDto {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      subtotal: Number(order.subtotal),
      deliveryCharge: Number(order.deliveryCharge),
      total: Number(order.total),
      createdAt: order.createdAt.toISOString(),
      shippingName: order.shippingName,
      shippingPhone: order.shippingPhone,
      shippingAddress: order.shippingAddress,
      shippingCity: order.shippingCity,
      items: order.items.map((i) => ({
        productId: i.productId,
        name: i.name,
        price: Number(i.price),
        quantity: i.quantity,
        slug: i.product?.slug ?? null,
        image: i.product?.images?.[0] ?? null,
      })),
      payment: order.payment
        ? {
            status: order.payment.status as PaymentStatus,
            transactionCode: order.payment.transactionCode,
          }
        : null,
    };
  }
}
