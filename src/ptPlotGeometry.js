export const PT_FRAME = { left: 46, right: 335, top: 16, base: 164 };
const { left, right, top, base } = PT_FRAME;

export function ptScales(first, last, low, high) {
  return {
    x: temp => left + (right - left) * (temp - first) / (last - first || 1),
    y: pressure => base - (base - top) * (pressure - low) / (high - low || 1),
  };
}

export function ptLine(points, x, y) {
  let pen = false;
  return points.map(([temp, pressure]) => {
    if (pressure == null) { pen = false; return ''; }
    const start = pen ? 'L' : 'M';
    pen = true;
    return start + x(temp).toFixed(2) + ',' + y(pressure).toFixed(2);
  }).join(' ');
}

export function prettyPtTicks(low, high) {
  const target = (high - low) / 4;
  if (!(target > 0)) return [low];
  const scale = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 2.5, 5, 10].map(n => n * scale).find(n => n >= target);
  return Array.from({ length: Math.floor(high / step) - Math.ceil(low / step) + 1 }, (_, i) =>
    Number(((Math.ceil(low / step) + i) * step).toPrecision(8)));
}

// A short diagonal wobble should neither move the reading nor compete with
// vertical sheet scrolling. Once a direction wins, keep it for this gesture.
export function ptDragIntent(dx, dy, slop = 7) {
  const x = Math.abs(dx), y = Math.abs(dy);
  if (y > slop && y >= x) return 'vertical';
  if (x > slop && x > y) return 'horizontal';
  return null;
}
