import { useRef, useState } from 'react';
import type { View } from '@nativescript/core';
import { CATEGORIES, INITIAL_OFFERS, PRODUCTS, STORES_BY_ID } from '../data/catalog';
import {
  formatMoney,
  orderStatusLabel,
  type CategoryId,
  type OfferId,
  type Order,
  type OrderMilestoneStatus,
  type Product,
  type Store,
} from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon, ShopWordmark } from '../ui/Icons';
import {
  playTapPop,
  useEnterMotion,
  usePressMotion,
  usePulseOnChange,
} from '../ui/motion';
import { ProductCard } from '../ui/ProductCard';
import { RouteMapSvg } from '../ui/RouteMapSvg';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

interface StatusBadgeStyle {
  readonly bg: string;
  readonly fg: string;
}

function statusBadgeStyle(status: OrderMilestoneStatus): StatusBadgeStyle {
  switch (status) {
    case 'out_for_delivery':
      return { bg: SHOP_COLORS.purple, fg: SHOP_COLORS.white };
    case 'in_transit':
      return { bg: SHOP_COLORS.purpleSoft, fg: SHOP_COLORS.purple };
    case 'packed':
      return { bg: SHOP_COLORS.amberSoft, fg: SHOP_COLORS.amber };
    case 'ordered':
      return { bg: SHOP_COLORS.surface, fg: SHOP_COLORS.ink };
    case 'delivered':
      return { bg: SHOP_COLORS.greenSoft, fg: SHOP_COLORS.green };
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

function selectHeroOrder(orders: readonly Order[]): Order | undefined {
  return orders.find((order) => order.status !== 'delivered') ?? orders[0];
}

function filterProductsByCategory(
  products: readonly Product[],
  category: CategoryId,
): readonly Product[] {
  if (category === 'all') {
    return products;
  }
  return products.filter((product) => product.category === category);
}

function formatCompactBoost(label: string): string {
  if (label.includes('Shop Cash')) {
    return label.replace(' Shop Cash', '');
  }
  const idx = label.indexOf(' $100+');
  return idx > 0 ? label.slice(0, idx) : label;
}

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

function DeliveryHeroCard({
  order,
  onOpenOrder,
  onOpenAllOrders,
}: {
  readonly order: Order;
  readonly onOpenOrder: () => void;
  readonly onOpenAllOrders: () => void;
}) {
  const store = STORES_BY_ID[order.storeId];
  const badge = statusBadgeStyle(order.status);
  const leadItem = order.items[0];
  const heroEnter = useEnterMotion('heroReveal');
  const heroPress = usePressMotion(0.98);

  return (
    <div className="flex flex-col" style={{ gap: 10 }}>
      <div
        className="flex flex-row items-center justify-between"
        style={{ paddingLeft: 16, paddingRight: 16 }}
      >
        <span
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: SHOP_COLORS.ink,
            letterSpacing: -0.3,
          }}
        >
          {order.status === 'delivered' ? 'Recent delivery' : 'Track your packages'}
        </span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: SHOP_COLORS.purple,
          }}
          onClick={onOpenAllOrders}
        >
          View all orders
        </span>
      </div>

      <div
        className="flex flex-col"
        style={{
          marginLeft: 16,
          marginRight: 16,
          borderRadius: 20,
          backgroundColor: SHOP_COLORS.white,
          borderWidth: 1,
          borderColor: SHOP_COLORS.border,
          boxShadow: SHOP_SHADOWS.card,
          overflow: 'hidden',
        }}
        onLoaded={(args) => {
          heroEnter(args);
          heroPress(args);
        }}
        onClick={onOpenOrder}
      >
        <div className="relative" style={{ width: '100%', height: 108 }}>
          <RouteMapSvg progress={order.routeProgress} height={108} compact={true} />

          <div
            className="flex flex-row items-center"
            style={{
              position: 'absolute',
              top: 10,
              left: 12,
              backgroundColor: badge.bg,
              borderRadius: 999,
              paddingLeft: 10,
              paddingRight: 10,
              paddingTop: 5,
              paddingBottom: 5,
              gap: 5,
              boxShadow: SHOP_SHADOWS.floatingBtn,
            }}
          >
            <Icon name="truck" size={12} color={badge.fg} />
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: badge.fg,
              }}
            >
              {orderStatusLabel(order.status)}
            </span>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 10,
              right: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.92)',
              borderRadius: 999,
              paddingLeft: 9,
              paddingRight: 9,
              paddingTop: 4,
              paddingBottom: 4,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: SHOP_COLORS.ink,
              }}
            >
              {`${order.carrier} · ${order.orderNumber}`}
            </span>
          </div>
        </div>

        <div className="flex flex-col" style={{ padding: 14, gap: 10 }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: SHOP_COLORS.muted,
              }}
            >
              {`${store?.name ?? 'Shop'} · ${order.carrier}`}
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: SHOP_COLORS.ink,
                letterSpacing: -0.3,
              }}
            >
              {order.etaHeadline}
            </span>
            <span
              style={{
                fontSize: 13,
                color: SHOP_COLORS.inkSecondary,
              }}
            >
              {order.etaSubtext}
            </span>
          </div>

          <div
            className="flex flex-row items-center"
            style={{
              backgroundColor: SHOP_COLORS.surface,
              borderRadius: 12,
              padding: 8,
              gap: 10,
            }}
          >
            <img
              src={leadItem.imageUrl}
              style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                backgroundColor: leadItem.backdropHex,
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <div
              className="flex flex-col"
              style={{
                flexGrow: 1,
                flexShrink: 1,
                minWidth: 0,
                gap: 2,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: SHOP_COLORS.ink,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {leadItem.title}
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: SHOP_COLORS.muted,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {order.items.length > 1
                  ? `${leadItem.variantLabel} · +${order.items.length - 1} more`
                  : leadItem.variantLabel}
              </span>
            </div>
            <Icon name="chevronRight" size={18} color={SHOP_COLORS.muted} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Primary discovery feed and active delivery overview for the Shop app.
 */
export function HomeScreen({
  topInset,
  bottomInset,
}: {
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch } = useShopStore();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const cashPulse = usePulseOnChange(state.shopCashBalanceCents, 'badge', 'light');
  const offerClaimRefs = useRef<Map<OfferId, View>>(new Map());

  const heroOrder = selectHeroOrder(state.orders);
  const followedStores: readonly Store[] = state.followedStoreIds
    .map((id) => STORES_BY_ID[id])
    .filter((store): store is Store => store !== undefined);
  const visibleProducts = filterProductsByCategory(PRODUCTS, selectedCategory);

  return (
    <div
      className="flex flex-col h-full w-full"
      style={{ backgroundColor: SHOP_COLORS.white }}
    >
      <div
        className="flex flex-row items-center justify-between"
        style={{
          paddingTop: topInset + 10,
          paddingLeft: 16,
          paddingRight: 16,
          paddingBottom: 10,
          backgroundColor: SHOP_COLORS.white,
          flexShrink: 0,
        }}
      >
        <ShopWordmark height={28} />

        <div
          className="flex flex-row items-center"
          style={{
            backgroundColor: SHOP_COLORS.purpleSoft,
            borderRadius: 999,
            paddingLeft: 12,
            paddingRight: 12,
            paddingTop: 7,
            paddingBottom: 7,
            gap: 6,
          }}
          onLoaded={cashPulse}
          onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'shopCash' } })}
        >
          <Icon name="sparkles" size={15} color={SHOP_COLORS.purple} />
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: SHOP_COLORS.purple,
            }}
          >
            {formatMoney(state.shopCashBalanceCents)}
          </span>
        </div>
      </div>

      <scroll
        style={{
          flexGrow: 1,
          flexShrink: 1,
          minHeight: 0,
          width: '100%',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <div
          className="flex flex-col"
          style={{
            width: '100%',
            paddingBottom: bottomInset + 100,
            gap: 22,
          }}
        >
          <div style={{ paddingLeft: 16, paddingRight: 16, paddingTop: 2 }}>
            <div
              className="flex flex-row items-center"
              style={{
                backgroundColor: SHOP_COLORS.surface,
                borderRadius: 999,
                paddingLeft: 16,
                paddingRight: 16,
                height: 46,
                gap: 10,
              }}
              onClick={() => dispatch({ type: 'selectTab', tab: 'search' })}
            >
              <Icon name="search" size={18} color={SHOP_COLORS.muted} />
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 500,
                  color: SHOP_COLORS.muted,
                }}
              >
                Search Shop
              </span>
            </div>
          </div>

          {heroOrder ? (
            <DeliveryHeroCard
              order={heroOrder}
              onOpenOrder={() =>
                dispatch({
                  type: 'pushOverlay',
                  route: { kind: 'order', orderId: heroOrder.id },
                })
              }
              onOpenAllOrders={() => dispatch({ type: 'selectTab', tab: 'orders' })}
            />
          ) : null}

          <div className="flex flex-col" style={{ gap: 12 }}>
            <div
              className="flex flex-row items-center justify-between"
              style={{ paddingLeft: 16, paddingRight: 16 }}
            >
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: SHOP_COLORS.ink,
                  letterSpacing: -0.3,
                }}
              >
                Shops you follow
              </span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: SHOP_COLORS.purple,
                }}
                onClick={() => dispatch({ type: 'selectTab', tab: 'search' })}
              >
                Discover
              </span>
            </div>

            {followedStores.length > 0 ? (
              <div
                className="flex flex-row"
                style={{
                  overflowX: 'auto',
                  paddingLeft: 16,
                  paddingRight: 16,
                  paddingTop: 2,
                  paddingBottom: 6,
                  gap: 14,
                  width: '100%',
                }}
              >
                {followedStores.map((store) => (
                  <div
                    key={store.id}
                    className="flex flex-col items-center"
                    style={{
                      width: 70,
                      flexShrink: 0,
                      gap: 8,
                    }}
                    onClick={() =>
                      dispatch({
                        type: 'pushOverlay',
                        route: { kind: 'store', storeId: store.id },
                      })
                    }
                  >
                    <div
                      className="relative flex items-center justify-center"
                      style={{
                        width: 62,
                        height: 62,
                        borderRadius: 999,
                        backgroundColor: store.avatarBgHex,
                        borderWidth: 2,
                        borderColor: SHOP_COLORS.borderLight,
                        boxShadow: SHOP_SHADOWS.card,
                      }}
                    >
                      <span
                        style={{
                          color: store.avatarTextHex,
                          fontSize: 17,
                          fontWeight: 800,
                          letterSpacing: -0.4,
                          marginBottom: store.shopCashBoostLabel ? 8 : 0,
                        }}
                      >
                        {store.initials}
                      </span>

                      {store.shopCashBoostLabel ? (
                        <div
                          style={{
                            position: 'absolute',
                            bottom: -7,
                            backgroundColor: SHOP_COLORS.purple,
                            borderRadius: 999,
                            paddingLeft: 6,
                            paddingRight: 6,
                            paddingTop: 2,
                            paddingBottom: 2,
                            borderWidth: 1.5,
                            borderColor: SHOP_COLORS.white,
                          }}
                        >
                          <span
                            style={{
                              color: SHOP_COLORS.white,
                              fontSize: 9,
                              fontWeight: 800,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {formatCompactBoost(store.shopCashBoostLabel)}
                          </span>
                        </div>
                      ) : store.verified ? (
                        <div
                          className="flex items-center justify-center"
                          style={{
                            position: 'absolute',
                            bottom: -1,
                            right: -1,
                            width: 20,
                            height: 20,
                            borderRadius: 999,
                            backgroundColor: SHOP_COLORS.white,
                          }}
                        >
                          <Icon name="verified" size={16} color={SHOP_COLORS.purple} />
                        </div>
                      ) : null}
                    </div>

                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: SHOP_COLORS.ink,
                        textAlign: 'center',
                        width: 70,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {store.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  marginLeft: 16,
                  marginRight: 16,
                  padding: 14,
                  borderRadius: 16,
                  backgroundColor: SHOP_COLORS.surface,
                }}
                onClick={() => dispatch({ type: 'selectTab', tab: 'search' })}
              >
                <span style={{ fontSize: 13, color: SHOP_COLORS.muted }}>
                  Follow brands in Search to see quick shortcuts and Shop Cash drops here.
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col" style={{ gap: 12 }}>
            <div
              className="flex flex-row items-center justify-between"
              style={{ paddingLeft: 16, paddingRight: 16 }}
            >
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: SHOP_COLORS.ink,
                  letterSpacing: -0.3,
                }}
              >
                Shop Cash offers
              </span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: SHOP_COLORS.purple,
                }}
                onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'shopCash' } })}
              >
                Wallet
              </span>
            </div>

            <div
              className="flex flex-row"
              style={{
                overflowX: 'auto',
                paddingLeft: 16,
                paddingRight: 16,
                gap: 12,
                width: '100%',
              }}
            >
              {INITIAL_OFFERS.map((offer) => {
                const isClaimed = state.claimedOfferIds.includes(offer.id);
                return (
                  <div
                    key={offer.id}
                    className="flex flex-col justify-between"
                    style={{
                      width: 268,
                      minHeight: 152,
                      flexShrink: 0,
                      borderRadius: 20,
                      padding: 16,
                      backgroundImage: `linear-gradient(135deg, ${offer.gradientStart}, ${offer.gradientEnd})`,
                      boxShadow: SHOP_SHADOWS.card,
                    }}
                    onClick={() =>
                      dispatch({
                        type: 'pushOverlay',
                        route: { kind: 'store', storeId: offer.storeId },
                      })
                    }
                  >
                    <div className="flex flex-col" style={{ gap: 8 }}>
                      <div
                        className="flex flex-row items-center justify-between"
                        style={{ gap: 8 }}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: 'rgba(255, 255, 255, 0.88)',
                            flexGrow: 1,
                            flexShrink: 1,
                            minWidth: 0,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {offer.subtitle}
                        </span>
                        <div
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                            borderRadius: 999,
                            paddingLeft: 8,
                            paddingRight: 8,
                            paddingTop: 3,
                            paddingBottom: 3,
                            flexShrink: 0,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: SHOP_COLORS.white,
                            }}
                          >
                            {offer.expiresLabel}
                          </span>
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize: 17,
                          fontWeight: 800,
                          color: SHOP_COLORS.white,
                          lineHeight: '22px',
                        }}
                      >
                        {offer.title}
                      </span>
                    </div>

                    <div
                      className="flex flex-row items-center justify-between"
                      style={{ marginTop: 14, gap: 8 }}
                    >
                      <div className="flex flex-row items-center" style={{ gap: 4 }}>
                        <Icon name="sparkles" size={14} color={SHOP_COLORS.white} />
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: 'rgba(255, 255, 255, 0.94)',
                          }}
                        >
                          {`+${formatMoney(offer.bonusCents)} boost`}
                        </span>
                      </div>

                      <button
                        style={{
                          backgroundColor: isClaimed
                            ? 'rgba(255, 255, 255, 0.22)'
                            : SHOP_COLORS.white,
                          color: isClaimed ? SHOP_COLORS.white : SHOP_COLORS.ink,
                          borderRadius: 999,
                          paddingLeft: 14,
                          paddingRight: 14,
                          paddingTop: 7,
                          paddingBottom: 7,
                          fontSize: 12,
                          fontWeight: 700,
                          borderWidth: isClaimed ? 1 : 0,
                          borderColor: 'rgba(255, 255, 255, 0.45)',
                          whiteSpace: 'nowrap',
                        }}
                        onLoaded={({ object }) => {
                          offerClaimRefs.current.set(offer.id, object);
                        }}
                        onClick={(e: unknown) => {
                          stopEventPropagation(e);
                          if (!isClaimed) {
                            playTapPop(offerClaimRefs.current.get(offer.id) ?? null, 'medium');
                            dispatch({ type: 'claimOffer', offerId: offer.id });
                          }
                        }}
                      >
                        {isClaimed ? 'Claimed' : 'Claim'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col" style={{ gap: 12 }}>
            <div
              className="flex flex-row"
              style={{
                overflowX: 'auto',
                paddingLeft: 16,
                paddingRight: 16,
                gap: 8,
                width: '100%',
              }}
            >
              {CATEGORIES.map((category) => {
                const selected = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    style={{
                      flexShrink: 0,
                      borderRadius: 999,
                      paddingLeft: 14,
                      paddingRight: 14,
                      paddingTop: 8,
                      paddingBottom: 8,
                      backgroundColor: selected ? SHOP_COLORS.ink : SHOP_COLORS.surface,
                      color: selected ? SHOP_COLORS.white : SHOP_COLORS.ink,
                      fontSize: 13,
                      fontWeight: selected ? 700 : 600,
                      borderWidth: 0,
                      whiteSpace: 'nowrap',
                    }}
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div
              className="flex flex-row items-center justify-between"
              style={{ paddingLeft: 16, paddingRight: 16 }}
            >
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: SHOP_COLORS.ink,
                  letterSpacing: -0.3,
                }}
              >
                Picked for you
              </span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: SHOP_COLORS.muted,
                }}
              >
                {`${visibleProducts.length} items`}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                paddingLeft: 16,
                paddingRight: 16,
                width: '100%',
              }}
            >
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </scroll>
    </div>
  );
}
