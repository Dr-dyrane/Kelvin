import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseHeatDestination, HEAT_ANSWER, HEAT_CHOICES, nextCoolingStop, restoreCoolingCheckpoint, START_COOLING_LOOP, waitingForPrediction } from '../src/coolingPrediction.js';
import { CUTAWAY_STOPS } from '../src/coolingCutawayGeometry.js';

const atCondenser = () => nextCoolingStop(nextCoolingStop(START_COOLING_LOOP));

test('the cooling loop pauses at the outdoor coil without revealing or advancing', () => {
  assert.equal(chooseHeatDestination(START_COOLING_LOOP, 'outside'), START_COOLING_LOOP);
  const stop = atCondenser();
  assert.equal(CUTAWAY_STOPS[stop.stop].id,'condenser');
  assert.equal(waitingForPrediction(stop),true);
  assert.equal(nextCoolingStop(stop),stop);
  assert.equal(chooseHeatDestination(stop,'bad input'),stop);
  assert.equal(HEAT_CHOICES.find(item=>item.id===HEAT_ANSWER)?.label,'Outside');
});

test('either answer reveals at the same coil and the prediction asks only once', () => {
  for (const { id } of HEAT_CHOICES) {
    const paused=atCondenser(), revealed=chooseHeatDestination(paused,id);
    assert.equal(revealed.choice,id);
    assert.equal(waitingForPrediction(revealed),false);
    assert.equal(revealed.stop,paused.stop);
    assert.equal(revealed.turn,paused.turn+1);
    assert.equal(chooseHeatDestination(revealed,'outside'),revealed);
    const next=nextCoolingStop(revealed);
    assert.equal(CUTAWAY_STOPS[next.stop].id,'meter');
    const secondPass=Array.from({length:3}).reduce(state=>nextCoolingStop(state),next);
    assert.equal(secondPass.stop,paused.stop);
    assert.equal(waitingForPrediction(secondPass),false);
  }
});

test('backtracking the cooling walkthrough keeps the prediction, including after the last part', async () => {
  const { previousCoolingStop, nextCoolingStop, chooseHeatDestination, START_COOLING_LOOP } = await import('../src/coolingPrediction.js');
  assert.equal(previousCoolingStop(START_COOLING_LOOP), START_COOLING_LOOP);
  const outdoor = nextCoolingStop(nextCoolingStop(START_COOLING_LOOP));
  const meter = nextCoolingStop(chooseHeatDestination(outdoor, 'outside'));
  const back = previousCoolingStop(meter);
  assert.equal(back.stop, outdoor.stop);
  assert.equal(back.choice, 'outside');
});

test('walkthrough checkpoints restore valid stops and feedback, not sound or motion', () => {
  assert.equal(restoreCoolingCheckpoint({ stop: -1 }), null);
  assert.equal(restoreCoolingCheckpoint({ stop: 4 }), null);
  assert.deepEqual(restoreCoolingCheckpoint({ stop: 2, choice: 'outside', active: true, voice: true, turn: 11 }),
    { stop: 2, choice: 'outside', active: true, started: true });
  assert.deepEqual(restoreCoolingCheckpoint({ stop: 0, choice: 'invalid', active: false }),
    { stop: 0, choice: null, active: false, started: false });
});
