import { useRef, useState } from 'react';
import type { View } from '@nativescript/core';
import { PRODUCTS_BY_ID, STORES_BY_ID } from '../data/catalog';
import type { Product, Store } from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon } from '../ui/Icons';
import { playTapPop, usePressMotion, useStaggerEnter } from '../ui/motion';
import { ProductCard } from '../ui/ProductCard';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

type SavedSubTab = 'products' | 'shops';

function stopEventPropagation(event: unknown): void {
  if (
    typeof event === 'object' &&
    event !== null &&
    'stopPropagation' in event &&
    typeof event.stopPropagation === 'function'
  ) {
    event.stopPropagation();
  }
}

export function SavedScreen({
  topInset,
  bottomInset,
}: {
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch } = useShopStore();
  const [activeTab, setActiveTab] = useState<SavedSubTab>('products');
  const tabBtnRefs = useRef<Map<SavedSubTab, View>>(new Map());

  const savedProducts = state.savedProductIds
    .map((id) => PRODUCTS_BY_ID[id])
    .filter((product): product is Product => product !== undefined);

  const followedStores = state.followedStoreIds
    .map((id) => STORES_BY_ID[id])
    .filter((store): store is Store => store !== undefined);

  const totalSavedCount = savedProducts.length + followedStores.length;
  const tabs: readonly { readonly id: SavedSubTab; readonly label: string; readonly count: number }[] = [
    { id: 'products', label: 'Products', count: savedProducts.length },
    { id: 'shops', label: 'Shops', count: followedStores.length },
  ];

  return (
    <div className="flex flex-col h-full w-full" style={{ backgroundColor: SHOP_COLORS.white }}>
      <scroll className="h-full w-full">
        <div
          className="flex flex-col"
          style={{
            width: '100%',
            paddingTop: topInset + 12,
            paddingBottom: bottomInset + 100,
            paddingLeft: 16,
            paddingRight: 16,
            gap: 16,
          }}
        >
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: SHOP_COLORS.ink,
                letterSpacing: -0.5,
                lineHeight: '30px',
              }}
            >
              Saved
            </span>
            <span style={{ fontSize: 13, fontWeight: 500, color: SHOP_COLORS.muted }}>
              {totalSavedCount} saved {totalSavedCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="flex flex-row items-center" style={{ gap: 8 }}>
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  style={{
                    backgroundColor: selected ? SHOP_COLORS.ink : SHOP_COLORS.surface,
                    color: selected ? SHOP_COLORS.white : SHOP_COLORS.inkSecondary,
                    borderRadius: 999,
                    borderWidth: 0,
                    paddingLeft: 16,
                    paddingRight: 16,
                    paddingTop: 8,
                    paddingBottom: 8,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                  onLoaded={({ object }) => {
                    tabBtnRefs.current.set(tab.id, object);
                  }}
                  onClick={() => {
                    playTapPop(tabBtnRefs.current.get(tab.id) ?? null);
                    setActiveTab(tab.id);
                  }}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          {activeTab === 'products' ? (
            savedProducts.length === 0 ? (
              <EmptySavedCard
                icon="heart"
                title="No saved products yet"
                description="Tap the heart on any item while browsing to save it here for later."
                onExplore={() => dispatch({ type: 'selectTab', tab: 'search' })}
              />
            ) : (
              <div
                key="saved-products-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  rowGap: 12,
                  columnGap: 12,
                }}
              >
                {savedProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    compact
                    staggerIndex={index}
                    staggerKey="saved-products"
                  />
                ))}
              </div>
            )
          ) : followedStores.length === 0 ? (
            <EmptySavedCard
              icon="sparkles"
              title="No followed shops yet"
              description="Follow brands you love to get Shop Cash boosts and curated drops."
              onExplore={() => dispatch({ type: 'selectTab', tab: 'search' })}
            />
          ) : (
            <div key="saved-shops-list" className="flex flex-col" style={{ gap: 12 }}>
              {followedStores.map((store, index) => (
                <SavedShopRow
                  key={store.id}
                  store={store}
                  index={index}
                  onVisit={() =>
                    dispatch({
                      type: 'pushOverlay',
                      route: { kind: 'store', storeId: store.id },
                    })
                  }
                  onToggleFollow={() =>
                    dispatch({ type: 'toggleFollowStore', storeId: store.id })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </scroll>
    </div>
  );
}

function SavedShopRow({
  store,
  index,
  onVisit,
  onToggleFollow,
}: {
  readonly store: Store;
  readonly index: number;
  readonly onVisit: () => void;
  readonly onToggleFollow: () => void;
}) {
  const rowEnter = useStaggerEnter(index, 'cardRise', 'saved-shops', 55, 6);
  const rowPress = usePressMotion(0.98);
  const followBtnRef = useRef<View | null>(null);

  return (
    <div
      className="flex flex-row items-center justify-between"
      style={{
        borderRadius: 18,
        backgroundColor: SHOP_COLORS.white,
        borderWidth: 1,
        borderColor: SHOP_COLORS.borderLight,
        padding: 14,
        gap: 12,
        boxShadow: SHOP_SHADOWS.card,
      }}
      onLoaded={(args) => {
        rowEnter(args);
        rowPress(args);
      }}
      onClick={onVisit}
    >
      <div
        className="flex flex-row items-center"
        style={{ gap: 12, flexGrow: 1, flexShrink: 1 }}
      >
        <div
          className="flex items-center justify-center"
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            backgroundColor: store.avatarBgHex,
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: store.avatarTextHex,
            }}
          >
            {store.initials}
          </span>
        </div>

        <div className="flex flex-col" style={{ flexGrow: 1, flexShrink: 1, gap: 3 }}>
          <div className="flex flex-row items-center" style={{ gap: 5 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: SHOP_COLORS.ink }}>
              {store.name}
            </span>
            {store.verified ? (
              <Icon name="verified" size={14} color={SHOP_COLORS.purple} />
            ) : null}
          </div>

          <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
            {store.rating.toFixed(1)} ★ · {store.reviewCountLabel} reviews
          </span>

          {store.shopCashBoostLabel ? (
            <div className="flex flex-row items-center" style={{ marginTop: 2 }}>
              <div
                style={{
                  backgroundColor: SHOP_COLORS.purpleSoft,
                  borderRadius: 999,
                  paddingLeft: 8,
                  paddingRight: 8,
                  paddingTop: 3,
                  paddingBottom: 3,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: SHOP_COLORS.purple,
                  }}
                >
                  {store.shopCashBoostLabel}
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <button
        style={{
          backgroundColor: SHOP_COLORS.surface,
          color: SHOP_COLORS.ink,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: SHOP_COLORS.border,
          paddingLeft: 12,
          paddingRight: 12,
          paddingTop: 7,
          paddingBottom: 7,
          fontSize: 12,
          fontWeight: 700,
          flexShrink: 0,
        }}
        onLoaded={({ object }) => {
          followBtnRef.current = object;
        }}
        onClick={(e: unknown) => {
          stopEventPropagation(e);
          playTapPop(followBtnRef.current);
          onToggleFollow();
        }}
      >
        Following
      </button>
    </div>
  );
}

function EmptySavedCard({
  icon,
  title,
  description,
  onExplore,
}: {
  readonly icon: 'heart' | 'sparkles';
  readonly title: string;
  readonly description: string;
  readonly onExplore: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center"
      style={{
        backgroundColor: SHOP_COLORS.surface,
        borderRadius: 22,
        padding: 28,
        marginTop: 8,
        gap: 10,
      }}
    >
      <div
        className="flex items-center justify-center"
        style={{
          width: 54,
          height: 54,
          borderRadius: 999,
          backgroundColor: SHOP_COLORS.purpleSoft,
        }}
      >
        <Icon name={icon} size={24} color={SHOP_COLORS.purple} />
      </div>
      <span
        className="text-center"
        style={{
          fontSize: 17,
          fontWeight: 800,
          color: SHOP_COLORS.ink,
        }}
      >
        {title}
      </span>
      <span
        className="text-center"
        style={{
          fontSize: 13,
          color: SHOP_COLORS.muted,
          lineHeight: '18px',
        }}
      >
        {description}
      </span>
      <button
        style={{
          marginTop: 6,
          backgroundColor: SHOP_COLORS.purple,
          color: SHOP_COLORS.white,
          borderRadius: 999,
          borderWidth: 0,
          paddingLeft: 20,
          paddingRight: 20,
          paddingTop: 10,
          paddingBottom: 10,
          fontSize: 13,
          fontWeight: 700,
        }}
        onClick={onExplore}
      >
        Explore Shop
      </button>
    </div>
  );
}
