import { CubicBezierCurve3, PerspectiveCamera, Vector3 } from 'three';

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

// A small perspective scene projected into the existing SVG. The scene owns
// only the ribbon; native scrolling, lesson buttons and labels stay in the DOM.
function makeScene(positions, step, firstY) {
  const height = positions.length * step;
  const camera = new PerspectiveCamera(38, 100 / height, 1, 2000);
  camera.position.z = 620;
  camera.updateMatrixWorld();
  const unproject = (x, y, depth) => {
    const ray = new Vector3(x / 50 - 1, 1 - y / height * 2, 0).unproject(camera).sub(camera.position);
    return ray.multiplyScalar((depth - camera.position.z) / ray.z).add(camera.position);
  };

  const depths = [12, -65, 16, -23];
  const segments = positions.map((x, i) => {
    const y = firstY + step * i;
    return { x, y, z: depths[i % depths.length], point: unproject(x, y, depths[i % depths.length]) };
  });
  const curves = [];
  for (let i = 1; i < segments.length; i += 1) {
    const from = segments[i - 1], to = segments[i];
    const direction = Math.sign(to.x - from.x);
    const curve = new CubicBezierCurve3(
      from.point,
      unproject(from.x - direction * 12, from.y + step * .58, from.z + 94),
      unproject(to.x + direction * 13, to.y - step * .6, to.z - 95),
      to.point,
    );
    curves.push(curve);
  }
  return { camera, curves, height };
}

const coord = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;

function project(camera, height, point, scratch) {
  const v = scratch.copy(point).project(camera);
  return [(v.x + 1) * 50, (1 - v.y) * height / 2];
}

export function projectTrail(positions, step, firstY) {
  const { camera, curves, height } = makeScene(positions, step, firstY);
  const scratch = new Vector3();
  let path = `M ${positions[0]} 0 V ${firstY}`;
  for (const curve of curves) {
    path += ' L ' + curve.getPoints(24).slice(1).map(point => coord(project(camera, height, point, scratch))).join(' L ');
  }
  return path + ` V ${height}`;
}

// Move one camera along the ribbon. Register its projected endpoints back
// onto the real buttons, so only the space between checkpoints can move.
export function createTrailCamera(positions, step, firstY) {
  const { camera, curves, height } = makeScene(positions, step, firstY);
  const samples = curves.map(curve => curve.getPoints(24));
  const scratch = new Vector3(), eye = new Vector3(), ahead = new Vector3();
  const worldAt = (p, into) => {
    const index = Math.min(Math.floor(p), curves.length - 1);
    return curves[index].getPoint(p - index, into);
  };
  return (focusY, width) => {
    const p = clamp((focusY - firstY) / step, 0, curves.length);
    worldAt(p, eye);
    worldAt(Math.min(curves.length, p + .48), ahead);
    const surface = smooth(clamp(1 - Math.abs(eye.y) / 370, 0, 1));
    camera.position.set(eye.x * .72, eye.y * .56, 485 - 34 * surface + eye.z * .22);
    camera.lookAt(ahead.x * .28, ahead.y * .47, ahead.z * .15);
    camera.updateMatrixWorld();
    const all = [[positions[0], 0]];
    const light = [];
    const rail = [];
    const floor = [];
    for (const [i, points] of samples.entries()) {
      const raw = points.map(point => project(camera, height, point, scratch));
      const end = raw.at(-1);
      const dx0 = positions[i] - raw[0][0], dx1 = positions[i + 1] - end[0];
      const dy0 = firstY + step * i - raw[0][1], dy1 = firstY + step * (i + 1) - end[1];
      for (const [j, [x,y]] of raw.entries()) {
        if (i > 0 && j === 0) continue;
        const t = j / (raw.length - 1), offset = i + t;
        const gain = smooth(clamp(1 - Math.abs(offset - p) / 1.45, 0, 1));
        const xy = t === 0 ? [positions[i], firstY + step * i]
          : t === 1 ? [positions[i + 1], firstY + step * (i + 1)]
          : [clamp(x + mix(dx0, dx1, t), 4, 96), y + mix(dy0, dy1, t)];
        all.push(xy);
        light.push(gain);
      }
    }
    all.push([positions.at(-1), height]);
    light.unshift(0);
    light.push(0);
    const sx = width / 100;
    for (const [i, [x,y]] of all.entries()) {
      const next = all[Math.min(i + 1, all.length - 1)], prev = all[Math.max(0, i - 1)];
      const dx = (next[0] - prev[0]) * sx, dy = next[1] - prev[1], length = Math.hypot(dx,dy) || 1;
      const near = light[i], half = mix(2.4, 7.7, near), bank = mix(.7, 2.4, near);
      const nx = -dy / length / sx, ny = dx / length;
      floor.push([x + nx * half, y + ny * half + bank]);
      rail.push([x - nx * half, y - ny * half]);
    }
    const line = all.map(coord).join(' L ');
    return {
      line: 'M ' + line,
      ribbon: 'M ' + rail.map(coord).join(' L ') + ' L ' + floor.reverse().map(coord).join(' L ') + ' Z',
      focus: `${clamp(focusY / height, 0, 1) * 100}%`,
      anchors: all.filter((_, i) => i > 0 && (i - 1) % 24 === 0),
    };
  };
}
