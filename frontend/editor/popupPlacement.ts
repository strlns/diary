export type Box = { left: number; top: number; right: number; bottom: number };
export type AnchorBox = { left: number; top: number; bottom: number };
export type Mode = 'caret' | 'selection' | 'touch-selection' | 'link';
export type Side = 'above' | 'below';

export function clipped(rect: Box, bounds: Box): Box | undefined {
  const left = Math.max(bounds.left, rect.left);
  const right = Math.min(bounds.right, Math.max(rect.right, rect.left + 1));
  const top = Math.max(bounds.top, rect.top);
  const bottom = Math.min(bounds.bottom, rect.bottom);
  if (left < right && top < bottom) return { left, right, top, bottom };
}

// A wrapped selection can span the whole editor even when its active end
// is a short word. Use that line for x and protect every visible line for y.
export function selectionAnchor(fragments: Box[], focus: AnchorBox, bounds: Box) {
  const visible = fragments.map((r) => clipped(r, bounds)).filter((r) => !!r);
  if (!visible.length) return;
  const y = (focus.top + focus.bottom) / 2;
  const distance = (r: Box) =>
    Math.hypot(
      Math.max(0, r.top - y, y - r.bottom),
      Math.max(0, r.left - focus.left, focus.left - r.right),
    );
  const active = visible.reduce((a, b) => (distance(a) <= distance(b) ? a : b));
  return {
    left: (active.left + active.right) / 2,
    top: Math.min(...visible.map((r) => r.top)),
    bottom: Math.max(...visible.map((r) => r.bottom)),
  };
}

export function placement(
  bounds: Box,
  anchor: AnchorBox,
  mode: Exclude<Mode, 'touch-selection'>,
  size: { width: number; height: number; minimum: number },
  previous?: Side,
) {
  const selection = mode === 'selection';
  const above = anchor.top - bounds.top;
  const below = bounds.bottom - anchor.bottom;
  const gap = selection ? 8 : 6;
  const room = (side: Side) => (side === 'above' ? above : below) - gap;
  const first = previous ?? (selection ? 'above' : 'below');
  const other = first === 'above' ? 'below' : 'above';
  const side =
    room(first) >= size.height
      ? first
      : room(other) >= size.height
        ? other
        : room(first) >= room(other)
          ? first
          : other;
  const height = Math.min(size.height, Math.floor(room(side)));
  if (height < size.minimum || size.width > bounds.right - bounds.left + 0.5) return;
  const x = anchor.left - (selection ? size.width / 2 : 0);
  return {
    side,
    x: Math.max(bounds.left, Math.min(x, bounds.right - size.width)),
    y: side === 'above' ? anchor.top - gap - height : anchor.bottom + gap,
    height,
  };
}

export function dock(
  bounds: Box,
  anchor: AnchorBox,
  width: number,
  height: number,
  previous?: Side,
) {
  const above = anchor.top - bounds.top,
    below = bounds.bottom - anchor.bottom;
  const need = height + 12;
  if (Math.max(above, below) < need || width > bounds.right - bounds.left + 0.5) return;
  // Keep the edge stable across the midpoint, but move away when the
  // selection enters the last third of the available space.
  const keep = Math.max(need, (above + below) / 3);
  const side =
    previous && (previous === 'above' ? above : below) >= keep
      ? previous
      : above > below
        ? 'above'
        : 'below';
  return {
    side,
    x: (bounds.left + bounds.right - width) / 2,
    y: side === 'above' ? bounds.top : bounds.bottom - height,
    height,
  };
}
