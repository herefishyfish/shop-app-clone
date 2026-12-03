export type ProductId = string & { readonly __brand: 'ProductId' };
export type StoreId = string & { readonly __brand: 'StoreId' };
export type OrderId = string & { readonly __brand: 'OrderId' };
export type OfferId = string & { readonly __brand: 'OfferId' };

export const productId = (raw: string): ProductId => raw as ProductId;
export const storeId = (raw: string): StoreId => raw as StoreId;
export const orderId = (raw: string): OrderId => raw as OrderId;
export const offerId = (raw: string): OfferId => raw as OfferId;

export type CategoryId =
  | 'all'
  | 'apparel'
  | 'footwear'
  | 'home'
  | 'beauty'
  | 'active'
  | 'travel';

export interface CategoryMeta {
  readonly id: CategoryId;
  readonly label: string;
}

export interface ProductColorOption {
  readonly name: string;
  readonly hex: string;
}

export interface Product {
  readonly id: ProductId;
  readonly storeId: StoreId;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly category: Exclude<CategoryId, 'all'>;
  readonly priceCents: number;
  readonly compareAtCents?: number;
  readonly rating: number;
  readonly reviewCount: number;
  readonly imageUrl: string;
  readonly galleryUrls: readonly [string, ...string[]];
  readonly backdropHex: string;
  readonly colors: readonly [ProductColorOption, ...ProductColorOption[]];
  readonly sizes: readonly [string, ...string[]];
  readonly shopCashMultiplier: number;
  readonly freeShipping: boolean;
  readonly badge?: string;
}

export interface Store {
  readonly id: StoreId;
  readonly name: string;
  readonly handle: string;
  readonly tagline: string;
  readonly category: Exclude<CategoryId, 'all'>;
  readonly rating: number;
  readonly reviewCountLabel: string;
  readonly followersLabel: string;
  readonly avatarBgHex: string;
  readonly avatarTextHex: string;
  readonly initials: string;
  readonly coverImageUrl: string;
  readonly accentHex: string;
  readonly verified: boolean;
  readonly shopCashBoostLabel?: string;
}

export interface ShopCashOffer {
  readonly id: OfferId;
  readonly storeId: StoreId;
  readonly title: string;
  readonly subtitle: string;
  readonly bonusCents: number;
  readonly minSpendCents: number;
  readonly expiresLabel: string;
  readonly gradientStart: string;
  readonly gradientEnd: string;
}

export type OrderMilestoneStatus =
  | 'ordered'
  | 'packed'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered';

export interface OrderTimelineStep {
  readonly status: OrderMilestoneStatus;
  readonly label: string;
  readonly location: string;
  readonly timestamp: string;
}

export interface OrderLineItem {
  readonly productId: ProductId;
  readonly title: string;
  readonly variantLabel: string;
  readonly quantity: number;
  readonly unitPriceCents: number;
  readonly imageUrl: string;
  readonly backdropHex: string;
}

export interface Order {
  readonly id: OrderId;
  readonly orderNumber: string;
  readonly storeId: StoreId;
  readonly carrier: 'UPS' | 'FedEx' | 'USPS' | 'DHL';
  readonly trackingNumber: string;
  readonly status: OrderMilestoneStatus;
  readonly etaHeadline: string;
  readonly etaSubtext: string;
  readonly originCity: string;
  readonly destinationCity: string;
  readonly routeProgress: number;
  readonly items: readonly [OrderLineItem, ...OrderLineItem[]];
  readonly totalCents: number;
  readonly shopCashEarnedCents: number;
  readonly timeline: readonly OrderTimelineStep[];
}

export interface CartItem {
  readonly key: string;
  readonly productId: ProductId;
  readonly storeId: StoreId;
  readonly colorName: string;
  readonly size: string;
  readonly quantity: number;
}

export type PaymentPlan = 'card' | 'installments' | 'google_pay';
export type ShippingSpeed = 'standard' | 'express';
export type OrdersFilter = 'active' | 'delivered' | 'all';
export type SearchSort = 'featured' | 'price_asc' | 'price_desc' | 'top_rated';

export interface ShopCashActivity {
  readonly id: string;
  readonly title: string;
  readonly dateLabel: string;
  readonly deltaCents: number;
}

export function formatMoney(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(cents);
  const dollars = (abs / 100).toFixed(2);
  return `${negative ? '-' : ''}$${dollars}`;
}

export function formatCompactPrice(cents: number): string {
  if (cents % 100 === 0) {
    return `$${Math.round(cents / 100)}`;
  }
  return formatMoney(cents);
}

export function orderStatusLabel(status: OrderMilestoneStatus): string {
  switch (status) {
    case 'ordered':
      return 'Order placed';
    case 'packed':
      return 'Ready to ship';
    case 'in_transit':
      return 'In transit';
    case 'out_for_delivery':
      return 'Out for delivery';
    case 'delivered':
      return 'Delivered';
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export const ORDER_STATUS_SEQUENCE: readonly OrderMilestoneStatus[] = [
  'ordered',
  'packed',
  'in_transit',
  'out_for_delivery',
  'delivered',
];
