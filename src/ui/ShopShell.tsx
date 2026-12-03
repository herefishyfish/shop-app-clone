import { useEffect, useRef, useState } from 'react';
import { AndroidApplication, Application, type AndroidActivityBackPressedEventData } from '@nativescript/core';
import { currentOverlay, type OverlayRoute, type TabId } from '../model/navigation';
import { configureAndroidStatusBar, safeAreaInsets, type Insets } from '../platform/safe-area';
import { CartScreen } from '../screens/CartScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { OrderDetailScreen } from '../screens/OrderDetailScreen';
import { OrdersScreen } from '../screens/OrdersScreen';
import { ProductDetailScreen } from '../screens/ProductDetailScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { ShopCashSheet } from '../screens/ShopCashSheet';
import { ShopPaySheet } from '../screens/ShopPaySheet';
import { StoreScreen } from '../screens/StoreScreen';
import { ShopStoreProvider, useShopStore } from '../state/shopStore';
import { FloatingTabBar } from './FloatingTabBar';
import { Icon } from './Icons';
import { useEnterMotion } from './motion';
import { SHOP_COLORS, SHOP_SHADOWS } from './theme';

function ActiveTabView({
  tab,
  topInset,
  bottomInset,
}: {
  readonly tab: TabId;
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  switch (tab) {
    case 'home':
      return <HomeScreen topInset={topInset} bottomInset={bottomInset} />;
    case 'search':
      return <SearchScreen topInset={topInset} bottomInset={bottomInset} />;
    case 'orders':
      return <OrdersScreen topInset={topInset} bottomInset={bottomInset} />;
    case 'saved':
      return <SavedScreen topInset={topInset} bottomInset={bottomInset} />;
    default: {
      const _exhaustive: never = tab;
      return _exhaustive;
    }
  }
}

function OverlayView({
  overlay,
  topInset,
  bottomInset,
}: {
  readonly overlay: OverlayRoute;
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  switch (overlay.kind) {
    case 'none':
      return null;
    case 'product':
      return (
        <ProductDetailScreen
          productId={overlay.productId}
          topInset={topInset}
          bottomInset={bottomInset}
        />
      );
    case 'store':
      return (
        <StoreScreen
          storeId={overlay.storeId}
          topInset={topInset}
          bottomInset={bottomInset}
        />
      );
    case 'order':
      return (
        <OrderDetailScreen
          orderId={overlay.orderId}
          topInset={topInset}
          bottomInset={bottomInset}
        />
      );
    case 'cart':
      return <CartScreen topInset={topInset} bottomInset={bottomInset} />;
    case 'shopPay':
      return (
        <ShopPaySheet
          storeId={overlay.storeId}
          topInset={topInset}
          bottomInset={bottomInset}
        />
      );
    case 'shopCash':
      return <ShopCashSheet topInset={topInset} bottomInset={bottomInset} />;
    default: {
      const _exhaustive: never = overlay;
      return _exhaustive;
    }
  }
}

function overlayRouteKey(overlay: OverlayRoute): string {
  switch (overlay.kind) {
    case 'none':
    case 'cart':
    case 'shopCash':
      return overlay.kind;
    case 'product':
      return `product:${overlay.productId}`;
    case 'store':
    case 'shopPay':
      return `${overlay.kind}:${overlay.storeId}`;
    case 'order':
      return `order:${overlay.orderId}`;
    default: {
      const _exhaustive: never = overlay;
      return _exhaustive;
    }
  }
}

function Shell() {
  const { state, dispatch } = useShopStore();
  const [insets, setInsets] = useState<Insets>(() => safeAreaInsets());
  const overlay = currentOverlay(state.navigation);
  const shouldAnimateOverlay = overlay.kind !== 'none' && overlay.kind !== 'shopPay';
  const overlayKey = shouldAnimateOverlay ? overlayRouteKey(overlay) : undefined;
  const tabEnter = useEnterMotion('tabFade', state.navigation.activeTab);
  const overlayEnter = useEnterMotion('overlaySlideUp', overlayKey);
  const toastEnter = useEnterMotion('toastPop', state.toastMessage ?? '');
  const navRef = useRef(state.navigation);
  navRef.current = state.navigation;

  useEffect(() => {
    if (!state.toastMessage) return;
    const timer = setTimeout(() => dispatch({ type: 'clearToast' }), 2400);
    return () => clearTimeout(timer);
  }, [state.toastMessage, dispatch]);

  useEffect(() => {
    if (!Application.android) return;
    const onBackPressed = (args: AndroidActivityBackPressedEventData) => {
      const nav = navRef.current;
      if (nav.stack.length > 0) {
        args.cancel = true;
        dispatch({ type: 'popOverlay' });
      } else if (nav.activeTab !== 'home') {
        args.cancel = true;
        dispatch({ type: 'selectTab', tab: 'home' });
      }
    };
    Application.android.on(AndroidApplication.activityBackPressedEvent, onBackPressed);
    return () => {
      Application.android.off(AndroidApplication.activityBackPressedEvent, onBackPressed);
    };
  }, [dispatch]);

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: SHOP_COLORS.white }}
      iosOverflowSafeArea={true}
      androidOverflowEdge="ignore"
      onLoaded={({ object }) => {
        const page = object.page;
        if (page) {
          page.actionBarHidden = true;
          page.iosOverflowSafeArea = true;
          page.androidOverflowEdge = 'ignore';
        }
        configureAndroidStatusBar();
        setInsets(safeAreaInsets());
      }}
    >
      <div className="h-full w-full" onLoaded={tabEnter}>
        <ActiveTabView
          tab={state.navigation.activeTab}
          topInset={insets.top}
          bottomInset={insets.bottom}
        />
      </div>

      {overlay.kind === 'none' ? <FloatingTabBar bottomInset={insets.bottom} /> : null}

      {overlay.kind !== 'none' ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
          onLoaded={shouldAnimateOverlay ? overlayEnter : undefined}
        >
          <OverlayView overlay={overlay} topInset={insets.top} bottomInset={insets.bottom} />
        </div>
      ) : null}

      {state.toastMessage ? (
        <div
          className="flex flex-row items-center justify-center"
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            bottom: overlay.kind === 'none' ? Math.max(88, insets.bottom + 78) : Math.max(92, insets.bottom + 82),
          }}
        >
          <div
            className="flex flex-row items-center"
            style={{
              backgroundColor: SHOP_COLORS.ink,
              borderRadius: 999,
              paddingLeft: 14,
              paddingRight: 16,
              paddingTop: 10,
              paddingBottom: 10,
              gap: 8,
              boxShadow: SHOP_SHADOWS.dock,
            }}
            onLoaded={toastEnter}
            onClick={() => dispatch({ type: 'clearToast' })}
          >
            <Icon name="check" size={15} color="#A78BFA" />
            <span style={{ color: '#FFFFFF', fontSize: 13, fontWeight: 600 }}>
              {state.toastMessage}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function ShopShell() {
  return (
    <ShopStoreProvider>
      <Shell />
    </ShopStoreProvider>
  );
}
