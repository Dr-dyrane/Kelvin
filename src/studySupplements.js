// Page references are the printed numbers in ESCO's Introduction/Core scan.
export const STUDY_NOTES = {
  14: [
    'Look for an EPA-approved testing organization’s certification label on new recovery or recycling equipment. This is a label for the machine, not your technician credential. (pp. 11–12)',
    'A servicing aperture gives access for refrigerant removal. For covered small appliances, that access is a process stub. Appliances containing only refrigerants exempt under the venting rule are excluded from this sales requirement. (p. 11)',
  ],
  15: [
    'Wear safety glasses and protective gloves when handling refrigerant cylinders or using recovery or recycling equipment. Follow the equipment maker’s safety instructions and consult the safety data sheet. (pp. 13–14)',
    'For leak testing, find the equipment’s maximum low-side test pressure on its nameplate. A gauge’s maximum reading is not the equipment’s safety limit. (p. 14)',
    'A relief valve with corrosion buildup must be replaced rather than cleaned or reused. (p. 13)',
    'Get out after a large refrigerant release in an enclosed area and follow the site emergency procedure. A refrigerant can displace oxygen even if its ASHRAE toxicity class is low. Entry for response is for trained, authorized responders with appropriate respiratory protection. (p. 14)',
  ],
  16: [
    'The DOT hazard label communicates the transport hazard. The contents label identifies the recovered refrigerant so it is not mixed with other refrigerants. One label’s information does not replace the other’s. (p. 15)',
    'Division 2.2 means nonflammable gas. For the Division 2.2 example in the manual, the shipping papers record how many cylinders of each gas are shipped. Don’t assume every refrigerant has that transport classification. (p. 15)',
  ],
};

export const SUPPLEMENT_QUESTIONS = [
  ['Law & 3 R’s', 14, 'What tells you a new recovery machine has been certified to meet EPA equipment standards?', [
    'A certification label from an EPA-approved testing organization',
    'The technician’s Section 608 card',
    'The color of the recovery cylinder',
    'The supplier’s shipping receipt',
  ], 'The label applies to the recovery or recycling equipment. Your Section 608 card certifies you, not the machine. (pp. 11–12)'],
  ['Law & 3 R’s', 14, 'On a covered small appliance, what provides access for refrigerant removal during service or disposal?', [
    'A process stub',
    'The electrical disconnect',
    'The condensate drain',
    'The thermostat wiring opening',
  ], 'A process stub provides service access for covered small appliances; the general requirement for other covered appliances is a servicing aperture. (p. 11)'],
  ['Vacuum & Safety', 15, 'Which protection does the manual call out when handling recovery cylinders?', [
    'Safety glasses and protective gloves',
    'Gloves alone, as long as the cylinder is upright',
    'A dust mask in place of eye protection',
    'Hearing protection in place of gloves',
  ], 'Protect your eyes and hands and follow the equipment manufacturer’s safety instructions. (p. 13)'],
  ['Vacuum & Safety', 15, 'Which value sets the equipment limit for a low-side leak pressure test?', [
    'The maximum low-side test pressure on the equipment nameplate',
    'The maximum reading on the high-side gauge',
    'The cylinder’s rated pressure',
    'The high-side operating pressure of a similar unit',
  ], 'The nameplate gives the unit’s low-side test-pressure limit. Instrument and cylinder ratings are not substitutes. (p. 14)'],
  ['Vacuum & Safety', 15, 'What should happen to a pressure relief valve with corrosion buildup inside it?', [
    'Replace it',
    'Leave it in service if it still looks closed',
    'Clean the outside and return it to service',
    'Raise its set pressure to compensate',
  ], 'The manual calls for replacing a relief valve with internal corrosion buildup. (p. 13)'],
  ['Vacuum & Safety', 15, 'You discover a large refrigerant release in an enclosed space. You are not an authorized emergency responder. What should you do?', [
    'Leave the area and follow the site emergency procedure',
    'Stay until you can identify the leak by smell',
    'Return with an ordinary dust mask',
    'Continue working if the refrigerant has a low toxicity class',
  ], 'A refrigerant can displace oxygen. Don’t re-enter; trained and authorized responders handle entry with appropriate protection. (p. 14)'],
  ['Tanks & DOT', 16, 'Apart from the DOT hazard label, what does the recovered-refrigerant contents label tell you?', [
    'Which refrigerant the cylinder contains',
    'Whether the technician passed the Core exam',
    'How long the cylinder can stay outdoors',
    'Which pressure is safe for an appliance leak test',
  ], 'The contents label identifies the refrigerant to prevent accidental mixing; the DOT hazard label communicates its transport hazard. (p. 15)'],
  ['Tanks & DOT', 16, 'For the Division 2.2 shipping example in the manual, what is recorded on the shipping papers?', [
    'The number of cylinders of each gas',
    'The wrench size used to open each cylinder valve',
    'Only the colors of the cylinders',
    'The temperature of the compressor discharge line',
  ], 'The example tracks the number of cylinders by gas. Division 2.2 is the nonflammable gas division, not a blanket classification for refrigerants. (p. 15)'],
];

// Pure-refrigerant values visibly confirmed on printed pages 6–7. For blends,
// consult a pressure/temperature chart that distinguishes bubble and dew points.
// The source's unsuffixed R-1234ze is omitted because the isomer is unspecified.
export const BOILING_POINT_REFERENCE = [
  ['R-11', 74.9],
  ['R-12', -21.7],
  ['R-113', 118],
  ['R-114', 38.4],
  ['R-22', -41],
  ['R-123', 82],
  ['R-134a', -15.3],
  ['R-1234yf', -22],
  ['R-1233zd(E)', 66],
  ['R-1336mzz(Z)', 92.3],
  ['R-1224yd(Z)', 57.2],
  ['R-290', -44],
  ['R-600', 31],
  ['R-600a', 11],
];
