import { CUTAWAY_STOPS, projectCutaway } from './coolingCutawayGeometry.js';

export const TRACE_BADGE = 'cooling-loop';
export const START_TRACE = Object.freeze({ count:0, missed:false, tried:null });
export const TRACE_LENGTH = CUTAWAY_STOPS.length;

export function tracePart(attempt, part) {
  const step = CUTAWAY_STOPS.findIndex(stop => stop.id === part);
  if (step < 0 || step < attempt.count || attempt.count === TRACE_LENGTH) return attempt;
  return step === attempt.count
    ? { ...attempt, count:attempt.count + 1, tried:null }
    : { ...attempt, missed:true, tried:part };
}

export const traceEarnsBadge = attempt => attempt.count === TRACE_LENGTH && !attempt.missed;

const callouts = [
  { id:'condenser', point:[93,59,22], offset:[2,-18] },
  { id:'meter', point:[-24,15,51], offset:[0,19] },
  { id:'evaporator', point:[-89,52,21], offset:[-4,-15] },
  { id:'compressor', point:[65,23,37], offset:[9,24] },
];

export const traceMarkers = angle => callouts.map(({ id, point, offset:[dx,dy] }) => {
  const { x,y } = projectCutaway(point, angle);
  return { id, stop:CUTAWAY_STOPS.findIndex(stop => stop.id === id), x,y, cx:x+dx, cy:y+dy };
});
