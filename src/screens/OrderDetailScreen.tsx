import { useCallback, useEffect, useRef, useState } from 'react';
import type { View } from '@nativescript/core';
import { PRODUCTS_BY_ID, STORES_BY_ID } from '../data/catalog';
import {
  ORDER_STATUS_SEQUENCE,
  formatMoney,
  orderStatusLabel,
  type OrderId,
  type OrderLineItem,
  type OrderMilestoneStatus,
} from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon } from '../ui/Icons';
import {
  playOrderCelebration,
  playTapPop,
  usePressMotion,
  usePulseOnChange,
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

function resolveBuyAgainVariant(item: OrderLineItem): {
  readonly colorName: string;
  readonly size: string;
} {
  const product = PRODUCTS_BY_ID[item.productId];
  const [rawColor, rawSize] = item.variantLabel.split(' · ');
  if (!product) {
    return {
      colorName: rawColor?.trim() || 'Default',
      size: rawSize?.trim() || 'Standard',
    };
  }
  const matchedColor = product.colors.find((c) => c.name === rawColor?.trim());
  const matchedSize = product.sizes.find(
    (s) => s === rawSize?.trim() || (rawSize ? s.startsWith(rawSize.trim()) : false),
  );
  return {
    colorName: matchedColor?.name ?? product.colors[0].name,
    size: matchedSize ?? product.sizes[0],
  };
}

function MilestoneRow({
  index,
  stageTitle,
  detailLine,
  isCompleted,
  isLineActive,
  isLast,
  stepAccentColor,
}: {
  readonly index: number;
  readonly stageTitle: string;
  readonly detailLine: string;
  readonly isCompleted: boolean;
  readonly isLineActive: boolean;
  readonly isLast: boolean;
  readonly stepAccentColor: string;
}) {
  const rowEnter = useStaggerEnter(index, 'slideFromLeft', undefined, 50, 5);
  const circlePulse = usePulseOnChange(isCompleted ? 1 : 0, 'badge');

  return (
    <div
      className="flex flex-row"
      style={{ gap: 12, alignItems: 'stretch' }}
      onLoaded={rowEnter}
    >
      <div
        className="flex flex-col items-center"
        style={{ width: 24, flexShrink: 0 }}
      >
        <div
          className="flex items-center justify-center"
          style={{
            width: 24,
            height: 24,
            borderRadius: 999,
            backgroundColor: isCompleted ? stepAccentColor : SHOP_COLORS.white,
            borderWidth: isCompleted ? 0 : 2,
            borderColor: SHOP_COLORS.border,
            flexShrink: 0,
          }}
          onLoaded={circlePulse}
        >
          {isCompleted ? (
            <Icon name="check" size={13} color={SHOP_COLORS.white} />
          ) : (
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                backgroundColor: SHOP_COLORS.subtle,
              }}
            />
          )}
        </div>

        {!isLast ? (
          <div
            style={{
              width: 2,
              flexGrow: 1,
              minHeight: 20,
              marginTop: 4,
              marginBottom: 4,
              backgroundColor: isLineActive ? stepAccentColor : SHOP_COLORS.border,
            }}
          />
        ) : null}
      </div>

      <div
        className="flex flex-col"
        style={{
          flexGrow: 1,
          flexShrink: 1,
          paddingBottom: isLast ? 0 : 16,
          gap: 2,
        }}
      >
        <span
          style={{
            fontSize: 14,
            fontWeight: isCompleted ? 700 : 600,
            color: isCompleted ? SHOP_COLORS.ink : SHOP_COLORS.muted,
          }}
        >
          {stageTitle}
        </span>
        <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
          {detailLine}
        </span>
      </div>
    </div>
  );
}

function BuyAgainButton({ onBuyAgain }: { readonly onBuyAgain: () => void }) {
  const btnPress = usePressMotion(0.94);
  const btnRef = useRef<View | null>(null);

  return (
    <button
      style={{
        backgroundColor: SHOP_COLORS.surface,
        color: SHOP_COLORS.ink,
        borderRadius: 999,
        borderWidth: 0,
        paddingLeft: 12,
        paddingRight: 12,
        paddingTop: 8,
        paddingBottom: 8,
        fontSize: 12,
        fontWeight: 700,
        flexShrink: 0,
      }}
      onLoaded={(args) => {
        btnRef.current = args.object;
        btnPress(args);
      }}
      onClick={() => {
        playTapPop(btnRef.current);
        onBuyAgain();
      }}
    >
      Buy again
    </button>
  );
}

export function OrderDetailScreen({
  orderId,
  topInset,
  bottomInset,
}: {
  readonly orderId: OrderId;
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch } = useShopStore();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const order = state.orders.find((o) => o.id === orderId);
  const rootRef = useRef<View | null>(null);
  const prevStatusRef = useRef<{
    readonly id: OrderId;
    readonly status: OrderMilestoneStatus;
  } | null>(order ? { id: order.id, status: order.status } : null);
  const celebratedKeyRef = useRef<string | null>(null);
  const celebrationCleanupRef = useRef<(() => void) | undefined>(undefined);
  const statusPulse = usePulseOnChange(order?.status ?? '', 'status', 'medium');
  const backPress = usePressMotion(0.9);
  const simulatePress = usePressMotion(0.96);
  const copyPress = usePressMotion(0.94);
  const copyBtnRef = useRef<View | null>(null);
  const visitShopPress = usePressMotion(0.94);
  const visitShopRef = useRef<View | null>(null);

  const freshOrderId =
    order && order.status === 'ordered' && order.timeline[0]?.timestamp === 'Just now'
      ? order.id
      : null;

  const fireCelebration = useCallback((target: View | null, key: string) => {
    if (!target || celebratedKeyRef.current === key) {
      return;
    }
    celebratedKeyRef.current = key;
    celebrationCleanupRef.current?.();
    celebrationCleanupRef.current = playOrderCelebration(target);
  }, []);

  useEffect(() => {
    if (!order) {
      prevStatusRef.current = null;
      return;
    }
    const prev = prevStatusRef.current;
    const transitionedToDelivered =
      prev !== null &&
      prev.id === order.id &&
      prev.status !== 'delivered' &&
      order.status === 'delivered';
    prevStatusRef.current = { id: order.id, status: order.status };

    if (transitionedToDelivered) {
      fireCelebration(rootRef.current, `${order.id}:delivered`);
    } else if (freshOrderId) {
      fireCelebration(rootRef.current, `${freshOrderId}:ordered`);
    }
  }, [order, freshOrderId, fireCelebration]);

  useEffect(() => {
    return () => {
      celebrationCleanupRef.current?.();
      celebrationCleanupRef.current = undefined;
    };
  }, []);

  if (!order) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full w-full"
        style={{ backgroundColor: SHOP_COLORS.white, padding: 24, gap: 12 }}
      >
        <span style={{ fontSize: 18, fontWeight: 800, color: SHOP_COLORS.ink }}>
          Order not found
        </span>
        <button
          style={{
            backgroundColor: SHOP_COLORS.ink,
            color: SHOP_COLORS.white,
            borderRadius: 999,
            borderWidth: 0,
            paddingLeft: 18,
            paddingRight: 18,
            paddingTop: 10,
            paddingBottom: 10,
            fontSize: 13,
            fontWeight: 700,
          }}
          onClick={() => dispatch({ type: 'popOverlay' })}
        >
          Go back
        </button>
      </div>
    );
  }

  const store = STORES_BY_ID[order.storeId];
  const tone = ORDER_STATUS_TONES[order.status];
  const currentStageIndex = ORDER_STATUS_SEQUENCE.indexOf(order.status);
  const isDelivered = order.status === 'delivered';
  const stepAccentColor = isDelivered ? SHOP_COLORS.green : SHOP_COLORS.purple;

  return (
    <div
      className="flex flex-col h-full w-full"
      style={{ backgroundColor: SHOP_COLORS.white }}
      onLoaded={({ object }) => {
        rootRef.current = object;
        if (freshOrderId) {
          fireCelebration(object, `${freshOrderId}:ordered`);
        }
      }}
    >
      <scroll className="h-full w-full">
        <div
          className="flex flex-col"
          style={{ width: '100%', paddingBottom: bottomInset + 36 }}
        >
          <div className="relative" style={{ width: '100%', height: 210 }}>
            <RouteMapSvg progress={order.routeProgress} height={210} />

            <div
              className="flex items-center justify-center"
              style={{
                position: 'absolute',
                top: topInset + 10,
                left: 16,
                width: 38,
                height: 38,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                boxShadow: SHOP_SHADOWS.floatingBtn,
              }}
              onLoaded={backPress}
              onClick={() => dispatch({ type: 'popOverlay' })}
            >
              <Icon name="chevronLeft" size={20} color={SHOP_COLORS.ink} />
            </div>

            <div
              className="flex flex-row items-center"
              style={{
                position: 'absolute',
                top: topInset + 10,
                right: 16,
                height: 36,
                borderRadius: 999,
                paddingLeft: 12,
                paddingRight: 12,
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                boxShadow: SHOP_SHADOWS.floatingBtn,
                gap: 6,
              }}
            >
              <Icon name="truck" size={14} color={SHOP_COLORS.purple} />
              <span style={{ fontSize: 12, fontWeight: 700, color: SHOP_COLORS.ink }}>
                {order.carrier} · {order.orderNumber}
              </span>
            </div>

            <div
              className="flex flex-row items-center"
              style={{
                position: 'absolute',
                bottom: 12,
                left: 16,
                borderRadius: 999,
                paddingLeft: 12,
                paddingRight: 12,
                paddingTop: 6,
                paddingBottom: 6,
                backgroundColor: 'rgba(17, 17, 17, 0.84)',
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, color: SHOP_COLORS.white }}>
                {order.originCity} → {order.destinationCity}
              </span>
            </div>
          </div>

          <div className="flex flex-col" style={{ padding: 16, gap: 18 }}>
            <div className="flex flex-col" style={{ gap: 8 }} onLoaded={statusPulse}>
              <div className="flex flex-row items-center">
                <div
                  style={{
                    backgroundColor: tone.bg,
                    borderRadius: 999,
                    paddingLeft: 11,
                    paddingRight: 11,
                    paddingTop: 5,
                    paddingBottom: 5,
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 700, color: tone.fg }}>
                    {orderStatusLabel(order.status)}
                  </span>
                </div>
              </div>

              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: SHOP_COLORS.ink,
                  letterSpacing: -0.4,
                  lineHeight: '27px',
                }}
              >
                {order.etaHeadline}
              </span>

              <span style={{ fontSize: 14, color: SHOP_COLORS.inkSecondary }}>
                {order.etaSubtext}
              </span>

              {!isDelivered ? (
                <div className="flex flex-row items-center" style={{ marginTop: 4 }}>
                  <button
                    style={{
                      backgroundColor: SHOP_COLORS.purpleSoft,
                      color: SHOP_COLORS.purple,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: '#DDD4FE',
                      paddingLeft: 14,
                      paddingRight: 14,
                      paddingTop: 9,
                      paddingBottom: 9,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                    onLoaded={simulatePress}
                    onClick={() =>
                      dispatch({ type: 'advanceOrderStatus', orderId: order.id })
                    }
                  >
                    Simulate next tracking update
                  </button>
                </div>
              ) : null}
            </div>

            <div
              className="flex flex-col"
              style={{
                borderRadius: 18,
                backgroundColor: SHOP_COLORS.white,
                borderWidth: 1,
                borderColor: SHOP_COLORS.border,
                padding: 16,
                gap: 4,
              }}
            >
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: SHOP_COLORS.ink,
                  marginBottom: 10,
                }}
              >
                Shipment updates
              </span>

              {ORDER_STATUS_SEQUENCE.map((stage, idx) => {
                const isLast = idx === ORDER_STATUS_SEQUENCE.length - 1;
                const completed = idx <= currentStageIndex;
                const lineActive = idx < currentStageIndex;
                const timelineStep = order.timeline.find((t) => t.status === stage);
                const stageTitle = orderStatusLabel(stage);
                const detailLine = timelineStep
                  ? `${timelineStep.location} · ${timelineStep.timestamp}`
                  : completed
                    ? 'Completed'
                    : 'Pending';

                return (
                  <MilestoneRow
                    key={stage}
                    index={idx}
                    stageTitle={stageTitle}
                    detailLine={detailLine}
                    isCompleted={completed}
                    isLineActive={lineActive}
                    isLast={isLast}
                    stepAccentColor={stepAccentColor}
                  />
                );
              })}
            </div>

            <div
              className="flex flex-row items-center justify-between"
              style={{
                borderRadius: 18,
                backgroundColor: SHOP_COLORS.surface,
                padding: 14,
                gap: 12,
              }}
            >
              <div className="flex flex-col" style={{ flexGrow: 1, flexShrink: 1, gap: 3 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: SHOP_COLORS.muted }}>
                  {order.carrier} tracking number
                </span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: SHOP_COLORS.ink,
                    fontFamily: 'monospace',
                  }}
                >
                  {order.trackingNumber}
                </span>
              </div>

              <div
                className="flex flex-row items-center"
                style={{
                  backgroundColor: copied ? SHOP_COLORS.greenSoft : SHOP_COLORS.white,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: copied ? '#A7F3D0' : SHOP_COLORS.border,
                  paddingLeft: 12,
                  paddingRight: 12,
                  paddingTop: 7,
                  paddingBottom: 7,
                  gap: 5,
                  flexShrink: 0,
                }}
                onLoaded={(args) => {
                  copyBtnRef.current = args.object;
                  copyPress(args);
                }}
                onClick={() => {
                  playTapPop(copyBtnRef.current);
                  setCopied(true);
                }}
              >
                <Icon
                  name={copied ? 'check' : 'copy'}
                  size={13}
                  color={copied ? SHOP_COLORS.green : SHOP_COLORS.ink}
                />
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: copied ? SHOP_COLORS.green : SHOP_COLORS.ink,
                  }}
                >
                  {copied ? 'Copied' : 'Copy'}
                </span>
              </div>
            </div>

            <div className="flex flex-col" style={{ gap: 10 }}>
              <span style={{ fontSize: 15, fontWeight: 800, color: SHOP_COLORS.ink }}>
                Items in shipment ({order.items.length})
              </span>

              {order.items.map((item) => {
                const variant = resolveBuyAgainVariant(item);
                return (
                  <div
                    key={`${item.productId}-${item.variantLabel}`}
                    className="flex flex-row items-center justify-between"
                    style={{
                      borderRadius: 16,
                      backgroundColor: SHOP_COLORS.white,
                      borderWidth: 1,
                      borderColor: SHOP_COLORS.borderLight,
                      padding: 12,
                      gap: 10,
                      boxShadow: SHOP_SHADOWS.card,
                    }}
                  >
                    <div
                      className="flex flex-row items-center"
                      style={{ gap: 12, flexGrow: 1, flexShrink: 1 }}
                      onClick={() =>
                        dispatch({
                          type: 'pushOverlay',
                          route: { kind: 'product', productId: item.productId },
                        })
                      }
                    >
                      <div
                        style={{
                          width: 58,
                          height: 58,
                          borderRadius: 12,
                          backgroundColor: item.backdropHex,
                          overflow: 'hidden',
                          flexShrink: 0,
                        }}
                      >
                        <img
                          src={item.imageUrl}
                          style={{ width: 58, height: 58, objectFit: 'cover' }}
                        />
                      </div>

                      <div className="flex flex-col" style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: SHOP_COLORS.ink,
                            lineHeight: '18px',
                          }}
                        >
                          {item.title}
                        </span>
                        <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
                          {item.variantLabel}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: SHOP_COLORS.ink }}>
                          Qty {item.quantity} · {formatMoney(item.unitPriceCents)}
                        </span>
                      </div>
                    </div>

                    <BuyAgainButton
                      onBuyAgain={() =>
                        dispatch({
                          type: 'addToCart',
                          productId: item.productId,
                          colorName: variant.colorName,
                          size: variant.size,
                        })
                      }
                    />
                  </div>
                );
              })}
            </div>

            <div
              className="flex flex-col"
              style={{
                borderRadius: 18,
                backgroundColor: SHOP_COLORS.surface,
                padding: 16,
                gap: 12,
              }}
            >
              <div className="flex flex-row items-center justify-between">
                <span style={{ fontSize: 14, fontWeight: 600, color: SHOP_COLORS.inkSecondary }}>
                  Order total
                </span>
                <span style={{ fontSize: 16, fontWeight: 800, color: SHOP_COLORS.ink }}>
                  {formatMoney(order.totalCents)}
                </span>
              </div>

              <div className="flex flex-row items-center justify-between">
                <div className="flex flex-row items-center" style={{ gap: 6 }}>
                  <Icon name="sparkles" size={14} color={SHOP_COLORS.purple} />
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: SHOP_COLORS.inkSecondary,
                    }}
                  >
                    Shop Cash earned
                  </span>
                </div>
                <span style={{ fontSize: 14, fontWeight: 800, color: SHOP_COLORS.purple }}>
                  +{formatMoney(order.shopCashEarnedCents)}
                </span>
              </div>

              <button
                style={{
                  marginTop: 4,
                  width: '100%',
                  backgroundColor: SHOP_COLORS.ink,
                  color: SHOP_COLORS.white,
                  borderRadius: 999,
                  borderWidth: 0,
                  paddingTop: 13,
                  paddingBottom: 13,
                  fontSize: 14,
                  fontWeight: 700,
                }}
                onLoaded={(args) => {
                  visitShopRef.current = args.object;
                  visitShopPress(args);
                }}
                onClick={() => {
                  playTapPop(visitShopRef.current);
                  dispatch({
                    type: 'pushOverlay',
                    route: { kind: 'store', storeId: order.storeId },
                  });
                }}
              >
                Visit {store?.name ?? 'Store'}
              </button>
            </div>
          </div>
        </div>
      </scroll>
    </div>
  );
}
