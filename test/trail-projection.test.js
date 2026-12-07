import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectTrail } from '../src/trailProjection.js';

test('the winding projection stays inside the trail and hits every DOM waypoint', () => {
  const path = projectTrail([22, 74, 31, 79], 104, 44);
  assert(path.startsWith('M 22 0 V 44'));
  assert(path.endsWith('V 416'));
  for (const [x, y] of [[74, 148], [31, 252], [79, 356]]) {
    assert(path.includes(`L ${x.toFixed(2)} ${y.toFixed(2)}`));
  }
  const points = [...path.matchAll(/L ([\d.-]+) ([\d.-]+)/g)].map(([, x, y]) => [+x, +y]);
  assert.equal(points.length, 72);
  assert(points.every(([x, y]) => x > 0 && x < 100 && y >= 44 && y <= 356));
});
