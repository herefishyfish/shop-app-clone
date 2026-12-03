import { useEffect, useState } from 'react';
import { configureAndroidStatusBar, safeAreaInsets, type Insets } from '../platform/safe-area';
import { ShopStoreProvider, useShopStore } from '../state/shopStore';
import { FloatingTabBar } from './FloatingTabBar';
import { ShopWordmark } from './Icons';
import { SHOP_COLORS } from './theme';

function Shell() {
  const { state, dispatch } = useShopStore();
  const [insets, setInsets] = useState<Insets>(() => safeAreaInsets());

  useEffect(() => {
    if (!state.toastMessage) return;
    const timer = setTimeout(() => dispatch({ type: 'clearToast' }), 2400);
    return () => clearTimeout(timer);
  }, [state.toastMessage, dispatch]);

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: SHOP_COLORS.white }}
      iosOverflowSafeArea={true}
      androidOverflowEdge="ignore"
      onLoaded={({ object }) => {
        const page = (object as any).page;
        if (page) {
          page.actionBarHidden = true;
          page.iosOverflowSafeArea = true;
          page.androidOverflowEdge = 'ignore';
        }
        configureAndroidStatusBar();
        setInsets(safeAreaInsets());
      }}
    >
      <div
        className="flex flex-col items-center justify-center h-full w-full"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 84 }}
      >
        <ShopWordmark height={34} />
        <span style={{ color: SHOP_COLORS.muted, fontSize: 14, marginTop: 8 }}>
          Shop foundation ready
        </span>
      </div>

      <FloatingTabBar bottomInset={insets.bottom} />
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
