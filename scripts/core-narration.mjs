import { CHAPTERS } from '../src/syllabus.js';
import { writeFileSync } from 'node:fs';

const singleLetter = value => value.split('').join(' ');
function speakable(value) {
  return value
    .replace(/escogroup\.org/gi, 'Esco Group dot org')
    .replace(/1?-?800-726-9696/g, 'eight hundred, seven two six, nine six nine six')
    .replace(/M–F 8AM–5PM CT/g, 'weekdays from eight A M to five P M, Central Time')
    .replace(/\b25-Q\b/g, 'Twenty-five question')
    .replace(/\b18\/25\b/g, 'eighteen out of twenty-five')
    .replace(/\bType III\b/g, 'Type three').replace(/\bType II\b/g, 'Type two').replace(/\bType I\b/g, 'Type one')
    .replace(/Core, I, II & III/g, 'Core and Types one, two and three')
    .replace(/Type two, III/g, 'Type two, three')
    .replace(/\bN₂\b/gu, 'nitrogen').replaceAll('N₂', 'nitrogen')
    .replace(/\b(?:ASHRAE)\b/g, 'ASH-ray')
    .replace(/\b(?:CFC|HCFC|HFC|HFO|HC|EPA|GWP|PTAC|PT|MVAC|CAA|SCBA|DOT|UV|AB|SSN|POE|DOB)(s)?\b/g, (match,suffix) =>
      singleLetter(suffix ? match.slice(0,-1) : match) + (suffix ? 's' : ''))
    .replace(/T\/P/g,'temperature and pressure').replace(/\bR-(?=\d)/g,'R ')
    .replace(/\bA2L\b/g,'A two L').replace(/\bB2L\b/g,'B two L').replace(/\b2L\b/g,'two L')
    .replaceAll('°F',' degrees Fahrenheit').replace(/\bpsig\b/g,'P S I gauge')
    .replace(/in\.\/mm Hg/g, 'inches or millimeters of mercury').replace(/in\. Hg/g,'inches of mercury')
    .replaceAll('µm',' microns').replaceAll('cm/s','centimeters per second')
    .replace(/\bFig\.\s*/g,'figure ').replace(/\bp\.\s*/g,'page ').replaceAll('≥','at least ').replaceAll('≤','at most ')
    .replaceAll('>','greater than ').replaceAll('<','less than ').replaceAll('%',' percent').replaceAll('@',' at ')
    .replace(/\bhigh-P\b/gi,'high pressure').replace(/\bV-High\b/gi,'very high').replace(/\bMed\b/g,'medium')
    .replace(/\btemp(s)?\b/g,(_,s)=>'temperature'+(s??'')).replace(/\bqty\b/g,'quantity')
    .replace(/\blbs?\.?\b/g,'pounds').replace(/\byrs\b/g,'years').replace(/\b3-Yr\b/g,'Three-year')
    .replace(/\bcert\.?\b/g,'certification').replace(/\bvs\./g,'versus')
    .replace(/\b\$40k\b/g,'forty thousand dollars').replace(/\$40,000/g,'forty thousand dollars')
    .replaceAll('/Day',' a day').replaceAll('/day',' a day').replaceAll('→', ', then ')
    .replaceAll(' & ', ' and ').replaceAll(' + ', ' plus ').replaceAll('=', ' means ')
    .replace(/(\d)–(\d)/g,'$1 to $2').replaceAll('/', ' or ').replace(/\s+/g,' ').trim();
}
const result = {};
for (const chapter of CHAPTERS) {
  for (const beat of chapter.beats.filter(({ kind }) => kind === 'teach')) {
    for (const [lens, parts] of [['learn', [beat.sTitle,beat.sHook]], ['exam',[beat.eTitle,beat.eHook]]]) {
      result[`core-${beat.id}-${lens}`] = parts.map(text => ({ text: speakable(text) }));
    }
  }
}
writeFileSync(process.argv[2] ?? '/tmp/kelvin-core-voice-input.json', JSON.stringify(result, null, 2) + '\n');
