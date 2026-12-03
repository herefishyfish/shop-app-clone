import { useRef } from 'react';
import type { View } from '@nativescript/core';
import { STORES_BY_ID } from '../data/catalog';
import {
  formatMoney,
  orderStatusLabel,
  type Order,
  type OrderMilestoneStatus,
  type OrdersFilter,
} from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon } from '../ui/Icons';
import {
  playTapPop,
  useAmbientPulse,
  useEnterMotion,
  usePressMotion,
  useStaggerEnter,
} from '../ui/motion';
import { RouteMapSvg } from '../ui/RouteMapSvg';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

interface StatusTone {
  readonly bg: string;
  readonly fg: string;
}

const ORDER_STATUS_TONES: Readonly<Record<OrderMilestoneStatus, StatusTone>> = {
  ordered: { bg: SHOP_COLORS.surface, fg: SHOP_COLORS.inkSecondary },
  packed: { bg: SHOP_COLORS.purpleTint, fg: SHOP_COLORS.purpleDark },
  in_transit: { bg: SHOP_COLORS.amberSoft, fg: SHOP_COLORS.amber },
  out_for_delivery: { bg: SHOP_COLORS.purpleSoft, fg: SHOP_COLORS.purple },
  delivered: { bg: SHOP_COLORS.greenSoft, fg: SHOP_COLORS.green },
};

const FILTER_OPTIONS: readonly { readonly id: OrdersFilter; readonly label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'all', label: 'All' },
];

function filterOrders(orders: readonly Order[], filter: OrdersFilter): readonly Order[] {
  switch (filter) {
    case 'active':
      return orders.filter((order) => order.status !== 'delivered');
    case 'delivered':
      return orders.filter((order) => order.status === 'delivered');
    case 'all':
      return orders;
    default: {
      const _exhaustive: never = filter;
      return _exhaustive;
    }
  }
}

export function OrdersScreen({
  topInset,
  bottomInset,
}: {
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch, activeOrdersCount } = useShopStore();
  const filterBtnRefs = useRef<Map<OrdersFilter, View>>(new Map());
  const filteredOrders = filterOrders(state.orders, state.ordersFilter);
  const featuredActiveOrder =
    state.ordersFilter === 'delivered'
      ? undefined
      : state.orders.find((order) => order.status !== 'delivered');

  const subtitle =
    activeOrdersCount === 0
      ? 'No active shipments'
      : `${activeOrdersCount} active ${activeOrdersCount === 1 ? 'shipment' : 'shipments'}`;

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
          <div className="flex flex-row items-center justify-between" style={{ gap: 12 }}>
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
                Orders
              </span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: SHOP_COLORS.muted,
                }}
              >
                {subtitle}
              </span>
            </div>

            <div
              className="flex flex-row items-center"
              style={{
                backgroundColor: SHOP_COLORS.purpleSoft,
                borderRadius: 999,
                paddingLeft: 12,
                paddingRight: 12,
                paddingTop: 8,
                paddingBottom: 8,
                gap: 6,
                borderWidth: 1,
                borderColor: '#DFD5FF',
              }}
              onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'shopCash' } })}
            >
              <Icon name="sparkles" size={14} color={SHOP_COLORS.purple} />
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: SHOP_COLORS.purple,
                }}
              >
                {formatMoney(state.shopCashBalanceCents)} Shop Cash
              </span>
            </div>
          </div>

          <div className="flex flex-row items-center" style={{ gap: 8 }}>
            {FILTER_OPTIONS.map((option) => {
              const selected = state.ordersFilter === option.id;
              return (
                <button
                  key={option.id}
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
                    filterBtnRefs.current.set(option.id, object);
                  }}
                  onClick={() => {
                    playTapPop(filterBtnRefs.current.get(option.id) ?? null);
                    dispatch({ type: 'setOrdersFilter', filter: option.id });
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {featuredActiveOrder ? (
            <FeaturedShipmentCard
              order={featuredActiveOrder}
              onPress={() =>
                dispatch({
                  type: 'pushOverlay',
                  route: { kind: 'order', orderId: featuredActiveOrder.id },
                })
              }
            />
          ) : null}

          {filteredOrders.length === 0 ? (
            <EmptyOrdersCard
              filter={state.ordersFilter}
              onBrowseHome={() => dispatch({ type: 'selectTab', tab: 'home' })}
            />
          ) : (
            <div className="flex flex-col" style={{ gap: 12 }}>
              {filteredOrders.map((order, index) => (
                <OrderListCard
                  key={order.id}
                  order={order}
                  index={index}
                  filterKey={state.ordersFilter}
                  onPress={() =>
                    dispatch({
                      type: 'pushOverlay',
                      route: { kind: 'order', orderId: order.id },
                    })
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

function FeaturedShipmentCard({
  order,
  onPress,
}: {
  readonly order: Order;
  readonly onPress: () => void;
}) {
  const store = STORES_BY_ID[order.storeId];
  const tone = ORDER_STATUS_TONES[order.status];
  const cardEnter = useEnterMotion('heroReveal');
  const cardPress = usePressMotion(0.98);
  const liveDotPulse = useAmbientPulse(true, 1.4);

  return (
    <div
      className="flex flex-col"
      style={{
        borderRadius: 20,
        backgroundColor: SHOP_COLORS.white,
        borderWidth: 1,
        borderColor: SHOP_COLORS.border,
        overflow: 'hidden',
        boxShadow: SHOP_SHADOWS.card,
      }}
      onLoaded={(args) => {
        cardEnter(args);
        cardPress(args);
      }}
      onClick={onPress}
    >
      <div className="relative" style={{ width: '100%', height: 116 }}>
        <RouteMapSvg progress={order.routeProgress} height={116} compact />

        <div
          className="flex flex-row items-center"
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            backgroundColor: tone.bg,
            borderRadius: 999,
            paddingLeft: 10,
            paddingRight: 10,
            paddingTop: 4,
            paddingBottom: 4,
            gap: 5,
            boxShadow: SHOP_SHADOWS.floatingBtn,
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: 999,
              backgroundColor: tone.fg,
            }}
            onLoaded={liveDotPulse}
          />
          <span style={{ fontSize: 11, fontWeight: 700, color: tone.fg }}>
            {orderStatusLabel(order.status)}
          </span>
        </div>

        <div
          className="flex flex-row items-center"
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            borderRadius: 999,
            paddingLeft: 10,
            paddingRight: 10,
            paddingTop: 4,
            paddingBottom: 4,
            gap: 5,
            boxShadow: SHOP_SHADOWS.floatingBtn,
          }}
        >
          <Icon name="truck" size={13} color={SHOP_COLORS.purple} />
          <span style={{ fontSize: 11, fontWeight: 700, color: SHOP_COLORS.ink }}>
            {order.carrier} · {order.orderNumber}
          </span>
        </div>
      </div>

      <div
        className="flex flex-row items-center justify-between"
        style={{ padding: 14, gap: 10 }}
      >
        <div className="flex flex-col" style={{ flexGrow: 1, flexShrink: 1, gap: 3 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: SHOP_COLORS.muted }}>
            {store?.name ?? 'Shop'} · {order.originCity} → {order.destinationCity}
          </span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: SHOP_COLORS.ink,
              lineHeight: '20px',
            }}
          >
            {order.etaHeadline}
          </span>
          <span style={{ fontSize: 12, color: SHOP_COLORS.inkSecondary }}>
            {order.etaSubtext}
          </span>
        </div>

        <div
          className="flex items-center justify-center"
          style={{
            width: 32,
            height: 32,
            borderRadius: 999,
            backgroundColor: SHOP_COLORS.surface,
            flexShrink: 0,
          }}
        >
          <Icon name="chevronRight" size={16} color={SHOP_COLORS.ink} />
        </div>
      </div>
    </div>
  );
}

function OrderListCard({
  order,
  index,
  filterKey,
  onPress,
}: {
  readonly order: Order;
  readonly index: number;
  readonly filterKey: OrdersFilter;
  readonly onPress: () => void;
}) {
  const store = STORES_BY_ID[order.storeId];
  const tone = ORDER_STATUS_TONES[order.status];
  const leadItem = order.items[0];
  const extraCount = order.items.length - 1;
  const cardEnter = useStaggerEnter(index, 'cardRise', filterKey, 55, 6);
  const cardPress = usePressMotion(0.98);

  return (
    <div
      className="flex flex-col"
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
        cardEnter(args);
        cardPress(args);
      }}
      onClick={onPress}
    >
      <div className="flex flex-row items-center justify-between" style={{ gap: 10 }}>
        <div className="flex flex-row items-center" style={{ gap: 10, flexShrink: 1 }}>
          <div
            className="flex items-center justify-center"
            style={{
              width: 34,
              height: 34,
              borderRadius: 999,
              backgroundColor: store?.avatarBgHex ?? SHOP_COLORS.ink,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: store?.avatarTextHex ?? SHOP_COLORS.white,
              }}
            >
              {store?.initials ?? 'SH'}
            </span>
          </div>

          <div className="flex flex-col" style={{ gap: 1 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: SHOP_COLORS.ink }}>
              {store?.name ?? 'Shop'}
            </span>
            <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
              {order.orderNumber} · {order.carrier}
            </span>
          </div>
        </div>

        <div
          style={{
            backgroundColor: tone.bg,
            borderRadius: 999,
            paddingLeft: 10,
            paddingRight: 10,
            paddingTop: 5,
            paddingBottom: 5,
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: tone.fg }}>
            {orderStatusLabel(order.status)}
          </span>
        </div>
      </div>

      <div className="flex flex-col" style={{ gap: 2 }}>
        <span
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: SHOP_COLORS.ink,
            lineHeight: '21px',
          }}
        >
          {order.etaHeadline}
        </span>
        <span style={{ fontSize: 13, color: SHOP_COLORS.muted }}>{order.etaSubtext}</span>
      </div>

      <div
        className="flex flex-row items-center justify-between"
        style={{
          backgroundColor: SHOP_COLORS.surface,
          borderRadius: 14,
          padding: 10,
          gap: 10,
        }}
      >
        <div className="flex flex-row items-center" style={{ gap: 10, flexGrow: 1, flexShrink: 1 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 10,
              backgroundColor: leadItem.backdropHex,
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <img
              src={leadItem.imageUrl}
              style={{ width: 48, height: 48, objectFit: 'cover' }}
            />
          </div>

          <div className="flex flex-col" style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: SHOP_COLORS.ink,
                lineHeight: '17px',
              }}
            >
              {leadItem.title}
            </span>
            <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
              {leadItem.variantLabel}
              {extraCount > 0 ? ` + ${extraCount} more` : ''}
            </span>
          </div>
        </div>

        <Icon name="chevronRight" size={18} color={SHOP_COLORS.subtle} />
      </div>
    </div>
  );
}

function EmptyOrdersCard({
  filter,
  onBrowseHome,
}: {
  readonly filter: OrdersFilter;
  readonly onBrowseHome: () => void;
}) {
  const heading =
    filter === 'delivered'
      ? 'No delivered orders yet'
      : filter === 'active'
        ? 'No active shipments'
        : 'No orders yet';

  const body =
    filter === 'delivered'
      ? 'Orders marked as delivered will appear here for easy reorders.'
      : 'Track packages from your favorite shops automatically in one place.';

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
        <Icon name="orders" size={24} color={SHOP_COLORS.purple} />
      </div>
      <span
        className="text-center"
        style={{
          fontSize: 17,
          fontWeight: 800,
          color: SHOP_COLORS.ink,
        }}
      >
        {heading}
      </span>
      <span
        className="text-center"
        style={{
          fontSize: 13,
          color: SHOP_COLORS.muted,
          lineHeight: '18px',
        }}
      >
        {body}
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
        onClick={onBrowseHome}
      >
        Browse Home
      </button>
    </div>
  );
}
