import { SHOP_COLORS } from './theme';

export function RouteMapSvg({
  progress,
  height = 176,
  compact = false,
}: {
  readonly progress: number;
  readonly height?: number;
  readonly compact?: boolean;
}) {
  const clamped = Math.max(0.08, Math.min(1, progress));
  const w = 360;
  const h = compact ? 120 : 180;

  // Quadratic Bezier path kept below top floating pills so badges never overlap route pins
  const x0 = 48;
  const y0 = Math.round(h * 0.78);
  const cx = Math.round(w * 0.48);
  const cy = Math.round(h * 0.34);
  const x1 = w - 48;
  const y1 = Math.round(h * 0.56);

  const t = clamped;
  const inv = 1 - t;
  const px = Math.round(inv * inv * x0 + 2 * inv * t * cx + t * t * x1);
  const py = Math.round(inv * inv * y0 + 2 * inv * t * cy + t * t * y1);

  const subCx = Math.round(x0 + (cx - x0) * t);
  const subCy = Math.round(y0 + (cy - y0) * t);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">
    <rect width="${w}" height="${h}" fill="#EEF1F6"/>
    <path d="M-10 ${Math.round(h * 0.86)} Q 90 ${Math.round(h * 0.65)} 175 ${Math.round(h * 0.88)} T 370 ${Math.round(h * 0.76)} L 370 ${h} L -10 ${h} Z" fill="#DCE8F8"/>
    <rect x="18" y="14" width="76" height="36" rx="8" fill="#E1ECE4"/>
    <rect x="242" y="${Math.round(h * 0.62)}" width="92" height="34" rx="8" fill="#E1ECE4"/>
    <path d="M0 ${Math.round(h * 0.38)} L ${w} ${Math.round(h * 0.28)}" stroke="#FFFFFF" stroke-width="5"/>
    <path d="M0 ${Math.round(h * 0.68)} L ${w} ${Math.round(h * 0.60)}" stroke="#FFFFFF" stroke-width="4"/>
    <path d="M112 0 L 92 ${h}" stroke="#FFFFFF" stroke-width="4.5"/>
    <path d="M236 0 L 254 ${h}" stroke="#FFFFFF" stroke-width="4.5"/>
    <path d="M174 0 L 174 ${h}" stroke="#FFFFFF" stroke-width="2.5"/>
    <path d="M${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#C8C3E8" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/>
    <path d="M${x0} ${y0} Q ${subCx} ${subCy} ${px} ${py}" fill="none" stroke="${SHOP_COLORS.purple}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="${x0}" cy="${y0}" r="6" fill="#FFFFFF" stroke="${SHOP_COLORS.purple}" stroke-width="3"/>
    <circle cx="${x1}" cy="${y1}" r="7" fill="${clamped >= 1 ? SHOP_COLORS.green : '#111111'}" stroke="#FFFFFF" stroke-width="2.5"/>
    <circle cx="${px}" cy="${py}" r="14" fill="rgba(84, 51, 235, 0.2)"/>
    <circle cx="${px}" cy="${py}" r="8" fill="${SHOP_COLORS.purple}" stroke="#FFFFFF" stroke-width="2.8"/>
  </svg>`;

  return (
    <div
      style={{
        width: '100%',
        height,
        backgroundColor: '#EEF1F6',
        overflow: 'hidden',
      }}
    >
      <svg src={svg} gpu={false} sync={true} threaded={false} style={{ width: '100%', height }} />
    </div>
  );
}
