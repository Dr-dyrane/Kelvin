import { CUTAWAY_STOPS } from './coolingCutawayGeometry.js';

export const HEAT_CHOICES = Object.freeze([
  { id:'inside', label:'Inside' },
  { id:'outside', label:'Outside' },
]);
export const HEAT_ANSWER = 'outside';
export const START_COOLING_LOOP = Object.freeze({ stop:0, turn:0, choice:null });

export function waitingForPrediction(loop) {
  return CUTAWAY_STOPS[loop.stop].id === 'condenser' && loop.choice === null;
}

export function nextCoolingStop(loop) {
  if (waitingForPrediction(loop)) return loop;
  return { ...loop, stop:(loop.stop + 1) % CUTAWAY_STOPS.length, turn:loop.turn + 1 };
}

export function previousCoolingStop(loop) {
  return loop.stop > 0 ? { ...loop, stop: loop.stop - 1, turn: loop.turn + 1 } : loop;
}

export function chooseHeatDestination(loop, choice) {
  if (!waitingForPrediction(loop) || !HEAT_CHOICES.some(item => item.id === choice)) return loop;
  return { ...loop, choice, turn:loop.turn + 1 };
}

// Preserve the teaching position, never the animation run, angle or audio.
export function restoreCoolingCheckpoint(raw) {
  if (!raw || !Number.isInteger(raw.stop) || !CUTAWAY_STOPS[raw.stop]) return null;
  return {
    stop: raw.stop,
    choice: HEAT_CHOICES.some(({ id }) => id === raw.choice) ? raw.choice : null,
    active: raw.active !== false,
    started: raw.started === true || raw.stop > 0,
  };
}
