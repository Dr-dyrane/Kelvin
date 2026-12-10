import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampTurn, CUTAWAY_FRAME, CUTAWAY_STOPS, COOLING_ROUTES, flowArrow, heatCueAt, projectCutaway, renderCutaway, TURN_LIMIT } from '../src/coolingCutawayGeometry.js';
import { BASICS_STEPS } from '../src/refrigerationBasics.js';

test('the four teaching stops trace one closed refrigerant path', () => {
  assert.deepEqual(CUTAWAY_STOPS.map(s => s.id), ['evaporator','compressor','condenser','meter']);
  assert.equal(COOLING_ROUTES.length, CUTAWAY_STOPS.length);
  for (const [i, route] of COOLING_ROUTES.entries()) {
    assert.deepEqual(route.at(-1), COOLING_ROUTES[(i+1)%COOLING_ROUTES.length][0]);
    assert.deepEqual(route[0], COOLING_ROUTES.at(i-1).at(-1));
  }
  assert.equal(BASICS_STEPS[0].choices[BASICS_STEPS[0].answer], 'At the indoor coil');
});

test('rotation moves depth as well as position and stays within the viewing frame', () => {
  assert.equal(clampTurn(200), TURN_LIMIT);
  assert.equal(clampTurn(-300), -TURN_LIMIT);
  const point = [100,30,34];
  const a = projectCutaway(point,-30), b = projectCutaway(point,30);
  assert.notEqual(a.depth,b.depth);
  assert.notEqual(a.x,b.x);
  for(let angle=-TURN_LIMIT;angle<=TURN_LIMIT;angle+=2){
    const { geometry, routes }=renderCutaway(angle);
    assert(geometry.every((shape,i)=>!i || geometry[i-1].depth<=shape.depth));
    const heat = ['evaporator','condenser'].map(stop=>heatCueAt(stop,angle));
    assert([...geometry,...routes,...heat].every(s=>s.vertices.every(({x,y})=>x>=5&&x<=CUTAWAY_FRAME[0]-5&&y>=5&&y<=CUTAWAY_FRAME[1]-5)));
    assert(routes.every(({vertices})=>Number.isFinite(flowArrow(vertices).angle)));
  }
});
