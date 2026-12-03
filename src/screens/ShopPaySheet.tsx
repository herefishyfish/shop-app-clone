import { useRef, useState } from 'react';
import type { View } from '@nativescript/core';
import { PRODUCTS_BY_ID, STORES_BY_ID } from '../data/catalog';
import {
  formatMoney,
  type PaymentPlan,
  type Product,
  type ShippingSpeed,
  type StoreId,
} from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon, ShopPayBadge } from '../ui/Icons';
import {
  playTapPop,
  triggerHaptic,
  usePressMotion,
  usePulseOnChange,
  useSheetDragDismiss,
  useSpringSlideX,
} from '../ui/motion';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

interface CheckoutLine {
  readonly key: string;
  readonly product: Product;
  readonly colorName: string;
  readonly size: string;
  readonly quantity: number;
  readonly lineTotalCents: number;
}

interface ShippingOption {
  readonly speed: ShippingSpeed;
  readonly label: string;
  readonly eta: string;
  readonly priceLabel: string;
}

interface PaymentOption {
  readonly id: PaymentPlan;
  readonly title: string;
  readonly subtitle: string;
}

const SHIPPING_OPTIONS: readonly ShippingOption[] = [
  { speed: 'standard', label: 'Standard', eta: '3-5 days', priceLabel: 'Free' },
  { speed: 'express', label: 'Express', eta: '2 days', priceLabel: '$9.99' },
];

function ShippingOptionCard({
  option,
  selected,
  onSelect,
}: {
  readonly option: ShippingOption;
  readonly selected: boolean;
  readonly onSelect: () => void;
}) {
  const cardRef = useRef<View | null>(null);
  const cardPress = usePressMotion(0.98);

  return (
    <div
      className="flex flex-col"
      style={{
        flexGrow: 1,
        flexBasis: 0,
        borderRadius: 14,
        padding: 12,
        borderWidth: 1.5,
        backgroundColor: selected ? SHOP_COLORS.purpleTint : SHOP_COLORS.white,
        borderColor: selected ? SHOP_COLORS.purple : SHOP_COLORS.border,
        gap: 2,
      }}
      onLoaded={(args) => {
        cardRef.current = args.object;
        cardPress(args);
      }}
      onClick={() => {
        playTapPop(cardRef.current);
        onSelect();
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: selected ? SHOP_COLORS.purple : SHOP_COLORS.ink,
        }}
      >
        {`${option.label} · ${option.priceLabel}`}
      </span>
      <span style={{ fontSize: 11, color: SHOP_COLORS.muted }}>
        {`(${option.eta})`}
      </span>
    </div>
  );
}

function PaymentPlanRow({
  option,
  selected,
  onSelect,
}: {
  readonly option: PaymentOption;
  readonly selected: boolean;
  readonly onSelect: () => void;
}) {
  const rowRef = useRef<View | null>(null);
  const rowPress = usePressMotion(0.98);

  return (
    <div
      className="flex flex-row items-center justify-between"
      style={{
        borderRadius: 14,
        padding: 12,
        borderWidth: 1.5,
        backgroundColor: selected ? SHOP_COLORS.purpleTint : SHOP_COLORS.white,
        borderColor: selected ? SHOP_COLORS.purple : SHOP_COLORS.border,
        gap: 12,
      }}
      onLoaded={(args) => {
        rowRef.current = args.object;
        rowPress(args);
      }}
      onClick={() => {
        playTapPop(rowRef.current);
        onSelect();
      }}
    >
      <div className="flex flex-row items-center" style={{ gap: 10, flexShrink: 1 }}>
        <div
          className="flex items-center justify-center"
          style={{
            width: 20,
            height: 20,
            borderRadius: 999,
            borderWidth: 2,
            borderColor: selected ? SHOP_COLORS.purple : SHOP_COLORS.subtle,
            backgroundColor: SHOP_COLORS.white,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 999,
              backgroundColor: selected ? SHOP_COLORS.purple : 'transparent',
            }}
          />
        </div>

        <div className="flex flex-col" style={{ flexShrink: 1, gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: SHOP_COLORS.ink }}>
            {option.title}
          </span>
          <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
            {option.subtitle}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ShopPaySheet({
  storeId,
  topInset,
  bottomInset,
}: {
  readonly storeId: StoreId;
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch } = useShopStore();
  const [itemsExpanded, setItemsExpanded] = useState(true);
  const { onSheetLoaded, onHandleLoaded, onBackdropLoaded } = useSheetDragDismiss({
    onDismiss: () => dispatch({ type: 'popOverlay' }),
  });
  const closePress = usePressMotion(0.9);
  const payPress = usePressMotion(0.97);

  const store = STORES_BY_ID[storeId];
  const storeItems = state.cartItems.filter((item) => item.storeId === storeId);

  const lines: CheckoutLine[] = [];
  let subtotalCents = 0;
  let earnedCents = 0;
  let totalUnits = 0;

  for (const item of storeItems) {
    const product = PRODUCTS_BY_ID[item.productId];
    if (!product) continue;
    const lineTotalCents = product.priceCents * item.quantity;
    subtotalCents += lineTotalCents;
    earnedCents += Math.round(lineTotalCents * 0.01 * product.shopCashMultiplier);
    totalUnits += item.quantity;
    lines.push({
      key: item.key,
      product,
      colorName: item.colorName,
      size: item.size,
      quantity: item.quantity,
      lineTotalCents,
    });
  }

  const shippingCents = state.shippingSpeed === 'express' ? 999 : 0;
  const shopCashEnabled = state.applyShopCash && state.shopCashBalanceCents > 0;
  const redeemedCents = shopCashEnabled
    ? Math.min(state.shopCashBalanceCents, subtotalCents)
    : 0;
  const taxCents = Math.round((subtotalCents - redeemedCents) * 0.085);
  const totalCents = Math.max(0, subtotalCents - redeemedCents + shippingCents + taxCents);
  const installmentCents = Math.ceil(totalCents / 4);
  const thumbSlideX = useSpringSlideX(shopCashEnabled ? 20 : 0);
  const totalPulse = usePulseOnChange(totalCents, 'price');

  const paymentOptions: readonly PaymentOption[] = [
    {
      id: 'card',
      title: 'Visa •••• 4242',
      subtitle: 'Default Shop Pay card',
    },
    {
      id: 'installments',
      title: 'Shop Pay Installments',
      subtitle: `4 interest-free payments of ${formatMoney(installmentCents)}`,
    },
    {
      id: 'google_pay',
      title: 'Google Pay',
      subtitle: 'Fast checkout on Android',
    },
  ];

  const sheetHeight = topInset > 40 ? '86%' : '88%';

  return (
    <div className="relative h-full w-full">
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(17, 17, 17, 0.55)',
        }}
        onLoaded={onBackdropLoaded}
        onClick={() => dispatch({ type: 'popOverlay' })}
      />

      <div
        className="flex flex-col"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: sheetHeight,
          backgroundColor: SHOP_COLORS.white,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          boxShadow: SHOP_SHADOWS.sheet,
          overflow: 'hidden',
        }}
        onLoaded={onSheetLoaded}
      >
        <div
          className="flex flex-col"
          style={{
            paddingTop: 10,
            paddingBottom: 14,
            paddingLeft: 18,
            paddingRight: 18,
            borderBottomWidth: 1,
            borderBottomColor: SHOP_COLORS.borderLight,
            flexShrink: 0,
            gap: 10,
          }}
          onLoaded={onHandleLoaded}
        >
          <div className="flex items-center justify-center" style={{ width: '100%' }}>
            <div
              style={{
                width: 38,
                height: 4,
                borderRadius: 999,
                backgroundColor: SHOP_COLORS.border,
              }}
            />
          </div>

          <div className="flex flex-row items-center justify-between">
            <div className="flex flex-row items-center" style={{ gap: 10 }}>
              <div
                className="flex items-center justify-center"
                style={{
                  backgroundColor: SHOP_COLORS.purple,
                  borderRadius: 999,
                  paddingLeft: 12,
                  paddingRight: 12,
                  paddingTop: 5,
                  paddingBottom: 5,
                }}
              >
                <ShopPayBadge />
              </div>

              <span style={{ fontSize: 13, fontWeight: 500, color: SHOP_COLORS.muted }}>
                dylan@shop.app
              </span>
            </div>

            <div
              className="flex items-center justify-center"
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                backgroundColor: SHOP_COLORS.surface,
              }}
              onLoaded={closePress}
              onClick={() => dispatch({ type: 'popOverlay' })}
            >
              <Icon name="close" size={17} color={SHOP_COLORS.ink} />
            </div>
          </div>
        </div>

        <scroll style={{ flexGrow: 1, minHeight: 0, width: '100%' }}>
          <div className="flex flex-col" style={{ padding: 16, gap: 14, paddingBottom: 24 }}>
            <div
              className="flex flex-col"
              style={{
                backgroundColor: SHOP_COLORS.surface,
                borderRadius: 16,
                padding: 14,
                gap: 10,
              }}
            >
              <div
                className="flex flex-row items-center justify-between"
                onClick={() => setItemsExpanded((prev) => !prev)}
              >
                <div className="flex flex-row items-center" style={{ gap: 10 }}>
                  <div
                    className="flex items-center justify-center"
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 999,
                      backgroundColor: store?.avatarBgHex ?? SHOP_COLORS.ink,
                      flexShrink: 0,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: store?.avatarTextHex ?? SHOP_COLORS.white,
                      }}
                    >
                      {store?.initials ?? 'SH'}
                    </span>
                  </div>

                  <div className="flex flex-col" style={{ gap: 1 }}>
                    <div className="flex flex-row items-center" style={{ gap: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: SHOP_COLORS.ink }}>
                        {store?.name ?? 'Shop Merchant'}
                      </span>
                      {store?.verified ? (
                        <Icon name="verified" size={13} color={SHOP_COLORS.purple} />
                      ) : null}
                    </div>
                    <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
                      {`${totalUnits} ${totalUnits === 1 ? 'item' : 'items'} · ${itemsExpanded ? 'Hide' : 'Show'} details`}
                    </span>
                  </div>
                </div>

                <span style={{ fontSize: 15, fontWeight: 800, color: SHOP_COLORS.ink }}>
                  {formatMoney(subtotalCents)}
                </span>
              </div>

              {itemsExpanded && lines.length > 0 ? (
                <div className="flex flex-col" style={{ gap: 10, marginTop: 2 }}>
                  <div style={{ height: 1, backgroundColor: SHOP_COLORS.border }} />
                  {lines.map((line) => (
                    <div
                      key={line.key}
                      className="flex flex-row items-center justify-between"
                      style={{ gap: 10 }}
                    >
                      <div
                        className="flex flex-row items-center"
                        style={{ gap: 10, flexGrow: 1, flexShrink: 1 }}
                      >
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 10,
                            backgroundColor: line.product.backdropHex,
                            overflow: 'hidden',
                            flexShrink: 0,
                          }}
                        >
                          <img
                            src={line.product.imageUrl}
                            style={{ width: 44, height: 44, objectFit: 'cover' }}
                          />
                        </div>

                        <div className="flex flex-col" style={{ flexShrink: 1, gap: 2 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: SHOP_COLORS.ink }}>
                            {line.product.title}
                          </span>
                          <span style={{ fontSize: 11, color: SHOP_COLORS.muted }}>
                            {`${line.colorName} · ${line.size} · Qty ${line.quantity}`}
                          </span>
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: SHOP_COLORS.ink,
                          flexShrink: 0,
                        }}
                      >
                        {formatMoney(line.lineTotalCents)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div
              className="flex flex-col"
              style={{
                backgroundColor: SHOP_COLORS.surface,
                borderRadius: 16,
                padding: 14,
                gap: 4,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: SHOP_COLORS.muted }}>
                Ship to
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: SHOP_COLORS.ink }}>
                Dylan M. · 410 Terry Ave N, Seattle, WA 98109
              </span>
            </div>

            <div className="flex flex-col" style={{ gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: SHOP_COLORS.ink }}>
                Shipping speed
              </span>

              <div className="flex flex-row" style={{ gap: 10 }}>
                {SHIPPING_OPTIONS.map((option) => (
                  <ShippingOptionCard
                    key={option.speed}
                    option={option}
                    selected={state.shippingSpeed === option.speed}
                    onSelect={() => dispatch({ type: 'setShippingSpeed', speed: option.speed })}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col" style={{ gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: SHOP_COLORS.ink }}>
                Pay with
              </span>

              <div className="flex flex-col" style={{ gap: 8 }}>
                {paymentOptions.map((option) => (
                  <PaymentPlanRow
                    key={option.id}
                    option={option}
                    selected={state.paymentPlan === option.id}
                    onSelect={() => dispatch({ type: 'setPaymentPlan', plan: option.id })}
                  />
                ))}
              </div>
            </div>

            <div
              className="flex flex-row items-center justify-between"
              style={{
                backgroundColor: SHOP_COLORS.purpleTint,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: SHOP_COLORS.purpleSoft,
                padding: 14,
                gap: 12,
              }}
              onClick={() => {
                if (state.shopCashBalanceCents > 0) {
                  triggerHaptic('light');
                  dispatch({ type: 'setApplyShopCash', enabled: !state.applyShopCash });
                }
              }}
            >
              <div className="flex flex-row items-center" style={{ gap: 10, flexShrink: 1 }}>
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 999,
                    backgroundColor: SHOP_COLORS.purpleSoft,
                    flexShrink: 0,
                  }}
                >
                  <Icon name="sparkles" size={17} color={SHOP_COLORS.purple} />
                </div>

                <div className="flex flex-col" style={{ flexShrink: 1, gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: SHOP_COLORS.ink }}>
                    {`Shop Cash (${formatMoney(state.shopCashBalanceCents)})`}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: SHOP_COLORS.purple }}>
                    {state.applyShopCash && redeemedCents > 0
                      ? `Applied -${formatMoney(redeemedCents)}`
                      : state.shopCashBalanceCents > 0
                        ? 'Tap to redeem on this order'
                        : 'No Shop Cash available'}
                  </span>
                </div>
              </div>

              <div
                className="flex flex-row items-center"
                style={{
                  width: 48,
                  height: 28,
                  borderRadius: 999,
                  paddingLeft: 3,
                  paddingRight: 3,
                  justifyContent: 'flex-start',
                  backgroundColor: shopCashEnabled ? SHOP_COLORS.purple : SHOP_COLORS.subtle,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    backgroundColor: SHOP_COLORS.white,
                  }}
                  onLoaded={thumbSlideX}
                />
              </div>
            </div>

            <div
              className="flex flex-col"
              style={{
                backgroundColor: SHOP_COLORS.white,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: SHOP_COLORS.borderLight,
                padding: 14,
                gap: 8,
              }}
            >
              <div className="flex flex-row items-center justify-between">
                <span style={{ fontSize: 13, color: SHOP_COLORS.inkSecondary }}>Subtotal</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.ink }}>
                  {formatMoney(subtotalCents)}
                </span>
              </div>

              <div className="flex flex-row items-center justify-between">
                <span style={{ fontSize: 13, color: SHOP_COLORS.inkSecondary }}>Shipping</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.ink }}>
                  {shippingCents === 0 ? 'Free' : formatMoney(shippingCents)}
                </span>
              </div>

              <div className="flex flex-row items-center justify-between">
                <span style={{ fontSize: 13, color: SHOP_COLORS.purple }}>Shop Cash applied</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: SHOP_COLORS.purple }}>
                  {redeemedCents > 0 ? `-${formatMoney(redeemedCents)}` : '$0.00'}
                </span>
              </div>

              <div className="flex flex-row items-center justify-between">
                <span style={{ fontSize: 13, color: SHOP_COLORS.inkSecondary }}>
                  Estimated tax (8.5%)
                </span>
                <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.ink }}>
                  {formatMoney(taxCents)}
                </span>
              </div>

              <div
                style={{
                  height: 1,
                  backgroundColor: SHOP_COLORS.borderLight,
                  marginTop: 2,
                  marginBottom: 2,
                }}
              />

              <div className="flex flex-row items-center justify-between">
                <span style={{ fontSize: 16, fontWeight: 800, color: SHOP_COLORS.ink }}>
                  Total
                </span>
                <span style={{ fontSize: 18, fontWeight: 800, color: SHOP_COLORS.ink }}>
                  {formatMoney(totalCents)}
                </span>
              </div>

              {earnedCents > 0 ? (
                <div
                  className="flex flex-row items-center justify-center"
                  style={{
                    backgroundColor: SHOP_COLORS.greenSoft,
                    borderRadius: 10,
                    paddingTop: 7,
                    paddingBottom: 7,
                    paddingLeft: 10,
                    paddingRight: 10,
                    gap: 6,
                    marginTop: 4,
                  }}
                >
                  <Icon name="sparkles" size={14} color={SHOP_COLORS.green} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: SHOP_COLORS.green }}>
                    {`You'll earn +${formatMoney(earnedCents)} in Shop Cash`}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </scroll>

        <div
          style={{
            paddingTop: 12,
            paddingLeft: 16,
            paddingRight: 16,
            paddingBottom: Math.max(16, bottomInset + 10),
            backgroundColor: SHOP_COLORS.white,
            borderTopWidth: 1,
            borderTopColor: SHOP_COLORS.borderLight,
            flexShrink: 0,
          }}
        >
          <div
            className="flex items-center justify-center"
            style={{
              height: 54,
              borderRadius: 999,
              backgroundColor: lines.length > 0 ? SHOP_COLORS.purple : SHOP_COLORS.subtle,
            }}
            onLoaded={(args) => {
              payPress(args);
              totalPulse(args);
            }}
            onClick={() => {
              if (lines.length > 0) {
                dispatch({ type: 'placeOrder', storeId });
              } else {
                dispatch({ type: 'popOverlay' });
              }
            }}
          >
            <span style={{ fontSize: 16, fontWeight: 800, color: SHOP_COLORS.white }}>
              {lines.length > 0 ? `Pay ${formatMoney(totalCents)} now` : 'Back'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
