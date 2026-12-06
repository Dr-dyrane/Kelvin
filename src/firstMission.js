export const FIRST_MISSION = Object.freeze({
  id: 'ch2',
  title: 'Same 4 pounds. Same rules?',
  beats: ['Make a call', 'Spot the clue', 'Try a new machine'],
});

export function firstMissionFocus({ resumed, nextReview, missionTarget }) {
  if (resumed) return resumed.id === FIRST_MISSION.id ? 'resume' : 'other';
  if (nextReview?.id === FIRST_MISSION.id) return 'recall';
  return missionTarget?.id === FIRST_MISSION.id ? 'start' : 'other';
}

// Only a first answer to the transfer question can earn credit here. A retry
// after feedback is useful practice, but it is not evidence of transfer.
export function firstTransferResult(previousAnswer, prior, isCorrect) {
  return previousAnswer === null ? isCorrect : prior;
}

export function finishFirstMission(record, now, needsPractice, firstPass) {
  return {
    ...record,
    ts: now,
    reviewAt: record?.reviewAt ?? null,
    rememberedAt: record?.rememberedAt ?? null,
    transferRuns: (record?.transferRuns ?? 0) + 1,
    appliedAt: record?.appliedAt ?? (!needsPractice && firstPass ? now : null),
    needsPractice,
    guessed: needsPractice,
  };
}
