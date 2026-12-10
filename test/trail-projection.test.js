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

test('scroll camera bends and lights the ribbon without moving its four anchors', async () => {
  const { createTrailCamera } = await import('../src/trailProjection.js');
  const project = createTrailCamera([22,74,31,79],104,44);
  const early = project(85, 296), late = project(250, 296);
  assert.notEqual(early.line, late.line);
  assert.notEqual(early.ribbon, late.ribbon);
  assert.notEqual(early.focus, late.focus);
  assert.deepEqual(project(85, 296), early, 'reverse travel is deterministic');
  for (const width of [296, 366, 576]) for (let y = -40; y <= 480; y += 10) {
    const scene = project(y, width);
    assert.deepEqual(scene.anchors, [[22,44],[74,148],[31,252],[79,356]]);
    assert.match(scene.ribbon, /^M .+ Z$/);
    assert.doesNotMatch(scene.ribbon, /NaN|Infinity/);
    const points = [...scene.line.matchAll(/(?:M|L) ([\d.-]+) ([\d.-]+)/g)].map(([,x,y])=>[Number(x),Number(y)]);
    assert.ok(points.every(([x,value], i) => x >= 4 && x <= 96 && value >= 0 && value <= 416
      && (i === 0 || value >= points[i - 1][1])));
  }
});
