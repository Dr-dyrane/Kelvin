import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useIconTurn } from './useIconTurn.js';
import {
  Beaker, BookOpen, Box, ChartNoAxesCombined, CircleHelp, ClipboardList,
  Component, Droplets, Fan, Flame, Gauge, Layers3, Leaf, ListFilter, Recycle, ShieldCheck,
  SlidersHorizontal, Snowflake, Sparkles, Thermometer, TimerReset, Wind, Zap,
} from 'lucide-react';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { StudyTool } from './learningUI.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';

const knownOptions = {
  all: [Layers3, 'blue'],
  pt: [Thermometer, 'blue', 'Read the chart and try pipe-temperature math.'],
  cycle: [Fan, 'blue', 'Follow the refrigerant through the loop.'],
  vac: [Gauge, 'violet', 'Watch how moisture and leaks change the reading.'],
  ozone: [Leaf, 'emerald', 'Explore ozone and refrigerant safety classes.'],
  tank: [Box, 'amber', 'Look inside the cylinder as it fills.'],
  rules: [ShieldCheck, 'violet', 'Match the equipment to its certification.'],
  compare: [Beaker, 'violet', 'See how two refrigerants differ.'],
  figures: [BookOpen, 'blue', 'Browse diagrams and study charts.'],
  a2l: [Flame, 'amber'], a3: [Flame, 'red'],
  hfo: [Beaker, 'violet'], hfc: [Beaker, 'blue'], 'cfc/hcfc': [Beaker, 'amber'],
  natural: [Leaf, 'emerald'],
  'type i': [Snowflake, 'blue', 'Small appliances'],
  'type ii': [Fan, 'violet', 'Pressurized systems'],
  'type iii': [Wind, 'emerald', 'Low-pressure chillers'],
  'new core cases': [Sparkles, 'violet'],
  focus: [TimerReset, 'amber', 'Revisit questions you missed.'],
  'pt & math': [ChartNoAxesCombined, 'blue'],
  'rules & certs': [ShieldCheck, 'violet'],
  'cycle & gauges': [Gauge, 'blue'],
  'ozone & ashrae': [Leaf, 'emerald'],
  'blends & oils': [Droplets, 'violet'],
  'law & 3 r’s': [Recycle, 'emerald'],
  'vacuum & safety': [Gauge, 'amber'],
  'tanks & dot': [Box, 'violet'],
  5: [Fan, 'blue'], 6: [Thermometer, 'blue'], 7: [Gauge, 'violet'],
  9: [Leaf, 'emerald'], 10: [ShieldCheck, 'amber'], 11: [Droplets, 'blue'],
  13: [ClipboardList, 'violet'], 14: [Recycle, 'emerald'], 15: [Wind, 'blue'], 16: [Box, 'amber'],
};

function describeOption(key) {
  const id = String(key).toLowerCase();
  return Object.hasOwn(knownOptions, id) ? knownOptions[id] : /^r-/.test(id) ? [Droplets, 'blue'] : [Component, 'violet'];
}

function triggerIcon(label) {
  return /lab/i.test(label) ? Beaker : /filter/i.test(label) ? ListFilter : /diagram/i.test(label) ? BookOpen
    : /refrigerant/i.test(label) ? Droplets : /practice/i.test(label) ? Zap : SlidersHorizontal;
}

export function StudyPicker({ T, label, value, onChange, options, concise = false, side = 'right', identities, iconOnly = false, previewDetails = false, shortLabel, indicator, fit = false, highlighted = value !== 'All' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const opener = useRef(null);
  const filtered = options.length >= 16 ? options.filter(([, title, hint]) => (title + ' ' + (hint ?? '')).toLowerCase().includes(query.trim().toLowerCase())) : options;
  const currentId = useId();
  const selected = options.find(([key]) => String(key) === String(value));
  const Icon = triggerIcon(label);
  const currentIdentity = selected && identities?.[selected[0]];
  const turn = useIconTurn();
  const previous = useRef(value);
  useLayoutEffect(() => {
    if (String(previous.current) === String(value)) return;
    const prevIndex = options.findIndex(([key]) => String(key) === String(previous.current));
    const nextIndex = options.findIndex(([key]) => String(key) === String(value));
    previous.current = value;
    turn.play(nextIndex < prevIndex ? -1 : 1, currentIdentity === 'cycle');
  }, [value, options, currentIdentity, turn.play]);
  return (
    <>
      <button ref={opener} type="button" aria-label={label} aria-haspopup="dialog" aria-expanded={open}
        aria-describedby={selected ? `${currentId}${indicator ? ` ${currentId}-progress` : ''}` : undefined} onClick={() => { setQuery(''); setOpen(true); }}
        className={`kelvin-choice-press min-h-11 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 ${iconOnly ? `grid size-11 shrink-0 place-items-center ${highlighted ? T.chipOn : 'kelvin-glass-clear kelvin-canvas-control'}` : `flex ${fit ? 'w-fit max-w-full' : 'w-full'} min-w-0 items-center gap-2 px-3 text-left kelvin-glass-clear kelvin-canvas-control ${concise ? 'py-1' : 'py-2'}`}`}>
        <span ref={turn.ref} className="kelvin-turn-glyph" aria-hidden="true">
          {!iconOnly && currentIdentity ? <IdentityOrb T={T} identity={currentIdentity} compact /> : <Icon size={17} />}
        </span>
        <span className={iconOnly ? "sr-only" : "kelvin-picker-copy min-w-0 flex-1"}>
          {!concise && <span aria-hidden="true" className={`block kelvin-type-caption ${T.sub}`}>{label}</span>}
          <span id={currentId} className={`block min-w-0 break-words kelvin-type-label ${shortLabel ? 'kelvin-picker-full-label' : ''}`}>{selected?.[1] ?? 'Choose an option'}</span>
          {shortLabel && <span aria-hidden="true" className="kelvin-picker-short-label kelvin-type-label">{shortLabel}</span>}
        </span>
        {indicator && <span id={currentId + '-progress'} className="flex shrink-0 items-center">{indicator}</span>}
        {!iconOnly && <NavigationGlyph direction="picker" size={16} />}
      </button>
      <ChoiceSheet material="clear" T={T} open={open} onClose={() => setOpen(false)} label={label} side={side} containPageScroll className="kelvin-content-sheet" returnFocusRef={opener}>
        {options.length >= 16 && <input type="search" inputMode="search" aria-label="Find an option" placeholder="Find an option"
          value={query} onChange={event => setQuery(event.target.value)}
          className={`kelvin-picker-search min-h-11 w-full min-w-0 rounded-full px-4 text-base ${T.well}`} />}
        {filtered.length > 0 ? (
          <div role="group" aria-label={label} className="kelvin-identity-group kelvin-sheet-directory">
            {filtered.map(([key, title, hint, progress]) => {
              const active = String(key) === String(value);
              const [Glyph, tone, fallback] = describeOption(key);
              return <IdentityRow key={key} T={T} identity={identities?.[key]} icon={[Glyph, tone]} title={title}
                detail={hint ?? fallback} label={title} value={progress} describeValue={Boolean(progress)} current={active} className={active ? T.well : undefined}
                affordance={false} previewDetail={previewDetails} showCheck onClick={() => { setOpen(false); if (!active) onChange(String(key)); }} />;
            })}
          </div>
        ) : <p role="status" className="kelvin-type-caption">No options match your search.</p>}
      </ChoiceSheet>
    </>
  );
}

function disclosureIcon(label) {
  if (/temperature|math/i.test(label)) return Thermometer;
  if (/equipment|control/i.test(label)) return SlidersHorizontal;
  if (/score/i.test(label)) return ClipboardList;
  if (/chart|reference|lesson/i.test(label)) return BookOpen;
  return CircleHelp;
}

export function StudyDisclosure({ T, label, children, side = 'right', roomy = false, iconOnly = false, scrollCue = false, shortcut, shortcutLabel, fadeEdges = false, sheetClassName = '' }) {
  const [open, setOpen] = useState(false);
  const Icon = iconOnly ? CircleHelp : disclosureIcon(label);
  const opener = useRef(null);
  function reveal(event) {
    // Touch activation does not always make the tapped action active.
    opener.current = event.currentTarget;
    setOpen(true);
  }
  return (
    <>
      {shortcut ? <StudyTool identity={shortcut} aria-haspopup="dialog" aria-expanded={open}
        aria-label={label} onClick={reveal}>{shortcutLabel ?? label}</StudyTool>
        : <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={reveal}
        className={`kelvin-choice-press kelvin-type-label min-h-11 rounded-full ${scrollCue ? 'kelvin-scroll-anchor' : ''} focus-visible:outline-2 focus-visible:outline-offset-2 ${iconOnly ? `grid size-11 shrink-0 place-items-center kelvin-glass-clear kelvin-canvas-control` : `flex w-full min-w-0 items-center gap-2.5 px-4 text-left kelvin-glass-clear kelvin-canvas-control`}`}>
        <Icon size={16} aria-hidden="true" className="kelvin-scroll-ink shrink-0" />
        <span className={iconOnly ? "sr-only" : "min-w-0 flex-1 break-words"}>{label}</span>
        {!iconOnly && <NavigationGlyph direction="disclosure" size={16} />}
      </button>}
      <ChoiceSheet T={T} open={open} onClose={() => setOpen(false)} label={label} side={side} roomy={roomy} fadeEdges={fadeEdges} containPageScroll className={`kelvin-content-sheet ${sheetClassName}`} returnFocusRef={opener}>
        {open && <div className="min-w-0 space-y-3">{children}</div>}
      </ChoiceSheet>
    </>
  );
}
