import { PRODUCTS_BY_ID, STORES_BY_ID } from '../data/catalog';
import { formatMoney, type CartItem, type Product, type Store, type StoreId } from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon, ShopPayBadge } from '../ui/Icons';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

interface ResolvedCartLine {
  readonly item: CartItem;
  readonly product: Product;
  readonly lineTotalCents: number;
  readonly lineEarnCents: number;
}

interface StoreCartGroup {
  readonly storeId: StoreId;
  readonly store: Store | undefined;
  readonly lines: readonly ResolvedCartLine[];
  readonly totalUnits: number;
  readonly subtotalCents: number;
  readonly earnedCents: number;
  readonly allFreeShipping: boolean;
}

function groupCartByStore(cartItems: readonly CartItem[]): readonly StoreCartGroup[] {
  const byStore = new Map<StoreId, ResolvedCartLine[]>();

  for (const item of cartItems) {
    const product = PRODUCTS_BY_ID[item.productId];
    if (!product) continue;

    const lineTotalCents = product.priceCents * item.quantity;
    const lineEarnCents = Math.round(lineTotalCents * 0.01 * product.shopCashMultiplier);
    const existing = byStore.get(item.storeId);
    const resolved: ResolvedCartLine = { item, product, lineTotalCents, lineEarnCents };

    if (existing) {
      existing.push(resolved);
    } else {
      byStore.set(item.storeId, [resolved]);
    }
  }

  const groups: StoreCartGroup[] = [];
  for (const [id, lines] of byStore.entries()) {
    let totalUnits = 0;
    let subtotalCents = 0;
    let earnedCents = 0;
    let allFreeShipping = true;

    for (const line of lines) {
      totalUnits += line.item.quantity;
      subtotalCents += line.lineTotalCents;
      earnedCents += line.lineEarnCents;
      if (!line.product.freeShipping) {
        allFreeShipping = false;
      }
    }

    groups.push({
      storeId: id,
      store: STORES_BY_ID[id],
      lines,
      totalUnits,
      subtotalCents,
      earnedCents,
      allFreeShipping,
    });
  }

  return groups;
}

export function CartScreen({
  topInset,
  bottomInset,
}: {
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch, totalCartCount } = useShopStore();
  const groups = groupCartByStore(state.cartItems);

  return (
    <div
      className="flex flex-col h-full w-full"
      style={{ backgroundColor: SHOP_COLORS.surface }}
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
          borderBottomColor: SHOP_COLORS.border,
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
            <Icon name="chevronLeft" size={20} color={SHOP_COLORS.ink} />
          </div>

          <div className="flex flex-row items-center" style={{ gap: 8 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: SHOP_COLORS.ink }}>
              Cart
            </span>
            <div
              className="flex items-center justify-center"
              style={{
                minWidth: 24,
                height: 24,
                borderRadius: 999,
                paddingLeft: 8,
                paddingRight: 8,
                backgroundColor: totalCartCount > 0 ? SHOP_COLORS.purpleSoft : SHOP_COLORS.surface,
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: totalCartCount > 0 ? SHOP_COLORS.purple : SHOP_COLORS.muted,
                }}
              >
                {totalCartCount}
              </span>
            </div>
          </div>
        </div>

        <div
          className="flex flex-row items-center"
          style={{
            backgroundColor: SHOP_COLORS.purpleTint,
            borderColor: SHOP_COLORS.purpleSoft,
            borderWidth: 1,
            borderRadius: 999,
            paddingLeft: 10,
            paddingRight: 10,
            paddingTop: 6,
            paddingBottom: 6,
            gap: 5,
          }}
          onClick={() => dispatch({ type: 'pushOverlay', route: { kind: 'shopCash' } })}
        >
          <Icon name="sparkles" size={14} color={SHOP_COLORS.purple} />
          <span style={{ fontSize: 12, fontWeight: 800, color: SHOP_COLORS.purple }}>
            {formatMoney(state.shopCashBalanceCents)}
          </span>
        </div>
      </div>

      {groups.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center"
          style={{
            flexGrow: 1,
            paddingLeft: 32,
            paddingRight: 32,
            paddingBottom: bottomInset + 24,
            gap: 12,
          }}
        >
          <div
            className="flex items-center justify-center"
            style={{
              width: 72,
              height: 72,
              borderRadius: 999,
              backgroundColor: SHOP_COLORS.purpleSoft,
              marginBottom: 4,
            }}
          >
            <Icon name="cart" size={32} color={SHOP_COLORS.purple} />
          </div>

          <span style={{ fontSize: 20, fontWeight: 800, color: SHOP_COLORS.ink }}>
            Your cart is empty
          </span>

          <span
            className="text-center"
            style={{
              fontSize: 14,
              color: SHOP_COLORS.muted,
              lineHeight: '20px',
            }}
          >
            Add items from your favorite brands and check out in seconds with Shop Pay.
          </span>

          <div
            className="flex items-center justify-center"
            style={{
              marginTop: 8,
              height: 48,
              paddingLeft: 28,
              paddingRight: 28,
              borderRadius: 999,
              backgroundColor: SHOP_COLORS.purple,
            }}
            onClick={() => dispatch({ type: 'selectTab', tab: 'home' })}
          >
            <span style={{ fontSize: 15, fontWeight: 700, color: SHOP_COLORS.white }}>
              Start shopping
            </span>
          </div>
        </div>
      ) : (
        <scroll style={{ flexGrow: 1, minHeight: 0, width: '100%' }}>
          <div
            className="flex flex-col"
            style={{
              padding: 16,
              gap: 16,
              paddingBottom: Math.max(24, bottomInset + 24),
            }}
          >
            {groups.map((group) => (
              <div
                key={group.storeId}
                className="flex flex-col"
                style={{
                  backgroundColor: SHOP_COLORS.white,
                  borderRadius: 20,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: SHOP_COLORS.borderLight,
                  boxShadow: SHOP_SHADOWS.card,
                  gap: 14,
                }}
              >
                <div
                  className="flex flex-row items-center justify-between"
                  onClick={() =>
                    dispatch({
                      type: 'pushOverlay',
                      route: { kind: 'store', storeId: group.storeId },
                    })
                  }
                >
                  <div className="flex flex-row items-center" style={{ gap: 10 }}>
                    <div
                      className="flex items-center justify-center"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 999,
                        backgroundColor: group.store?.avatarBgHex ?? SHOP_COLORS.ink,
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          color: group.store?.avatarTextHex ?? SHOP_COLORS.white,
                          fontSize: 12,
                          fontWeight: 800,
                        }}
                      >
                        {group.store?.initials ?? 'SH'}
                      </span>
                    </div>

                    <div className="flex flex-col" style={{ gap: 2 }}>
                      <div className="flex flex-row items-center" style={{ gap: 5 }}>
                        <span style={{ fontSize: 16, fontWeight: 700, color: SHOP_COLORS.ink }}>
                          {group.store?.name ?? 'Shop Merchant'}
                        </span>
                        {group.store?.verified ? (
                          <Icon name="verified" size={14} color={SHOP_COLORS.purple} />
                        ) : null}
                      </div>

                      <div className="flex flex-row items-center" style={{ gap: 4 }}>
                        <Icon
                          name="truck"
                          size={12}
                          color={group.allFreeShipping ? SHOP_COLORS.green : SHOP_COLORS.muted}
                        />
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: group.allFreeShipping ? SHOP_COLORS.green : SHOP_COLORS.muted,
                          }}
                        >
                          {group.allFreeShipping
                            ? 'Free shipping included'
                            : 'Shipping calculated at checkout'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Icon name="chevronRight" size={18} color={SHOP_COLORS.subtle} />
                </div>

                <div style={{ height: 1, backgroundColor: SHOP_COLORS.borderLight }} />

                <div className="flex flex-col" style={{ gap: 14 }}>
                  {group.lines.map(({ item, product }) => (
                    <div
                      key={item.key}
                      className="flex flex-row items-start"
                      style={{ gap: 12 }}
                    >
                      <div
                        style={{
                          width: 72,
                          height: 72,
                          borderRadius: 14,
                          backgroundColor: product.backdropHex,
                          overflow: 'hidden',
                          flexShrink: 0,
                        }}
                        onClick={() =>
                          dispatch({
                            type: 'pushOverlay',
                            route: { kind: 'product', productId: product.id },
                          })
                        }
                      >
                        <img
                          src={product.imageUrl}
                          style={{ width: 72, height: 72, objectFit: 'cover' }}
                        />
                      </div>

                      <div
                        className="flex flex-col"
                        style={{ flexGrow: 1, flexShrink: 1, gap: 6 }}
                      >
                        <div
                          className="flex flex-row items-start justify-between"
                          style={{ gap: 8 }}
                        >
                          <div
                            className="flex flex-col"
                            style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}
                            onClick={() =>
                              dispatch({
                                type: 'pushOverlay',
                                route: { kind: 'product', productId: product.id },
                              })
                            }
                          >
                            <span
                              style={{
                                fontSize: 14,
                                fontWeight: 700,
                                color: SHOP_COLORS.ink,
                                lineHeight: '19px',
                              }}
                            >
                              {product.title}
                            </span>
                            <span style={{ fontSize: 12, color: SHOP_COLORS.muted }}>
                              {`${item.colorName} · ${item.size}`}
                            </span>
                          </div>

                          <div
                            className="flex items-center justify-center"
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 999,
                              backgroundColor: SHOP_COLORS.surface,
                              flexShrink: 0,
                            }}
                            onClick={() => dispatch({ type: 'removeCartItem', key: item.key })}
                          >
                            <Icon name="trash" size={15} color={SHOP_COLORS.muted} />
                          </div>
                        </div>

                        <div
                          className="flex flex-row items-center justify-between"
                          style={{ marginTop: 2 }}
                        >
                          <span style={{ fontSize: 15, fontWeight: 800, color: SHOP_COLORS.ink }}>
                            {formatMoney(product.priceCents)}
                          </span>

                          <div
                            className="flex flex-row items-center"
                            style={{
                              height: 32,
                              borderRadius: 999,
                              backgroundColor: SHOP_COLORS.surface,
                              borderWidth: 1,
                              borderColor: SHOP_COLORS.border,
                            }}
                          >
                            <div
                              className="flex items-center justify-center"
                              style={{ width: 32, height: 32 }}
                              onClick={() =>
                                dispatch({ type: 'updateCartQty', key: item.key, delta: -1 })
                              }
                            >
                              <Icon name="minus" size={14} color={SHOP_COLORS.ink} />
                            </div>

                            <div
                              className="flex items-center justify-center"
                              style={{ minWidth: 24 }}
                            >
                              <span
                                style={{
                                  fontSize: 13,
                                  fontWeight: 700,
                                  color: SHOP_COLORS.ink,
                                }}
                              >
                                {item.quantity}
                              </span>
                            </div>

                            <div
                              className="flex items-center justify-center"
                              style={{ width: 32, height: 32 }}
                              onClick={() =>
                                dispatch({ type: 'updateCartQty', key: item.key, delta: 1 })
                              }
                            >
                              <Icon name="plus" size={14} color={SHOP_COLORS.ink} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ height: 1, backgroundColor: SHOP_COLORS.borderLight }} />

                <div className="flex flex-col" style={{ gap: 8 }}>
                  <div className="flex flex-row items-center justify-between">
                    <span style={{ fontSize: 14, color: SHOP_COLORS.inkSecondary }}>
                      {`Subtotal (${group.totalUnits} ${group.totalUnits === 1 ? 'item' : 'items'})`}
                    </span>
                    <span style={{ fontSize: 16, fontWeight: 800, color: SHOP_COLORS.ink }}>
                      {formatMoney(group.subtotalCents)}
                    </span>
                  </div>

                  {group.earnedCents > 0 ? (
                    <div
                      className="flex flex-row items-center"
                      style={{
                        backgroundColor: SHOP_COLORS.purpleTint,
                        borderRadius: 10,
                        paddingLeft: 10,
                        paddingRight: 10,
                        paddingTop: 6,
                        paddingBottom: 6,
                        gap: 6,
                      }}
                    >
                      <Icon name="sparkles" size={14} color={SHOP_COLORS.purple} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: SHOP_COLORS.purple }}>
                        {`Earn ${formatMoney(group.earnedCents)} in Shop Cash`}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div
                  className="flex flex-row items-center justify-center"
                  style={{
                    height: 50,
                    borderRadius: 999,
                    backgroundColor: SHOP_COLORS.purple,
                    gap: 6,
                  }}
                  onClick={() =>
                    dispatch({
                      type: 'pushOverlay',
                      route: { kind: 'shopPay', storeId: group.storeId },
                    })
                  }
                >
                  <span style={{ fontSize: 15, fontWeight: 700, color: SHOP_COLORS.white }}>
                    Check out with
                  </span>
                  <ShopPayBadge compact={true} />
                </div>
              </div>
            ))}
          </div>
        </scroll>
      )}
    </div>
  );
}
