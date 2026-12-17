export const TYPE_II_TANKS = 'type2-components';
export const SIGHT_GLASS_DETAIL = 'sight-glass';
export const SIGHT_GLASS_TITLE = 'What do the bubbles mean?';
export const SIGHT_GLASS_CUE = 'Bubbles in a sight glass don’t prove a low charge. A pressure drop or too little subcooling can also make liquid boil. Read any moisture indicator separately against its own wet/dry key.';
export const TANKS_PRACTICE = 'tp-2-10';
export const TANK_LOCATIONS = Object.freeze([
  { id: 'liquid-line', route: 'Condenser → metering device', name: 'Liquid receiver', job: 'Stores liquid leaving the condenser.' },
  { id: 'suction-line', route: 'Evaporator → compressor', name: 'Suction accumulator', job: 'Holds back liquid on the return path to the compressor.' },
]);
