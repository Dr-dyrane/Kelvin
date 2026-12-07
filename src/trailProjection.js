import { CubicBezierCurve3, PerspectiveCamera, Vector3 } from 'three';

// A small perspective scene projected into the existing SVG. The scene owns
// only the ribbon; native scrolling, lesson buttons and labels stay in the DOM.
export function projectTrail(positions, step, firstY) {
  const height = positions.length * step;
  const camera = new PerspectiveCamera(38, 100 / height, 1, 2000);
  camera.position.z = 620;
  camera.updateMatrixWorld();
  const unproject = (x, y, depth) => {
    const ray = new Vector3(x / 50 - 1, 1 - y / height * 2, 0).unproject(camera).sub(camera.position);
    return ray.multiplyScalar((depth - camera.position.z) / ray.z).add(camera.position);
  };
  const xy = (point) => {
    const v = point.project(camera);
    return `${((v.x + 1) * 50).toFixed(2)} ${((1 - v.y) * height / 2).toFixed(2)}`;
  };
  const depths = [12, -65, 16, -23];
  const segments = positions.map((x, i) => {
    const y = firstY + step * i;
    return { x, y, z: depths[i % depths.length], point: unproject(x, y, depths[i % depths.length]) };
  });
  let path = `M ${segments[0].x} 0 V ${firstY}`;
  for (let i = 1; i < segments.length; i += 1) {
    const from = segments[i - 1], to = segments[i];
    const direction = Math.sign(to.x - from.x);
    const curve = new CubicBezierCurve3(
      from.point,
      unproject(from.x - direction * 12, from.y + step * .58, from.z + 94),
      unproject(to.x + direction * 13, to.y - step * .6, to.z - 95),
      to.point,
    );
    path += ' L ' + curve.getPoints(24).slice(1).map(xy).join(' L ');
  }
  return path + ` V ${height}`;
}
