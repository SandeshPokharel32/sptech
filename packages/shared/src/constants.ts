export const CURRENCY = 'NPR' as const;

export const ORDER_STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ['INITIATED', 'COMPLETE', 'FAILED', 'REFUNDED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PRODUCT_SORT_OPTIONS = ['newest', 'price_asc', 'price_desc', 'rating'] as const;
export type ProductSort = (typeof PRODUCT_SORT_OPTIONS)[number];

export const DEFAULT_PAGE_SIZE = 12;

/** Spec keys exposed as listing facets (laptop-first catalog). */
export const SPEC_FACET_KEYS = ['Type', 'Processor', 'RAM', 'Storage', 'Display', 'Graphics'] as const;

/** Laptop subcategories live in specs.Type (Micro Center model), not extra categories. */
export const LAPTOP_TYPES = ['Gaming', 'Ultrabook', '2-in-1', 'Workstation', 'Everyday'] as const;
