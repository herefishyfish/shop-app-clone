import { SHOP_COLORS } from './theme';

export type IconName =
  | 'home'
  | 'homeFilled'
  | 'search'
  | 'orders'
  | 'ordersFilled'
  | 'heart'
  | 'heartFilled'
  | 'cart'
  | 'sparkles'
  | 'star'
  | 'chevronRight'
  | 'chevronLeft'
  | 'close'
  | 'check'
  | 'truck'
  | 'copy'
  | 'verified'
  | 'shield'
  | 'sliders'
  | 'plus'
  | 'minus'
  | 'share'
  | 'trash';

function iconMarkup(name: IconName, color: string): string {
  switch (name) {
    case 'home':
      return `<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'homeFilled':
      return `<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" fill="${color}" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case 'search':
      return `<circle cx="11" cy="11" r="7" fill="none" stroke="${color}" stroke-width="2.2"/><path d="M20 20l-3.8-3.8" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'orders':
      return `<path d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><path d="M12 12l8-4.8M12 12L4 7.2M12 12v9.5" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'ordersFilled':
      return `<path d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5Z" fill="${color}"/><path d="M12 12l7.5-4.5M12 12L4.5 7.5M12 12v9" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>`;
    case 'heart':
      return `<path d="M12 20.5s-7.5-4.7-9.2-9C1.5 8.1 3.7 4.5 7.3 4.5c2 0 3.5 1 4.7 2.5 1.2-1.5 2.7-2.5 4.7-2.5 3.6 0 5.8 3.6 4.5 7-1.7 4.3-9.2 9-9.2 9Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'heartFilled':
      return `<path d="M12 20.5s-7.5-4.7-9.2-9C1.5 8.1 3.7 4.5 7.3 4.5c2 0 3.5 1 4.7 2.5 1.2-1.5 2.7-2.5 4.7-2.5 3.6 0 5.8 3.6 4.5 7-1.7 4.3-9.2 9-9.2 9Z" fill="${color}"/>`;
    case 'cart':
      return `<path d="M6 7h12l-1 13H7L6 7Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><path d="M9 7V6a3 3 0 0 1 6 0v1" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
    case 'sparkles':
      return `<path d="M12 2l2.1 6.2L20.5 10l-6.4 1.8L12 18l-2.1-6.2L3.5 10l6.4-1.8L12 2Z" fill="${color}"/><circle cx="19" cy="18" r="1.8" fill="${color}"/>`;
    case 'star':
      return `<path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z" fill="${color}"/>`;
    case 'chevronRight':
      return `<path d="M9 5l7 7-7 7" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'chevronLeft':
      return `<path d="M15 5l-7 7 7 7" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'close':
      return `<path d="M6 6l12 12M18 6L6 18" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'check':
      return `<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'truck':
      return `<path d="M2 6h12v10H2V6Zm12 3h4.5l2.5 3v4h-7V9Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2" fill="none" stroke="${color}" stroke-width="2"/><circle cx="17.5" cy="18" r="2" fill="none" stroke="${color}" stroke-width="2"/>`;
    case 'copy':
      return `<rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="${color}" stroke-width="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" fill="none" stroke="${color}" stroke-width="2"/>`;
    case 'verified':
      return `<circle cx="12" cy="12" r="9.5" fill="${color}"/><path d="M8 12.3l2.7 2.7 5.3-5.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'shield':
      return `<path d="M12 2.5l7.5 3.2v6c0 4.6-3.2 8.2-7.5 9.8-4.3-1.6-7.5-5.2-7.5-9.8v-6L12 2.5Z" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><path d="M9 12l2.2 2.2L15.5 10" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'sliders':
      return `<path d="M4 7h16M4 17h16" stroke="${color}" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="7" r="2.3" fill="#FFFFFF" stroke="${color}" stroke-width="2"/><circle cx="15" cy="17" r="2.3" fill="#FFFFFF" stroke="${color}" stroke-width="2"/>`;
    case 'plus':
      return `<path d="M12 5v14M5 12h14" stroke="${color}" stroke-width="2.3" stroke-linecap="round"/>`;
    case 'minus':
      return `<path d="M5 12h14" stroke="${color}" stroke-width="2.3" stroke-linecap="round"/>`;
    case 'share':
      return `<path d="M12 4v11M8 8l4-4 4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'trash':
      return `<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    default: {
      const _exhaustive: never = name;
      return _exhaustive;
    }
  }
}

export function Icon({
  name,
  size = 20,
  color = SHOP_COLORS.ink,
}: {
  readonly name: IconName;
  readonly size?: number;
  readonly color?: string;
}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}">${iconMarkup(name, color)}</svg>`;
  return (
    <svg
      src={svg}
      gpu={false}
      sync={true}
      threaded={false}
      style={{ width: size, height: size, flexShrink: 0 }}
    />
  );
}

export function ShopWordmark({ height = 26, color = SHOP_COLORS.purple }: { readonly height?: number; readonly color?: string }) {
  const width = Math.round(height * 3.15);
  return (
    <span
      style={{
        fontSize: height,
        fontWeight: 800,
        color,
        letterSpacing: -1.1,
        lineHeight: `${height + 2}px`,
        width,
      }}
    >
      shop
    </span>
  );
}

export function ShopPayBadge({ compact = false }: { readonly compact?: boolean }) {
  return (
    <div
      className="flex flex-row items-center"
      style={{ gap: compact ? 3 : 4 }}
    >
      <span
        style={{
          color: '#FFFFFF',
          fontSize: compact ? 15 : 18,
          fontWeight: 800,
          letterSpacing: -0.6,
        }}
      >
        shop
      </span>
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 4,
          paddingLeft: compact ? 4 : 5,
          paddingRight: compact ? 4 : 5,
          paddingTop: 1,
          paddingBottom: 1,
        }}
      >
        <span
          style={{
            color: SHOP_COLORS.purple,
            fontSize: compact ? 10 : 11,
            fontWeight: 800,
            letterSpacing: 0.2,
          }}
        >
          Pay
        </span>
      </div>
    </div>
  );
}
