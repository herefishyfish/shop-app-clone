import { useRef } from 'react';
import type { View } from '@nativescript/core';
import type { TabId } from '../model/navigation';
import { useShopStore } from '../state/shopStore';
import { Icon, type IconName } from './Icons';
import {
  playIconHop,
  playTapPop,
  useAmbientPulse,
  useEnterMotion,
  usePressMotion,
  usePulseOnChange,
} from './motion';
import { SHOP_COLORS, SHOP_SHADOWS } from './theme';

interface TabItem {
  readonly id: TabId;
  readonly label: string;
  readonly icon: IconName;
  readonly activeIcon: IconName;
}

const TABS: readonly TabItem[] = [
  { id: 'home', label: 'Home', icon: 'home', activeIcon: 'homeFilled' },
  { id: 'search', label: 'Search', icon: 'search', activeIcon: 'search' },
  { id: 'orders', label: 'Orders', icon: 'orders', activeIcon: 'ordersFilled' },
  { id: 'saved', label: 'Saved', icon: 'heart', activeIcon: 'heartFilled' },
];

function TabPill({
  tab,
  selected,
  showBadge,
  onSelect,
}: {
  readonly tab: TabItem;
  readonly selected: boolean;
  readonly showBadge: boolean;
  readonly onSelect: () => void;
}) {
  const pillRef = useRef<View | null>(null);
  const iconRef = useRef<View | null>(null);
  const pillPress = usePressMotion(0.93);
  const dotPulse = useAmbientPulse(showBadge, 1.38);

  return (
    <div
      className="flex flex-col items-center justify-center relative"
      style={{
        height: 46,
        minWidth: 56,
        borderRadius: 999,
        paddingLeft: 12,
        paddingRight: 12,
        backgroundColor: selected ? SHOP_COLORS.purpleSoft : 'transparent',
        gap: 2,
      }}
      onLoaded={(args) => {
        pillRef.current = args.object;
        pillPress(args);
      }}
      onClick={() => {
        playTapPop(pillRef.current);
        playIconHop(iconRef.current);
        onSelect();
      }}
    >
      <div
        className="flex items-center justify-center"
        onLoaded={({ object }) => {
          iconRef.current = object;
        }}
      >
        <Icon
          name={selected ? tab.activeIcon : tab.icon}
          size={21}
          color={selected ? SHOP_COLORS.purple : SHOP_COLORS.muted}
        />
      </div>
      <span
        style={{
          fontSize: 10,
          fontWeight: selected ? 700 : 600,
          color: selected ? SHOP_COLORS.purple : SHOP_COLORS.muted,
        }}
      >
        {tab.label}
      </span>
      {showBadge ? (
        <div
          style={{
            position: 'absolute',
            top: 6,
            right: 12,
            width: 8,
            height: 8,
            borderRadius: 999,
            backgroundColor: SHOP_COLORS.purple,
            borderWidth: 1.5,
            borderColor: '#FFFFFF',
          }}
          onLoaded={dotPulse}
        />
      ) : null}
    </div>
  );
}

export function FloatingTabBar({ bottomInset }: { readonly bottomInset: number }) {
  const { state, dispatch, totalCartCount, activeOrdersCount } = useShopStore();
  const activeTab = state.navigation.activeTab;
  const dockEnter = useEnterMotion('cardRise', undefined, 60);
  const cartPress = usePressMotion(0.92);
  const badgePulse = usePulseOnChange(totalCartCount, 'badge', 'light');

  return (
    <div
      className="flex flex-row items-center justify-center"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: Math.max(12, bottomInset + 6),
        gap: 10,
      }}
      onLoaded={dockEnter}
    >
      <div
        className="flex flex-row items-center"
        style={{
          flexGrow: 1,
          height: 60,
          borderRadius: 999,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderWidth: 1,
          borderColor: SHOP_COLORS.border,
          paddingLeft: 8,
          paddingRight: 8,
          justifyContent: 'space-around',
          boxShadow: SHOP_SHADOWS.dock,
        }}
      >
        {TABS.map((tab) => (
          <TabPill
            key={tab.id}
            tab={tab}
            selected={activeTab === tab.id}
            showBadge={tab.id === 'orders' && activeOrdersCount > 0}
            onSelect={() => dispatch({ type: 'selectTab', tab: tab.id })}
          />
        ))}
      </div>

      <div
        className="flex items-center justify-center relative"
        style={{
          width: 60,
          height: 60,
          borderRadius: 999,
          backgroundColor: SHOP_COLORS.ink,
          boxShadow: SHOP_SHADOWS.dock,
          flexShrink: 0,
        }}
        onLoaded={cartPress}
        onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'cart' } })}
      >
        <Icon name="cart" size={22} color="#FFFFFF" />
        {totalCartCount > 0 ? (
          <div
            className="flex items-center justify-center"
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              minWidth: 19,
              height: 19,
              borderRadius: 999,
              backgroundColor: SHOP_COLORS.purple,
              paddingLeft: 4,
              paddingRight: 4,
              borderWidth: 1.5,
              borderColor: SHOP_COLORS.ink,
            }}
            onLoaded={badgePulse}
          >
            <span style={{ color: '#FFFFFF', fontSize: 10, fontWeight: 800 }}>
              {totalCartCount}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
