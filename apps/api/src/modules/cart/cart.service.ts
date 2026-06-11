import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { CartDto, CartItemDto, MergeCartInput } from '@gadgethub/shared';
import { PrismaService } from '../../prisma/prisma.service';

/* Structural row type so the API typechecks before `prisma generate` has run. */
interface CartItemRow {
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: unknown; // Prisma.Decimal
    compareAt: unknown | null;
    images: string[];
    rating: number;
    stock: number;
    featured: boolean;
    category: { name: string; slug: string };
    brand: { name: string; slug: string };
  };
}

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: string): Promise<CartDto> {
    const cart = await this.ensureCart(userId);
    const items = (await this.prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: {
        product: { include: { category: { select: { name: true, slug: true } }, brand: { select: { name: true, slug: true } } } },
      },
      orderBy: { id: 'asc' },
    })) as CartItemRow[];

    const dtoItems: CartItemDto[] = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        price: Number(item.product.price),
        compareAt: item.product.compareAt === null ? null : Number(item.product.compareAt),
        images: item.product.images,
        rating: item.product.rating,
        stock: item.product.stock,
        featured: item.product.featured,
        category: item.product.category,
        brand: item.product.brand,
      },
    }));

    return {
      items: dtoItems,
      subtotal: dtoItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
      count: dtoItems.reduce((sum, i) => sum + i.quantity, 0),
    };
  }

  async addItem(userId: string, productId: string, quantity: number): Promise<CartDto> {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');
    if (product.stock < 1) throw new BadRequestException('Product is out of stock');

    const cart = await this.ensureCart(userId);
    const existing = await this.prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    const newQuantity = Math.min((existing?.quantity ?? 0) + quantity, product.stock, 99);
    await this.prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      update: { quantity: newQuantity },
      create: { cartId: cart.id, productId, quantity: newQuantity },
    });
    return this.get(userId);
  }

  async updateItem(userId: string, productId: string, quantity: number): Promise<CartDto> {
    const cart = await this.ensureCart(userId);
    if (quantity === 0) return this.removeItem(userId, productId);

    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    await this.prisma.cartItem.update({
      where: { cartId_productId: { cartId: cart.id, productId } },
      data: { quantity: Math.min(quantity, product.stock, 99) },
    });
    return this.get(userId);
  }

  async removeItem(userId: string, productId: string): Promise<CartDto> {
    const cart = await this.ensureCart(userId);
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
    return this.get(userId);
  }

  /** Merge a guest (Zustand) cart into the server cart on login. */
  async merge(userId: string, input: MergeCartInput): Promise<CartDto> {
    for (const item of input.items) {
      const product = await this.prisma.product.findUnique({ where: { id: item.productId } });
      if (!product || product.stock < 1) continue; // silently skip unavailable products
      await this.addItem(userId, item.productId, item.quantity);
    }
    return this.get(userId);
  }

  private ensureCart(userId: string) {
    return this.prisma.cart.upsert({ where: { userId }, update: {}, create: { userId } });
  }
}
