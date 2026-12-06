import React, { Component, useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import {
  Sparkles, Zap, Search, X, Check, ChevronRight, ChevronLeft, Play, Pause,
  Volume2, Bookmark, RotateCcw, Compass, Film, Table2, Sliders,
  Calculator, Thermometer, ShieldAlert, Sun, Moon, Contrast, Monitor, Flag,
  Award, ArrowLeftRight, WifiOff, BookOpen, HelpCircle, Lock, Wrench, Delete
} from 'lucide-react';
import StudyFigures from './StudyFigures.jsx';
import FirstVisit from './FirstVisit.jsx';
import FirstLesson from './FirstLesson.jsx';
import CoreTransfer, { hasCoreTransfer } from './CoreTransfer.jsx';
import { lessonStatus, readyForReview, finishLesson, reviewLesson, EQUIPMENT_CHECK, EQUIPMENT_REVIEW } from './lessonProgress.js';
import { HUMAN_BEATS, LESSON_WORDS } from './humanLessons.js';
import { HUMAN_CHAPTERS, HUMAN_UNITS, HUMAN_MATCHES, HUMAN_NUMBERS, HUMAN_REEL_CHECKS } from './humanPractice.js';
import PtStage from './PtStage.jsx';
import CycleStage from './CycleStage.jsx';
import VacStage from './VacStage.jsx';
import OzoneStage from './OzoneStage.jsx';
import TankStage from './TankStage.jsx';
import RulesStage from './RulesStage.jsx';
import { StudyPtTable, StudyNotes, BoilingPointReference, CredentialFigure, OfficialPtChart } from './StudyReference.jsx';
import { STUDY_NOTES, SUPPLEMENT_QUESTIONS, BOILING_POINT_REFERENCE } from './studySupplements.js';

// ============================================================================
// 1. STORAGE, SCROLL LOCK, SYNTH AUDIO & CRASH SHIELD
// ============================================================================
const SPRING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const db = {
  get(k, fb) { try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
function useStore(k, fb) {
  const [v, setV] = useState(() => db.get(k, fb));
  useEffect(() => { db.set(k, v); }, [k, v]);
  return [v, setV];
}
function useOnlineStatus() {
  const [on, setOn] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}
function useSystemDark() {
  const [d, setD] = useState(false);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setD(mq.matches);
    const fn = (e) => setD(e.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  return d;
}
function useGlobalScrollLock(locked) {
  useIso(() => {
    if (!locked || typeof window === 'undefined') return undefined;
    const y = window.scrollY || window.pageYOffset || 0;
    const h = document.documentElement, b = document.body;
    const prev = { ho: h.style.overflow, bo: b.style.overflow, bp: b.style.position, bt: b.style.top, bw: b.style.width };
    h.style.overflow = 'hidden'; b.style.overflow = 'hidden'; b.style.position = 'fixed'; b.style.top = `-${y}px`; b.style.width = '100%';
    return () => {
      h.style.overflow = prev.ho; b.style.overflow = prev.bo; b.style.position = prev.bp; b.style.top = prev.bt; b.style.width = prev.bw;
      window.scrollTo(0, y);
    };
  }, [locked]);
}
function useAudio(muted) {
  const ctx = useRef(null);
  const [speaking, setSpeaking] = useState(null);
  const chime = useCallback((freqs, dur = 0.08, type = 'sine') => {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx.current) ctx.current = new AC();
      if (ctx.current.state === 'suspended') ctx.current.resume();
      freqs.forEach((f, i) => {
        const o = ctx.current.createOscillator(), g = ctx.current.createGain();
        const t = ctx.current.currentTime + i * 0.04;
        o.type = type; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(ctx.current.destination); o.start(t); o.stop(t + dur + 0.01);
      });
    } catch {}
  }, [muted]);
  const speak = useCallback((id, text) => {
    try {
      if (!window.speechSynthesis) return;
      if (speaking === id) { window.speechSynthesis.cancel(); setSpeaking(null); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.rate = 1.02;
      u.onend = () => setSpeaking(null); u.onerror = () => setSpeaking(null);
      setSpeaking(id); window.speechSynthesis.speak(u);
    } catch { setSpeaking(null); }
  }, [speaking]);
  return useMemo(() => ({
    tap: () => chime([690], 0.022),
    key: (n) => chime([440 + (Number(n) || 0) * 34], 0.03, 'triangle'),
    pair: () => chime([587.33, 880], 0.07, 'triangle'),
    ok: () => chime([523.25, 659.25, 783.99, 1046.5], 0.11, 'triangle'),
    err: () => chime([220, 172], 0.11),
    speaking, speak
  }), [chime, speak, speaking]);
}

class KelvinErrorBoundary extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (!this.state.err) return this.props.children;
    const d = this.props.dark;
    return (
      <div className={`min-h-[100dvh] flex items-center justify-center p-6 ${d ? 'bg-[#000000] text-[#F5F5F7]' : 'bg-[#F2F3F7] text-[#111114]'}`}>
        <div className={`max-w-sm w-full rounded-[34px] p-7 text-center space-y-4 ${d ? 'bg-[#16161A] shadow-2xl' : 'bg-[#FFFFFF] shadow-xl'}`}>
          <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center bg-[#DC2626] text-white">
            <ShieldAlert className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-black tracking-tight">Kelvin couldn’t load this screen</h2>
          <p className="text-xs opacity-80 leading-relaxed">Try opening your study session again.</p>
          <button type="button" onClick={() => this.setState({ err: null })}
            className="w-full h-11 rounded-full bg-[#0066CC] text-white text-sm font-extrabold flex items-center justify-center gap-2">
            <RotateCcw className="w-4 h-4 text-white" /><span>Try again</span>
          </button>
        </div>
      </div>
    );
  }
}

// ============================================================================
// 2. WCAG AA ZERO-BORDER THEME & FROSTED OPAQUE <NativeSheet>
// ============================================================================
function getTheme(dark, tinted) {
  const C = dark ? {
    blue:    { solid: 'bg-[#0066CC] text-white', soft: 'bg-[#0A84FF]/20 text-[#DBEAFE]', hex: '#0A84FF' },
    emerald: { solid: 'bg-[#15803D] text-white', soft: 'bg-[#16A34A]/22 text-[#DCFCE7]', hex: '#16A34A' },
    amber:   { solid: 'bg-[#F59E0B] text-[#111827]', soft: 'bg-[#F59E0B]/20 text-[#FEF3C7]', hex: '#F59E0B' },
    red:     { solid: 'bg-[#DC2626] text-white', soft: 'bg-[#DC2626]/22 text-[#FEE2E2]', hex: '#DC2626' }
  } : {
    blue:    { solid: 'bg-[#0066CC] text-white', soft: 'bg-[#0066CC]/12 text-[#003A75]', hex: '#0066CC' },
    emerald: { solid: 'bg-[#15803D] text-white', soft: 'bg-[#15803D]/12 text-[#14532D]', hex: '#15803D' },
    amber:   { solid: 'bg-[#F59E0B] text-[#111827]', soft: 'bg-[#D97706]/15 text-[#78350F]', hex: '#F59E0B' },
    red:     { solid: 'bg-[#DC2626] text-white', soft: 'bg-[#DC2626]/12 text-[#991B1B]', hex: '#DC2626' }
  };
  const ring = tinted ? (dark ? 'ring-2 ring-white/40' : 'ring-2 ring-black/25') : '';
  return dark ? {
    dark: true, contrast: tinted, C,
    bg: 'bg-[#000000] text-[#F5F5F7]',
    card: `bg-[#16161A] text-[#F5F5F7] ${ring} shadow-[0_12px_32px_rgba(0,0,0,0.72)]`,
    sheetCard: `bg-[#1D1D24] text-[#F5F5F7] ${ring} shadow-[0_8px_24px_rgba(0,0,0,0.55)]`,
    well: `bg-[#26262C] text-[#F4F4F5] ${ring}`,
    glass: `backdrop-blur-xl bg-[#1A1A22]/82 text-[#F5F5F7] ${ring || 'shadow-[0_14px_38px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.22)]'}`,
    orb: `backdrop-blur-xl bg-[#24242E]/84 text-[#F5F5F7] ${ring || 'shadow-[0_8px_22px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.24)]'}`,
    chip: 'bg-[#26262C] text-[#E4E4E7] hover:bg-[#32323B]',
    chipOn: 'bg-[#F5F5F7] text-[#111114]',
    sub: 'text-[#D4D4D8]', muted: 'text-[#A1A1AA]',
    topMask: 'bg-gradient-to-b from-black/92 via-black/50 to-transparent',
    sheetShell: `bg-[#121217]/98 text-[#F5F5F7] ${ring || 'shadow-[0_24px_70px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.2)]'}`
  } : {
    dark: false, contrast: tinted, C,
    bg: 'bg-[#F2F3F7] text-[#111114]',
    card: `bg-[#FFFFFF] text-[#111114] ${ring} shadow-[0_8px_26px_-6px_rgba(17,24,39,0.08)]`,
    sheetCard: `bg-[#FFFFFF] text-[#111114] ${ring} shadow-[0_6px_20px_-4px_rgba(17,24,39,0.09)]`,
    well: `bg-[#E5E7EB] text-[#111827] ${ring}`,
    glass: `backdrop-blur-xl bg-white/82 text-[#111114] ${ring || 'shadow-[0_10px_32px_rgba(17,24,39,0.12),inset_0_1px_0_rgba(255,255,255,0.96)]'}`,
    orb: `backdrop-blur-xl bg-white/86 text-[#111114] ${ring || 'shadow-[0_8px_22px_rgba(17,24,39,0.11),inset_0_1px_0_rgba(255,255,255,0.98)]'}`,
    chip: 'bg-[#E5E7EB] text-[#1F2937] hover:bg-[#D5D9E0]',
    chipOn: 'bg-[#111827] text-white',
    sub: 'text-[#374151]', muted: 'text-[#4B5563]',
    topMask: 'bg-gradient-to-b from-[#F2F3F7]/95 via-[#F2F3F7]/55 to-transparent',
    sheetShell: `bg-[#F4F5F8]/98 text-[#111114] ${ring || 'shadow-[0_24px_64px_rgba(17,24,39,0.28),inset_0_1px_0_rgba(255,255,255,0.98)]'}`
  };
}

const SCRIM_BLUR = { backdropFilter: 'blur(26px) saturate(160%)', WebkitBackdropFilter: 'blur(26px) saturate(160%)' };
const GLASS_BLUR = { backdropFilter: 'blur(28px) saturate(180%)', WebkitBackdropFilter: 'blur(28px) saturate(180%)' };

function NativeSheet({ open, defaultFull = false, onClose, T, header, footer, children }) {
  const [full, setFull] = useState(defaultFull);
  useEffect(() => { if (open) setFull(defaultFull); }, [open, defaultFull]);
  if (!open) return null;
  return (
    <div role="presentation" onClick={onClose} style={SCRIM_BLUR}
      className={`kelvin-sheet-overlay fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end ${T.dark ? 'bg-black/78' : 'bg-slate-950/60'} overscroll-none`}>
      <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}
        style={{ ...GLASS_BLUR, transition: `height 280ms ${SPRING}` }}
        className={`kelvin-sheet-panel w-full max-w-[calc(100vw-16px)] mx-2 mb-2 ${full ? 'h-[94dvh] max-h-[94dvh]' : 'h-[86dvh] max-h-[86dvh]'} rounded-[32px] md:mx-0 md:mb-0 md:max-w-none md:h-[100dvh] md:max-h-[100dvh] md:w-[500px] md:rounded-none md:rounded-l-[34px] flex flex-col overflow-hidden ${T.sheetShell}`}>
        <div className="shrink-0 pt-2.5 px-4 sm:px-5 pb-2.5 select-none">
          <div className="flex items-center justify-center mb-2 md:hidden">
            <button type="button" onClick={() => setFull(!full)} className={`flex items-center gap-2 py-1 px-3 rounded-full ${T.chip}`}>
              <span className="w-8 h-1.5 rounded-full bg-current/35" />
              <span className="text-[10px] font-extrabold">{full ? '86% Peek' : '94% Full'}</span>
            </button>
          </div>
          {header}
        </div>
        <div onWheel={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()}
          className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-clip overscroll-contain px-4 sm:px-5 py-2 space-y-3">
          {children}
        </div>
        {footer && <div className="shrink-0 px-4 sm:px-5 pt-2.5 pb-4">{footer}</div>}
      </div>
    </div>
  );
}

// ============================================================================
// 3. ESCO 10TH EDITION SYLLABUS (PP. 1–16 + 26 GASES + 36 EXAM QUESTIONS)
// ============================================================================
const TP_ROWS = [
  [0,'24.0','48.6','49.2'],[5,'28.2','55.2','56.1'],[10,'32.8','62.3','63.5'],[15,'37.7','70.0','71.5'],
  [20,'43.0','78.3','80'],[25,'48.8','87.3','89.2'],[30,'54.9','96.8','99.1'],[35,'61.5','107','109.7'],
  [40,'68.5','118','121'],[45,'76.0','130','133.1'],[50,'84.0','142','145.9'],[55,'92.6','155','159.6'],
  [60,'102','170','174.2'],[65,'111','185','189.6'],[70,'121','201','206'],[75,'132','217','223.4']
];
const FIG6_ROWS = [[-25,'20.1','18.5'],[-20,'24.3','22.6'],[-15,'28.9','27.0'],[-10,'33.9','31.8'],[-5,'39.4','37.0'],[0,'45.3','42.7'],[2,'47.8','45.1'],[4,'50.3','47.6'],[6,'53.0','50.1'],[8,'55.7','52.7']];

const FIGURE_CHAPTERS = [[5, 'Cycle'], [6, 'P/T chart'], [7, 'Manifold'], [9, 'Ozone'], [10, 'Safety classes'],
  [11, 'Bubble & dew'], [13, 'Certification'], [14, 'Recovery'], [15, 'Vacuum & safety'], [16, 'Cylinders & shipping']];

function ChapterFigure({ chapter, T, lens, sfx, surface = 'page' }) {
  if (chapter === 13) return <CredentialFigure T={T} surface={surface} />;
  if (chapter === 6 || chapter === 11) {
    return <div className="min-w-0 space-y-2">
      {lens === 'simple' && <p className={`rounded-2xl p-3 text-sm font-semibold leading-relaxed ${surface === 'sheet' ? T.sheetCard : T.card}`}>
        {chapter === 11 ? 'Like a mix in a pot, this blend starts and finishes boiling at different temperatures.' : 'Like a pressure cooker, more pressure makes the liquid boil at a higher temperature.'} Tap a row to follow it across.
      </p>}
      <StudyPtTable rows={chapter === 11 ? FIG6_ROWS : TP_ROWS} variant={chapter === 11 ? 'blend' : 'saturation'} T={T} surface={surface} />
    </div>;
  }
  return <StudyFigures chapter={chapter} dark={T.dark} theme={T} lens={lens} onTap={sfx.tap} surface={surface} />;
}

function LessonVisual({ chapter, stage, T, sfx, lens, useFigure }) {
  const [mode, setMode] = useState('live');
  if (!useFigure) return <InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} />;
  const choose = (m) => { sfx.tap(); setMode(m); };
  return (
    <section className="min-w-0 space-y-2" aria-label="Lesson visual">
      <div role="group" aria-label="Live visual or reference" className={'grid grid-cols-2 gap-1 rounded-full p-1 ' + T.well}>
        <button type="button" aria-pressed={mode === 'live'} onClick={() => choose('live')}
          className={'min-h-11 min-w-0 rounded-full text-xs font-extrabold ' + (mode === 'live' ? T.C.blue.solid : '')}>Live visual</button>
        <button type="button" aria-pressed={mode === 'reference'} onClick={() => choose('reference')}
          className={'min-h-11 min-w-0 rounded-full text-xs font-extrabold ' + (mode === 'reference' ? T.C.blue.solid : '')}>Reference</button>
      </div>
      <div hidden={mode !== 'live'}><InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} /></div>
      {mode === 'reference' && <ChapterFigure chapter={chapter} T={T} lens={lens} sfx={sfx} />}
    </section>
  );
}

const CHART_TUPLES = [
  ['R-11','CFC','Trichlorofluoromethane','1 (Base)','4750',4750,'Low','A1','Centrifugal Chillers','Low-pressure CFC (≤30 psig @ 104°F); ODP baseline = 1.0.'],
  ['R-12','CFC','Dichlorodifluoromethane','1','10900',10900,'Medium','A1','Auto & Domestic/Comm. Refrig.','Phased-out CFC; service only with recovered/reclaimed supply.'],
  ['R-22','HCFC','Monochlorodifluoromethane','0.055','1810',1810,'High','A1','Comfort Cooling','Single-component HCFC; NEVER top off with R-410A or drop-ins.'],
  ['R-123','HCFC','Dichlorotrifluoroethane','0.012','77',77,'Low','B1','Commercial Chillers','Higher-toxicity (B1) low-pressure chiller refrigerant.'],
  ['R-502','CFC/HCFC','R-115 (51.2%) / R-22 (48.8%)','0.283','4657',4657,'High','A1','Low-Temp Commercial Refrig.','500-series azeotropic blend: constant boiling temp & CAN be topped off.'],
  ['R-32','HFC','Difluoromethane','0','675',675,'Very High','A2L','Comfort Cooling','Single-component A2L (<10 cm/s); 133.1 psig = 45°F on Fig. 2.'],
  ['R-134a','HFC','Tetrafluoroethane','0','1430',1430,'Medium','A1','Auto, Domestic & Comm. Refrig.','Medium-pressure A1 HFC (30–155 psig @ 104°F) using POE/PAG oil.'],
  ['R-404A','HFC','R-143a (52%) / R-125 (44%) / R-134a (4%)','0','3920',3920,'High','A1','Med/Low-Temp Commercial','400-series blend with high GWP (3920); throttle in as LIQUID only.'],
  ['R-407C','HFC','R-32 (23%) / R-125 (25%) / R-134a (52%)','0','1770',1770,'High','A1','Comfort Cooling R-22 Retrofit','400-series zeotrope with high glide; strip mineral oil for POE.'],
  ['R-410A','HFC','R-32 (50%) / R-125 (50%)','0','2088',2088,'High','A1','Comfort Cooling','Near-azeotropic 400-series A1 HFC; high pressure requiring rated gauges.'],
  ['R-422D','HFC','R-125 (65.1%) / R-134a (31.5%) / R-600a (3.4%)','0','2729',2729,'High','A1','Med/Low-Temp HCFC Retrofit','SNAP retrofit blend; EPA approves ZERO direct drop-in replacements.'],
  ['R-454A','HFC/HFO','R-32 (35%) / R-1234yf (65%)','0','238',238,'High','A2L','Med-Temp Comm./Ind. Refrig.','A2L zeotropic HFC/HFO blend: charge liquid; 1/4" LH cylinder thread.'],
  ['R-454B','HFC/HFO','R-32 (68.9%) / R-1234yf (31.1%)','0','466',466,'High','A2L','Comfort Cooling','A2L blend: charge liquid; Bubble = Subcool, Dew = Superheat, LH thread.'],
  ['R-454C','HFC/HFO','R-32 (21.5%) / R-1234yf (78.5%)','0','146',146,'High','A2L','Med-Temp & Comfort Cooling','Low-GWP A2L HFC/HFO blend; requires ≥1" red process-tube band.'],
  ['R-441A','HC','Ethane / Propane / Butane / Isobutane','0','<5',4,'High','A3','Domestic Fridges & Vending','Higher-flammability A3 hydrocarbon blend; leak-test before ≤500 µm.'],
  ['R-170','HC','Ethane','0','3',3,'Very High','A3','Ultra-Low Temp Refrigeration','Natural A3 hydrocarbon (GWP 3); ground recovery gear & zero odorants.'],
  ['R-290','HC','Propane','0','3',3,'High','A3','Commercial & Process Refrig.','Exempt A3 HC; NEVER substitute grilling propane (impurities ruin gear).'],
  ['R-600','HC','Butane','0','3',3,'Medium','A3','Blended with HC Refrigerants','Medium-pressure A3 hydrocarbon component (GWP 3, ODP 0).'],
  ['R-600a','HC','Isobutane','0','3',3,'Medium','A3','Domestic Small Appliances','Exempt A3 HC in household freezers; ≥1" red band on service tubes.'],
  ['R-744','Inorganic','Carbon Dioxide (CO₂)','0','1 (Base)',1,'Very High','A1','Comm. & Ind. Process Refrig.','GWP = 1.0 baseline; Very High pressure (>340 psig @ 104°F); venting-exempt.'],
  ['R-717','Inorganic','Ammonia (NH₃)','0','0',0,'High','B2L','Industrial Process & Chillers','Exempt natural refrigerant; higher toxicity & mildly flammable (B2L).'],
  ['R-1234yf','HFO','2,3,3,3-tetrafluoropropene','0','<1',1,'Medium','A2L','Auto, Chillers & New Blends','C=C double-bond A2L HFO; POE-miscible; NO silicone elastomer seals!'],
  ['R-1234ze(E)','HFO','trans-1,3,3,3-tetrafluoro-1-propene','0','6',6,'Medium','A2L','Chillers, Heat Pumps & Vending','Medium-pressure A2L HFO; incompatible with silicone gaskets.'],
  ['R-1233zd(E)','HFO (HCFO)','trans-1-chloro-3,3,3-trifluoropropene','0.00034','1-4.5',3,'Low','A1','Chillers and Foam Blowing','Non-flammable (A1) low-pressure chiller HFO/HCFO.'],
  ['R-1336mzz(Z)','HFO','1,1,1,4,4,4-hexafluoro-2-butene','0','2',2,'Low','A1','Data Center Direct-To-Chip','Non-flammable (A1) low-pressure HFO (≤30 psig @ 104°F).'],
  ['R-1224yd(Z)','HFO (HCFO)','1-chloro-2,3,3,3-tetrafluoropropene','0.00023','<1',1,'Low','A1','Industrial Chillers & Heat Pumps','Non-flammable (A1) low-pressure HCFO for centrifugal chillers.']
].map(([ref, family, name, odp, gwp, gwpNum, pressure, ashrae, use, rule]) => ({ ref, family, name, odp, gwp, gwpNum, pressure, ashrae, use, rule }));

const COMPARE_PRESETS = [['R-410A','R-454B'],['R-22','R-407C'],['R-134a','R-1234yf'],['R-502','R-404A']];

const CHAPTER_TUPLES = [
  ['u1','Unit 1: Rules & Exam','blue',1,'p. 1','Clean Air','rules',
    ['Own 608 Card','CFC, HCFC, HFC, HFO & blends require YOUR own cert — never borrow one.','Regulated CFC/HCFC/HFC/HFOs','All persons servicing or disposing regulated appliances must hold their own 608 cert.'],
    ['7–10 Day Scantron','Free practice at escogroup.org/practice; paper Scantrons take 7–10 business days.','ESCO Portal & Support','Log in at escogroup.org or call 1-800-726-9696 (M–F 8AM–5PM CT) for cards/opt-out.'],
    [['Section 608','Own cert required'],['Regulated Gases','CFC, HCFC, HFC, HFO'],['Paper Scantron','7–10 business days'],['ESCO Support','1-800-726-9696']],
    ['Max business days for paper Scantron grading processing?','10','days max (7–10)',15,'Paper Scantrons take 7 to 10 business days.'],
    '91C Bay Cue: Even an NCOIC cannot cover your manifold — if you open a circuit, your own 608 card must be on you.',
    'Persons maintaining, servicing, repairing, or disposing of regulated appliances:',
    ['Must hold their own certification for CFC, HCFC, HFC, HFO & blends','May work under a supervisor’s certification','Need certification only over 50 lbs.','Are exempt on HFO blends'],
    'ESCO Trap: HFOs & blends ARE regulated — you can never work under another person’s card.',
    'CAA Section 608 requires all persons servicing/disposing regulated appliances (CFC, HCFC, HFC, HFO & blends) be certified. Cannot work under another’s cert. Practice: escogroup.org/practice; Support 1-800-726-9696; Scantron 7–10 business days.'],
  ['u1','Unit 1: Rules & Exam','blue',2,'pp. 1–2','4 Certs','rules',
    ['Hermetic ≤ 5 lbs','Type I = pre-assembled hermetic ≤5 lbs — split-systems are NEVER Type I!','Type I Small Appliances','Water coolers, window units, fridges, freezers, dehumidifiers, ice & PTACs (no splits).'],
    ['Type II, III & Univ','Type II >5 lbs (no MVAC); Type III ≤30 psig @ 104°F chillers; Universal = all.','Type II, III & Universal','Type II >5 lbs or field charging (excludes small & MVAC); Type III ≤30 psig @ 104°F.'],
    [['Type I Limit','Hermetic ≤ 5 lbs'],['Split-Systems','Excluded from Type I'],['Type II Scope','>5 lbs (No MVAC)'],['Type III Cutoff','≤30 psig @ 104°F']],
    ['Maximum factory charge weight defining a Type I small appliance?','5','lbs (hermetic)',15,'Pre-assembled, hermetically sealed, ≤ 5 lbs.'],
    '91C Bay Cue: A tactical split ECU holding 4 lbs is STILL Type II because split field piping excludes it from Type I.',
    'All of the following are covered under Type I certification EXCEPT:',
    ['Ductless mini-split systems holding 4 lbs. of refrigerant','Residential window air conditioners','Self-contained water coolers and dehumidifiers','Package terminal air conditioners (PTACs) ≤5 lbs.'],
    'ESCO Negation Trap: Split-systems are EXCLUDED from Type I regardless of charge weight.',
    'Core required for any level. Type I: pre-assembled, hermetically sealed, factory charged ≤5 lbs (excludes split-systems). Type II: >5 lbs or field-charged (excludes small & MVAC). Type III: ≤30 psig @ 104°F (centrifugal chillers). Universal: small + low & high-pressure.'],
  ['u1','Unit 1: Rules & Exam','blue',3,'p. 2','18 / 25','rules',
    ['70% Pass Bar','Four 25-question sections — score at least 18 out of 25 (70%) per group.','25-Q Sections & 18/25 Bar','Core, I, II & III each have 25 multiple-choice questions requiring ≥70% (retake failed only).'],
    ['Core + One Type','Passing Type II alone gives ZERO cert until Core is also passed!','Core + 1 Type Exception','A technician MUST pass Core plus any one Type to earn any certification.'],
    [['Questions / Group','25 multiple-choice'],['70% Pass Score','18 out of 25'],['Failed Section','Retake failed only'],['Mandatory Base','Core + ≥1 Type']],
    ['Minimum correct answers out of 25 required to pass any 608 section (70%)?','18','correct / 25',25,'18 is the smallest whole-number score that reaches the 70% minimum.'],
    '91C Bay Cue: Scoring 24/25 on Type II earns zero credentials if Core sits at 17/25 — lock Core down first.',
    'To receive ANY EPA Section 608 certification, a technician must achieve:',
    ['At least 70% (18/25) on Core PLUS at least 70% (18/25) on at least one Type section','18/25 on Type II alone without Core','A 70% combined average across 100 questions','All four sections on the first try'],
    'ESCO Trap: Passing a Type section without passing Core yields zero certification.',
    'Four sections (Core, I, II, III) of 25 questions each; minimum passing score 70% (18/25). Retake failed sections only. Exception: MUST pass Core plus any one Type to receive any certification.'],
  ['u1','Unit 1: Rules & Exam','blue',4,'p. 2','Proctor','rules',
    ['PT + 4-Func Only','Closed-book Proctor exam: phones MUST be turned off and off the desk!','Closed-Book Proctor Rules','Only a PT chart and basic 4-function calculator allowed; violations reported to U.S. EPA.'],
    ['ID & Registry Opt-Out','Bring Photo ID & SSN (ID only); registry shows name, city, state & cert.','Exam ID & Public Lookup','Provide Photo ID, SSN, address, DOB, phone, email; opt out at escogroup.org or 800-726-9696.'],
    [['Allowed Tools','PT + 4-Func Calc'],['Smartphones','OFF & stowed away'],['Photo ID','Required by Proctor'],['Public Registry','Name, City, State']],
    ['How many basic math functions are permitted on an exam calculator?','4','functions (+ − × ÷)',10,'Only a basic 4-function calculator is allowed.'],
    '91C Bay Cue: Power your phone completely OFF inside your bag — leaving it silent on the desk is an automatic DQ.',
    'During the closed-book Section 608 exam, which item is NOT permitted?',
    ['A programmable scientific calculator or smartphone left face-down on the desk','An official pressure-temperature (PT) chart','A basic 4-function calculator','Government-issued photo identification'],
    'ESCO Negation Trap: Scientific calculators and desktop phones are strictly prohibited.',
    'Closed-book Proctor exam: ONLY PT chart and basic 4-function calculator allowed. Phones OFF and put away (not on desktop). Provide Photo ID, SSN (ID only), address, DOB, phone, email. Registry lists name, city, state & cert (opt out at escogroup.org).'],
  ['u2','Unit 2: Cycle & Gauges','red',5,'p. 3','The Cycle','cycle',
    ['Heart & Subcooling','Compressor pumps hot vapor; condenser cools it into high-P subcooled liquid.','Compression & Subcooling','Compressor (heart) outputs high-P superheated vapor; condenser subcools liquid below saturation.'],
    ['Flash-Gas Divide','Metering drop flashes liquid to cool it; evaporator outputs superheated vapor!','Flash-Gas & Dividing Line','Metering device flashes a small % to vapor; compressor & metering device divide High/Low.'],
    [['Compressor','Cycle Heart (Vapor)'],['Condenser Exit','Subcooled Liquid'],['Metering Drop','Creates Flash-Gas'],['Evaporator Exit','Superheated Vapor']],
    ['How many components form the dividing line between High and Low pressure sides?','2','dividing points',6,'Compressor + Metering Device = 2 dividing points.'],
    '91C Bay Cue: Warm liquid line leaving condenser = SUBCOOLED liquid; cool suction line returning = SUPERHEATED vapor.',
    'Which two components divide the low-pressure and high-pressure sides of the cycle?',
    ['The compressor and the metering (expansion) device','The condenser and evaporator','The receiver and sight glass','The accumulator and suction line'],
    'ESCO Trap: Condenser exits SUBCOOLED liquid; Evaporator exits SUPERHEATED vapor.',
    'Compressor is the heart (Fig. 1). Low-P superheated vapor -> compressor -> high-P superheated vapor -> condenser de-superheats, condenses & subcools liquid -> metering device drops pressure creating flash-gas -> evaporator boils & superheats suction vapor.'],
  ['u2','Unit 2: Cycle & Gauges','red',6,'pp. 3–4','T/P Curve','pt',
    ['Saturation Mix','T/P charts work ONLY at saturation (liquid + vapor mix): P↑ means T↑.','Saturation T/P Rule','Applies to saturated liquid-vapor mixtures to find indoor/outdoor coil temps (Fig. 2).'],
    ['133 psig = 45°F','On Fig. 2, R-32 at 133 psig (133.1) boils from liquid to vapor at 45°F!','Figure 2 R-32 Lookup','Locate R-32 column → 133 psig → look left to read 45°F evaporator boiling temp.'],
    [['Saturation State','Liquid + Vapor Mix'],['Pressure Rises','Temperature Rises'],['R-32 @ 133 psig','45°F Boiling Temp'],['R-410A @ 118 psig','40°F Boiling Temp']],
    ['Using Figure 2, what saturation temperature (°F) matches R-32 at 133 psig?','45','°F boiling temp',100,'133.1 psig in the R-32 column aligns with 45°F.'],
    '91C Bay Cue: Align a straightedge across the PT chart on test day so your eye never drifts from R-32 into R-410A.',
    'Using Figure 2, an R-32 evaporator at 133 psig has a saturation temperature of:',
    ['45°F','30°F','55°F','65°F'],
    'ESCO Trap: T/P charts apply ONLY at saturation; R-32 @ 133.1 psig = 45°F.',
    'T/P relationship applies at saturation (liquid + vapor mix): P up -> T up (Fig. 2). Example: R-32 evaporator at 133 psig (133.1) -> look left -> 45°F saturation boiling temperature.'],
  ['u2','Unit 2: Cycle & Gauges','red',7,'p. 4','Manifold','vac',
    ['Blue Hg • Red 800','Blue compound reads psig + in. Hg vacuum; Red high-side reads 0–800 psig.','Compound & High Gauges','Left blue = psig & in. Hg; right red = 0–800 psig; yellow center = recover/evac/charge.'],
    ['Probes = SH & SC','Digital manifolds clamp temperature probes to calculate superheat & subcooling.','Digital Manifolds (Fig. 4)','Electronic manifolds add line temp probes; hoses/gauges must be pressure-rated for the gas.'],
    [['Blue Compound','psig + in. Hg Vac'],['Red High-Side','0 to 800 psig'],['Yellow Center','Recover & Charge'],['Clamp Probes','Superheat & Subcool']],
    ['Upper discharge pressure limit (psig) on most standard red high-side gauges?','800','psig max scale',999,'Most high-pressure gauges range from 0 to 800 psig.'],
    '91C Bay Cue: Verify manifold & hose PSI ratings before hooking onto R-410A or R-32 high-side ports in desert heat.',
    'On a standard gauge manifold set, the left blue compound gauge measures:',
    ['Low-side pressure in psig AND vacuum in inches of mercury (Hg)','High-side pressure from 0 to 800 psig','Deep system dehydration in microns','Superheat without temperature probes'],
    'ESCO Trap: Only the BLUE compound gauge reads both psig and inches of mercury (Hg).',
    'Gauge manifold (Fig. 3): Left blue compound gauge reads psig and vacuum in inches of mercury (Hg). Right red gauge reads discharge pressure (0–800 psig). Yellow center port for recovery/evacuation/charging. Digital manifolds (Fig. 4) use probes for superheat & subcooling.'],
  ['u2','Unit 2: Cycle & Gauges','red',8,'p. 4','Microns','vac',
    ['Low-Loss Puff OK','Hoses require low-loss fittings; tiny disconnect puffs are legal de-minimis.','Low-Loss & De-Minimis','Service/recovery hoses need low-loss fittings; minor connect release is lawful de-minimis.'],
    ['Hg vs. Microns','Recovery evacuation = psig or in./mm Hg; Vacuum pump evacuation = Microns!','Exam Note: Unit Split','EPA lists recovery evacuation in psig or in./mm Hg, and vacuum pump evacuation in microns.'],
    [['Hose Fittings','Low-Loss Required'],['Disconnect Puff','De-Minimis Lawful'],['Recovery Target','psig or in./mm Hg'],['Vacuum Pump','Measured in Microns']],
    ['Standard manufacturer deep system dehydration target (microns) with a vacuum pump?','500','microns (µm)',1000,'Deep dehydration with a vacuum pump targets 500 microns.'],
    '91C Bay Cue: Mechanical Bourdon gauges cannot read 500 microns — attach a digital micron gauge far from the pump.',
    'When the EPA exam asks for a system EVACUATION LEVEL using a vacuum pump, units are:',
    ['Microns (while recovery evacuation levels are in psig or inches/mm of Hg)','Inches of mercury (Hg) only','Pounds per square inch gauge (psig)','Degrees Fahrenheit'],
    'ESCO Exam Note Trap: Recovery evacuation = psig or Hg; Vacuum pump evacuation = Microns.',
    'Hoses must have low-loss fittings (minor connect/disconnect release = lawful de-minimis). Exam Note: Recovery evacuation levels are listed in psig or inches/mm of mercury (Hg); system evacuation levels with a vacuum pump are listed in microns.'],
  ['u3','Unit 3: Ozone & Blends','amber',9,'pp. 5–6','Ozone Cl','ozone',
    ['1 Cl = 100k O₃','Chlorine rips O₃ → ClO + O₂, never rains out, lasting 120 yrs / 100,000 O₃!','Stratospheric Cl Chain','CFC/HCFC chlorine is water-insoluble; raises skin cancer, cataracts & crop/marine damage.'],
    ['CO₂ Baseline = 1','CO₂ (R-744) GWP = 1; HFCs have 0 ODP but high GWP; HFOs/HCs are lowest.','GWP Baseline & HFO/HC','HFCs (410A=2088, 404A=3920) trap heat; HCs (290/600a=3) & HFOs (1234yf <1) slash GWP.'],
    [['1 Chlorine Atom','Destroys 100,000 O₃'],['ClO + O','Regenerates Chlorine'],['CO₂ (R-744)','GWP = 1 Baseline'],['HFOs & HCs','0 ODP & Lowest GWP']],
    ['What is the 100-year global warming potential baseline for CO₂?','1','GWP baseline',10,'Carbon dioxide is the reference gas: GWP = 1.'],
    '91C Bay Cue: Lock in both baselines: CFC-11 = ODP baseline of 1.0; CO₂ (R-744) = GWP baseline of 1.',
    'The chlorine in CFCs and HCFCs:',
    ['Neither dissolves in water nor rains out, lasting 120 years and destroying 100,000 O₃ molecules','Dissolves quickly in rainwater','Is present inside HFC-410A and HFC-134a','Has a GWP baseline of 1'],
    'ESCO Classic Stem: CFC/HCFC chlorine never dissolves in water or rains out of the atmosphere.',
    'Stratospheric O3 blocks UV; depletion causes skin cancer, cataracts, lower crop yields & marine harm. Cl + O3 -> ClO + O2 (Fig. 5); 1 Cl lasts 120 yrs destroying 100,000 O3 and never rains out. CO2 (R-744) GWP = 1. HCs & HFOs have lowest GWPs.'],
  ['u3','Unit 3: Ozone & Blends','amber',10,'pp. 6–7','ASHRAE 34','ozone',
    ['2L < 10 cm/s','A/B = toxicity; 2L = mildly flammable (<10 cm/s): R-32, R-1234yf, R-454B.','ASHRAE Standard 34 Grid','1=no flame (A1 safest; B1=R-123), 2L=<10 cm/s (B2L=R-717), 2=R-152a, 3=R-290/600a/441A.'],
    ['HFO C=C • No Grill','HFOs have a C=C double bond (POE-miscible); NEVER use grilling propane!','HFO Double Bond & HCs','Some HFOs are A1 (1224yd, 1233zd, 1336mzz); grill propane has damaging impurities.'],
    [['Class A1','Safest / No Flame'],['Class 2L Burn','< 10 cm/s Velocity'],['HFO Structure','C=C Double Bond'],['Grill Propane','Banned Impurities']],
    ['Maximum burning velocity (cm/s) defining ASHRAE Class 2L mildly flammable gases?','10','cm/s max burn',50,'Class 2L burning velocity is less than 10 cm/s.'],
    '91C Bay Cue: Hardware-store BBQ propane contains moisture and mercaptan impurities that plug R-290 cap tubes.',
    'In ASHRAE Standard 34, the "2L" classification identifies:',
    ['Mildly flammable refrigerants with a maximum burning velocity under 10 cm/s','Higher-toxicity A1 refrigerants','A3 hydrocarbons like R-290 and R-600a','Grilling propane approved for R-290 units'],
    'ESCO Trap: 2L = <10 cm/s velocity; HFOs have C=C double bonds; never use grilling propane.',
    'ASHRAE 34: A=low tox, B=high tox; 1=no flame, 2L=mildly flammable (<10 cm/s), 2=low, 3=high. HFOs have ≥1 C=C double bond (POE-miscible; R-1234yf A2L; R-1224yd(Z), R-1233zd(E), R-1336mzz(Z) A1); HCs GWP <10. Never use grilling propane.'],
  ['u3','Unit 3: Ozone & Blends','amber',11,'p. 8','Blends','pt',
    ['400 = Liquid Only','500 azeotropes act as one gas; 400 zeotropes fractionate — charge as LIQUID!','500 Azeo vs. 400 Zeo','500-series (R-500/502) can top off; 400-series (R-407C) have glide & throttle liquid into low side.'],
    ['Bubble SC • Dew SH','Bubble (liquid) = Subcooling; Dew (vapor) = Superheat; ZERO drop-ins exist!','Bubble/Dew & SNAP Rule','Fig. 6 R-454B uses Bubble for subcooling & Dew for superheat; SNAP retrofits only (no drop-ins).'],
    [['500 Azeotrope','Can Top Off / 1 PT'],['400 Zeotrope','Throttle in LIQUID'],['Bubble Point','Liquid Subcooling'],['Dew Point','Vapor Superheat']],
    ['Which ASHRAE number series (400 or 500) identifies zeotropic blends with glide?','400','-series zeotropes',600,'400-series = zeotropic blends; 500-series = azeotropic.'],
    '91C Bay Cue: Always pull liquid when charging R-407C or R-454B — vapor charging fractionates the blend in the tank.',
    'When servicing or charging a 400-series zeotropic blend:',
    ['Throttle in as a liquid; use Bubble point for subcooling and Dew point for superheat','Charge as vapor; use Dew for subcooling and Bubble for superheat','Use EPA-approved direct drop-in replacements','Mix pure refrigerants in the field'],
    'ESCO Word-Swap: Bubble = Liquid = Subcooling; Dew = Vapor = Superheat; ZERO drop-ins exist.',
    'Azeotropic (500 series: R-500, R-502) have constant boiling temp & can top off. Zeotropic (400 series: R-404A, R-410A, R-407C) have glide and fractionate; throttle liquid into low side. Bubble (liquid) = subcooling; Dew (vapor) = superheat (Fig. 6). SNAP only (no drop-ins).'],
  ['u4','Unit 4: Law & Three R’s','emerald',12,'p. 9','Oils & PSI','ozone',
    ['104°F PSI Bands','At 104°F: Low ≤30, Med 30–155, High 155–340, Very High >340 psig (CO₂).','Four 104°F Pressure Tiers','Low ≤30 (11/123/1233zd), Med 30–155 (134a/600a/1234yf), High 155–340 (22/410A/454B), V-High >340 (744).'],
    ['Thirsty POE Oil','Ester (POE) oil is very hygroscopic & NEVER mixes with other oils; acid-test burnouts!','Lubricants & Retrofits','HCFC blends = AB oil; HFCs = POE (remove old oil first); test oil sample for acid after burnout.'],
    [['Low Pressure','≤ 30 psig @ 104°F'],['High Pressure','155–340 psig @ 104°F'],['Very High PSI','> 340 psig (R-744)'],['POE Lubricant','Hygroscopic / No Mix']],
    ['Upper liquid-phase pressure cutoff (psig at 104°F) for Low-Pressure refrigerants?','30','psig @ 104°F',100,'Low-pressure = 30 psig or lower at 104°F.'],
    '91C Bay Cue: Cap metal POE oil cans immediately — humid shop air saturates hygroscopic ester oil in minutes.',
    'When retrofitting an HCFC system to an HFC refrigerant with POE oil:',
    ['Remove existing oil first because ester oils cannot mix with other oils and are very hygroscopic','Mix POE 50/50 with mineral oil','Skip acid testing after a burnout','Classify CO₂ (R-744) as Low Pressure'],
    'ESCO Trap: Memorize ≤30 | 30–155 | 155–340 | >340 @ 104°F, and never mix hygroscopic POE oil.',
    '104°F liquid pressure tiers: Low ≤30; Med 30–155; High 155–340; Very high >340 (CO2 R-744). Oils: mineral, AB (HCFC blends), POE (HFCs; cannot mix & very hygroscopic), PVE, PAG. Acid-test oil after burnout.'],
  ['u4','Unit 4: Law & Three R’s','emerald',13,'pp. 9–11','CAA Law','rules',
    ['Card & Final Person','HCFCs end 2020/2030; lost card = certifying org; final disposal person liable!','Montreal & Safe Disposal','Never mix gases; external electric needs no cert; final person liable; scrap disposables @ 0 psig.'],
    ['>$40k/Day N₂ Fine','Exempt naturals & trace+N₂ are legal — N₂ into a FULL charge is illegal!','N₂ Trap & >$40k/Day Fine','Adding N₂ to a fully charged unit & venting violates CAA (>$40,000/day fine + cert loss + court).'],
    [['Lost 608 Card','Certifying Org Only'],['Safe Disposal','Final Person Liable'],['N₂ in Full Unit','Illegal to Release'],['CAA Fine','> $40,000 / Day']],
    ['Complete HCFC production and importation phase-out year in the United States?','2030','final HCFC year',2050,'Most HCFCs phased out in 2020; remaining complete in 2030.'],
    '91C Bay Cue: Never boost a fully charged leaking ECU with nitrogen and vent it — recover the charge first!',
    'Which action VIOLATES the Section 608 venting prohibition (>$40,000/day fine)?',
    ['Releasing nitrogen and refrigerant after adding nitrogen to a fully charged appliance','Releasing dry nitrogen + trace gas from an uncharged circuit','Venting exempt natural R-717, R-290, R-600a, or R-744','Servicing external electric controls uncertified'],
    'ESCO Double Trap: Lost cards come from your certifying org; N₂ into a full charge is illegal.',
    'HCFC phaseout 2020/2030. Lost card from certifying org (not EPA); external electric needs no cert. Safe Disposal: final person responsible. Exempt naturals (717/290/600a/744) & trace+N2 legal, BUT adding N2 to a fully charged unit & venting violates CAA (>$40,000/day).'],
  ['u4','Unit 4: Law & Three R’s','emerald',14,'pp. 11–12','Three R’s','tank',
    ['3-Yr Disposal Logs','Keep service logs 3 yrs (no model/serial needed on 5–50 lb disposal logs).','3-Yr CAA Recordkeeping','5–50 lb disposal logs type, monthly qty & reclaim qty; AIM Act (p. 11) is manual context only.'],
    ['740 vs. 700 Spec','Recycle = AHRI 740 (same owner); Reclaim = AHRI 700 resale; 3 gases = 3 tanks!','Three R’s & Cylinders','EPA-labeled gear (Fig. 8); cold & long narrow hoses slow recovery; never trap liquid or mix tanks.'],
    [['Service Logs','Keep 3 Years'],['5–50 lb Disposal','No Model / Serial'],['Recycle Gear','AHRI 740 (Same Owner)'],['Reclaim Resale','AHRI 700 Virgin Spec']],
    ['Which AHRI Standard number governs reclaimed refrigerant resold to a new owner?','700','AHRI Standard',900,'AHRI 700 = Virgin purity for resale; AHRI 740 = Recycling gear.'],
    '91C Bay Cue: Servicing R-134a, R-410A, and R-22 requires 3 separate yellow/gray tanks — never combine two HFCs.',
    'Before used refrigerant can be sold to a new owner, it must be:',
    ['Reclaimed to AHRI Standard 700 virgin specifications verified by chemical analysis','Recycled on AHRI 740 filter-drier equipment','Stored 3 years in a recovery cylinder','Mixed into a multi-HFC tank'],
    'ESCO Trap: Recycle = AHRI 740 (same owner); Reclaim = AHRI 700 (chemical analysis for resale).',
    'Keep service records 3 yrs. Disposing 5–50 lb units: model/serial NOT required; log type, monthly qty & sent for reclaim/destruction. [AIM Act 2020 GWP > 53 = Manual Context, Not Tested on 608 Exam.] Recycle = AHRI 740; Reclaim = AHRI 700.',
    'AIM Act (GWP > 53) on Page 11 is industry context ONLY — ESCO confirmed AIM Act rules are NOT tested on the 608 exam.'],
  ['u5','Unit 5: Vacuum & Tanks','blue',15,'pp. 12–14','500 Microns','vac',
    ['Plateau vs. Steady','Short wide hoses, gauge far, pump OFF: plateau = Moisture; steady rise = Leak!','500 µm Standing Test','Dry N₂ + trace + soap + new drier; HC/HFO leak-test before ≤500 µm (no odorants!); cannot over-evacuate.'],
    ['No O₂ • 1" Red Band','NEVER use O₂/air or flame (phosgene); no silicone w/ HFOs; ≥1" red pipe band!','Safety, SCBA & Sight Glass','Ground gear; N₂ regulator + relief (never series); asphyxia #1 death (SCBA); alcohol de-ices sight glass.'],
    [['Rise + Plateau','Moisture Remaining'],['Steady Rise','System Leak'],['HFO Seals','No Silicone Gaskets'],['Flammable Tube','≥ 1" Red Band']],
    ['Minimum red marking length (inches) in BOTH directions on flammable process tubes?','1','inch minimum',12,'Red band must extend at least 1 inch in both directions (Fig. 12).'],
    '91C Bay Cue: Isolate the manifold with pump OFF — plateau at ~1,300 µm = moisture boiling; continuous climb = leak.',
    'With the system isolated at 500 microns and pump OFF, pressure rises, pauses, then rises:',
    ['Moisture remains in the system (whereas a steady continuous rise indicates a leak)','The system has an open atmospheric leak','The system was over-evacuated','Silicone gaskets are absorbing nitrogen'],
    'ESCO Trap: Plateau = Moisture; Steady = Leak; no silicone w/ HFOs; alcohol spray on sight glass.',
    'Approved detector (dry N2 + trace) + soap; new drier + N2 test (HC/HFO: leak test before ≤500 µm; NEVER add odorants). Short wide hoses, gauge far, pump OFF: rise + plateau = moisture; steady rise = leak. NEVER O2/air or flame; no silicone w/ HFOs; ≥1" red band; alcohol spray on sight glass.'],
  ['u5','Unit 5: Vacuum & Tanks','blue',16,'pp. 15–16','A2L Tanks','tank',
    ['Yellow/Gray 80%','Recovery tank = yellow top/gray body, ≤80% weight (never pitch!), 5-yr hydro.','Recovery Tanks (Fig. 13)','Control ≤80% via float, electronic shut-off, or scale; reusable >15 psig hydro-tested every 5 yrs.'],
    ['A2L LH + DOT 2.2','Disposables: scrap @ 0 psig; A2L = spring valve + 1/4" LH thread + red stripe!','A2L Disposables & DOT 2.2','Never refill disposables; A2L uses spring relief (vs A1 rupture disc); log DOT Class 2.2 counts.'],
    [['Recovery Tank','Yellow Top / Gray Body'],['Safe Tank Fill','≤ 80% Weight (No Pitch)'],['A2L Disposable','Spring Relief + 1/4" LH'],['DOT Class 2.2','Log Cylinder Count']],
    ['Maximum safe fill percentage by weight for any refrigerant recovery cylinder?','80','% max capacity',100,'Never fill a recovery cylinder past 80% capacity by weight.'],
    '91C Bay Cue: A2L jugs (R-454B / R-32) turn COUNTER-CLOCKWISE (1/4" left-hand thread) — grab your LH adapter.',
    'How do disposable A2L cylinders differ from disposable A1 cylinders?',
    ['A2L disposables use spring-loaded relief valves (vs. rupture discs), 1/4-inch left-hand threads, and a red stripe','A2L disposables can be refilled to 80% every 5 years','A2L disposables use rupture discs and right-hand threads','A2L disposables have yellow tops and gray bodies'],
    'ESCO 2026 Trap: A2L = spring relief + 1/4" LH thread + red stripe; pitch NEVER controls 80% fill.',
    'Recovery cylinders (Fig. 13): yellow tops/gray bodies, ≤80% weight via float, electronic shut-off, or scale (pitch does NOT control fill); >15 psig hydro-tested every 5 yrs. Disposables: scrap @ 0 psig; A2L uses spring relief (Fig. 14), 1/4" LH thread & red stripe (Fig. 15). DOT Class 2.2 logs cylinder count.']
];

const CHAPTERS = CHAPTER_TUPLES.map(([uId, uTitle, tone, num, page, label, stage, b1, b2, pairs, numGate, bayCue, qStem, qOpts, trap, source, aimNote]) => ({
  id: `ch${num}`, uId, uTitle, tone, num, page, label, stage, pairs, numGate, bayCue, qStem, qOpts, trap, source, aimNote,
  beats: [
    { id: `c${num}_1`, chId: `ch${num}`, num, page, kind: 'teach', stage, tone, sTitle: HUMAN_BEATS[num][0][0], sHook: HUMAN_BEATS[num][0][1], eTitle: b1[2], eHook: b1[3], bayCue, trap, aimNote, qStem, qOpts },
    { id: `c${num}_2`, chId: `ch${num}`, num, page, kind: 'teach', stage, tone, sTitle: HUMAN_BEATS[num][1][0], sHook: HUMAN_BEATS[num][1][1], eTitle: b2[2], eHook: b2[3], bayCue, trap, aimNote, qStem, qOpts },
    { id: `c${num}_3`, chId: `ch${num}`, num, page, kind: 'link', pairs },
    { id: `c${num}_4`, chId: `ch${num}`, num, page, kind: 'final', numGate, qStem, qOpts, trap }
  ]
}));
const CORE_PATH = CHAPTERS.filter((chapter) => chapter.num !== 1);
const REEL_BEATS = CORE_PATH.flatMap((c) => [c.beats[0], c.beats[1]]);

const REFLEX_GATES = [
  ['Condenser Subcooling on R-454B uses:', 'Bubble Point (Liquid)', 'Dew Point (Vapor)'],
  ['System dehydration with a vacuum pump is in:', 'Microns (µm)', 'Inches of Hg'],
  ['Selling used refrigerant to a NEW owner requires:', 'AHRI 700 Reclaim', 'AHRI 740 Recycle'],
  ['Disposable A2L cylinder threads are:', '1/4" Left-Hand', '1/4" Right-Hand'],
  ['Isolated 500 µm rises, pauses, then rises:', 'Moisture Boiling', 'Open Leak'],
  ['Split-systems holding 4 lbs. require:', 'Type II Cert', 'Type I Cert'],
  ['Silicone elastomer seals with HFOs are:', 'Incompatible', 'Approved'],
  ['Recovery tank 80% fill is NEVER controlled by:', 'Recovery Pitch', 'Float / Scale']
];

const EXTRA_QS = [
  ['Rules & Certs',1,'Paper Scantron Section 608 exams require how long for grading center processing?',['7–10 business days','24 hours','30 calendar days','3 years'],'Allow 7–10 business days for paper Scantron sheets.'],
  ['Rules & Certs',2,'Which equipment is NOT covered under Type II certification?',['Small appliances and motor vehicle air-conditioning (MVAC) systems','Field-charged split-systems over 5 lbs.','Commercial rooftops holding 15 lbs.','Walk-in coolers holding 12 lbs.'],'Type II excludes small appliances and MVAC systems.'],
  ['Rules & Certs',4,'All of the following are kept out of the public 608 lookup registry EXCEPT:',['Technician name, city, state, and certification achieved','Social Security Number','Home mailing address and phone','Date of birth and email'],'Name, city, state & cert are public unless you opt out.'],
  ['Cycle & Gauges',5,'Refrigerant leaves the condenser and enters the metering device as a:',['High-pressure, subcooled liquid','Low-pressure, superheated vapor','High-pressure, superheated vapor','Low-temperature flash-gas'],'Condenser removes heat and subcools liquid before the metering device.'],
  ['PT & Math',6,'An R-32 condenser operates at 205.8 psig with a liquid line temperature of 58°F. What is condenser subcooling?',['12°F (70°F saturation minus 58°F liquid line)','22°F','70°F','4°F'],'205.8 psig in R-32 = 70°F condensing temp; 70 − 58 = 12°F subcooling.'],
  ['PT & Math',6,'An R-410A evaporator runs at 118 psig with a suction line temperature of 51°F. What is evaporator superheat?',['11°F (51°F suction minus 40°F saturation)','40°F','67°F','5°F'],'118 psig in R-410A = 40°F boiling temp; 51 − 40 = 11°F superheat.'],
  ['PT & Math',11,'An R-454B condenser runs at 161.1 psig with a liquid line temperature of 49°F. Using Bubble point, what is subcooling?',['11°F (60°F Bubble temp minus 49°F liquid line)','15°F (using Dew by mistake)','60°F','6.7°F'],'Subcooling ALWAYS uses Bubble: 161.1 psig Bubble = 60°F; 60 − 49 = 11°F.'],
  ['PT & Math',11,'An R-454B suction line is at 107.0 psig and 52°F. Using Dew point, what is suction superheat?',['12°F (52°F suction minus 40°F Dew temp)','17°F (using Bubble by mistake)','40°F','8°F'],'Superheat ALWAYS uses Dew: 107.0 psig Dew = 40°F; 52 − 40 = 12°F.'],
  ['PT & Math',11,'Using Figure 6 for R-454B at 6°F, what are the Bubble and Dew pressures?',['Bubble = 53.0 psig (subcooling) and Dew = 50.1 psig (superheat)','Bubble = 50.1 psig and Dew = 53.0 psig','Both equal 54.9 psig','Bubble = 47.8 psig and Dew = 45.1 psig'],'On Figure 6 at 6°F, R-454B Bubble = 53.0 psig and Dew = 50.1 psig.'],
  ['Cycle & Gauges',7,'Which statement is NOT true regarding gauge manifold sets?',['A standard compound gauge measures deep dehydration in microns','The blue compound gauge reads psig and inches of mercury (Hg)','Most red high-pressure gauges read 0 to 800 psig','Digital manifolds use line probes for superheat and subcooling'],'Only a dedicated micron gauge reads deep vacuum in microns.'],
  ['Ozone & ASHRAE',9,'Which gas is the baseline for Global Warming Potential (GWP = 1)?',['Carbon Dioxide (CO₂ / R-744)','CFC-11','HFC-134a','Propane (R-290)'],'R-744 (CO₂) is the GWP = 1 baseline; R-11 is the ODP = 1 baseline.'],
  ['Ozone & ASHRAE',10,'All of the following HFO refrigerants are classified as non-flammable (A1) EXCEPT:',['R-1234yf (classified as A2L mildly flammable)','R-1224yd(Z)','R-1233zd(E)','R-1336mzz(Z)'],'R-1234yf is A2L; 1224yd(Z), 1233zd(E) & 1336mzz(Z) are A1.'],
  ['Blends & Oils',12,'At 104°F liquid-phase temperature, high-pressure refrigerants (R-22, R-410A, R-454B) sit:',['Between 155 psig and 340 psig (Very High >340 psig is R-744)','30 psig or lower','Between 30 psig and 155 psig','Under 15 psig'],'104°F bands: Low ≤30, Med 30–155, High 155–340, Very High >340 (R-744).'],
  ['Law & 3 R’s',13,'If your Section 608 certification card is lost, where must you request a replacement?',['From your certifying organization (NOT the U.S. EPA)','Directly from the U.S. EPA','From your distributor','By retaking Core'],'Replacement cards are issued by your certifying organization, not the EPA.'],
  ['Law & 3 R’s',13,'Under Section 608 Safe Disposal Requirements, who ensures refrigerant was removed?',['The final person in the disposal chain','The original equipment manufacturer','The electric utility','Only MVAC shops'],'The final person in the disposal chain bears Safe Disposal responsibility.'],
  ['Law & 3 R’s',14,'When disposing of 5–50 lb appliances, which item is NOT required in 3-year records?',['Model and serial number of the appliance','Type of refrigerant recovered','Monthly quantity recovered from disposed appliances','Quantity sent for reclamation or destruction'],'EPA does NOT require model/serial numbers on 5–50 lb disposal logs.'],
  ['Vacuum & Safety',15,'Where should a micron gauge be connected, and how is final vacuum verified?',['As far from the vacuum pump as possible; read with system isolated and pump OFF','Directly on the pump intake while running','Through a long 1/4-inch hose while running','On a compound gauge in inches of Hg'],'Place micron gauge far from pump; isolate system and turn pump OFF.'],
  ['Vacuum & Safety',15,'Which practice is NEVER permitted when leak-testing or servicing refrigeration circuits?',['Pressurizing with oxygen or compressed air, or adding odorants to flammable refrigerants','Pressurizing with regulated dry nitrogen plus a trace gas','Using alcohol spray to remove ice from sight glasses','Installing relief valves in parallel rather than series'],'Oxygen/compressed air explodes with oil; odorants are banned.'],
  ['Vacuum & Safety',15,'Which elastomer is NOT compatible with HFOs, and what is the major cause of fatal refrigerant accidents?',['Silicone elastomers are incompatible; oxygen deprivation (asphyxia) is #1','Neoprene is incompatible; frostbite is #1','Silicone is preferred; phosgene is #1 in A1 leaks','Butyl is banned; UV exposure is #1'],'Silicone fails with HFOs (check SDS); asphyxia requires SCBA or evacuation.'],
  ['Tanks & DOT',16,'Which method does NOT control the 80% maximum fill level of a recovery cylinder?',['The pitch of the recovery device','An internal mechanical float device','An electronic shut-off device','Measuring gross weight on an accurate scale'],'Recovery pitch NEVER controls cylinder fill; hydro-test >15 psig every 5 yrs.']
];

const EXAM_BANK = [
  ...CHAPTERS.map((c, i) => ({
    id: `q_ch${c.num}`, dom: i < 4 ? 'Rules & Certs' : i < 8 ? 'Cycle & Gauges' : i < 10 ? 'Ozone & ASHRAE' : i < 12 ? 'Blends & Oils' : i < 14 ? 'Law & 3 R’s' : i < 15 ? 'Vacuum & Safety' : 'Tanks & DOT',
    chNum: c.num, stem: c.num === 6 ? c.qStem.replace("Using Figure 2", "Using the P/T chart") : c.qStem, opts: c.qOpts, trap: c.trap
  })),
  ...EXTRA_QS.map(([dom, chNum, stem, opts, trap], i) => ({ id: `q_ex${i}`, dom, chNum, stem, opts, trap })),
  ...SUPPLEMENT_QUESTIONS.map(([dom, chNum, stem, opts, trap], i) => ({
    id: 'q_sup' + i, dom, chNum, stem, opts, trap
  }))
];

const STORY_DECKS = [
  { id: 'traps', label: '60s Traps', ring: 'from-[#DC2626] via-[#F59E0B] to-[#E11D48]', items: [
    ['Split ≠ Type I','Split-systems are NEVER Type I — even under 5 lbs.',2],['Core Mandatory','Passing Type II alone gives zero cert without Core.',3],
    ['Hg vs. Microns','Recovery = psig or in. Hg; Vacuum pump = Microns.',8],['Bubble vs. Dew','Bubble (Liquid) = Subcool; Dew (Vapor) = Superheat.',11],
    ['Full-Charge N₂','Adding nitrogen to a FULL charge & venting = >$40k/day fine.',13]
  ]},
  { id: 'nums', label: 'Numbers', ring: 'from-[#0066CC] via-[#15803D] to-[#0A84FF]', items: [
    ['18 / 25 Pass','70% minimum score required on each 25-question section.',3],['100k Ozone Hit','A chlorine atom can destroy over 100,000 ozone molecules before removal.',9],
    ['AHRI 700 Resale','Virgin chemical analysis spec required to sell used gas.',14],['500 Microns','Plateau rise = Moisture left; Steady rise = System leak.',15],
    ['80% • 5 Years','Max recovery cylinder weight fill & hydro-test (>15 psig).',16]
  ]},
  { id: 'a2l', label: 'A2L & A3', ring: 'from-[#F59E0B] via-[#DC2626] to-[#B45309]', items: [
    ['< 10 cm/s Burn','Class 2L mildly flammable velocity: R-32, 454B, 1234yf.',10],['No Grill Tank','Grilling propane impurities ruin R-290 refrigeration gear.',10],
    ['1" Red Band','Flammable process tubes require ≥1" red mark both ways.',15],['A2L Left-Hand','Spring relief valve + 1/4" LH thread + red cylinder stripe.',16]
  ]},
  { id: 'glide', label: 'Glide & Oils', ring: 'from-[#15803D] via-[#0066CC] to-[#16A34A]', items: [
    ['400 = Liquid','400-series zeotropes fractionate — throttle in as liquid.',11],['Zero Drop-Ins','EPA approves SNAP retrofits — never direct drop-ins.',11],
    ['Thirsty POE','Hygroscopic ester oil absorbs moisture & never mixes.',12],['AIM Scope Note','Page 11 AIM Act (GWP > 53) is context — NOT on 608 exam!',14]
  ]}
];

function shuffleDet(arr, seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
  const out = arr.map((item, idx) => ({ item, ok: idx === 0 }));
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    const j = Math.abs(h) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function renderStem(stem, hi) {
  if (!hi || !/\b(NOT|EXCEPT|NEVER|LEAST)\b/.test(stem)) return stem;
  return stem.split(/\b(NOT|EXCEPT|NEVER|LEAST)\b/g).map((p, i) =>
    /^(NOT|EXCEPT|NEVER|LEAST)$/.test(p) ? <span key={i} className="underline decoration-2 decoration-[#DC2626] px-1 rounded bg-[#DC2626]/15 font-black">{p}</span> : p
  );
}

// ============================================================================
// 4. SINGLE-FOCUS MORPHING DELTA + INTERACTIVE STAGES + RAPID LINK + KEYPAD
// ============================================================================
function SmartCompareCard({ pair, setPair, T, sfx, lens, inSheet = false }) {
  const [focusIdx, setFocusIdx] = useState(1);
  const gA = CHART_TUPLES.find((r) => r.ref === pair[0]) || CHART_TUPLES[9];
  const gB = CHART_TUPLES.find((r) => r.ref === pair[1]) || CHART_TUPLES[12];
  const active = focusIdx === 0 ? gA : gB;
  const maxGwp = Math.max(gA.gwpNum, gB.gwpNum, 10);
  const pctDelta = gA.gwpNum > 0 ? Math.round(((gB.gwpNum - gA.gwpNum) / gA.gwpNum) * 100) : 0;
  const surface = inSheet ? T.sheetCard : T.card;
  const human = lens !== 'exam';

  return (
    <div className={`rounded-[28px] p-4 sm:p-5 space-y-3.5 min-w-0 ${surface}`}>
      {human && <p className={`text-sm font-semibold leading-relaxed ${T.sub}`}>Two gases can cool the same room but warm the planet by very different amounts if they escape.</p>}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {COMPARE_PRESETS.map(([a, b]) => (
          <button key={`${a}_${b}`} type="button" onClick={() => { sfx.tap(); setPair([a, b]); setFocusIdx(1); }}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold ${pair[0] === a && pair[1] === b ? T.C.blue.solid : T.chip}`}>
            {a} ⇄ {b}
          </button>
        ))}
      </div>
      <div className={`rounded-2xl p-2 flex items-center justify-between gap-2 min-w-0 ${T.well}`}>
        <select aria-label="Gas A" value={gA.ref} onChange={(e) => { sfx.tap(); setPair([e.target.value, gB.ref]); setFocusIdx(0); }}
          className={`flex-1 min-w-0 h-10 px-2.5 rounded-xl text-xs font-black focus:outline-none ${focusIdx === 0 ? T.C.blue.solid : surface}`}>
          {CHART_TUPLES.map((r) => <option key={r.ref} value={r.ref} className="text-black bg-white">{r.ref} ({r.ashrae})</option>)}
        </select>
        <button type="button" onClick={() => { sfx.pair(); setFocusIdx(focusIdx === 0 ? 1 : 0); }}
          className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.C.amber.solid}`} title="Switch which gas to look at" aria-label="Switch which gas to look at">
          <ArrowLeftRight className="w-4 h-4 text-[#111827]" />
        </button>
        <select aria-label="Gas B" value={gB.ref} onChange={(e) => { sfx.tap(); setPair([gA.ref, e.target.value]); setFocusIdx(1); }}
          className={`flex-1 min-w-0 h-10 px-2.5 rounded-xl text-xs font-black focus:outline-none ${focusIdx === 1 ? T.C.emerald.solid : surface}`}>
          {CHART_TUPLES.map((r) => <option key={r.ref} value={r.ref} className="text-black bg-white">{r.ref} ({r.ashrae})</option>)}
        </select>
      </div>
      <div className={`rounded-2xl p-3.5 space-y-2 ${T.well}`}>
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
          <span>{human ? 'Heat trapped over 100 years' : '100-year global warming potential (GWP)'}</span>
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black tabular-nums ${pctDelta <= 0 ? T.C.emerald.solid : T.C.amber.solid}`}>
            {gA.gwp} → {gB.gwp} ({pctDelta <= 0 ? `${pctDelta}%` : `+${pctDelta}%`})
          </span>
        </div>
        {[[gA, 'bg-[#0066CC]'], [gB, 'bg-[#16A34A]']].map(([g, bar]) => (
          <div key={g.ref} className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold tabular-nums"><span>{g.ref}{human ? '' : ' (' + g.family + ')'}</span><span>{human ? g.gwp + '× CO₂' : 'GWP ' + g.gwp}</span></div>
            <div className="h-2.5 rounded-full bg-black/15 overflow-hidden">
              <div style={{ width: `${Math.max(4, Math.round((g.gwpNum / maxGwp) * 100))}%`, transition: `width 300ms ${SPRING}` }} className={`h-full rounded-full ${bar}`} />
            </div>
          </div>
        ))}
      </div>
      {!human && <div className={`rounded-2xl p-3.5 flex items-center justify-between gap-2 ${T.well}`}>
        <div className="min-w-0">
          <div className="text-[10px] font-black uppercase opacity-70">ASHRAE 34 &amp; 104°F Tier</div>
          <div className="text-xs font-black mt-0.5 truncate">{gA.ashrae} → {gB.ashrae} • {gB.pressure} PSI</div>
        </div>
        <span className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-black ${gB.ashrae === 'A3' ? T.C.red.solid : gB.ashrae.includes('2') ? T.C.amber.solid : T.C.emerald.solid}`}>
          {gB.ashrae.includes('2L') ? '≤10 cm/s' : gB.ashrae === 'A3' ? 'High Flam.' : 'ODP ' + gB.odp}
        </span>
      </div>}
      {human && <div className={`rounded-2xl p-3 text-xs font-semibold ${T.well}`}>{active.ref} is used in {active.use.toLowerCase()}. In Exam, see the safety label and service rule.</div>}
      {!human && <button type="button" onClick={() => { sfx.tap(); setFocusIdx(focusIdx === 0 ? 1 : 0); }}
        className={`w-full rounded-2xl p-3.5 text-left transition-all ${focusIdx === 0 ? T.C.blue.soft : T.C.emerald.soft}`}>
        <div className="flex items-center justify-between text-[10px] font-black uppercase opacity-80">
          <span>Charging &amp; Service Rule • {active.ref}</span><span>Tap to Flip ⇄</span>
        </div>
        <p className="text-xs font-extrabold mt-1 leading-relaxed">{active.rule}</p>
      </button>}
    </div>
  );
}

const LIVE_STAGES = { pt: PtStage, cycle: CycleStage, vac: VacStage, ozone: OzoneStage, tank: TankStage, rules: RulesStage };

function InteractiveStage({ kind, chapter, T, sfx, lens }) {
  const stageId = chapter === 7 ? 'cycle' : kind;
  const Stage = LIVE_STAGES[stageId] || RulesStage;
  return <Stage key={stageId} T={T} sfx={sfx} lens={lens} chapter={chapter}
    {...(stageId === 'pt' ? { tpRows: TP_ROWS, fig6Rows: FIG6_ROWS } : {})} />;
}

function RapidLinkBeat({ pairs, T, sfx, step, onStep }) {
  const [wrongIdx, setWrongIdx] = useState(null);
  useEffect(() => { setWrongIdx(null); }, [pairs]);
  const cur = pairs[Math.min(step, pairs.length - 1)];
  const choices = useMemo(() => shuffleDet(pairs.map((p) => p[1]), `lk_${cur[0]}_${step}`), [pairs, cur, step]);
  return (
    <div className={`rounded-[30px] p-5 space-y-4 min-w-0 ${T.card}`}>
      <div className="flex items-center justify-between">
        <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${T.C.blue.soft}`}>Quick Match • Step 3 of 4</span>
        <div className="flex gap-1.5">
          {pairs.map((_, i) => <span key={i} className={`h-2.5 rounded-full transition-all ${i < step ? 'w-2.5 bg-[#16A34A]' : i === step ? 'w-6 bg-[#0066CC]' : `w-2.5 ${T.well}`}`} />)}
        </div>
      </div>
      {step >= pairs.length ? (
        <div className={`rounded-2xl p-6 text-center space-y-2 ${T.C.emerald.soft}`}>
          <Check className="w-8 h-8 mx-auto" />
          <div className="text-base font-black">You matched all four.</div>
        </div>
      ) : (
        <>
          <div className={`rounded-2xl p-5 text-center space-y-1 ${T.C.blue.soft}`}>
            <div className="text-[10px] font-black uppercase opacity-75">Match {step + 1} of 4</div>
            <div className="text-xl sm:text-2xl font-black tracking-tight">{cur[0]}</div>
          </div>
          <div className="space-y-2">
            {wrongIdx !== null && <p role="status" className={`rounded-2xl p-3 text-sm ${T.C.amber.soft}`}>This one matches <strong>{cur[1]}</strong>. Tap it to make the connection.</p>}
            {choices.map((c, i) => (
              <button key={c.item} type="button" onClick={() => {
                if (c.item === cur[1]) { sfx.pair(); setWrongIdx(null); if (step + 1 >= pairs.length) sfx.ok(); onStep(step + 1); }
                else { sfx.err(); setWrongIdx(i); }
              }} className={`w-full p-3.5 rounded-full text-left px-5 text-xs sm:text-sm font-extrabold flex items-center justify-between active:scale-98 ${wrongIdx === i ? T.C.red.solid : T.well}`}>
                <span>{c.item}</span><ChevronRight className="w-4 h-4 opacity-60 shrink-0" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function NumericRecallGate({ gate, T, sfx, onSolved }) {
  const [prompt, target, unit, maxVal, hint] = gate;
  const [val, setVal] = useState('');
  const [status, setStatus] = useState('idle');
  const [showHint, setShowHint] = useState(false);
  useEffect(() => { setVal(''); setStatus('idle'); setShowHint(false); }, [gate]);
  const circ = 2 * Math.PI * 34;
  const dash = circ - (Math.min(100, Math.round(((Number(val) || 0) / (maxVal || 100)) * 100)) / 100) * circ;
  const press = (k) => {
    if (status === 'ok') return;
    if (k === 'del') { sfx.tap(); setVal((v) => v.slice(0, -1)); setStatus('idle'); return; }
    if (k === 'ok') { if (val === target) { sfx.ok(); setStatus('ok'); onSolved(); } else { sfx.err(); setStatus('err'); setShowHint(true); } return; }
    if (val.length < 4) {
      const next = val + k; sfx.key(k); setVal(next); setStatus('idle');
      if (next === target) { sfx.ok(); setStatus('ok'); onSolved(); }
    }
  };
  return (
    <div className="space-y-3">
      <p className="text-sm sm:text-base font-black leading-snug">{prompt}</p>
      <div className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 ${status === 'ok' ? T.C.emerald.soft : status === 'err' ? T.C.red.soft : T.well}`}>
        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="7" />
            <circle cx="40" cy="40" r="34" fill="none" stroke={status === 'ok' ? '#16A34A' : '#0A84FF'} strokeWidth="7"
              strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dash} style={{ transition: `stroke-dashoffset 220ms ${SPRING}` }} />
          </svg>
          <span className="absolute text-lg font-black tabular-nums">{val || '—'}</span>
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="text-xs font-bold opacity-75">Unit</div>
          <div className="text-base font-black truncate">{unit}</div>
          {showHint && status !== 'ok' && <div className="text-xs font-bold">{hint}</div>}
          <button type="button" onClick={() => setShowHint(!showHint)} className="text-[11px] font-extrabold underline opacity-80">{showHint ? 'Hide Hint' : 'Need Hint?'}</button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 max-w-[252px] mx-auto">
        {['1','2','3','4','5','6','7','8','9','del','0','ok'].map((k) => (
          <button key={k} type="button" onClick={() => press(k)}
            className={`h-11 rounded-full font-black text-sm flex items-center justify-center active:scale-95 ${k === 'ok' ? T.C.blue.solid : k === 'del' ? T.chip : T.orb}`}>
            {k === 'del' ? <Delete className="w-4 h-4" /> : k === 'ok' ? <Check className="w-4 h-4 text-white" /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 5. LESSON PLAYER & OPAQUE FROSTED DRILL / PROCTOR SHEET
// ============================================================================
function WordsUnlocked({ words, T }) {
  return <details className={`rounded-[22px] p-2 ${T.card}`}>
    <summary className={`flex min-h-11 cursor-pointer items-center rounded-full px-4 text-xs font-extrabold focus-visible:underline ${T.chip}`}>+ Plain-English Words</summary>
    <div className="px-3 pb-2 pt-3">
      <h3 className="mb-2 text-sm font-black">Words to know</h3>
      <dl className="space-y-2">{words.map(([word, meaning]) => <div key={word} className={`rounded-xl px-3 py-2 ${T.well}`}>
        <dt className="text-xs font-black">{word}</dt><dd className={`mt-0.5 text-xs font-semibold leading-relaxed ${T.sub}`}>{meaning}</dd>
      </div>)}</dl>
    </div>
  </details>;
}

function LessonModal({ ch, T, sfx, lens, setLens, draft, onSave, onFinish, onMiss, onClose, onShowVerbatim }) {
  const guided = ch.num === 2;
  const total = guided ? 3 : 4;
  const [step, setStep] = useState(() => Math.max(0, Math.min(total - 1, draft?.step ?? 0)));
  const [deep, setDeep] = useState(false);
  const [links, setLinks] = useState(draft?.links ?? 0);
  const [finalSub, setFinalSub] = useState(draft?.finalSub ?? 'num');
  const [numDone, setNumDone] = useState(draft?.numDone ?? false);
  const [conf, setConf] = useState(draft?.conf ?? 'sure');
  const [picked, setPicked] = useState(draft?.picked ?? null);
  const [missed, setMissed] = useState(draft?.missed ?? false);
  const [visualChoice, setVisualChoice] = useState(draft?.visualChoice ?? null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const scroller = useRef(null);

  const beat = guided && step === 2 ? ch.beats[3] : ch.beats[step];
  const human = lens === 'simple';
  const numberGate = useMemo(() => {
    if (!human) return ch.numGate;
    const [question, unit, hint] = HUMAN_NUMBERS[ch.num - 1];
    return [question, ch.numGate[1], unit, ch.numGate[3], hint];
  }, [human, ch]);
  const pairs = human ? HUMAN_MATCHES[ch.num - 1] : ch.pairs;
  const quizOpts = useMemo(() => shuffleDet(ch.qOpts, ch.id), [ch]);
  useIso(() => {
    onSave(ch.id, { step, links, finalSub, numDone, conf, picked, missed, visualChoice });
  }, [ch.id, step, links, finalSub, numDone, conf, picked, missed, visualChoice, onSave]);
  const canNext = beat.kind === 'teach' ? !guided || visualChoice !== null
    : beat.kind === 'link' ? links >= pairs.length : (guided ? picked !== null : numDone || picked !== null);
  const correct = picked !== null && (guided ? picked === 0 : Boolean(quizOpts[picked]?.ok));
  const setAnswer = (index, ok) => {
    setPicked(index);
    if (ok) sfx.ok();
    else { sfx.err(); setMissed(true); onMiss(`q_ch${ch.num}`); }
  };
  useIso(() => { scroller.current?.focus({ preventScroll: true }); }, [step]);
  const advance = () => {
    sfx.tap();
    if (step === total - 1) {
      onFinish(ch.id, missed || !correct || conf === 'guess');
      return;
    }
    setStep(step + 1);
    setVisualChoice(null);
    setToolsOpen(false);
    setDeep(false);
    scroller.current?.scrollTo(0, 0);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`Chapter ${ch.num}: ${human ? HUMAN_CHAPTERS[ch.num - 1] : ch.label}`} className={`kelvin-lesson fixed inset-0 z-40 flex flex-col overflow-x-clip ${T.bg}`}>
      <div className="shrink-0 max-w-xl w-full mx-auto px-4 pt-3 pb-2 grid grid-cols-[44px_1fr_44px] items-center">
        <button type="button" onClick={onClose} className={`w-11 h-11 rounded-full flex items-center justify-center ${T.orb}`} aria-label="Save and close"><X className="w-5 h-5" /></button>
        <div role="group" aria-label="Learn or Exam" className={`w-[152px] mx-auto h-10 rounded-full p-1 grid grid-cols-2 items-center ${T.orb}`}>
          <button type="button" onClick={() => { sfx.tap(); setLens('simple'); }} aria-pressed={human} className={`h-full rounded-full text-xs font-extrabold ${lens === 'simple' ? T.C.blue.solid : ''}`}>Learn</button>
          <button type="button" onClick={() => { sfx.tap(); setLens('exam'); }} aria-pressed={!human} className={`h-full rounded-full text-xs font-extrabold ${lens === 'exam' ? T.C.blue.solid : ''}`}>Exam</button>
        </div>
        <button type="button" onClick={() => onShowVerbatim(ch)} className={`w-11 h-11 rounded-full flex items-center justify-center ${T.orb}`} aria-label="Manual notes"><BookOpen className="w-4 h-4" /></button>
      </div>
      <div role="progressbar" aria-label="Lesson steps" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}
        className={`max-w-xl w-full mx-auto px-4 grid gap-1.5 pb-2 ${guided ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {Array.from({ length: total }, (_, i) => <div key={i} className={`h-2 rounded-full transition-all ${i <= step ? T.C.blue.solid : T.well}`} />)}
      </div>
      <div ref={scroller} tabIndex={-1} className="flex-1 min-h-0 overscroll-contain overflow-y-auto overflow-x-clip px-4 py-2">
        <div className="max-w-xl mx-auto space-y-4">
          {guided && step < 2 && <FirstLesson T={T} lens={lens} sfx={sfx} beat={step} selected={visualChoice} onSelect={setVisualChoice} />}
          {beat.kind === 'teach' && !guided && (
            <>
              <div className={`rounded-[30px] p-5 space-y-3 ${T.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${T.C[ch.tone].soft}`}>Ch {ch.num} ({ch.page}) • Step {step + 1}/4</span>
                  {ch.aimNote && <span className={`px-3 py-1 rounded-full text-[10px] font-black ${T.C.amber.solid}`}>Manual Context • Not Tested on 608 Exam</span>}
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">{lens === 'simple' ? beat.sTitle : beat.eTitle}</h2>
                <p className="text-sm sm:text-base font-bold leading-relaxed">{lens === 'simple' ? beat.sHook : beat.eHook}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {!human && <button type="button" onClick={() => { sfx.tap(); setDeep(!deep); }} className={`px-3.5 py-2 rounded-full text-xs font-extrabold ${T.chip}`}>{deep ? '− Hide shop notes' : '+ Shop notes'}</button>}
                  <button type="button" onClick={() => sfx.speak(beat.id, human ? `${beat.sTitle}. ${beat.sHook}` : `${beat.eTitle}. ${beat.eHook}. ${beat.bayCue}`)}
                    className={`px-3.5 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 ${sfx.speaking === beat.id ? T.C.blue.solid : T.chip}`}>
                    <Volume2 className="w-3.5 h-3.5" /><span>{sfx.speaking === beat.id ? 'Stop' : 'Speak'}</span>
                  </button>
                </div>
                {!human && deep && (
                  <div className="space-y-2 pt-1">
                    <div className={`rounded-2xl p-3.5 text-xs font-bold flex items-start gap-2 ${T.C.blue.soft}`}><Wrench className="w-4 h-4 shrink-0 mt-0.5" /><span>{ch.bayCue}</span></div>
                    <div className={`rounded-2xl p-3.5 text-xs font-bold ${T.C.amber.soft}`}>{ch.trap}</div>
                    {ch.aimNote && <div className={`rounded-2xl p-3 text-[11px] font-bold ${T.well}`}>{ch.aimNote}</div>}
                  </div>
                )}
              </div>
              {hasCoreTransfer(ch.num, step) ? <>
                <CoreTransfer chapter={ch.num} step={step} selected={visualChoice} onSelect={setVisualChoice} T={T} lens={lens} sfx={sfx} />
                {ch.num >= 5 && ch.num !== 13 && <details key={ch.num + ':' + step} onToggle={(event) => setToolsOpen(event.currentTarget.open)} className={`min-w-0 rounded-[22px] p-2 ${T.card}`}>
                  <summary className={`flex min-h-11 cursor-pointer items-center rounded-full px-4 text-xs font-extrabold focus-visible:underline ${T.chip}`}>Try the controls</summary>
                  {toolsOpen && <div className="pt-2"><LessonVisual chapter={ch.num} stage={ch.stage} T={T} sfx={sfx} lens={lens} useFigure={FIGURE_CHAPTERS.some(([n]) => n === ch.num)} /></div>}
                </details>}
              </> : <LessonVisual key={ch.num + ':' + step} chapter={ch.num} stage={ch.stage} T={T} sfx={sfx} lens={lens}
                useFigure={step === 0 && FIGURE_CHAPTERS.some(([n]) => n === ch.num)} />}
              {!human && step === 1 && <StudyNotes notes={STUDY_NOTES[ch.num]} T={T} />}
            </>
          )}
          <WordsUnlocked key={ch.id} words={LESSON_WORDS[ch.num]} T={T} />
          {beat.kind === 'link' && <RapidLinkBeat pairs={pairs} T={T} sfx={sfx} step={links} onStep={setLinks} />}
          {guided && step === 2 && (
            <div className={`rounded-[30px] p-4 sm:p-5 space-y-4 ${T.card}`}>
              <p className={`text-xs font-extrabold ${T.sub}`}>One more</p>
              <h2 className="text-lg font-black leading-snug">{EQUIPMENT_CHECK.stem[human ? 0 : 1]}</h2>
              {EQUIPMENT_CHECK.options.map(([learn, exam], index) =>
                <button key={learn} type="button" disabled={correct} aria-pressed={picked === index}
                  onClick={() => setAnswer(index, index === 0)}
                  className={`min-h-11 w-full rounded-2xl p-3 text-left text-sm font-bold ${picked === index ? correct ? T.C.emerald.solid : T.C.amber.solid : T.well}`}>{human ? learn : exam}</button>
              )}
              {picked !== null && <p role="status" className={`rounded-2xl p-3 text-sm ${correct ? T.C.emerald.soft : T.C.amber.soft}`}>{correct ? 'You’ve got it. ' : 'Look at the lines. '}{EQUIPMENT_CHECK.why[human ? 0 : 1]}</p>}
              {correct && <details className={`rounded-2xl px-3 py-1 text-xs font-semibold ${T.well}`}>
                <summary className="min-h-11 cursor-pointer py-3 font-extrabold">Can I work while I’m training?</summary>
                <p className="pb-3">Apprentices can work without their own card while closely and continually supervised by a technician certified for that equipment.</p>
              </details>}
            </div>
          )}
          {beat.kind === 'final' && !guided && (
            <div className={`rounded-[30px] p-5 space-y-4 ${T.card}`}>
              <div className="flex items-center justify-between gap-2">
                <div className={`flex rounded-full p-0.5 ${T.well}`}>
                  <button type="button" onClick={() => { sfx.tap(); setFinalSub('num'); }} className={`px-3 py-1 rounded-full text-xs font-extrabold ${finalSub === 'num' ? T.C.blue.solid : ''}`}>Keypad</button>
                  <button type="button" onClick={() => { sfx.tap(); setFinalSub('quiz'); }} className={`px-3 py-1 rounded-full text-xs font-extrabold ${finalSub === 'quiz' ? T.C.amber.solid : ''}`}>Exam check</button>
                </div>
                {finalSub === 'quiz' && (
                  <div className={`flex rounded-full p-0.5 ${T.well}`}>
                    <button type="button" onClick={() => setConf('sure')} className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 ${conf === 'sure' ? T.C.emerald.solid : ''}`}><Lock className="w-3 h-3" /><span>100% Sure</span></button>
                    <button type="button" onClick={() => setConf('guess')} className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 ${conf === 'guess' ? T.C.amber.solid : ''}`}><HelpCircle className="w-3 h-3" /><span>Guessing</span></button>
                  </div>
                )}
              </div>
              {finalSub === 'num' ? (
                <NumericRecallGate gate={numberGate} T={T} sfx={sfx} onSolved={() => { setNumDone(true); setFinalSub('quiz'); }} />
              ) : (
                <div className="space-y-3">
                  {human && <p className={`text-xs font-semibold ${T.sub}`}>Try it the way it’s asked on test day.</p>}
                  <h2 className="text-base sm:text-lg font-black leading-snug">{renderStem(ch.qStem, true)}</h2>
                  <div className="space-y-2">
                    {quizOpts.map((o, i) => (
                      <button key={o.item} type="button" disabled={correct}
                        onClick={() => setAnswer(i, o.ok)}
                        className={`w-full p-3.5 rounded-2xl text-left text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2 ${picked === null ? T.well : correct && o.ok ? T.C.emerald.solid : picked === i ? T.C.amber.solid : T.well}`}>
                        <span>{o.item}</span>{correct && o.ok && <Check className="w-4 h-4 shrink-0 text-white" />}
                      </button>
                    ))}
                  </div>
                  {picked !== null && <div className={`rounded-2xl p-3 text-xs font-extrabold ${T.C.blue.soft}`}>{ch.trap}</div>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="shrink-0 max-w-xl w-full mx-auto px-4 pt-2 pb-5">
        <button type="button" disabled={!canNext}
          onClick={advance}
          className={`w-full h-12 rounded-full text-sm font-extrabold flex items-center justify-center gap-2 ${canNext ? T.C.blue.solid : `${T.well} opacity-50`}`}>
          <span>{step < total - 1 ? 'Continue' : picked !== null && !correct ? 'Finish for now' : 'Finish lesson'}</span><ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function ExamSheet({ open, initialMode, initialDomain, onClose, T, sfx, missedIds, setMissedIds, bestProctor, setBestProctor, onJumpCh }) {
  const [mode, setMode] = useState(initialMode || 'practice');
  const [dom, setDom] = useState(initialDomain || 'All');
  const [idx, setIdx] = useState(0);
  const [ans, setAns] = useState({});
  const [conf, setConf] = useState('sure');
  const [flags, setFlags] = useState([]);
  const [showGrid, setShowGrid] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [tool, setTool] = useState(null);
  const [seed, setSeed] = useState(1);
  const [cDisp, setCDisp] = useState('0');
  const [cMem, setCMem] = useState(null);
  const [cOp, setCOp] = useState(null);
  const [cFresh, setCFresh] = useState(true);

  useEffect(() => { if (open) { if (initialMode) setMode(initialMode); if (initialDomain) { setDom(initialDomain); setIdx(0); } } }, [open, initialMode, initialDomain]);
  const domains = ['All', 'Focus', 'PT & Math', 'Rules & Certs', 'Cycle & Gauges', 'Ozone & ASHRAE', 'Blends & Oils', 'Law & 3 R’s', 'Vacuum & Safety', 'Tanks & DOT'];

  const pool = useMemo(() => {
    if (mode === 'proctor') return shuffleDet(EXAM_BANK, `proc_${seed}`).slice(0, 25).map((x) => x.item);
    if (dom === 'Focus') { const m = EXAM_BANK.filter((q) => missedIds.includes(q.id)); return m.length ? m : EXAM_BANK.filter((q) => q.dom === 'PT & Math'); }
    return dom === 'All' ? EXAM_BANK : EXAM_BANK.filter((q) => q.dom === dom);
  }, [mode, dom, missedIds, seed]);

  const q = pool[Math.min(idx, pool.length - 1)] || EXAM_BANK[0];
  const opts = useMemo(() => shuffleDet(q.opts, `${q.id}_${seed}`), [q, seed]);
  const resetProctor = () => { sfx.tap(); setMode('proctor'); setSeed((s) => s + 1); setIdx(0); setAns({}); setFlags([]); setSubmitted(false); setShowGrid(false); };
  const rightCount = useMemo(() => pool.reduce((acc, item) => acc + (ans[item.id] !== undefined && shuffleDet(item.opts, `${item.id}_${seed}`)[ans[item.id]]?.ok ? 1 : 0), 0), [pool, ans, seed]);

  const pressCalc = (k) => {
    sfx.tap();
    if (k === 'C') { setCDisp('0'); setCMem(null); setCOp(null); setCFresh(true); return; }
    if ('0123456789.'.includes(k)) {
      if (cFresh) { setCDisp(k === '.' ? '0.' : k); setCFresh(false); } else if (!(k === '.' && cDisp.includes('.'))) setCDisp(cDisp + k);
      return;
    }
    const cur = parseFloat(cDisp) || 0;
    if (k === '=') {
      if (cOp && cMem !== null) {
        const res = cOp === '+' ? cMem + cur : cOp === '-' ? cMem - cur : cOp === '×' ? cMem * cur : cur !== 0 ? cMem / cur : 0;
        setCDisp(String(Math.round(res * 10000) / 10000)); setCMem(null); setCOp(null); setCFresh(true);
      }
      return;
    }
    setCMem(cur); setCOp(k); setCFresh(true);
  };

  return (
    <NativeSheet open={open} defaultFull onClose={onClose} T={T}
      header={
        <div className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className={`flex rounded-full p-1 ${T.well}`}>
              <button type="button" onClick={() => { sfx.tap(); setMode('practice'); setIdx(0); setSubmitted(false); }}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold ${mode === 'practice' ? T.C.blue.solid : ''}`}>Drills ({EXAM_BANK.length})</button>
              <button type="button" onClick={resetProctor}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold ${mode === 'proctor' ? T.C.amber.solid : ''}`}>25-Q Proctor</button>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button type="button" onClick={() => { sfx.tap(); setTool(tool === 'pt' ? null : 'pt'); }} className={`w-9 h-9 rounded-full flex items-center justify-center ${tool === 'pt' ? T.C.blue.solid : T.chip}`} title="PT Chart"><Thermometer className="w-4 h-4" /></button>
              <button type="button" onClick={() => { sfx.tap(); setTool(tool === 'calc' ? null : 'calc'); }} className={`w-9 h-9 rounded-full flex items-center justify-center ${tool === 'calc' ? T.C.emerald.solid : T.chip}`} title="Calculator"><Calculator className="w-4 h-4" /></button>
              <button type="button" onClick={onClose} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button>
            </div>
          </div>
          {mode === 'practice' ? (
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {domains.map((d) => (
                <button key={d} type="button" onClick={() => { sfx.tap(); setDom(d); setIdx(0); }}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-extrabold ${dom === d ? T.chipOn : T.chip}`}>
                  {d === 'Focus' ? `Focus (${missedIds.length})` : d}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>Core practice • Pass mark: 18/25</span>
              <button type="button" onClick={() => setShowGrid(!showGrid)} className={`px-3 py-1 rounded-full ${T.chip}`}>{showGrid ? 'Hide Grid' : `Grid • ${Object.keys(ans).length}/25`}</button>
            </div>
          )}
        </div>
      }
      footer={
        mode === 'proctor' && !submitted ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => { sfx.tap(); setIdx(Math.max(0, idx - 1)); }} className={`w-12 h-11 rounded-full flex items-center justify-center ${T.chip}`}><ChevronLeft className="w-5 h-5" /></button>
            <button type="button" onClick={() => {
              if (idx < 24) { sfx.tap(); setIdx(idx + 1); } else { sfx.ok(); setSubmitted(true); if (rightCount > bestProctor) setBestProctor(rightCount); }
            }} className={`flex-1 h-11 rounded-full text-xs font-extrabold ${idx < 24 ? T.C.blue.solid : T.C.emerald.solid}`}>
              {idx < 24 ? 'Next Question' : `Submit Proctor Exam (${Object.keys(ans).length}/25)`}
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button type="button" onClick={() => { sfx.tap(); setIdx((idx - 1 + pool.length) % pool.length); }} className={`w-12 h-11 rounded-full flex items-center justify-center ${T.chip}`}><ChevronLeft className="w-5 h-5" /></button>
            <button type="button" onClick={() => { sfx.tap(); setIdx((idx + 1) % pool.length); }} className={`flex-1 h-11 rounded-full text-xs font-extrabold ${T.C.blue.solid}`}>Next ({idx + 1}/{pool.length})</button>
          </div>
        )
      }>
      {tool === 'pt' && (
        <section className="space-y-3">
          <OfficialPtChart T={T} />
          <StudyPtTable rows={FIG6_ROWS} variant="blend" T={T} surface="sheet" />
        </section>
      )}
      {tool === 'calc' && (
        <div className={`rounded-2xl p-3 space-y-2 ${T.well}`}>
          <div className="px-3 py-2 rounded-xl bg-black/15 text-right text-lg font-black tabular-nums">{cDisp}</div>
          <div className="grid grid-cols-4 gap-1.5">
            {['7','8','9','÷','4','5','6','×','1','2','3','-','C','0','.','+'].map((k) => (
              <button key={k} type="button" onClick={() => pressCalc(k)} className={`h-9 rounded-full text-xs font-black ${T.sheetCard}`}>{k}</button>
            ))}
            <button type="button" onClick={() => pressCalc('=')} className={`col-span-4 h-9 rounded-full text-xs font-black ${T.C.emerald.solid}`}>=</button>
          </div>
        </div>
      )}
      {mode === 'proctor' && showGrid && !submitted && (
        <div className="grid grid-cols-5 gap-1.5">
          {pool.map((item, i) => (
            <button key={item.id} type="button" onClick={() => { sfx.tap(); setIdx(i); setShowGrid(false); }}
              className={`h-9 rounded-full text-xs font-black tabular-nums ${idx === i ? T.C.blue.solid : flags.includes(item.id) ? T.C.amber.solid : ans[item.id] !== undefined ? T.C.emerald.soft : T.well}`}>
              {i + 1}{flags.includes(item.id) ? '⚑' : ''}
            </button>
          ))}
        </div>
      )}
      {mode === 'proctor' && submitted ? (
        <div className={`rounded-[28px] p-5 space-y-4 text-center ${T.sheetCard}`}>
          <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${rightCount >= 18 ? T.C.emerald.solid : T.C.red.solid}`}><Award className="w-8 h-8 text-white" /></div>
          <div className="text-3xl font-black tabular-nums">{rightCount} / 25 ({Math.round((rightCount / 25) * 100)}%)</div>
          <p className="text-xs font-extrabold">{rightCount >= 18 ? 'Practice test passed' : 'Below the pass mark. Review missed topics and try again.'}</p>
          <button type="button" onClick={resetProctor} className={`w-full h-11 rounded-full text-xs font-extrabold ${T.C.blue.solid}`}>Start a new practice test</button>
        </div>
      ) : (
        <div className={`rounded-[28px] p-4 sm:p-5 space-y-3.5 ${T.sheetCard}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${T.C.blue.soft}`}>{q.dom} • Q{idx + 1}/{pool.length}</span>
            {mode === 'practice' ? (
              <div className={`flex rounded-full p-0.5 ${T.well}`}>
                <button type="button" onClick={() => setConf('sure')} className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${conf === 'sure' ? T.C.emerald.solid : ''}`}>Sure</button>
                <button type="button" onClick={() => setConf('guess')} className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${conf === 'guess' ? T.C.amber.solid : ''}`}>Guessing</button>
              </div>
            ) : (
              <button type="button" onClick={() => { sfx.tap(); setFlags((f) => f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]); }}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 ${flags.includes(q.id) ? T.C.amber.solid : T.chip}`}>
                <Flag className="w-3 h-3" /><span>{flags.includes(q.id) ? 'Flagged' : 'Flag'}</span>
              </button>
            )}
          </div>
          <h3 className="text-base font-black leading-snug">{renderStem(q.stem, mode === 'practice')}</h3>
          <div className="space-y-2">
            {opts.map((o, i) => {
              const sel = ans[q.id] === i, reveal = mode === 'practice' && ans[q.id] !== undefined;
              const cls = reveal ? (o.ok ? T.C.emerald.solid : sel ? T.C.red.solid : T.well) : sel ? T.C.blue.solid : T.well;
              return (
                <button key={o.item} type="button" onClick={() => {
                  if (reveal) return;
                  setAns((a) => ({ ...a, [q.id]: i }));
                  if (mode === 'practice') {
                    if (o.ok && conf === 'sure') { sfx.ok(); setMissedIds((m) => m.filter((x) => x !== q.id)); }
                    else { o.ok ? sfx.pair() : sfx.err(); setMissedIds((m) => (m.includes(q.id) ? m : [...m, q.id])); }
                  } else sfx.tap();
                }} className={`w-full p-3.5 rounded-2xl text-left text-xs font-extrabold flex items-center justify-between gap-2 ${cls}`}>
                  <span>{o.item}</span>{reveal && o.ok && <Check className="w-4 h-4 shrink-0 text-white" />}
                </button>
              );
            })}
          </div>
          {mode === 'practice' && ans[q.id] !== undefined && (
            <div className={`rounded-2xl p-3.5 space-y-2 text-xs font-bold ${T.C.amber.soft}`}>
              <div>{q.trap}</div>
              <button type="button" onClick={() => { onClose(); onJumpCh(`ch${q.chNum}`); }} className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold ${T.C.blue.solid}`}>Open Chapter {q.chNum}</button>
            </div>
          )}
        </div>
      )}
    </NativeSheet>
  );
}

// ============================================================================
// 6. MAIN APP (`KelvinApp` — iOS 26 NAVIGATION + ZERO HORIZONTAL OVERFLOW)
// ============================================================================
function KelvinApp({ themeMode, setThemeMode, T }) {
  const online = useOnlineStatus();
  const [, setWelcomed] = useStore('kelvin_welcomed_v41', false);
  const [showWarmup, setShowWarmup] = useState(() => !db.get('kelvin_welcomed_v41', false));
  const [tab, setTab] = useStore('kelvin_tab_v41', 'path');
  const [lens, setLens] = useStore('kelvin_lens_v41', 'simple');
  const human = lens === 'simple';
  const [mastery, setMastery] = useStore('kelvin_mastery_v41', {});
  const [drafts, setDrafts] = useStore('kelvin_lesson_drafts_v41', {});
  const [result, setResult] = useState(null);
  const [reviewId, setReviewId] = useState(null);
  const [reviewPick, setReviewPick] = useState(null);
  const [nowMs, setNowMs] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const id = window.setInterval(tick, 60000);
    window.addEventListener('focus', tick);
    return () => { window.clearInterval(id); window.removeEventListener('focus', tick); };
  }, []);
  const [savedBeats, setSavedBeats] = useStore('kelvin_saved_v41', []);
  const [missedIds, setMissedIds] = useStore('kelvin_missed_v41', []);
  const [bestProctor, setBestProctor] = useStore('kelvin_best_proc_v41', 0);
  const [muted, setMuted] = useStore('kelvin_mute_v41', false);

  const [hideAccessory, setHideAccessory] = useState(false);
  const lastY = useRef(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchScope, setSearchScope] = useState('All');

  const [activeChId, setActiveChId] = useState(null);
  const [popChId, setPopChId] = useState(null);
  const [storyState, setStoryState] = useState(null);
  const [storyQuiz, setStoryQuiz] = useState(false);
  const [verbatimCh, setVerbatimCh] = useState(null);
  const [examOpen, setExamOpen] = useState(false);
  const [examMode, setExamMode] = useState('practice');
  const [examDom, setExamDom] = useState('All');

  const [reelFilter, setReelFilter] = useState('All');
  const [reelQuizId, setReelQuizId] = useState(null);
  const [reelPick, setReelPick] = useState(null);
  const [solvedGates, setSolvedGates] = useState({});
  const [chartFilter, setChartFilter] = useState('All');
  const [chartQ, setChartQ] = useState('');
  const [detailRef, setDetailRef] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparePair, setComparePair] = useState(['R-410A', 'R-454B']);
  const [labTab, setLabTab] = useState('pt');
  const [labFigure, setLabFigure] = useState(5);

  const sfx = useAudio(muted);
  useEffect(() => { document.title = 'Kelvin'; }, []);
  const anyModal = Boolean(activeChId || storyState || verbatimCh || examOpen || searchOpen || detailRef || compareOpen);
  useGlobalScrollLock(anyModal);

  useEffect(() => {
    if (anyModal) return undefined;
    const onScroll = () => {
      const y = window.scrollY || 0;
      if (y > 55 && y > lastY.current + 6) setHideAccessory(true);
      else if (y < lastY.current - 6 || y < 35) setHideAccessory(false);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [anyModal]);

  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen((s) => !s); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!storyState || storyState.paused || storyQuiz) return undefined;
    const id = setTimeout(() => setStoryState((s) => (s && s.idx + 1 < s.deck.items.length ? { ...s, idx: s.idx + 1 } : null)), 5200);
    return () => clearTimeout(id);
  }, [storyState, storyQuiz]);

  const doneCount = CORE_PATH.filter((chapter) => mastery[chapter.id]?.ts).length;
  const rememberedCount = CORE_PATH.filter((chapter) => lessonStatus(mastery[chapter.id], nowMs) === 'remembered').length;
  const dueList = CORE_PATH.filter((chapter) => readyForReview(mastery[chapter.id], nowMs));
  const nextReview = dueList[0];
  const reviewChapter = CORE_PATH.find((chapter) => chapter.id === reviewId);
  const resumed = CORE_PATH.filter((chapter) => drafts[chapter.id]).sort((a, b) => drafts[b.id].updatedAt - drafts[a.id].updatedAt)[0];
  const missionTarget = resumed || CORE_PATH.find((chapter) => !mastery[chapter.id]?.ts) || nextReview || CORE_PATH[0];
  const missionLabel = human ? HUMAN_CHAPTERS[missionTarget.num - 1] : missionTarget.label;
  const completionPct = Math.round((doneCount / CORE_PATH.length) * 100);
  const saveDraft = useCallback((id, state) => {
    setDrafts((previous) => ({ ...previous, [id]: { ...state, updatedAt: Date.now() } }));
  }, [setDrafts]);
  const completeLesson = (id, needsPractice) => {
    const now = Date.now();
    needsPractice = Boolean(needsPractice);
    setMastery((all) => ({ ...all, [id]: finishLesson(all[id], now, needsPractice) }));
    setDrafts((all) => { const { [id]: removed, ...rest } = all; return removed ? rest : all; });
    setResult({ id, needsPractice });
    if (!needsPractice) setMissedIds((all) => all.filter((qid) => qid !== `q_${id}`));
    setTab('path');
    setActiveChId(null);
  };
  const exitWarmup = (start) => {
    setWelcomed(true);
    setShowWarmup(false);
    setTab('path');
    if (start) setActiveChId('ch2');
  };
  const reviewWords = reviewChapter ? (reviewChapter.num === 2
    ? { stem: EQUIPMENT_REVIEW.stem[human ? 0 : 1], options: EQUIPMENT_REVIEW.options.map((o, index) => ({ item: o[human ? 0 : 1], ok: index === 0 })), why: EQUIPMENT_REVIEW.why[human ? 0 : 1] }
    : { stem: reviewChapter.qStem, options: shuffleDet(reviewChapter.qOpts, 'later-' + reviewChapter.id), why: reviewChapter.trap })
    : null;
  function answerReview(index) {
    if (reviewPick !== null || !reviewChapter) return;
    const ok = reviewWords.options[index].ok;
    setReviewPick(index);
    setMastery((all) => ({ ...all, [reviewId]: reviewLesson(all[reviewId], Date.now(), ok) }));
    if (ok) { sfx.ok(); setMissedIds((all) => all.filter((qid) => qid !== `q_${reviewId}`)); }
    else sfx.err();
  }

  const allStories = useMemo(() => {
    const focus = dueList.slice(0, 3).map((c) => [`Recall Ch ${c.num}`, c.trap, c.num]);
    missedIds.slice(0, 3).forEach((qid) => { const q = EXAM_BANK.find((x) => x.id === qid); if (q) focus.push([q.dom, q.trap, q.chNum]); });
    const items = focus.length ? focus.slice(0, 5) : [
      ['No Silicone w/ HFO','Silicone elastomer gaskets fail with HFOs — check SDS!',15],['Pitch ≠ 80% Fill','Recovery pitch NEVER controls cylinder fill — use scale/float.',16],
      ['5–50 lb Disposal','Model & serial numbers are NOT required on 5–50 lb logs.',14],['Lost 608 Card','Request replacement cards from your certifying org — NOT EPA.',13]
    ];
    const decks = [...STORY_DECKS, { id: 'focus', label: 'Focus', ring: 'from-[#0A84FF] via-[#E11D48] to-[#F59E0B]', items }];
    if (!human) return decks;
    const names = { traps: 'Easy mix-ups', nums: 'Worth knowing', a2l: 'Read the label', glide: 'Mixes & oil', focus: 'Refresh' };
    return decks.map((deck) => ({
      ...deck, label: names[deck.id],
      items: deck.items.map(([, , chapter], index) => [...HUMAN_BEATS[chapter][index % 2], chapter])
    }));
  }, [dueList, missedIds, human]);

  const reelFeed = useMemo(() => {
    const base = reelFilter === 'Intro' ? REEL_BEATS.filter((b) => b.num <= 8) : reelFilter === 'Core' ? REEL_BEATS.filter((b) => b.num >= 9) : reelFilter === 'Saved' ? REEL_BEATS.filter((b) => savedBeats.includes(b.id)) : REEL_BEATS;
    const out = [];
    base.forEach((b, i) => { out.push({ type: 'beat', beat: b }); if ((i + 1) % 4 === 0) out.push({ type: 'gate', gateId: `g_${i}`, gate: REFLEX_GATES[Math.floor(i / 4) % REFLEX_GATES.length] }); });
    return out;
  }, [reelFilter, savedBeats]);

  const filteredChart = useMemo(() => CHART_TUPLES.filter((r) => {
    const ok = chartFilter === 'All' || (chartFilter === 'A2L' && r.ashrae.includes('2L')) || (chartFilter === 'A3' && r.ashrae === 'A3')
      || (chartFilter === 'HFO' && r.family.includes('HFO')) || (chartFilter === 'HFC' && r.family === 'HFC')
      || (chartFilter === 'CFC/HCFC' && r.family.includes('CFC')) || (chartFilter === 'Natural' && (r.family === 'HC' || r.family === 'Inorganic'));
    const q = chartQ.trim().toLowerCase();
    return ok && (!q || `${r.ref} ${r.name} ${r.family} ${r.ashrae} ${r.use}`.toLowerCase().includes(q));
  }), [chartFilter, chartQ]);

  const searchHits = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    const chs = (searchScope === 'All' || searchScope === 'Chapters')
      ? CHAPTERS.filter((c) => (!q ? c.num !== 1 : `${c.label} ${c.source} ${c.bayCue} ${HUMAN_CHAPTERS[c.num - 1]} ${LESSON_WORDS[c.num].flat().join(' ')} ${(STUDY_NOTES[c.num] ?? []).join(' ')}`.toLowerCase().includes(q))).map((c) => ({ kind: 'ch', id: c.id, badge: `Ch ${c.num}`, title: `${human ? HUMAN_CHAPTERS[c.num - 1] : c.label} (${c.page})`, sub: human ? c.beats[0].sHook : c.trap })) : [];
    const gases = (searchScope === 'All' || searchScope === 'Gases')
      ? CHART_TUPLES.filter((r) => !q || `${r.ref} ${r.name} ${r.ashrae} ${r.use}`.toLowerCase().includes(q)).map((r) => ({ kind: 'ref', ref: r, badge: r.ashrae, title: human ? r.ref : `${r.ref} • GWP ${r.gwp}`, sub: human ? r.use : r.rule })) : [];
    const qs = (searchScope === 'All' || searchScope === 'Exam Qs')
      ? EXAM_BANK.filter((x) => !q || `${x.stem} ${x.trap}`.toLowerCase().includes(q)).map((x) => ({ kind: 'q', dom: x.dom, badge: x.dom, title: x.stem, sub: x.trap })) : [];
    return [...chs.slice(0, 6), ...gases.slice(0, 6), ...qs.slice(0, 6)];
  }, [searchQ, searchScope, human]);

  const cycleTheme = () => { const order = ['auto', 'light', 'dark', 'tinted']; sfx.tap(); setThemeMode(order[(order.indexOf(themeMode) + 1) % 4]); };
  const ThemeIcon = themeMode === 'light' ? Sun : themeMode === 'dark' ? Moon : themeMode === 'tinted' ? Contrast : Monitor;
  const navItems = [{ id: 'path', label: 'Path', Icon: Compass }, { id: 'reel', label: 'Reel', Icon: Film }, { id: 'chart', label: 'Chart', Icon: Table2 }, { id: 'lab', label: 'Lab', Icon: Sliders }];
  const units = ['u1', 'u2', 'u3', 'u4', 'u5'].map((uId) => { const chs = CORE_PATH.filter((c) => c.uId === uId); return { uId, title: chs[0].uTitle, tone: chs[0].tone, chs }; });
  const dueBadge = dueList.length + missedIds.length;

  if (showWarmup) return (
    <main className={`kelvin-first-screen min-h-[100dvh] w-full min-w-0 overflow-x-clip ${T.bg}`}>
      <div className="mx-auto grid min-h-[100dvh] w-full max-w-lg min-w-0 content-center px-4 py-5">
        <FirstVisit T={T} sfx={sfx} onStart={() => exitWarmup(true)} onSkip={() => exitWarmup(false)} />
      </div>
    </main>
  );

  return (
    <div className={`kelvin-mobile-shell w-full max-w-[100vw] min-h-[100dvh] overflow-x-clip flex ${T.bg} selection:bg-[#0066CC] selection:text-white`}>
      {/* Desktop / iPad Left Sidebar (`>=768px`) */}
      <aside inert={activeChId ? '' : undefined} className="hidden md:flex flex-col w-56 shrink-0 sticky top-0 h-[100dvh] p-4">
        <div style={GLASS_BLUR} className={`flex-1 rounded-[32px] p-3.5 flex flex-col justify-between ${T.glass}`}>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1 pt-1 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.C.blue.solid}`}><Sparkles className="w-4 h-4 text-white" /></div>
                <div className="min-w-0"><div className="text-sm font-black truncate">Kelvin</div><div className={`text-[10px] font-bold ${T.muted}`}>v4.1 • EPA 608</div></div>
              </div>
              <button type="button" onClick={cycleTheme} className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.chip}`} title={`Theme: ${themeMode}`}><ThemeIcon className="w-4 h-4" /></button>
            </div>
            <button type="button" onClick={() => { sfx.tap(); setSearchOpen(true); }}
              className={`w-full h-10 rounded-full px-3.5 flex items-center gap-2.5 text-xs font-extrabold ${T.chip}`}>
              <Search className="w-4 h-4 shrink-0" /><span className="truncate">Search (⌘K)</span>
            </button>
            <nav className="space-y-1 pt-1">
              {navItems.map(({ id, label, Icon }) => (
                <button key={id} type="button" onClick={() => { sfx.tap(); setTab(id); }}
                  className={`w-full h-11 rounded-full px-3.5 flex items-center gap-3 text-xs font-extrabold ${tab === id ? T.C.blue.solid : T.chip}`}>
                  <Icon className="w-4 h-4 shrink-0" /><span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="space-y-2">
            <div role="group" aria-label="Learn or Exam" className={`rounded-full p-1 grid grid-cols-2 text-center text-xs font-extrabold ${T.well}`}>
              <button type="button" onClick={() => setLens('simple')} aria-pressed={human} className={`py-1.5 rounded-full ${lens === 'simple' ? T.C.blue.solid : ''}`}>Learn</button>
              <button type="button" onClick={() => setLens('exam')} aria-pressed={!human} className={`py-1.5 rounded-full ${lens === 'exam' ? T.C.blue.solid : ''}`}>Exam</button>
            </div>
            <button type="button" onClick={() => setMuted(!muted)} className={`w-full h-9 rounded-full text-xs font-extrabold ${muted ? T.C.amber.solid : T.chip}`}>{muted ? 'Sound: Off' : 'Sound: On'}</button>
            <button type="button" onClick={() => { sfx.tap(); setExamMode('practice'); setExamOpen(true); }}
              className={`w-full h-11 rounded-full px-3 flex items-center justify-center gap-2 text-xs font-extrabold ${T.C.amber.solid}`}>
              <Zap className="w-4 h-4 shrink-0 text-[#111827]" /><span>Drills &amp; Proctor</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div inert={activeChId ? '' : undefined} className="flex-1 min-w-0 max-w-full overflow-x-clip relative flex flex-col">
        {/* Mobile Top Bar (`<768px`, Bounded `grid-cols-[44px_1fr_44px]`) */}
        <header className={`kelvin-mobile-header md:hidden sticky top-0 z-30 pointer-events-none ${T.topMask} pb-2.5`}>
          <div className="max-w-xl mx-auto px-4 pt-3 grid grid-cols-[44px_1fr_44px] items-center pointer-events-auto">
            <button type="button" onClick={cycleTheme} aria-label="Appearance" style={GLASS_BLUR} className={`w-11 h-11 rounded-full flex items-center justify-center ${T.orb}`}>
              <ThemeIcon className="w-4 h-4" />
            </button>
            {!online ? (
              <div role="group" aria-label="Learn or Exam" className={`w-[152px] mx-auto h-10 rounded-full flex items-center justify-center gap-1.5 text-xs font-extrabold ${T.C.amber.solid}`}>
                <WifiOff className="w-3.5 h-3.5 text-[#111827]" /><span>Offline</span>
              </div>
            ) : (
              <div role="group" aria-label="Learn or Exam" style={GLASS_BLUR} className={`w-[152px] mx-auto h-10 rounded-full p-1 grid grid-cols-2 items-center ${T.orb}`}>
                <button type="button" onClick={() => { sfx.tap(); setLens('simple'); }} aria-pressed={human} className={`h-full rounded-full text-xs font-extrabold ${lens === 'simple' ? T.C.blue.solid : ''}`}>Learn</button>
                <button type="button" onClick={() => { sfx.tap(); setLens('exam'); }} aria-pressed={!human} className={`h-full rounded-full text-xs font-extrabold ${lens === 'exam' ? T.C.blue.solid : ''}`}>Exam</button>
              </div>
            )}
            <button type="button" onClick={() => { sfx.tap(); setExamMode('practice'); setExamDom('All'); setExamOpen(true); }} aria-label="Drills & Proctor"
              className={`relative w-11 h-11 rounded-full flex items-center justify-center ${T.C.amber.solid}`}>
              <Zap className="w-4 h-4 text-[#111827]" />
              {dueBadge > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-black flex items-center justify-center">{dueBadge}</span>}
            </button>
          </div>
        </header>

        {/* TAB 1: PATH */}
        {tab === 'path' && (
          <main className="max-w-xl w-full mx-auto px-4 md:pt-5 pb-36 space-y-6 min-w-0">
            <section className={`rounded-[32px] p-5 space-y-3.5 ${T.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${T.C.blue.soft}`}>
                  {resumed ? 'Pick up here' : doneCount ? 'Your next lesson' : 'Start here'}
                </span>
                {doneCount > 0 && <span className="text-xs font-black tabular-nums">{doneCount}/{CORE_PATH.length} finished</span>}
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">{missionLabel}</h1>
              <p className={`text-xs font-semibold ${T.sub}`}>
                {resumed ? `Chapter ${missionTarget.num} · Step ${drafts[missionTarget.id].step + 1}` : !doneCount ? 'Look at two machines. Spot one difference.' : `Chapter ${missionTarget.num} · ${missionTarget.page}`}
              </p>
              <button type="button" onClick={() => { sfx.tap(); setActiveChId(missionTarget.id); }}
                className={`min-h-11 w-full rounded-full px-4 py-2 text-sm font-extrabold flex items-center justify-center gap-1.5 ${T.C.blue.solid}`}>
                <span>{resumed ? 'Continue lesson' : !doneCount ? 'Start first lesson' : `Start Chapter ${missionTarget.num}`}</span><ChevronRight className="w-4 h-4 shrink-0" />
              </button>
              {doneCount > 0 && <p className={`text-xs font-semibold tabular-nums ${T.muted}`}>{completionPct}% finished · {rememberedCount} remembered later</p>}
            </section>

            {result && <section aria-label="Lesson result" className={`rounded-[24px] p-4 space-y-2 ${result.needsPractice ? T.C.amber.soft : T.C.emerald.soft}`}>
              <p role="status" className="text-sm font-extrabold">{result.needsPractice ? 'Finished · Practice again' : 'Lesson finished'}</p>
              <p className="text-xs font-semibold">{result.needsPractice ? 'Review this one when you’re ready. You can keep going now.' : 'Try a short memory check on a later visit to see what stuck.'}</p>
              {result.needsPractice && <button type="button" onClick={() => { sfx.tap(); setActiveChId(result.id); }} className={`min-h-11 rounded-full px-4 text-xs font-black ${T.well}`}>Practice again</button>}
            </section>}

            {(nextReview || reviewChapter) && <section className={`rounded-[24px] p-4 space-y-2 ${T.card}`} aria-label="Quick Memory Refresh">
              <h2 className="text-sm font-black">Quick Memory Refresh</h2>
              {reviewChapter ? <>
                <p className="text-sm font-semibold">{reviewWords.stem}</p>
                {reviewWords.options.map((option, index) => <button key={option.item} type="button" disabled={reviewPick !== null}
                  onClick={() => answerReview(index)} className={`min-h-11 w-full rounded-2xl p-3 text-left text-xs font-bold ${reviewPick === null ? T.well : option.ok ? T.C.emerald.solid : reviewPick === index ? T.C.amber.solid : T.well}`}>{option.item}</button>)}
                {reviewPick !== null && <p role="status" className={`p-2 text-xs font-bold ${T.sub}`}>{reviewWords.options[reviewPick].ok ? 'Remembered later. ' : 'Worth another look. '}{reviewWords.why}</p>}
                <button type="button" onClick={() => { setReviewId(null); setReviewPick(null); }} className={`min-h-11 rounded-full px-4 text-xs font-black ${T.chip}`}>{reviewPick === null ? 'Not now' : 'Done'}</button>
              </> : <button type="button" onClick={() => { sfx.tap(); setReviewId(nextReview.id); setReviewPick(null); }} className={`min-h-11 rounded-full px-4 text-xs font-black ${T.chip}`}>Try one question</button>}
            </section>}

            <details className={`rounded-[24px] p-3 ${T.card}`}>
              <summary className="min-h-11 cursor-pointer rounded-full px-2 py-3 text-sm font-extrabold focus-visible:underline">About the ESCO Exam &amp; Certification</summary>
              <div className="space-y-2 px-2 pb-2">
                <p className={`text-xs font-semibold ${T.sub}`}>Chapter 1 of the manual is here whenever you want it. You don’t need to finish it to keep learning.</p>
                <button type="button" onClick={() => { sfx.tap(); setActiveChId('ch1'); }} className={`min-h-11 rounded-full px-4 text-xs font-black ${T.chip}`}>{drafts.ch1 ? 'Continue Chapter 1' : 'Open Chapter 1'}</button>
              </div>
            </details>

            <div className="flex min-w-0 flex-wrap gap-2">
              <button type="button" onClick={() => { sfx.tap(); setShowWarmup(true); }} className={`min-h-11 rounded-full px-4 text-xs font-black ${T.chip}`}>Fridge warm-up</button>
              <button type="button" onClick={() => { sfx.tap(); setExamMode('proctor'); setExamOpen(true); }} className={`min-h-11 rounded-full px-4 text-xs font-black ${T.chip}`}>25-Q Proctor</button>
            </div>

            <section className="flex items-center justify-between gap-2 overflow-x-auto py-1 no-scrollbar">
              {allStories.map((deck) => (
                <button key={deck.id} type="button" onClick={() => { sfx.tap(); setStoryQuiz(false); setStoryState({ deck, idx: 0, paused: false }); }}
                  className="shrink-0 flex flex-col items-center gap-1.5 active:scale-95 transition-transform">
                  <div className={`w-14 h-14 rounded-full p-[3px] bg-gradient-to-tr ${deck.ring}`}>
                    <div className={`w-full h-full rounded-full flex items-center justify-center font-black text-xs ${T.card}`}>{deck.items.length}</div>
                  </div>
                  <span className="text-[11px] font-extrabold">{deck.label}</span>
                </button>
              ))}
            </section>

            {units.map((u) => {
              const doneU = u.chs.filter((c) => mastery[c.id]).length;
              return (
                <section key={u.uId} className="space-y-5">
                  <div className={`rounded-full px-4 py-2 flex items-center justify-between ${T.C[u.tone].soft}`}>
                    <span className="text-xs font-black">{human ? HUMAN_UNITS[u.uId] : u.title}</span>
                    <span className="text-xs font-black tabular-nums">{doneU}/{u.chs.length}</span>
                  </div>
                  <div className="flex flex-col items-center space-y-5">
                    {u.chs.map((c, idx) => {
                      const shift = [0, -34, 0, 34][idx % 4];
                      const state = lessonStatus(mastery[c.id], nowMs);
                      const isTarget = missionTarget.id === c.id, pop = popChId === c.id;
                      const cls = state === 'remembered' ? T.C.emerald.solid : state === 'practice' ? T.C.amber.solid : isTarget ? T.C[u.tone].solid : T.card;
                      return (
                        <div key={c.id} style={{ transform: `translateX(${shift}px)` }} className="flex flex-col items-center">
                          <div className="relative">
                            {isTarget && <div className="absolute -inset-2 rounded-full motion-safe:animate-pulse opacity-35" style={{ backgroundColor: T.C.blue.hex }} />}
                            <button type="button" aria-expanded={pop} aria-label={`Chapter ${c.num}: ${human ? HUMAN_CHAPTERS[c.num - 1] : c.label}`} onClick={() => { sfx.tap(); setPopChId(pop ? null : c.id); }}
                              className={`relative w-16 h-16 rounded-full flex items-center justify-center font-black text-base active:scale-95 transition-transform ${cls}`}>
                              {state === 'remembered' ? <Check className="w-6 h-6 text-white" /> : state === 'practice' ? <RotateCcw className="w-5 h-5 text-[#111827]" /> : <span>{c.num}</span>}
                            </button>
                          </div>
                          <span className="mt-1.5 text-xs font-extrabold">{human ? HUMAN_CHAPTERS[c.num - 1] : c.label}</span>
                          {state !== 'new' && <span className={`text-[10px] font-semibold ${T.sub}`}>{state === 'remembered' ? 'Remembered later' : state === 'practice' ? 'Practice again' : 'Finished'}</span>}
                          {pop && (
                            <div style={GLASS_BLUR} className={`mt-2 rounded-full p-1.5 pl-3.5 flex items-center gap-2 ${T.glass}`}>
                              <span className="text-[11px] font-extrabold">{c.page}</span>
                              <button type="button" onClick={() => { sfx.ok(); setPopChId(null); setActiveChId(c.id); }}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold ${T.C.blue.solid}`}>{drafts[c.id] ? 'Continue' : state === 'new' ? 'Start' : 'Review'}</button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </main>
        )}

        {/* TAB 2: REEL */}
        {tab === 'reel' && (
          <main className="max-w-xl w-full mx-auto px-4 md:pt-4 pb-32 space-y-3 min-w-0">
            <div className="flex gap-1.5 overflow-x-auto py-1 no-scrollbar">
              {['All', 'Saved', 'Intro', 'Core'].map((f) => (
                <button key={f} type="button" onClick={() => { sfx.tap(); setReelFilter(f); setReelQuizId(null); }}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold ${reelFilter === f ? T.chipOn : T.chip}`}>
                  {f === 'Saved' ? `Saved (${savedBeats.length})` : f}
                </button>
              ))}
            </div>
            {reelFeed.length === 0 ? (
              <div className={`rounded-[32px] p-8 text-center space-y-3 ${T.card}`}>
                <Bookmark className="w-8 h-8 mx-auto opacity-60" />
                <h3 className="text-lg font-black">No Saved Reels Yet</h3>
                <button type="button" onClick={() => setReelFilter('All')} className={`px-5 py-2.5 rounded-full text-xs font-extrabold ${T.C.blue.solid}`}>Browse all lessons</button>
              </div>
            ) : (
              <div className="h-[calc(100dvh-205px)] overflow-y-auto snap-y snap-mandatory space-y-4 no-scrollbar">
                {reelFeed.map((entry) => {
                  if (entry.type === 'gate') {
                    const [prompt, a, b] = human ? HUMAN_REEL_CHECKS[Math.floor(Number(entry.gateId.slice(2)) / 4)] : entry.gate, picked = solvedGates[entry.gateId];
                    return (
                      <article key={entry.gateId} className={`snap-start min-h-[calc(100dvh-215px)] rounded-[34px] p-6 flex flex-col items-center justify-center text-center space-y-4 ${T.card}`}>
                        <span className={`px-3.5 py-1 rounded-full text-xs font-extrabold ${T.C.amber.solid}`}>Quick check</span>
                        <h3 className="text-xl sm:text-2xl font-black max-w-[26ch] leading-tight">{prompt}</h3>
                        <div className="w-full max-w-xs space-y-2.5">
                          {[a, b].map((choice, cIdx) => (
                            <button key={choice} type="button" onClick={() => { setSolvedGates((s) => ({ ...s, [entry.gateId]: cIdx })); cIdx === 0 ? sfx.ok() : sfx.err(); }}
                              className={`w-full h-12 rounded-full px-5 text-sm font-black ${picked === undefined ? T.orb : cIdx === 0 ? T.C.emerald.solid : picked === cIdx ? T.C.red.solid : T.well}`}>{choice}</button>
                          ))}
                        </div>
                      </article>
                    );
                  }
                  const b = entry.beat, saved = savedBeats.includes(b.id), flipped = reelQuizId === b.id;
                  const chObj = CHAPTERS.find((c) => c.id === b.chId), rOpts = shuffleDet(b.qOpts, b.id);
                  return (
                    <article key={b.id} className={`snap-start min-h-[calc(100dvh-215px)] rounded-[34px] p-5 flex flex-col justify-between relative ${T.card}`}>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${T.C[b.tone].soft}`}>Ch {b.num} • {b.page}</span>
                          <span className="text-[11px] font-bold opacity-60">Swipe ↑↓</span>
                        </div>
                        {!flipped ? (
                          <>
                            <div className="min-w-0 space-y-2 pt-1">
                              <h2 className="text-xl sm:text-2xl font-black tracking-tight">{lens === 'simple' ? b.sTitle : b.eTitle}</h2>
                              <p className="text-sm font-bold leading-relaxed">{human ? b.sHook : b.eHook}</p>
                            </div>
                            <InteractiveStage kind={b.stage} chapter={b.num} T={T} sfx={sfx} lens={lens} />
                          </>
                        ) : (
                          <div className="min-w-0 space-y-2 pt-1">
                            <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${T.C.amber.solid}`}>Quiz Flip</span>
                            <h3 className="text-sm font-black">{renderStem(b.qStem, true)}</h3>
                            {rOpts.map((o, i) => (
                              <button key={o.item} type="button" onClick={() => { setReelPick(i); o.ok ? sfx.ok() : sfx.err(); }}
                                className={`w-full p-3 rounded-2xl text-left text-xs font-extrabold ${reelPick !== null ? (o.ok ? T.C.emerald.solid : reelPick === i ? T.C.red.solid : T.well) : T.well}`}>
                                {o.item}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="mt-4 flex flex-wrap justify-end gap-2.5" aria-label="Reel actions" role="group">
                        <button type="button" aria-label="Quiz flip" style={GLASS_BLUR} onClick={() => { sfx.tap(); setReelPick(null); setReelQuizId(flipped ? null : b.id); }} className={`w-11 h-11 rounded-full flex items-center justify-center ${flipped ? T.C.amber.solid : T.orb}`}><Zap className={`w-4 h-4 ${flipped ? 'text-[#111827]' : ''}`} /></button>
                        <button type="button" aria-label="Manual notes" style={GLASS_BLUR} onClick={() => setVerbatimCh(chObj)} className={`w-11 h-11 rounded-full flex items-center justify-center ${T.orb}`}><BookOpen className="w-4 h-4" /></button>
                        <button type="button" aria-label={saved ? 'Unsave reel' : 'Save reel'} style={GLASS_BLUR} onClick={() => { sfx.tap(); setSavedBeats((s) => (saved ? s.filter((x) => x !== b.id) : [...s, b.id])); }} className={`w-11 h-11 rounded-full flex items-center justify-center ${saved ? T.C.blue.solid : T.orb}`}><Bookmark className={`w-4 h-4 ${saved ? 'text-white fill-white' : ''}`} /></button>
                        <button type="button" aria-label="Speak reel" style={GLASS_BLUR} onClick={() => sfx.speak(b.id, human ? `${b.sTitle}. ${b.sHook}` : `${b.eTitle}. ${b.eHook}`)} className={`w-11 h-11 rounded-full flex items-center justify-center ${sfx.speaking === b.id ? T.C.emerald.solid : T.orb}`}><Volume2 className="w-4 h-4" /></button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>
        )}

        {/* TAB 3: CHART */}
        {tab === 'chart' && (
          <main className="max-w-xl w-full mx-auto px-4 md:pt-4 pb-36 space-y-4 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className={`flex-1 min-w-0 h-11 rounded-full px-4 flex items-center gap-2 ${T.card}`}>
                <Search className="w-4 h-4 opacity-60 shrink-0" />
                <input value={chartQ} onChange={(e) => setChartQ(e.target.value)} placeholder={human ? 'Find a cooling gas…' : 'Filter 26 gases (R-454B, A2L, GWP)…'} aria-label="Find a cooling gas" className="w-full min-w-0 bg-transparent text-xs font-bold focus:outline-none" />
              </div>
              <button type="button" onClick={() => { sfx.tap(); setCompareOpen(true); }}
                className={`shrink-0 h-11 px-4 rounded-full text-xs font-extrabold flex items-center gap-1.5 ${T.C.blue.solid}`}>
                <ArrowLeftRight className="w-4 h-4 text-white" /><span>Compare Gases</span>
              </button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto py-1 no-scrollbar">
              {['All', 'A2L', 'A3', 'HFO', 'HFC', 'CFC/HCFC', 'Natural'].map((f) => (
                <button key={f} type="button" onClick={() => { sfx.tap(); setChartFilter(f); }}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold ${chartFilter === f ? T.chipOn : T.chip}`}>{f}</button>
              ))}
            </div>
            <div className="space-y-2.5">
              {filteredChart.map((r) => {
                const sTone = r.ashrae === 'A3' ? 'red' : r.ashrae.includes('2') ? 'amber' : 'emerald';
                return (
                  <button key={r.ref} type="button" onClick={() => { sfx.tap(); setDetailRef(r); }}
                    className={`w-full rounded-[26px] p-4 text-left space-y-1.5 ${T.card}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-black">{r.ref} {!human && <span className="text-xs font-bold opacity-70">• {r.family}</span>}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${T.C[sTone].soft}`}>{r.ashrae}</span>
                    </div>
                    <div className="text-xs font-bold truncate opacity-85">{human ? r.use : r.name}</div>
                    <div className="text-[11px] font-extrabold tabular-nums opacity-90">{human ? (r.gwp + '× CO₂ warming over 100 years') : ('ODP ' + r.odp + ' • GWP ' + r.gwp + ' • 104°F: ' + r.pressure)}</div>
                  </button>
                );
              })}
            </div>
            <BoilingPointReference rows={BOILING_POINT_REFERENCE} T={T} />
          </main>
        )}

        {/* TAB 4: LAB */}
        {tab === 'lab' && (
          <main className="max-w-xl w-full mx-auto px-4 md:pt-4 pb-36 space-y-4 min-w-0">
            <div className="flex gap-1.5 overflow-x-auto py-1 no-scrollbar">
              {[['pt',human ? 'Boiling & Pipe Temps' : 'Live PT & Math'],['cycle','How Cooling Works'],['vac','Moisture vs. Leak'],['ozone',human ? 'Earth’s Shield' : 'Ozone & ASHRAE'],['tank',human ? 'Fill a Tank' : 'Cylinder Fill'],['rules',human ? 'Which Machine?' : 'Certification Types'],['compare','Compare Gases'],['figures','Study Diagrams']].map(([id, lbl]) => (
                <button key={id} type="button" aria-pressed={labTab === id} onClick={() => { sfx.tap(); setLabTab(id); }}
                  className={`min-h-11 shrink-0 px-3.5 py-2 rounded-full text-xs font-extrabold ${labTab === id ? T.C.blue.solid : T.chip}`}>{lbl}</button>
              ))}
            </div>
            {labTab === 'compare' ? (
              <SmartCompareCard pair={comparePair} setPair={setComparePair} T={T} sfx={sfx} lens={lens} />
            ) : labTab === 'figures' ? (
              <section className="space-y-3">
                <h2 className="text-xl font-black">Study Diagrams</h2>
                <p className="text-xs opacity-80">Recognize the shapes from the ESCO manual. Tap a part to see what it does.</p>
                <div className="flex gap-2 overflow-x-auto py-1 no-scrollbar" aria-label="Diagram topics">
                  {FIGURE_CHAPTERS.map(([chapter, title]) => (
                    <button key={chapter} type="button" aria-pressed={labFigure === chapter} onClick={() => setLabFigure(chapter)}
                      className={'min-h-11 shrink-0 rounded-full px-3 text-xs font-bold ' + (labFigure === chapter ? T.chipOn : T.chip)}>{title}</button>
                  ))}
                </div>
                <ChapterFigure key={labFigure} chapter={labFigure} T={T} lens={lens} sfx={sfx} />
              </section>
            ) : (
              <InteractiveStage kind={labTab} T={T} sfx={sfx} lens={lens} />
            )}
          </main>
        )}

        {/* Floating mobile dock: keep the original scroll-driven accessory. */}
        <div className="kelvin-mobile-dock md:hidden fixed bottom-3 inset-x-4 max-w-md mx-auto z-30 space-y-2 pointer-events-none">
          {!hideAccessory && tab === 'path' && resumed && (
            <div style={GLASS_BLUR} className={`h-10 rounded-full px-3 flex items-center justify-between gap-2 min-w-0 pointer-events-auto ${T.glass}`}>
              <button type="button" onClick={() => { sfx.tap(); setActiveChId(missionTarget.id); }} className="text-xs font-extrabold truncate min-w-0 text-left flex-1">
                Continue: {missionLabel}
              </button>
              <button type="button" onClick={() => { sfx.tap(); setShowWarmup(true); }} className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black ${T.chip}`}>
                Guide
              </button>
            </div>
          )}
          <div className="flex items-center gap-2.5 min-w-0 pointer-events-auto">
            <nav style={GLASS_BLUR} className={`flex-1 min-w-0 grid grid-cols-4 p-1.5 rounded-full items-center ${T.glass}`}>
              {navItems.map(({ id, label, Icon }) => (
                <button key={id} type="button" onClick={() => { sfx.tap(); setTab(id); }}
                  className={`py-1.5 min-w-0 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-all ${tab === id ? T.C.blue.solid : ''}`}>
                  <Icon className="w-4 h-4 shrink-0" /><span className="truncate">{label}</span>
                </button>
              ))}
            </nav>
            <button type="button" aria-label="Search Sheet" onClick={() => { sfx.tap(); setSearchOpen(true); }} style={GLASS_BLUR}
              className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center active:scale-95 transition-transform ${T.orb}`}>
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* HEAVY BLURRED OVERLAYS & OPAQUE LEGIBLE SHEETS                        */}
      {/* ==================================================================== */}

      {/* 2. Native Search Sheet */}
      <NativeSheet open={searchOpen} onClose={() => setSearchOpen(false)} T={T}
        header={
          <div className="space-y-2.5 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className={`flex-1 min-w-0 h-11 rounded-full px-3.5 flex items-center gap-2 ${T.sheetCard}`}>
                <Search className="w-4 h-4 opacity-65 shrink-0" />
                <input autoFocus value={searchQ} onChange={(e) => setSearchQ(e.target.value)}
                  placeholder={human ? 'Try “leak” or “fridge”…' : 'Search 500 microns, R-454B, AHRI 700…'} aria-label="Search Kelvin" className="w-full min-w-0 bg-transparent text-xs font-bold focus:outline-none" />
                {searchQ && <button type="button" onClick={() => setSearchQ('')} className="shrink-0"><X className="w-4 h-4 opacity-60" /></button>}
              </div>
              <button type="button" onClick={() => setSearchOpen(false)} className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {['All', 'Chapters', 'Gases', 'Exam Qs'].map((sc) => (
                <button key={sc} type="button" onClick={() => { sfx.tap(); setSearchScope(sc); }}
                  className={`shrink-0 px-3.5 py-1 rounded-full text-[11px] font-extrabold ${searchScope === sc ? T.chipOn : T.chip}`}>{sc}</button>
              ))}
            </div>
          </div>
        }>
        {searchHits.map((h, i) => (
          <button key={i} type="button" onClick={() => {
            sfx.tap(); setSearchOpen(false);
            if (h.kind === 'ch') setActiveChId(h.id); else if (h.kind === 'ref') { setTab('chart'); setDetailRef(h.ref); } else { setExamMode('practice'); setExamDom(h.dom); setExamOpen(true); }
          }} className={`w-full rounded-2xl p-3.5 text-left space-y-1 min-w-0 ${T.sheetCard}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black truncate min-w-0">{h.title}</span>
              <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-black ${T.C.blue.soft}`}>{h.badge}</span>
            </div>
            <div className={`text-[11px] line-clamp-2 ${T.sub}`}>{h.sub}</div>
          </button>
        ))}
      </NativeSheet>

      {/* 3. Refrigerant comparison Sheet */}
      <NativeSheet open={compareOpen} onClose={() => setCompareOpen(false)} T={T}
        header={<div className="flex items-center justify-between"><span className="text-sm font-black">Compare Gases</span><button type="button" onClick={() => setCompareOpen(false)} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button></div>}>
        <SmartCompareCard pair={comparePair} setPair={setComparePair} T={T} sfx={sfx} lens={lens} inSheet />
      </NativeSheet>

      {/* 4. Gas Detail Sheet */}
      <NativeSheet open={Boolean(detailRef)} onClose={() => setDetailRef(null)} T={T}
        header={<div className="flex items-center justify-between"><span className="text-base font-black">{detailRef?.ref} • Page 16 Chart</span><button type="button" onClick={() => setDetailRef(null)} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button></div>}
        footer={detailRef && (
          <button type="button" onClick={() => { const r = detailRef.ref; setDetailRef(null); setComparePair([r === 'R-410A' ? 'R-454B' : 'R-410A', r]); setCompareOpen(true); }}
            className={`w-full h-11 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 ${T.C.blue.solid}`}>
            <ArrowLeftRight className="w-4 h-4 text-white" /><span>+ Compare {detailRef.ref}</span>
          </button>
        )}>
        {detailRef && (
          <div className="space-y-2.5 text-xs font-bold">
            <div className={`rounded-2xl p-4 space-y-1 ${T.sheetCard}`}>
              <div className="text-[10px] font-black uppercase opacity-65">Composition</div>
              <div className="text-sm font-black">{detailRef.name}</div>
            </div>
            <div className={`rounded-2xl p-4 space-y-1.5 ${T.sheetCard}`}>
              <div className="flex justify-between"><span>Family:</span><span className="font-black">{detailRef.family}</span></div>
              <div className="flex justify-between"><span>ASHRAE 34 Safety:</span><span className="font-black">{detailRef.ashrae}</span></div>
              <div className="flex justify-between tabular-nums"><span>ODP / 100-Yr GWP:</span><span className="font-black">{detailRef.odp} / {detailRef.gwp}</span></div>
              <div className="flex justify-between"><span>104°F Liquid Pressure:</span><span className="font-black">{detailRef.pressure}</span></div>
            </div>
            <div className={`rounded-2xl p-4 space-y-1 ${T.C.blue.soft}`}>
              <div className="text-[10px] font-black uppercase">Common Use &amp; Rule</div>
              <div className="font-extrabold">{detailRef.use} — {detailRef.rule}</div>
            </div>
          </div>
        )}
      </NativeSheet>

      {/* 5. Verbatim Manual Sheet */}
      <NativeSheet open={Boolean(verbatimCh)} onClose={() => setVerbatimCh(null)} T={T}
        header={<div className="flex items-center justify-between"><span className="text-sm font-black">Manual notes • {verbatimCh?.page}</span><button type="button" aria-label="Close manual notes" onClick={() => setVerbatimCh(null)} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button></div>}>
        {verbatimCh && (
          <div className="space-y-3 text-xs sm:text-sm">
            <div className={`rounded-2xl p-4 space-y-2 ${T.sheetCard}`}>
              <h3 className="text-base font-black">Ch {verbatimCh.num}: {verbatimCh.label}</h3>
              {verbatimCh.aimNote && <div className={`rounded-xl p-2.5 text-xs font-black ${T.C.amber.solid}`}>{verbatimCh.aimNote}</div>}
              <p className="leading-relaxed font-semibold">{verbatimCh.source}</p>
            </div>
            <StudyNotes notes={STUDY_NOTES[verbatimCh.num]} T={T} surface="sheet" />
            <ChapterFigure key={verbatimCh.num} chapter={verbatimCh.num} T={T} lens={lens} sfx={sfx} surface="sheet" />
            <div className={`rounded-2xl p-3.5 text-xs font-bold ${T.C.blue.soft}`}>{verbatimCh.bayCue}</div>
          </div>
        )}
      </NativeSheet>

      {/* 6. Heavy Blurred Story Ring Player */}
      {storyState && (
        <div role="dialog" aria-modal="true" aria-label={storyState.deck.label} style={SCRIM_BLUR}
          className="kelvin-story fixed inset-0 z-50 bg-black/78 text-white flex flex-col gap-3">
          <div className="shrink-0 max-w-md w-full mx-auto space-y-3">
            <div className="flex gap-1.5">
              {storyState.deck.items.map((_, i) => <div key={i} className={`h-1 flex-1 rounded-full ${i <= storyState.idx ? 'bg-white' : 'bg-white/25'}`} />)}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black">{storyState.deck.label} • {storyState.idx + 1}/{storyState.deck.items.length}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setStoryQuiz(!storyQuiz)} className="px-3 h-9 rounded-full bg-[#F59E0B] text-[#111827] text-xs font-black">{storyQuiz ? 'Story' : 'Quiz Flip'}</button>
                <button type="button" onClick={() => setStoryState((s) => ({ ...s, paused: !s.paused }))} aria-label={storyState.paused ? 'Play story' : 'Pause story'} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  {storyState.paused ? <Play className="w-4 h-4 text-white" /> : <Pause className="w-4 h-4 text-white" />}
                </button>
                <button type="button" onClick={() => setStoryState(null)} aria-label="Close story" className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4 text-white" /></button>
              </div>
            </div>
          </div>
          <div className="min-h-0 flex-1 overscroll-contain overflow-y-auto flex flex-col max-w-md w-full mx-auto text-center px-3">
            <div className="my-auto space-y-4">
            {!storyQuiz ? (
              <>
                <span className="px-3.5 py-1 rounded-full bg-white/15 text-xs font-extrabold">Chapter {storyState.deck.items[storyState.idx][2]}</span>
                <h2 className="text-3xl font-black">{storyState.deck.items[storyState.idx][0]}</h2>
                <p className="text-base font-bold text-white/90">{storyState.deck.items[storyState.idx][1]}</p>
              </>
            ) : (
              <div className="rounded-[28px] p-5 bg-[#1D1D24] text-left space-y-2.5">
                <div className="text-sm font-black">{CHAPTERS[storyState.deck.items[storyState.idx][2] - 1].qStem}</div>
                <div className="p-3 rounded-2xl bg-[#15803D] text-white text-xs font-extrabold">{CHAPTERS[storyState.deck.items[storyState.idx][2] - 1].qOpts[0]}</div>
              </div>
            )}
            </div>
          </div>
          <div className="shrink-0 max-w-md w-full mx-auto flex gap-2">
            <button type="button" onClick={() => { setStoryQuiz(false); setStoryState((s) => ({ ...s, idx: Math.max(0, s.idx - 1) })); }} className="h-11 px-4 rounded-full bg-white/15 text-xs font-extrabold">Prev</button>
            <button type="button" onClick={() => { const n = storyState.deck.items[storyState.idx][2]; setStoryState(null); setActiveChId(`ch${n}`); }}
              className="flex-1 h-11 rounded-full bg-[#0066CC] text-white text-xs font-extrabold">Open Chapter {storyState.deck.items[storyState.idx][2]}</button>
            <button type="button" onClick={() => { setStoryQuiz(false); setStoryState((s) => (s.idx + 1 < s.deck.items.length ? { ...s, idx: s.idx + 1 } : null)); }} className="h-11 px-4 rounded-full bg-white/15 text-xs font-extrabold">Next</button>
          </div>
        </div>
      )}

      {/* 7. Active 4-Step Lesson */}
      {activeChId && (
        <LessonModal key={activeChId} ch={CHAPTERS.find((c) => c.id === activeChId)} T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} onSave={saveDraft}
          onFinish={completeLesson}
          onMiss={(qid) => setMissedIds((m) => (m.includes(qid) ? m : [...m, qid]))}
          onClose={() => setActiveChId(null)} onShowVerbatim={(c) => setVerbatimCh(c)} />
      )}

      {/* 8. Drills & 25-Q Closed-Book Proctor Sheet */}
      <ExamSheet open={examOpen} initialMode={examMode} initialDomain={examDom} onClose={() => setExamOpen(false)} T={T} sfx={sfx}
        missedIds={missedIds} setMissedIds={setMissedIds} bestProctor={bestProctor} setBestProctor={setBestProctor}
        onJumpCh={(id) => setActiveChId(id)} />
    </div>
  );
}

export default function App() {
  const [themeMode, setThemeMode] = useStore('kelvin_theme_v41', 'auto');
  const sysDark = useSystemDark();
  const dark = themeMode === 'dark' || themeMode === 'tinted' || (themeMode === 'auto' && sysDark);
  const T = useMemo(() => getTheme(dark, themeMode === 'tinted'), [dark, themeMode]);
  useIso(() => {
    const surface = dark ? '#000000' : '#F2F3F7';
    document.documentElement.style.setProperty('--kelvin-surface', surface);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', surface);
  }, [dark]);

  return (
    <KelvinErrorBoundary dark={dark}>
      <KelvinApp themeMode={themeMode} setThemeMode={setThemeMode} T={T} />
    </KelvinErrorBoundary>
  );
}
