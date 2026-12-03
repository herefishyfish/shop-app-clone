import { useRef } from 'react';
import type { View } from '@nativescript/core';
import { STORES_BY_ID } from '../data/catalog';
import { formatCompactPrice, type Product } from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon } from './Icons';
import { playHeartPop, usePressMotion, useStaggerEnter } from './motion';
import { SHOP_COLORS, SHOP_SHADOWS } from './theme';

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

export function ProductCard({
  product,
  compact = false,
  staggerIndex,
  staggerKey,
}: {
  readonly product: Product;
  readonly compact?: boolean;
  readonly staggerIndex?: number;
  readonly staggerKey?: string;
}) {
  const { state, dispatch } = useShopStore();
  const isSaved = state.savedProductIds.includes(product.id);
  const store = STORES_BY_ID[product.storeId];
  const imgHeight = compact ? 156 : 182;
  const cardPress = usePressMotion(0.97);
  const cardEnter = useStaggerEnter(staggerIndex ?? 0, 'cardRise', staggerKey, 42, 7);
  const heartRef = useRef<View | null>(null);

  return (
    <div
      className="flex flex-col"
      style={{
        width: '100%',
        borderRadius: 18,
        backgroundColor: SHOP_COLORS.white,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: SHOP_COLORS.borderLight,
        boxShadow: SHOP_SHADOWS.card,
      }}
      onLoaded={(args) => {
        cardPress(args);
        if (staggerIndex !== undefined) {
          cardEnter(args);
        }
      }}
      onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'product', productId: product.id } })}
    >
      <div
        className="relative"
        style={{
          width: '100%',
          height: imgHeight,
          backgroundColor: product.backdropHex,
          overflow: 'hidden',
        }}
      >
        <img
          src={product.imageUrl}
          style={{
            width: '100%',
            height: imgHeight,
            objectFit: 'cover',
          }}
        />

        {product.badge ? (
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              backgroundColor: product.badge.includes('Shop Cash')
                ? SHOP_COLORS.purple
                : 'rgba(17, 17, 17, 0.84)',
              borderRadius: 999,
              paddingLeft: 8,
              paddingRight: 8,
              paddingTop: 3,
              paddingBottom: 3,
            }}
          >
            <span style={{ color: '#FFFFFF', fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>
              {product.badge}
            </span>
          </div>
        ) : null}

        <div
          className="flex items-center justify-center"
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 32,
            height: 32,
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            boxShadow: SHOP_SHADOWS.floatingBtn,
          }}
          onLoaded={({ object }) => {
            heartRef.current = object;
          }}
          onClick={(e: unknown) => {
            stopEventPropagation(e);
            playHeartPop(heartRef.current);
            dispatch({ type: 'toggleSaveProduct', productId: product.id });
          }}
        >
          <Icon
            name={isSaved ? 'heartFilled' : 'heart'}
            size={16}
            color={isSaved ? SHOP_COLORS.purple : SHOP_COLORS.ink}
          />
        </div>
      </div>

      <div className="flex flex-col" style={{ padding: 10, gap: 4 }}>
        <div className="flex flex-row items-center justify-between">
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: SHOP_COLORS.muted,
            }}
          >
            {store?.name ?? 'Shop'}
          </span>
          <div className="flex flex-row items-center" style={{ gap: 2 }}>
            <Icon name="star" size={11} color="#111111" />
            <span style={{ fontSize: 11, fontWeight: 600, color: SHOP_COLORS.ink }}>
              {product.rating.toFixed(1)}
            </span>
          </div>
        </div>

        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: SHOP_COLORS.ink,
            lineHeight: '17px',
          }}
        >
          {product.title}
        </span>

        <div className="flex flex-row items-center" style={{ gap: 6, marginTop: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: SHOP_COLORS.ink }}>
            {formatCompactPrice(product.priceCents)}
          </span>
          {product.compareAtCents ? (
            <span
              style={{
                fontSize: 12,
                color: SHOP_COLORS.subtle,
                textDecoration: 'line-through',
              }}
            >
              {formatCompactPrice(product.compareAtCents)}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
