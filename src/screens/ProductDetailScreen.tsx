import { useRef, useState } from 'react';
import type { View } from '@nativescript/core';
import { PRODUCTS_BY_ID, STORES_BY_ID } from '../data/catalog';
import { formatMoney, type ProductId } from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon, ShopPayBadge } from '../ui/Icons';
import {
  playHeartPop,
  playJellyPop,
  playTapPop,
  usePressMotion,
  usePulseOnChange,
} from '../ui/motion';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

function GalleryThumbButton({
  url,
  active,
  backdropHex,
  onSelect,
}: {
  readonly url: string;
  readonly active: boolean;
  readonly backdropHex: string;
  readonly onSelect: () => void;
}) {
  const thumbRef = useRef<View | null>(null);
  const thumbPress = usePressMotion(0.92);

  return (
    <div
      style={{
        width: 38,
        height: 38,
        borderRadius: 10,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: active ? SHOP_COLORS.purple : 'transparent',
        backgroundColor: backdropHex,
      }}
      onLoaded={(args) => {
        thumbRef.current = args.object;
        thumbPress(args);
      }}
      onClick={() => {
        playTapPop(thumbRef.current);
        onSelect();
      }}
    >
      <img
        src={url}
        style={{
          width: 38,
          height: 38,
          objectFit: 'cover',
        }}
      />
    </div>
  );
}

function ColorSwatchButton({
  hex,
  active,
  onSelect,
}: {
  readonly hex: string;
  readonly active: boolean;
  readonly onSelect: () => void;
}) {
  const swatchRef = useRef<View | null>(null);

  return (
    <div
      className="flex items-center justify-center"
      style={{
        width: 40,
        height: 40,
        borderRadius: 999,
        borderWidth: 2,
        borderColor: active ? SHOP_COLORS.purple : 'transparent',
        backgroundColor: SHOP_COLORS.white,
      }}
      onLoaded={({ object }) => {
        swatchRef.current = object;
      }}
      onClick={() => {
        playJellyPop(swatchRef.current, 'light');
        onSelect();
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 999,
          backgroundColor: hex,
          borderWidth: 1,
          borderColor: 'rgba(17, 17, 17, 0.14)',
        }}
      />
    </div>
  );
}

function SizePillButton({
  size,
  active,
  onSelect,
}: {
  readonly size: string;
  readonly active: boolean;
  readonly onSelect: () => void;
}) {
  const pillRef = useRef<View | null>(null);
  const pillPress = usePressMotion(0.94);

  return (
    <div
      className="flex items-center justify-center"
      style={{
        borderRadius: 999,
        paddingLeft: 16,
        paddingRight: 16,
        paddingTop: 9,
        paddingBottom: 9,
        borderWidth: 1,
        backgroundColor: active ? SHOP_COLORS.ink : SHOP_COLORS.surface,
        borderColor: active ? SHOP_COLORS.ink : SHOP_COLORS.border,
      }}
      onLoaded={(args) => {
        pillRef.current = args.object;
        pillPress(args);
      }}
      onClick={() => {
        playTapPop(pillRef.current);
        onSelect();
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: active ? SHOP_COLORS.white : SHOP_COLORS.ink,
        }}
      >
        {size}
      </span>
    </div>
  );
}

export function ProductDetailScreen({
  productId,
  topInset,
  bottomInset,
}: {
  readonly productId: ProductId;
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch, totalCartCount } = useShopStore();
  const product = PRODUCTS_BY_ID[productId];

  const [trackedProductId, setTrackedProductId] = useState(productId);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product ? product.colors[0].name : '');
  const [selectedSize, setSelectedSize] = useState(product ? product.sizes[0] : '');
  const heartRef = useRef<View | null>(null);
  const addBtnRef = useRef<View | null>(null);
  const imagePulse = usePulseOnChange(activeImageIndex, 'image');
  const backPress = usePressMotion(0.9);
  const heartPress = usePressMotion(0.9);
  const cartPress = usePressMotion(0.9);
  const cartBadgePulse = usePulseOnChange(totalCartCount, 'badge', 'light');
  const merchantPress = usePressMotion(0.98);
  const addToCartPress = usePressMotion(0.96);
  const buyNowPress = usePressMotion(0.96);

  if (trackedProductId !== productId) {
    setTrackedProductId(productId);
    setActiveImageIndex(0);
    setSelectedColor(product ? product.colors[0].name : '');
    setSelectedSize(product ? product.sizes[0] : '');
  }

  if (!product) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full w-full"
        style={{ backgroundColor: SHOP_COLORS.white, padding: 24, gap: 14 }}
      >
        <span style={{ fontSize: 18, fontWeight: 700, color: SHOP_COLORS.ink }}>
          Product unavailable
        </span>
        <div
          className="flex items-center justify-center"
          style={{
            height: 44,
            paddingLeft: 20,
            paddingRight: 20,
            borderRadius: 999,
            backgroundColor: SHOP_COLORS.ink,
          }}
          onClick={() => dispatch({ type: 'popOverlay' })}
        >
          <span style={{ color: SHOP_COLORS.white, fontSize: 14, fontWeight: 700 }}>
            Go back
          </span>
        </div>
      </div>
    );
  }

  const store = STORES_BY_ID[product.storeId];
  const isSaved = state.savedProductIds.includes(product.id);
  const activeImageUrl = product.galleryUrls[activeImageIndex] ?? product.imageUrl;
  const earnCents = Math.round(product.priceCents * 0.01 * product.shopCashMultiplier);
  const installmentCents = Math.ceil(product.priceCents / 4);
  const boostSuffix = product.shopCashMultiplier > 1 ? ` (${product.shopCashMultiplier}x boost)` : '';

  return (
    <div
      className="relative h-full w-full"
      style={{ backgroundColor: SHOP_COLORS.white }}
    >
      <scroll className="h-full w-full">
        <div
          className="flex flex-col"
          style={{ paddingBottom: bottomInset + 104 }}
        >
          <div
            className="relative"
            style={{
              width: '100%',
              height: 340,
              backgroundColor: product.backdropHex,
              overflow: 'hidden',
            }}
          >
            <div style={{ width: '100%', height: 340 }} onLoaded={imagePulse}>
              <img
                src={activeImageUrl}
                style={{
                  width: '100%',
                  height: 340,
                  objectFit: 'cover',
                }}
              />
            </div>

            <div
              className="flex items-center justify-center"
              style={{
                position: 'absolute',
                top: topInset + 10,
                left: 16,
                width: 40,
                height: 40,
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
                gap: 10,
              }}
            >
              <div
                className="flex items-center justify-center"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 255, 255, 0.94)',
                  boxShadow: SHOP_SHADOWS.floatingBtn,
                }}
                onLoaded={(args) => {
                  heartRef.current = args.object;
                  heartPress(args);
                }}
                onClick={() => {
                  playHeartPop(heartRef.current);
                  dispatch({ type: 'toggleSaveProduct', productId: product.id });
                }}
              >
                <Icon
                  name={isSaved ? 'heartFilled' : 'heart'}
                  size={19}
                  color={isSaved ? SHOP_COLORS.purple : SHOP_COLORS.ink}
                />
              </div>

              <div
                className="flex items-center justify-center relative"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 255, 255, 0.94)',
                  boxShadow: SHOP_SHADOWS.floatingBtn,
                }}
                onLoaded={cartPress}
                onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'cart' } })}
              >
                <Icon name="cart" size={19} color={SHOP_COLORS.ink} />
                {totalCartCount > 0 ? (
                  <div
                    className="flex items-center justify-center"
                    style={{
                      position: 'absolute',
                      top: -2,
                      right: -2,
                      minWidth: 18,
                      height: 18,
                      borderRadius: 999,
                      paddingLeft: 4,
                      paddingRight: 4,
                      backgroundColor: SHOP_COLORS.purple,
                      borderWidth: 1.5,
                      borderColor: SHOP_COLORS.white,
                    }}
                    onLoaded={cartBadgePulse}
                  >
                    <span style={{ color: SHOP_COLORS.white, fontSize: 10, fontWeight: 800 }}>
                      {totalCartCount}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            {product.galleryUrls.length > 1 ? (
              <div
                className="flex flex-col items-center"
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 12,
                  gap: 8,
                }}
              >
                <div
                  className="flex flex-row items-center"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.92)',
                    borderRadius: 14,
                    padding: 4,
                    gap: 6,
                    boxShadow: SHOP_SHADOWS.floatingBtn,
                  }}
                >
                  {product.galleryUrls.map((url, idx) => (
                    <GalleryThumbButton
                      key={url}
                      url={url}
                      active={idx === activeImageIndex}
                      backdropHex={product.backdropHex}
                      onSelect={() => setActiveImageIndex(idx)}
                    />
                  ))}
                </div>

                <div className="flex flex-row items-center" style={{ gap: 6 }}>
                  {product.galleryUrls.map((url, idx) => {
                    const active = idx === activeImageIndex;
                    return (
                      <div
                        key={`dot-${url}`}
                        style={{
                          width: active ? 18 : 6,
                          height: 6,
                          borderRadius: 999,
                          backgroundColor: active ? SHOP_COLORS.purple : 'rgba(255, 255, 255, 0.78)',
                        }}
                        onClick={() => setActiveImageIndex(idx)}
                      />
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col" style={{ padding: 18, gap: 18 }}>
            <div
              className="flex flex-row items-center justify-between"
              style={{
                backgroundColor: SHOP_COLORS.surface,
                borderRadius: 16,
                paddingLeft: 12,
                paddingRight: 12,
                paddingTop: 10,
                paddingBottom: 10,
              }}
              onLoaded={merchantPress}
              onClick={() =>
                dispatch({ type: 'pushOverlay', route: { kind: 'store', storeId: product.storeId } })
              }
            >
              <div className="flex flex-row items-center" style={{ gap: 10, flexShrink: 1 }}>
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    backgroundColor: store?.avatarBgHex ?? SHOP_COLORS.ink,
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      color: store?.avatarTextHex ?? SHOP_COLORS.white,
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    {store?.initials ?? 'SH'}
                  </span>
                </div>

                <div className="flex flex-col" style={{ gap: 2 }}>
                  <div className="flex flex-row items-center" style={{ gap: 5 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: SHOP_COLORS.ink }}>
                      {store?.name ?? 'Shop Merchant'}
                    </span>
                    {store?.verified ? (
                      <Icon name="verified" size={14} color={SHOP_COLORS.purple} />
                    ) : null}
                  </div>
                  <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
                    {`${(store?.rating ?? product.rating).toFixed(1)} ★ (${store?.reviewCountLabel ?? '10K+'})`}
                  </span>
                </div>
              </div>

              <div className="flex flex-row items-center" style={{ gap: 4, flexShrink: 0 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: SHOP_COLORS.purple }}>
                  Visit shop
                </span>
                <Icon name="chevronRight" size={16} color={SHOP_COLORS.purple} />
              </div>
            </div>

            <div className="flex flex-col" style={{ gap: 8 }}>
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: SHOP_COLORS.ink,
                  lineHeight: '28px',
                  letterSpacing: -0.3,
                }}
              >
                {product.title}
              </span>

              <span
                style={{
                  fontSize: 14,
                  color: SHOP_COLORS.inkSecondary,
                  lineHeight: '20px',
                }}
              >
                {product.subtitle}
              </span>

              <div className="flex flex-row items-center" style={{ gap: 6, marginTop: 2 }}>
                <Icon name="star" size={14} color={SHOP_COLORS.ink} />
                <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.ink }}>
                  {`${product.rating.toFixed(1)} (${product.reviewCount.toLocaleString()} reviews)`}
                </span>
              </div>

              <div
                className="flex flex-row items-center flex-wrap"
                style={{ gap: 10, marginTop: 4 }}
              >
                <span style={{ fontSize: 24, fontWeight: 800, color: SHOP_COLORS.ink }}>
                  {formatMoney(product.priceCents)}
                </span>

                {product.compareAtCents ? (
                  <span
                    style={{
                      fontSize: 16,
                      color: SHOP_COLORS.subtle,
                      textDecoration: 'line-through',
                    }}
                  >
                    {formatMoney(product.compareAtCents)}
                  </span>
                ) : null}

                {product.freeShipping ? (
                  <div
                    style={{
                      backgroundColor: SHOP_COLORS.greenSoft,
                      borderRadius: 999,
                      paddingLeft: 10,
                      paddingRight: 10,
                      paddingTop: 4,
                      paddingBottom: 4,
                    }}
                  >
                    <span style={{ fontSize: 11, fontWeight: 700, color: SHOP_COLORS.green }}>
                      Free shipping
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            <div
              className="flex flex-row items-start"
              style={{
                backgroundColor: SHOP_COLORS.purpleTint,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: SHOP_COLORS.purpleSoft,
                padding: 14,
                gap: 12,
              }}
            >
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
                <Icon name="sparkles" size={18} color={SHOP_COLORS.purple} />
              </div>

              <div className="flex flex-col" style={{ gap: 3, flexGrow: 1, flexShrink: 1 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: SHOP_COLORS.purple }}>
                  {`Earn ${formatMoney(earnCents)} in Shop Cash${boostSuffix}`}
                </span>
                <span style={{ fontSize: 12, color: SHOP_COLORS.inkSecondary, lineHeight: '17px' }}>
                  {`or 4 interest-free payments of ${formatMoney(installmentCents)} with Shop Pay`}
                </span>
              </div>
            </div>

            <div className="flex flex-col" style={{ gap: 10 }}>
              <div className="flex flex-row items-center" style={{ gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.muted }}>
                  Color:
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: SHOP_COLORS.ink }}>
                  {selectedColor}
                </span>
              </div>

              <div className="flex flex-row items-center flex-wrap" style={{ gap: 10 }}>
                {product.colors.map((option) => (
                  <ColorSwatchButton
                    key={option.name}
                    hex={option.hex}
                    active={option.name === selectedColor}
                    onSelect={() => setSelectedColor(option.name)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col" style={{ gap: 10 }}>
              <div className="flex flex-row items-center" style={{ gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.muted }}>
                  Size:
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: SHOP_COLORS.ink }}>
                  {selectedSize}
                </span>
              </div>

              <div className="flex flex-row items-center flex-wrap" style={{ gap: 8 }}>
                {product.sizes.map((size) => (
                  <SizePillButton
                    key={size}
                    size={size}
                    active={size === selectedSize}
                    onSelect={() => setSelectedSize(size)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col" style={{ gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: SHOP_COLORS.ink }}>
                About this item
              </span>
              <span
                style={{
                  fontSize: 14,
                  color: SHOP_COLORS.inkSecondary,
                  lineHeight: '21px',
                }}
              >
                {product.description}
              </span>
            </div>

            <div
              className="flex flex-col"
              style={{
                backgroundColor: SHOP_COLORS.surface,
                borderRadius: 16,
                padding: 14,
                gap: 12,
              }}
            >
              <div className="flex flex-row items-center" style={{ gap: 10 }}>
                <Icon name="shield" size={18} color={SHOP_COLORS.purple} />
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: SHOP_COLORS.ink,
                    flexShrink: 1,
                  }}
                >
                  Buyer protection included · Free 30-day returns
                </span>
              </div>

              <div
                style={{
                  height: 1,
                  backgroundColor: SHOP_COLORS.border,
                }}
              />

              <div className="flex flex-row items-center" style={{ gap: 10 }}>
                <Icon name="truck" size={18} color={SHOP_COLORS.ink} />
                <span
                  style={{
                    fontSize: 13,
                    color: SHOP_COLORS.inkSecondary,
                    flexShrink: 1,
                  }}
                >
                  {product.freeShipping
                    ? 'Free standard shipping · Estimated delivery in 3-5 days'
                    : 'Standard & express shipping options at checkout'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </scroll>

      <div
        className="flex flex-row items-center"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingTop: 12,
          paddingLeft: 16,
          paddingRight: 16,
          paddingBottom: Math.max(14, bottomInset + 8),
          backgroundColor: SHOP_COLORS.white,
          borderTopWidth: 1,
          borderTopColor: SHOP_COLORS.border,
          gap: 10,
        }}
      >
        <div
          className="flex items-center justify-center"
          style={{
            height: 52,
            borderRadius: 999,
            backgroundColor: SHOP_COLORS.surface,
            paddingLeft: 20,
            paddingRight: 20,
            borderWidth: 1,
            borderColor: SHOP_COLORS.border,
            flexShrink: 0,
          }}
          onLoaded={(args) => {
            addBtnRef.current = args.object;
            addToCartPress(args);
          }}
          onClick={() => {
            playTapPop(addBtnRef.current, 'light');
            dispatch({
              type: 'addToCart',
              productId: product.id,
              colorName: selectedColor,
              size: selectedSize,
            });
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 700, color: SHOP_COLORS.ink }}>
            Add to cart
          </span>
        </div>

        <div
          className="flex flex-row items-center justify-center"
          style={{
            height: 52,
            borderRadius: 999,
            backgroundColor: SHOP_COLORS.purple,
            flexGrow: 1,
            gap: 6,
          }}
          onLoaded={buyNowPress}
          onClick={() =>
            dispatch({
              type: 'addToCart',
              productId: product.id,
              colorName: selectedColor,
              size: selectedSize,
              openShopPay: true,
            })
          }
        >
          <span style={{ fontSize: 15, fontWeight: 700, color: SHOP_COLORS.white }}>
            Buy with
          </span>
          <ShopPayBadge compact={true} />
        </div>
      </div>
    </div>
  );
}
