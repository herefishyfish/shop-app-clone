import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import {
  INITIAL_FOLLOWED_STORE_IDS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_SAVED_PRODUCT_IDS,
  INITIAL_SHOP_CASH_ACTIVITY,
  PRODUCTS_BY_ID,
  STORES_BY_ID,
} from '../data/catalog';
import {
  INITIAL_NAVIGATION,
  type NavigationState,
  type OverlayRoute,
  type TabId,
} from '../model/navigation';
import {
  ORDER_STATUS_SEQUENCE,
  orderId,
  productId,
  storeId,
  type CartItem,
  type CategoryId,
  type OfferId,
  type Order,
  type OrderId,
  type OrderLineItem,
  type OrderMilestoneStatus,
  type OrdersFilter,
  type PaymentPlan,
  type ProductId,
  type SearchSort,
  type ShippingSpeed,
  type ShopCashActivity,
  type StoreId,
} from '../model/types';

export interface ShopState {
  readonly navigation: NavigationState;
  readonly savedProductIds: readonly ProductId[];
  readonly followedStoreIds: readonly StoreId[];
  readonly cartItems: readonly CartItem[];
  readonly orders: readonly Order[];
  readonly shopCashBalanceCents: number;
  readonly claimedOfferIds: readonly OfferId[];
  readonly shopCashActivity: readonly ShopCashActivity[];
  readonly applyShopCash: boolean;
  readonly paymentPlan: PaymentPlan;
  readonly shippingSpeed: ShippingSpeed;
  readonly searchQuery: string;
  readonly searchCategory: CategoryId;
  readonly searchSort: SearchSort;
  readonly ordersFilter: OrdersFilter;
  readonly toastMessage: string | null;
}

const INITIAL_CART: readonly CartItem[] = [
  {
    key: 'prod-accolade-hoodie::Espresso::M',
    productId: productId('prod-accolade-hoodie'),
    storeId: storeId('store-alo'),
    colorName: 'Espresso',
    size: 'M',
    quantity: 1,
  },
  {
    key: 'prod-carter-mug::Cargo Green::16 oz',
    productId: productId('prod-carter-mug'),
    storeId: storeId('store-fellow'),
    colorName: 'Cargo Green',
    size: '16 oz',
    quantity: 1,
  },
];

export const INITIAL_STATE: ShopState = {
  navigation: INITIAL_NAVIGATION,
  savedProductIds: INITIAL_SAVED_PRODUCT_IDS,
  followedStoreIds: INITIAL_FOLLOWED_STORE_IDS,
  cartItems: INITIAL_CART,
  orders: INITIAL_ORDERS,
  shopCashBalanceCents: 1450,
  claimedOfferIds: [],
  shopCashActivity: INITIAL_SHOP_CASH_ACTIVITY,
  applyShopCash: true,
  paymentPlan: 'card',
  shippingSpeed: 'standard',
  searchQuery: '',
  searchCategory: 'all',
  searchSort: 'featured',
  ordersFilter: 'active',
  toastMessage: null,
};

export type ShopAction =
  | { readonly type: 'selectTab'; readonly tab: TabId }
  | { readonly type: 'pushOverlay'; readonly route: Exclude<OverlayRoute, { readonly kind: 'none' }> }
  | { readonly type: 'popOverlay' }
  | { readonly type: 'clearOverlays' }
  | { readonly type: 'toggleSaveProduct'; readonly productId: ProductId }
  | { readonly type: 'toggleFollowStore'; readonly storeId: StoreId }
  | {
      readonly type: 'addToCart';
      readonly productId: ProductId;
      readonly colorName: string;
      readonly size: string;
      readonly openShopPay?: boolean;
    }
  | { readonly type: 'updateCartQty'; readonly key: string; readonly delta: number }
  | { readonly type: 'removeCartItem'; readonly key: string }
  | { readonly type: 'setApplyShopCash'; readonly enabled: boolean }
  | { readonly type: 'setPaymentPlan'; readonly plan: PaymentPlan }
  | { readonly type: 'setShippingSpeed'; readonly speed: ShippingSpeed }
  | { readonly type: 'placeOrder'; readonly storeId: StoreId }
  | { readonly type: 'advanceOrderStatus'; readonly orderId: OrderId }
  | { readonly type: 'claimOffer'; readonly offerId: OfferId }
  | { readonly type: 'setSearchQuery'; readonly query: string }
  | { readonly type: 'setSearchCategory'; readonly category: CategoryId }
  | { readonly type: 'setSearchSort'; readonly sort: SearchSort }
  | { readonly type: 'setOrdersFilter'; readonly filter: OrdersFilter }
  | { readonly type: 'clearToast' };

function makeCartKey(pid: ProductId, colorName: string, size: string): string {
  return `${pid}::${colorName}::${size}`;
}

function nextMilestone(current: OrderMilestoneStatus): OrderMilestoneStatus {
  const idx = ORDER_STATUS_SEQUENCE.indexOf(current);
  if (idx < 0 || idx >= ORDER_STATUS_SEQUENCE.length - 1) {
    return 'delivered';
  }
  return ORDER_STATUS_SEQUENCE[idx + 1];
}

function milestoneCopy(status: OrderMilestoneStatus, carrier: Order['carrier'], destination: string) {
  switch (status) {
    case 'ordered':
      return {
        headline: 'Order placed',
        subtext: 'Preparing your items for shipment',
        stepLabel: 'Order confirmed',
        location: 'Merchant fulfillment',
        progress: 0.14,
      };
    case 'packed':
      return {
        headline: 'Ready to ship',
        subtext: `${carrier} label created · Pickup scheduled`,
        stepLabel: `Picked up by ${carrier}`,
        location: 'Origin Fulfillment Center',
        progress: 0.34,
      };
    case 'in_transit':
      return {
        headline: 'In transit',
        subtext: `Moving toward ${destination}`,
        stepLabel: 'Arrived at regional hub',
        location: 'Pacific NW Sorting Facility',
        progress: 0.62,
      };
    case 'out_for_delivery':
      return {
        headline: 'Out for delivery today',
        subtext: `Arriving by 7:00 PM · ${carrier}`,
        stepLabel: 'Out for delivery',
        location: `${destination} Local Depot`,
        progress: 0.88,
      };
    case 'delivered':
      return {
        headline: 'Delivered just now',
        subtext: 'Left safely at front door',
        stepLabel: 'Delivered to front door',
        location: destination,
        progress: 1,
      };
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function shopReducer(state: ShopState, action: ShopAction): ShopState {
  switch (action.type) {
    case 'selectTab':
      return {
        ...state,
        navigation: { activeTab: action.tab, stack: [] },
        toastMessage: null,
      };

    case 'pushOverlay': {
      const top = state.navigation.stack[state.navigation.stack.length - 1];
      if (top && JSON.stringify(top) === JSON.stringify(action.route)) {
        return state;
      }
      return {
        ...state,
        navigation: {
          ...state.navigation,
          stack: [...state.navigation.stack, action.route],
        },
      };
    }

    case 'popOverlay':
      return {
        ...state,
        navigation: {
          ...state.navigation,
          stack: state.navigation.stack.slice(0, -1),
        },
      };

    case 'clearOverlays':
      return {
        ...state,
        navigation: { ...state.navigation, stack: [] },
      };

    case 'toggleSaveProduct': {
      const exists = state.savedProductIds.includes(action.productId);
      const savedProductIds = exists
        ? state.savedProductIds.filter((id) => id !== action.productId)
        : [action.productId, ...state.savedProductIds];
      return {
        ...state,
        savedProductIds,
        toastMessage: exists ? 'Removed from Saved' : 'Saved to Favorites',
      };
    }

    case 'toggleFollowStore': {
      const exists = state.followedStoreIds.includes(action.storeId);
      const followedStoreIds = exists
        ? state.followedStoreIds.filter((id) => id !== action.storeId)
        : [action.storeId, ...state.followedStoreIds];
      const store = STORES_BY_ID[action.storeId];
      return {
        ...state,
        followedStoreIds,
        toastMessage: store
          ? exists
            ? `Unfollowed ${store.name}`
            : `Following ${store.name}`
          : null,
      };
    }

    case 'addToCart': {
      const product = PRODUCTS_BY_ID[action.productId];
      if (!product) return state;
      const key = makeCartKey(action.productId, action.colorName, action.size);
      const existing = state.cartItems.find((item) => item.key === key);
      const cartItems = existing
        ? state.cartItems.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [
            ...state.cartItems,
            {
              key,
              productId: product.id,
              storeId: product.storeId,
              colorName: action.colorName,
              size: action.size,
              quantity: 1,
            },
          ];

      const nextNav = action.openShopPay
        ? {
            ...state.navigation,
            stack: [...state.navigation.stack, { kind: 'shopPay' as const, storeId: product.storeId }],
          }
        : state.navigation;

      return {
        ...state,
        cartItems,
        navigation: nextNav,
        toastMessage: action.openShopPay ? null : `Added ${product.title} to cart`,
      };
    }

    case 'updateCartQty': {
      const cartItems = state.cartItems
        .map((item) =>
          item.key === action.key ? { ...item, quantity: item.quantity + action.delta } : item,
        )
        .filter((item) => item.quantity > 0);
      return { ...state, cartItems };
    }

    case 'removeCartItem':
      return {
        ...state,
        cartItems: state.cartItems.filter((item) => item.key !== action.key),
      };

    case 'setApplyShopCash':
      return { ...state, applyShopCash: action.enabled };

    case 'setPaymentPlan':
      return { ...state, paymentPlan: action.plan };

    case 'setShippingSpeed':
      return { ...state, shippingSpeed: action.speed };

    case 'placeOrder': {
      const storeItems = state.cartItems.filter((item) => item.storeId === action.storeId);
      if (storeItems.length === 0) return state;

      const lineItems: OrderLineItem[] = [];
      let subtotalCents = 0;
      let earnedCents = 0;

      for (const item of storeItems) {
        const product = PRODUCTS_BY_ID[item.productId];
        if (!product) continue;
        const lineTotal = product.priceCents * item.quantity;
        subtotalCents += lineTotal;
        earnedCents += Math.round(lineTotal * 0.01 * product.shopCashMultiplier);
        lineItems.push({
          productId: product.id,
          title: product.title,
          variantLabel: `${item.colorName} · ${item.size}`,
          quantity: item.quantity,
          unitPriceCents: product.priceCents,
          imageUrl: product.imageUrl,
          backdropHex: product.backdropHex,
        });
      }

      if (lineItems.length === 0) return state;

      const shippingCents = state.shippingSpeed === 'express' ? 999 : 0;
      const redeemedCents = state.applyShopCash
        ? Math.min(state.shopCashBalanceCents, subtotalCents)
        : 0;
      const taxCents = Math.round((subtotalCents - redeemedCents) * 0.085);
      const totalCents = Math.max(0, subtotalCents - redeemedCents + shippingCents + taxCents);
      const store = STORES_BY_ID[action.storeId];
      const suffix = String(Math.floor(1000 + Math.random() * 8999));
      const newOrderId = orderId(`order-${suffix}`);
      const orderNumber = `#${(store?.initials ?? 'SH').toUpperCase()}-${suffix}`;

      const newOrder: Order = {
        id: newOrderId,
        orderNumber,
        storeId: action.storeId,
        carrier: state.shippingSpeed === 'express' ? 'FedEx' : 'UPS',
        trackingNumber: `1Z999SH${suffix}8842`,
        status: 'ordered',
        etaHeadline: state.shippingSpeed === 'express' ? 'Arriving in 2 days' : 'Order placed',
        etaSubtext: `Paid with Shop Pay · Preparing at ${store?.name ?? 'Merchant'}`,
        originCity: 'San Francisco, CA',
        destinationCity: 'Seattle, WA',
        routeProgress: 0.14,
        items: [lineItems[0], ...lineItems.slice(1)],
        totalCents,
        shopCashEarnedCents: earnedCents,
        timeline: [
          {
            status: 'ordered',
            label: 'Order confirmed via Shop Pay',
            location: `${store?.name ?? 'Store'} Online`,
            timestamp: 'Just now',
          },
        ],
      };

      const activityUpdates: ShopCashActivity[] = [];
      if (earnedCents > 0) {
        activityUpdates.push({
          id: `earn-${suffix}`,
          title: `Earned from ${store?.name ?? 'Shop'} (${orderNumber})`,
          dateLabel: 'Today',
          deltaCents: earnedCents,
        });
      }
      if (redeemedCents > 0) {
        activityUpdates.push({
          id: `redeem-${suffix}`,
          title: `Redeemed at ${store?.name ?? 'Shop'} (${orderNumber})`,
          dateLabel: 'Today',
          deltaCents: -redeemedCents,
        });
      }

      return {
        ...state,
        cartItems: state.cartItems.filter((item) => item.storeId !== action.storeId),
        orders: [newOrder, ...state.orders],
        shopCashBalanceCents: Math.max(0, state.shopCashBalanceCents - redeemedCents + earnedCents),
        shopCashActivity: [...activityUpdates, ...state.shopCashActivity],
        ordersFilter: 'active',
        navigation: {
          activeTab: 'orders',
          stack: [{ kind: 'order', orderId: newOrderId }],
        },
        toastMessage: `Order ${orderNumber} placed with Shop Pay`,
      };
    }

    case 'advanceOrderStatus': {
      const orders = state.orders.map((order) => {
        if (order.id !== action.orderId || order.status === 'delivered') {
          return order;
        }
        const next = nextMilestone(order.status);
        const copy = milestoneCopy(next, order.carrier, order.destinationCity);
        return {
          ...order,
          status: next,
          etaHeadline: copy.headline,
          etaSubtext: copy.subtext,
          routeProgress: copy.progress,
          timeline: [
            {
              status: next,
              label: copy.stepLabel,
              location: copy.location,
              timestamp: 'Just now',
            },
            ...order.timeline,
          ],
        };
      });
      return {
        ...state,
        orders,
        toastMessage: 'Tracking status updated',
      };
    }

    case 'claimOffer': {
      if (state.claimedOfferIds.includes(action.offerId)) {
        return state;
      }
      const offer = INITIAL_OFFERS.find((o) => o.id === action.offerId);
      if (!offer) return state;
      return {
        ...state,
        claimedOfferIds: [...state.claimedOfferIds, action.offerId],
        shopCashBalanceCents: state.shopCashBalanceCents + offer.bonusCents,
        shopCashActivity: [
          {
            id: `offer-${offer.id}`,
            title: `Claimed offer: ${offer.title}`,
            dateLabel: 'Today',
            deltaCents: offer.bonusCents,
          },
          ...state.shopCashActivity,
        ],
        toastMessage: `Claimed +$${(offer.bonusCents / 100).toFixed(2)} Shop Cash`,
      };
    }

    case 'setSearchQuery':
      return { ...state, searchQuery: action.query };

    case 'setSearchCategory':
      return { ...state, searchCategory: action.category };

    case 'setSearchSort':
      return { ...state, searchSort: action.sort };

    case 'setOrdersFilter':
      return { ...state, ordersFilter: action.filter };

    case 'clearToast':
      return { ...state, toastMessage: null };

    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

interface ShopContextValue {
  readonly state: ShopState;
  readonly dispatch: (action: ShopAction) => void;
  readonly totalCartCount: number;
  readonly activeOrdersCount: number;
}

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopStoreProvider({ children }: { readonly children: ReactNode }) {
  const [state, dispatch] = useReducer(shopReducer, INITIAL_STATE);

  const value = useMemo<ShopContextValue>(() => {
    const totalCartCount = state.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const activeOrdersCount = state.orders.filter((o) => o.status !== 'delivered').length;
    return { state, dispatch, totalCartCount, activeOrdersCount };
  }, [state]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShopStore(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShopStore must be used within ShopStoreProvider');
  }
  return ctx;
}
