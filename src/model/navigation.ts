import type { OrderId, ProductId, StoreId } from './types';

export type TabId = 'home' | 'search' | 'orders' | 'saved';

export type OverlayRoute =
  | { readonly kind: 'none' }
  | { readonly kind: 'product'; readonly productId: ProductId }
  | { readonly kind: 'store'; readonly storeId: StoreId }
  | { readonly kind: 'order'; readonly orderId: OrderId }
  | { readonly kind: 'cart' }
  | { readonly kind: 'shopPay'; readonly storeId: StoreId }
  | { readonly kind: 'shopCash' };

export interface NavigationState {
  readonly activeTab: TabId;
  readonly stack: readonly Exclude<OverlayRoute, { readonly kind: 'none' }>[];
}

export const INITIAL_NAVIGATION: NavigationState = {
  activeTab: 'home',
  stack: [],
};

export function currentOverlay(nav: NavigationState): OverlayRoute {
  if (nav.stack.length === 0) {
    return { kind: 'none' };
  }
  return nav.stack[nav.stack.length - 1];
}
