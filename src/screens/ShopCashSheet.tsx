import { INITIAL_OFFERS, STORES_BY_ID } from '../data/catalog';
import { formatMoney } from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon } from '../ui/Icons';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

export function ShopCashSheet({
  topInset,
  bottomInset,
}: {
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch } = useShopStore();

  return (
    <div
      className="flex flex-col h-full w-full"
      style={{ backgroundColor: SHOP_COLORS.white }}
    >
      <div
        className="flex flex-row items-center justify-between"
        style={{
          paddingTop: topInset + 12,
          paddingBottom: 12,
          paddingLeft: 16,
          paddingRight: 16,
          backgroundColor: SHOP_COLORS.white,
          borderBottomWidth: 1,
          borderBottomColor: SHOP_COLORS.borderLight,
          flexShrink: 0,
        }}
      >
        <div className="flex flex-row items-center" style={{ gap: 12 }}>
          <div
            className="flex items-center justify-center"
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: SHOP_COLORS.surface,
            }}
            onClick={() => dispatch({ type: 'popOverlay' })}
          >
            <Icon name="close" size={18} color={SHOP_COLORS.ink} />
          </div>

          <span style={{ fontSize: 20, fontWeight: 800, color: SHOP_COLORS.ink }}>
            Shop Cash
          </span>
        </div>

        <div
          className="flex flex-row items-center"
          style={{
            backgroundColor: SHOP_COLORS.purpleTint,
            borderRadius: 999,
            paddingLeft: 10,
            paddingRight: 10,
            paddingTop: 5,
            paddingBottom: 5,
            gap: 5,
          }}
        >
          <Icon name="sparkles" size={13} color={SHOP_COLORS.purple} />
          <span style={{ fontSize: 12, fontWeight: 700, color: SHOP_COLORS.purple }}>
            Rewards
          </span>
        </div>
      </div>

      <scroll style={{ flexGrow: 1, minHeight: 0, width: '100%' }}>
        <div
          className="flex flex-col"
          style={{
            padding: 16,
            gap: 22,
            paddingBottom: Math.max(24, bottomInset + 24),
          }}
        >
          <div
            className="flex flex-col"
            style={{
              borderRadius: 24,
              padding: 22,
              backgroundColor: SHOP_COLORS.purple,
              backgroundImage: 'linear-gradient(135deg, #5433EB, #7C3AED)',
              boxShadow: SHOP_SHADOWS.card,
              gap: 10,
            }}
          >
            <div
              className="flex flex-row items-center"
              style={{
                alignSelf: 'flex-start',
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                borderRadius: 999,
                paddingLeft: 10,
                paddingRight: 10,
                paddingTop: 5,
                paddingBottom: 5,
                gap: 6,
              }}
            >
              <Icon name="sparkles" size={14} color={SHOP_COLORS.white} />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: SHOP_COLORS.white,
                  letterSpacing: 0.4,
                }}
              >
                SHOP CASH BALANCE
              </span>
            </div>

            <span
              style={{
                fontSize: 40,
                fontWeight: 800,
                color: SHOP_COLORS.white,
                letterSpacing: -1,
                lineHeight: '46px',
              }}
            >
              {formatMoney(state.shopCashBalanceCents)}
            </span>

            <span
              style={{
                fontSize: 13,
                color: 'rgba(255, 255, 255, 0.88)',
              }}
            >
              Auto-applies on eligible Shop Pay orders
            </span>
          </div>

          <div className="flex flex-col" style={{ gap: 12 }}>
            <div className="flex flex-row items-center justify-between">
              <span style={{ fontSize: 17, fontWeight: 800, color: SHOP_COLORS.ink }}>
                Shop Cash Offers
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: SHOP_COLORS.muted }}>
                {`${INITIAL_OFFERS.length} available`}
              </span>
            </div>

            <div className="flex flex-col" style={{ gap: 12 }}>
              {INITIAL_OFFERS.map((offer) => {
                const store = STORES_BY_ID[offer.storeId];
                const claimed = state.claimedOfferIds.includes(offer.id);

                return (
                  <div
                    key={offer.id}
                    className="flex flex-col"
                    style={{
                      borderRadius: 18,
                      padding: 14,
                      backgroundColor: SHOP_COLORS.white,
                      borderWidth: 1,
                      borderColor: SHOP_COLORS.border,
                      boxShadow: SHOP_SHADOWS.card,
                      gap: 12,
                    }}
                  >
                    <div className="flex flex-row items-start" style={{ gap: 12 }}>
                      <div
                        className="flex items-center justify-center"
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          backgroundColor: offer.gradientStart,
                          backgroundImage: `linear-gradient(135deg, ${offer.gradientStart}, ${offer.gradientEnd})`,
                          flexShrink: 0,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 800,
                            color: SHOP_COLORS.white,
                          }}
                        >
                          {store?.initials ?? 'SC'}
                        </span>
                      </div>

                      <div
                        className="flex flex-col"
                        style={{ flexGrow: 1, flexShrink: 1, gap: 3 }}
                      >
                        <span style={{ fontSize: 15, fontWeight: 700, color: SHOP_COLORS.ink }}>
                          {offer.title}
                        </span>
                        <span style={{ fontSize: 12, color: SHOP_COLORS.inkSecondary }}>
                          {offer.subtitle}
                        </span>
                        <span style={{ fontSize: 11, color: SHOP_COLORS.muted, marginTop: 2 }}>
                          {`Min spend ${formatMoney(offer.minSpendCents)} · ${offer.expiresLabel}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-row items-center justify-between">
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: claimed ? SHOP_COLORS.green : SHOP_COLORS.purple,
                        }}
                      >
                        {`+${formatMoney(offer.bonusCents)} bonus`}
                      </span>

                      <div
                        className="flex flex-row items-center justify-center"
                        style={{
                          height: 36,
                          borderRadius: 999,
                          paddingLeft: 16,
                          paddingRight: 16,
                          gap: 5,
                          backgroundColor: claimed ? SHOP_COLORS.greenSoft : SHOP_COLORS.purple,
                        }}
                        onClick={() => {
                          if (!claimed) {
                            dispatch({ type: 'claimOffer', offerId: offer.id });
                          }
                        }}
                      >
                        {claimed ? (
                          <Icon name="check" size={14} color={SHOP_COLORS.green} />
                        ) : null}
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: claimed ? SHOP_COLORS.green : SHOP_COLORS.white,
                          }}
                        >
                          {claimed ? 'Claimed' : 'Claim'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col" style={{ gap: 12 }}>
            <span style={{ fontSize: 17, fontWeight: 800, color: SHOP_COLORS.ink }}>
              Recent Activity
            </span>

            <div
              className="flex flex-col"
              style={{
                backgroundColor: SHOP_COLORS.surface,
                borderRadius: 18,
                paddingLeft: 14,
                paddingRight: 14,
                paddingTop: 6,
                paddingBottom: 6,
              }}
            >
              {state.shopCashActivity.map((entry, idx) => {
                const isEarned = entry.deltaCents >= 0;
                const isLast = idx === state.shopCashActivity.length - 1;

                return (
                  <div
                    key={entry.id}
                    className="flex flex-row items-center justify-between"
                    style={{
                      paddingTop: 12,
                      paddingBottom: 12,
                      borderBottomWidth: isLast ? 0 : 1,
                      borderBottomColor: SHOP_COLORS.border,
                      gap: 12,
                    }}
                  >
                    <div
                      className="flex flex-row items-center"
                      style={{ gap: 10, flexGrow: 1, flexShrink: 1 }}
                    >
                      <div
                        className="flex items-center justify-center"
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 999,
                          backgroundColor: isEarned ? SHOP_COLORS.greenSoft : SHOP_COLORS.white,
                          flexShrink: 0,
                        }}
                      >
                        <Icon
                          name={isEarned ? 'sparkles' : 'cart'}
                          size={16}
                          color={isEarned ? SHOP_COLORS.green : SHOP_COLORS.ink}
                        />
                      </div>

                      <div className="flex flex-col" style={{ flexShrink: 1, gap: 2 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: SHOP_COLORS.ink }}>
                          {entry.title}
                        </span>
                        <span style={{ fontSize: 11, color: SHOP_COLORS.muted }}>
                          {entry.dateLabel}
                        </span>
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: isEarned ? SHOP_COLORS.green : SHOP_COLORS.ink,
                        flexShrink: 0,
                      }}
                    >
                      {isEarned ? `+${formatMoney(entry.deltaCents)}` : formatMoney(entry.deltaCents)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </scroll>
    </div>
  );
}
