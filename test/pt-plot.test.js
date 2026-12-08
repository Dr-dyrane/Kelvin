import test from 'node:test';
import assert from 'node:assert/strict';
import { PT_FRAME, ptLine, ptScales, prettyPtTicks, ptDragIntent } from '../src/ptPlotGeometry.js';

test('P/T plots temperature left to right and vacuum below zero', () => {
  const { x, y } = ptScales(-40, 140, -20, 100);
  assert.equal(x(-40), PT_FRAME.left);
  assert.equal(x(140), PT_FRAME.right);
  assert.ok(y(-12) > y(0));
  assert.ok(y(5) < y(0));
  assert.deepEqual(prettyPtTicks(-20, 100), [0, 50, 100]);
});

test('unpublished rows never bridge into adjacent plotted readings', () => {
  assert.equal(ptLine([[0, 10], [5, null], [10, 20], [15, 0]], n => n, n => n),
    'M0.00,10.00  M10.00,20.00 L15.00,0.00');
});

test('short gestures do not scrub and vertical intent wins ties', () => {
  assert.equal(ptDragIntent(4, -5), null);
  assert.equal(ptDragIntent(9, -9), 'vertical');
  assert.equal(ptDragIntent(-11, 8), 'horizontal');
  assert.equal(ptDragIntent(8, 14), 'vertical');
});
