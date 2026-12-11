import { TYPE_II_SNAP, isSnapWorkOrder } from './typeTwoSnap.js';
import { TYPE_II_PT, isTypeTwoPtPrediction } from './typeTwoPt.js';
import { TYPE_II_WORK_ORDER, WORK_ORDER_CASES, WORK_ORDER_PRACTICE } from './typeTwoWorkOrder.js';
import { TYPE_II_RECOVERY, RECOVERY_PRACTICE, isRecoveryCell } from './typeTwoRecovery.js';
import { TYPE_II_LEAK, LEAK_CHOICES, LEAK_PRACTICE } from './typeTwoLeak.js';

import { TYPE_II_CHARGE, CHARGE_CHOICES, CHARGE_PRACTICE } from './typeTwoCharge.js';

import { TYPE_II_REPAIR, REPAIR_CHOICES, REPAIR_PRACTICE } from './typeTwoRepair.js';

import { TYPE_II_TANKS, TANK_LOCATIONS, TANKS_PRACTICE } from './typeTwoTanks.js';

import { TYPE_II_ISOLATION, ISOLATION_CHOICES, ISOLATION_PRACTICE } from './typeTwoIsolation.js';

const hasChoice = choices => id => choices.some(choice => choice.id === id);

export const TYPE_TWO_GUIDES = Object.freeze({
  [TYPE_II_WORK_ORDER]: { practice: WORK_ORDER_PRACTICE, valid: hasChoice(WORK_ORDER_CASES), alwaysStorePrediction: true },
  [TYPE_II_PT]: { valid: isTypeTwoPtPrediction },
  [TYPE_II_SNAP]: { valid: isSnapWorkOrder },
  [TYPE_II_RECOVERY]: { practice: RECOVERY_PRACTICE, valid: isRecoveryCell },
  [TYPE_II_CHARGE]: { practice: CHARGE_PRACTICE, valid: hasChoice(CHARGE_CHOICES), practiceLabel: 'Use full charge in a recovery case' },
  [TYPE_II_REPAIR]: { practice: REPAIR_PRACTICE, valid: hasChoice(REPAIR_CHOICES) },
  [TYPE_II_TANKS]: { practice: TANKS_PRACTICE, valid: hasChoice(TANK_LOCATIONS) },
  [TYPE_II_ISOLATION]: { practice: ISOLATION_PRACTICE, valid: hasChoice(ISOLATION_CHOICES) },
  [TYPE_II_LEAK]: { practice: LEAK_PRACTICE, valid: hasChoice(LEAK_CHOICES) },
});
