import { CATEGORIES, PRODUCTS, STORES, STORES_BY_ID } from '../data/catalog';
import { type CategoryId, type Product, type SearchSort, type Store } from '../model/types';
import { useShopStore } from '../state/shopStore';
import { Icon } from '../ui/Icons';
import { ProductCard } from '../ui/ProductCard';
import { SHOP_COLORS, SHOP_SHADOWS } from '../ui/theme';

const SORT_OPTIONS: readonly { readonly id: SearchSort; readonly label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'top_rated', label: 'Top rated' },
  { id: 'price_asc', label: 'Price: Low' },
  { id: 'price_desc', label: 'Price: High' },
];

const CATEGORY_LABEL_BY_ID: Readonly<Record<string, string>> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category.label]),
);

function readInputValue(event: unknown): string {
  if (typeof event !== 'object' || event === null) {
    return '';
  }
  if (
    'target' in event &&
    typeof event.target === 'object' &&
    event.target !== null &&
    'value' in event.target &&
    event.target.value != null
  ) {
    return String(event.target.value);
  }
  if ('data' in event && event.data != null) {
    return String(event.data);
  }
  return '';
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

function filterTrendingStores(stores: readonly Store[], query: string): readonly Store[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) {
    return stores;
  }
  return stores.filter((store) => store.name.toLowerCase().includes(normalized));
}

function sortProducts(products: readonly Product[], sort: SearchSort): readonly Product[] {
  switch (sort) {
    case 'featured':
      return products;
    case 'price_asc':
      return [...products].sort((a, b) => a.priceCents - b.priceCents);
    case 'price_desc':
      return [...products].sort((a, b) => b.priceCents - a.priceCents);
    case 'top_rated':
      return [...products].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    default: {
      const _exhaustive: never = sort;
      return _exhaustive;
    }
  }
}

function filterAndSortProducts(
  products: readonly Product[],
  query: string,
  category: CategoryId,
  sort: SearchSort,
): readonly Product[] {
  const normalized = query.trim().toLowerCase();
  const filtered = products.filter((product) => {
    if (category !== 'all' && product.category !== category) {
      return false;
    }
    if (normalized.length === 0) {
      return true;
    }
    const storeName = STORES_BY_ID[product.storeId]?.name ?? '';
    const categoryLabel = CATEGORY_LABEL_BY_ID[product.category] ?? '';
    return (
      product.title.toLowerCase().includes(normalized) ||
      product.subtitle.toLowerCase().includes(normalized) ||
      product.category.toLowerCase().includes(normalized) ||
      categoryLabel.toLowerCase().includes(normalized) ||
      storeName.toLowerCase().includes(normalized)
    );
  });
  return sortProducts(filtered, sort);
}

/**
 * Search and catalog discovery screen with category, sort, and merchant filters.
 */
export function SearchScreen({
  topInset,
  bottomInset,
}: {
  readonly topInset: number;
  readonly bottomInset: number;
}) {
  const { state, dispatch } = useShopStore();
  const trendingStores = filterTrendingStores(STORES, state.searchQuery);
  const matchingProducts = filterAndSortProducts(
    PRODUCTS,
    state.searchQuery,
    state.searchCategory,
    state.searchSort,
  );

  function resetFilters(): void {
    dispatch({ type: 'setSearchQuery', query: '' });
    dispatch({ type: 'setSearchCategory', category: 'all' });
    dispatch({ type: 'setSearchSort', sort: 'featured' });
  }

  return (
    <div
      className="flex flex-col h-full w-full"
      style={{ backgroundColor: SHOP_COLORS.white }}
    >
      <div
        style={{
          paddingTop: topInset + 10,
          paddingLeft: 16,
          paddingRight: 16,
          paddingBottom: 10,
          backgroundColor: SHOP_COLORS.white,
          flexShrink: 0,
        }}
      >
        <div
          className="flex flex-row items-center"
          style={{
            backgroundColor: SHOP_COLORS.surface,
            borderRadius: 999,
            height: 46,
            paddingLeft: 14,
            paddingRight: 10,
            gap: 8,
          }}
        >
          <Icon name="search" size={18} color={SHOP_COLORS.muted} />
          <input
            type="text"
            value={state.searchQuery}
            placeholder="Search products, brands, deals..."
            onInput={(e: unknown) =>
              dispatch({ type: 'setSearchQuery', query: readInputValue(e) })
            }
            style={{
              flexGrow: 1,
              flexShrink: 1,
              minWidth: 0,
              height: 38,
              fontSize: 15,
              color: SHOP_COLORS.ink,
              backgroundColor: 'transparent',
              borderWidth: 0,
              padding: 0,
            }}
          />
          {state.searchQuery.length > 0 ? (
            <div
              className="flex items-center justify-center"
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                backgroundColor: SHOP_COLORS.border,
                flexShrink: 0,
              }}
              onClick={() => dispatch({ type: 'setSearchQuery', query: '' })}
            >
              <Icon name="close" size={14} color={SHOP_COLORS.ink} />
            </div>
          ) : null}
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
            gap: 16,
          }}
        >
          <div className="flex flex-col" style={{ gap: 10 }}>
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
                const selected = state.searchCategory === category.id;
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
                    onClick={() =>
                      dispatch({ type: 'setSearchCategory', category: category.id })
                    }
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div
              className="flex flex-row items-center"
              style={{
                overflowX: 'auto',
                paddingLeft: 16,
                paddingRight: 16,
                gap: 8,
                width: '100%',
              }}
            >
              {SORT_OPTIONS.map((option) => {
                const selected = state.searchSort === option.id;
                return (
                  <button
                    key={option.id}
                    style={{
                      flexShrink: 0,
                      borderRadius: 999,
                      paddingLeft: 12,
                      paddingRight: 12,
                      paddingTop: 6,
                      paddingBottom: 6,
                      backgroundColor: selected
                        ? SHOP_COLORS.purpleSoft
                        : SHOP_COLORS.white,
                      color: selected ? SHOP_COLORS.purple : SHOP_COLORS.inkSecondary,
                      borderWidth: 1,
                      borderColor: selected ? SHOP_COLORS.purple : SHOP_COLORS.border,
                      fontSize: 12,
                      fontWeight: selected ? 700 : 600,
                      whiteSpace: 'nowrap',
                    }}
                    onClick={() => dispatch({ type: 'setSearchSort', sort: option.id })}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {trendingStores.length > 0 ? (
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
                  Trending shops
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: SHOP_COLORS.muted,
                  }}
                >
                  {`${trendingStores.length} ${trendingStores.length === 1 ? 'shop' : 'shops'}`}
                </span>
              </div>

              <div
                className="flex flex-row"
                style={{
                  overflowX: 'auto',
                  paddingLeft: 16,
                  paddingRight: 16,
                  paddingBottom: 4,
                  gap: 12,
                  width: '100%',
                }}
              >
                {trendingStores.map((store) => {
                  const isFollowing = state.followedStoreIds.includes(store.id);
                  return (
                    <div
                      key={store.id}
                      className="flex flex-col"
                      style={{
                        width: 248,
                        flexShrink: 0,
                        borderRadius: 18,
                        backgroundColor: SHOP_COLORS.white,
                        borderWidth: 1,
                        borderColor: SHOP_COLORS.borderLight,
                        boxShadow: SHOP_SHADOWS.card,
                        overflow: 'hidden',
                      }}
                      onClick={() =>
                        dispatch({
                          type: 'pushOverlay',
                          route: { kind: 'store', storeId: store.id },
                        })
                      }
                    >
                      <div
                        className="relative"
                        style={{
                          width: '100%',
                          height: 86,
                          backgroundColor: store.accentHex,
                          overflow: 'hidden',
                        }}
                      >
                        <img
                          src={store.coverImageUrl}
                          style={{
                            width: '100%',
                            height: 86,
                            objectFit: 'cover',
                          }}
                        />
                        {store.shopCashBoostLabel ? (
                          <div
                            style={{
                              position: 'absolute',
                              top: 8,
                              left: 8,
                              backgroundColor: SHOP_COLORS.purple,
                              borderRadius: 999,
                              paddingLeft: 8,
                              paddingRight: 8,
                              paddingTop: 3,
                              paddingBottom: 3,
                            }}
                          >
                            <span
                              style={{
                                color: SHOP_COLORS.white,
                                fontSize: 10,
                                fontWeight: 700,
                              }}
                            >
                              {store.shopCashBoostLabel}
                            </span>
                          </div>
                        ) : null}
                      </div>

                      <div
                        className="flex flex-row items-center justify-between"
                        style={{ padding: 12, gap: 8 }}
                      >
                        <div
                          className="flex flex-row items-center"
                          style={{
                            gap: 10,
                            flexGrow: 1,
                            flexShrink: 1,
                            minWidth: 0,
                          }}
                        >
                          <div
                            className="flex items-center justify-center"
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 999,
                              backgroundColor: store.avatarBgHex,
                              flexShrink: 0,
                            }}
                          >
                            <span
                              style={{
                                color: store.avatarTextHex,
                                fontSize: 13,
                                fontWeight: 800,
                              }}
                            >
                              {store.initials}
                            </span>
                          </div>

                          <div
                            className="flex flex-col"
                            style={{
                              flexGrow: 1,
                              flexShrink: 1,
                              minWidth: 0,
                              gap: 2,
                            }}
                          >
                            <div
                              className="flex flex-row items-center"
                              style={{ gap: 4 }}
                            >
                              <span
                                style={{
                                  fontSize: 14,
                                  fontWeight: 700,
                                  color: SHOP_COLORS.ink,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {store.name}
                              </span>
                              {store.verified ? (
                                <Icon
                                  name="verified"
                                  size={14}
                                  color={SHOP_COLORS.purple}
                                />
                              ) : null}
                            </div>

                            <div
                              className="flex flex-row items-center"
                              style={{ gap: 3 }}
                            >
                              <Icon name="star" size={11} color={SHOP_COLORS.ink} />
                              <span
                                style={{
                                  fontSize: 11,
                                  fontWeight: 600,
                                  color: SHOP_COLORS.inkSecondary,
                                }}
                              >
                                {`${store.rating.toFixed(1)} (${store.reviewCountLabel})`}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          style={{
                            flexShrink: 0,
                            borderRadius: 999,
                            paddingLeft: 12,
                            paddingRight: 12,
                            paddingTop: 6,
                            paddingBottom: 6,
                            backgroundColor: isFollowing
                              ? SHOP_COLORS.surface
                              : SHOP_COLORS.ink,
                            color: isFollowing ? SHOP_COLORS.ink : SHOP_COLORS.white,
                            fontSize: 12,
                            fontWeight: 700,
                            borderWidth: 0,
                            whiteSpace: 'nowrap',
                          }}
                          onClick={(e: unknown) => {
                            stopEventPropagation(e);
                            dispatch({
                              type: 'toggleFollowStore',
                              storeId: store.id,
                            });
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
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
                {state.searchQuery.trim().length > 0 ? 'Products' : 'Explore products'}
              </span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: SHOP_COLORS.muted,
                }}
              >
                {`${matchingProducts.length} ${matchingProducts.length === 1 ? 'result' : 'results'}`}
              </span>
            </div>

            {matchingProducts.length > 0 ? (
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
                {matchingProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div
                className="flex flex-col items-center justify-center"
                style={{
                  marginLeft: 16,
                  marginRight: 16,
                  marginTop: 8,
                  paddingTop: 32,
                  paddingBottom: 32,
                  paddingLeft: 24,
                  paddingRight: 24,
                  borderRadius: 20,
                  backgroundColor: SHOP_COLORS.surface,
                  gap: 12,
                }}
              >
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 999,
                    backgroundColor: SHOP_COLORS.purpleSoft,
                  }}
                >
                  <Icon name="search" size={26} color={SHOP_COLORS.purple} />
                </div>
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 700,
                    color: SHOP_COLORS.ink,
                    textAlign: 'center',
                  }}
                >
                  No matching products
                </span>
                <span
                  style={{
                    fontSize: 13,
                    color: SHOP_COLORS.muted,
                    textAlign: 'center',
                    lineHeight: '19px',
                  }}
                >
                  Try searching another keyword or reset your category and sort filters.
                </span>
                <button
                  style={{
                    marginTop: 4,
                    backgroundColor: SHOP_COLORS.purple,
                    color: SHOP_COLORS.white,
                    borderRadius: 999,
                    paddingLeft: 20,
                    paddingRight: 20,
                    paddingTop: 11,
                    paddingBottom: 11,
                    fontSize: 14,
                    fontWeight: 700,
                    borderWidth: 0,
                  }}
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </scroll>
    </div>
  );
}
