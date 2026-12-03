import { useRef } from 'react';
import type { View } from '@nativescript/core';
import { INITIAL_OFFERS, PRODUCTS, STORES_BY_ID } from '../data/catalog';
import { formatCompactPrice, type StoreId } from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon } from '../ui/Icons';
import {
  playMiniSparkle,
  playTapPop,
  useEnterMotion,
  usePressMotion,
} from '../ui/motion';
import { ProductCard } from '../ui/ProductCard';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

export function StoreScreen({
  storeId,
  topInset,
  bottomInset,
}: {
  readonly storeId: StoreId;
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch, totalCartCount } = useShopStore();
  const store = STORES_BY_ID[storeId];
  const coverEnter = useEnterMotion('zoomSettle');
  const backPress = usePressMotion(0.9);
  const cartPress = usePressMotion(0.9);
  const avatarEnter = useEnterMotion('popIn', undefined, 80);
  const followPress = usePressMotion(0.94);
  const followBtnRef = useRef<View | null>(null);
  const offerEnter = useEnterMotion('cardRise', undefined, 110);
  const claimBtnRef = useRef<View | null>(null);

  if (!store) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full w-full"
        style={{ backgroundColor: SHOP_COLORS.white, padding: 24, gap: 12 }}
      >
        <span style={{ fontSize: 18, fontWeight: 800, color: SHOP_COLORS.ink }}>
          Store not found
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

  const isFollowing = state.followedStoreIds.includes(store.id);
  const storeProducts = PRODUCTS.filter((product) => product.storeId === store.id);
  const storeOffer = INITIAL_OFFERS.find((offer) => offer.storeId === store.id);
  const isOfferClaimed = storeOffer
    ? state.claimedOfferIds.includes(storeOffer.id)
    : false;
  const coverHeight = 170 + topInset;

  return (
    <div className="flex flex-col h-full w-full" style={{ backgroundColor: SHOP_COLORS.white }}>
      <scroll className="h-full w-full">
        <div
          className="flex flex-col"
          style={{ width: '100%', paddingBottom: bottomInset + 36 }}
        >
          <div
            className="relative"
            style={{
              width: '100%',
              height: coverHeight,
              backgroundColor: store.accentHex,
              overflow: 'hidden',
            }}
          >
            <div style={{ width: '100%', height: coverHeight }} onLoaded={coverEnter}>
              <img
                src={store.coverImageUrl}
                style={{
                  width: '100%',
                  height: coverHeight,
                  objectFit: 'cover',
                }}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage:
                  'linear-gradient(180deg, rgba(17, 17, 17, 0.28) 0%, rgba(17, 17, 17, 0.08) 45%, rgba(17, 17, 17, 0.62) 100%)',
              }}
            />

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
              className="flex items-center justify-center relative"
              style={{
                position: 'absolute',
                top: topInset + 10,
                right: 16,
                width: 38,
                height: 38,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                boxShadow: SHOP_SHADOWS.floatingBtn,
              }}
              onLoaded={cartPress}
              onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'cart' } })}
            >
              <Icon name="cart" size={18} color={SHOP_COLORS.ink} />
              {totalCartCount > 0 ? (
                <div
                  className="flex items-center justify-center"
                  style={{
                    position: 'absolute',
                    top: -3,
                    right: -3,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 999,
                    backgroundColor: SHOP_COLORS.purple,
                    paddingLeft: 4,
                    paddingRight: 4,
                    borderWidth: 1.5,
                    borderColor: SHOP_COLORS.white,
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 800, color: SHOP_COLORS.white }}>
                    {totalCartCount}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          <div
            className="flex flex-col"
            style={{ paddingLeft: 16, paddingRight: 16, gap: 16 }}
          >
            <div className="flex flex-col" style={{ gap: 10 }}>
              <div className="flex flex-row items-end justify-between">
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 20,
                    marginTop: -32,
                    zIndex: 2,
                    backgroundColor: store.avatarBgHex,
                    borderWidth: 3,
                    borderColor: SHOP_COLORS.white,
                    boxShadow: SHOP_SHADOWS.card,
                  }}
                  onLoaded={avatarEnter}
                >
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: store.avatarTextHex,
                    }}
                  >
                    {store.initials}
                  </span>
                </div>

                <button
                  style={{
                    marginTop: 10,
                    backgroundColor: isFollowing ? SHOP_COLORS.surface : SHOP_COLORS.ink,
                    color: isFollowing ? SHOP_COLORS.ink : SHOP_COLORS.white,
                    borderRadius: 999,
                    borderWidth: isFollowing ? 1 : 0,
                    borderColor: SHOP_COLORS.border,
                    paddingLeft: 18,
                    paddingRight: 18,
                    paddingTop: 8,
                    paddingBottom: 8,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                  onLoaded={(args) => {
                    followBtnRef.current = args.object;
                    followPress(args);
                  }}
                  onClick={() => {
                    playTapPop(followBtnRef.current);
                    dispatch({ type: 'toggleFollowStore', storeId: store.id });
                  }}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>

              <div className="flex flex-col" style={{ gap: 4 }}>
                <div className="flex flex-row items-center" style={{ gap: 6 }}>
                  <span
                    style={{
                      fontSize: 24,
                      fontWeight: 800,
                      color: SHOP_COLORS.ink,
                      letterSpacing: -0.4,
                      lineHeight: '28px',
                    }}
                  >
                    {store.name}
                  </span>
                  {store.verified ? (
                    <Icon name="verified" size={18} color={SHOP_COLORS.purple} />
                  ) : null}
                </div>

                <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.inkSecondary }}>
                  {store.rating.toFixed(1)} ★ · {store.reviewCountLabel} reviews ·{' '}
                  {store.followersLabel} followers
                </span>

                <span
                  style={{
                    fontSize: 14,
                    color: SHOP_COLORS.muted,
                    lineHeight: '20px',
                    marginTop: 2,
                  }}
                >
                  {store.tagline}
                </span>
              </div>
            </div>

            {storeOffer ? (
              <div
                className="flex flex-col"
                style={{
                  borderRadius: 18,
                  padding: 16,
                  backgroundColor: storeOffer.gradientStart,
                  backgroundImage: `linear-gradient(135deg, ${storeOffer.gradientStart} 0%, ${storeOffer.gradientEnd} 100%)`,
                  gap: 10,
                  boxShadow: SHOP_SHADOWS.card,
                }}
                onLoaded={offerEnter}
              >
                <div className="flex flex-row items-center justify-between" style={{ gap: 8 }}>
                  <div className="flex flex-row items-center" style={{ gap: 6 }}>
                    <Icon name="sparkles" size={14} color={SHOP_COLORS.white} />
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: SHOP_COLORS.white,
                        letterSpacing: 0.4,
                      }}
                    >
                      SHOP CASH OFFER
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'rgba(255, 255, 255, 0.88)',
                    }}
                  >
                    {storeOffer.expiresLabel}
                  </span>
                </div>

                <div className="flex flex-col" style={{ gap: 2 }}>
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: SHOP_COLORS.white,
                      lineHeight: '22px',
                    }}
                  >
                    {storeOffer.title}
                  </span>
                  <span style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.88)' }}>
                    {storeOffer.subtitle} · Min. spend{' '}
                    {formatCompactPrice(storeOffer.minSpendCents)}
                  </span>
                </div>

                <div className="flex flex-row items-center" style={{ marginTop: 2 }}>
                  <div
                    className="flex flex-row items-center"
                    style={{
                      backgroundColor: isOfferClaimed
                        ? 'rgba(255, 255, 255, 0.22)'
                        : SHOP_COLORS.white,
                      borderRadius: 999,
                      paddingLeft: 14,
                      paddingRight: 14,
                      paddingTop: 8,
                      paddingBottom: 8,
                      gap: 6,
                    }}
                    onLoaded={({ object }) => {
                      claimBtnRef.current = object;
                    }}
                    onClick={() => {
                      if (!isOfferClaimed) {
                        playMiniSparkle(claimBtnRef.current);
                        dispatch({ type: 'claimOffer', offerId: storeOffer.id });
                      }
                    }}
                  >
                    {isOfferClaimed ? (
                      <Icon name="check" size={14} color={SHOP_COLORS.white} />
                    ) : null}
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: isOfferClaimed ? SHOP_COLORS.white : SHOP_COLORS.ink,
                      }}
                    >
                      {isOfferClaimed
                        ? 'Claimed'
                        : `Claim +${formatCompactPrice(storeOffer.bonusCents)}`}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col" style={{ gap: 12 }}>
              <div className="flex flex-row items-center justify-between">
                <span style={{ fontSize: 17, fontWeight: 800, color: SHOP_COLORS.ink }}>
                  Products
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, color: SHOP_COLORS.muted }}>
                  {storeProducts.length} {storeProducts.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  rowGap: 12,
                  columnGap: 12,
                }}
              >
                {storeProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    compact
                    staggerIndex={index}
                    staggerKey={storeId}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </scroll>
    </div>
  );
}
