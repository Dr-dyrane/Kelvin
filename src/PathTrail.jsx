import { NavigationGlyph } from './SheetNavigation.jsx';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Flag, ListOrdered } from 'lucide-react';
import { PathChapterArt } from './PathStart.jsx';
import { UnitFieldGuideHeader } from './UnitFieldGuide.jsx';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { StudyTool } from './learningUI.jsx';
import { lessonStatus } from './lessonProgress.js';
import { attachTrailSpotlight } from './trailSpotlight.js';
import { attachTrailSettle } from './trailSettle.js';
import { attachPathSwipe } from './pathSwipe.js';
import { attachTrailCamera } from './trailCameraMotion.js';

const POINTS = [22, 74, 31, 79];
const STEP = 88;
const FIRST_Y = 44;
const WAYPOINTS = [
  'chapter', 'equipment', 'question', 'exam', 'cycle', 'ptTable', 'pressure', 'vacuum',
  'ozone', 'safety', 'blend', 'storyOil', 'chapter', 'storyRecovery', 'vacuum', 'tank',
];

const chapterIdentity = chapter => chapter.identity ?? WAYPOINTS[chapter.num - 1] ?? 'chapter';
const chapterLabel = (chapter, labels) => labels?.[chapter.num - 1] ?? chapter.label;
const checkpointId = id => `kelvin-path-checkpoint-${id}`;

export function TrailTool({ icon: Icon, children, emphasis = 'utility', ...props }) {
  return <button type="button" data-trail-tool={emphasis} className="kelvin-trail-tool kelvin-choice-press kelvin-type-small" {...props}>
    <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
    <span>{children}</span>
  </button>;
}

export function TrailIndex({ T, title, units, labels, unitLabels, mastery }) {
  const [open, setOpen] = useState(false);
  const opener = useRef(null);
  function jump(chapter) {
    setOpen(false);
    requestAnimationFrame(() => {
      const checkpoint = document.getElementById(checkpointId(chapter.id));
      if (!checkpoint) return;
      // A direct choice shouldn't animate across 15 unrelated cards.
      checkpoint.scrollIntoView({ block: 'start', behavior: 'instant' });
      checkpoint.querySelector('[data-path-lesson]')?.focus({ preventScroll: true });
    });
  }
  return <>
    <h2 className="kelvin-path-index-title">
      <TrailTool icon={ListOrdered} emphasis="index" aria-haspopup="dialog" aria-expanded={open}
        aria-label={`Open ${title} index`} onClick={event => { opener.current = event.currentTarget; setOpen(true); }}>
        {title}
      </TrailTool>
    </h2>
    <ChoiceSheet glide fadeEdges material="clear" T={T} open={open} side="right" studyHeight label={`${title} index`} returnFocusRef={opener} onClose={() => setOpen(false)}>
      <p className={`kelvin-type-caption ${T.sub}`}>Choose a lesson to jump to its card.</p>
      {units.map(unit => <section key={unit.uId} className="kelvin-copy-group">
        <h3 className="kelvin-type-headline">{unitLabels?.[unit.uId] ?? unit.title}</h3>
        <div className="kelvin-identity-group kelvin-sheet-directory">
          {unit.chs.map(chapter => <IdentityRow key={chapter.id} T={T} identity={chapterIdentity(chapter)}
            title={chapterLabel(chapter, labels)} detail={mastery[chapter.id]?.ts ? 'Finished' : undefined}
            value={chapter.num} describeValue compact onClick={() => jump(chapter)} />)}
        </div>
      </section>)}
    </ChoiceSheet>
  </>;
}

// The ends have identical thickness and vertical tangents. Mirroring
// alternating cards joins both edges across the gaps, not just a centerline.
const RIBBON_FACE = 'M49 0 C49 72 271 64 271 171 C271 252 128 253 128 337 C128 409 301 411 301 500 H311 C311 398 145 397 145 337 C145 285 315 257 315 171 C315 58 59 74 59 0 Z';
const RIBBON_EDGE = 'M59 0 C59 74 315 58 315 171 C315 257 145 285 145 337 C145 397 311 398 311 500';

function StoryRibbon({ reverse }) {
  const material = useId();
  const gleam = useId();
  return <svg className="kelvin-path-story-ribbon" aria-hidden="true" focusable="false"
    viewBox="0 0 360 500" preserveAspectRatio="none">
    <defs>
      <linearGradient id={material} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="500">
        <stop stopColor="currentColor" stopOpacity=".18" />
        <stop offset=".16" stopColor="currentColor" stopOpacity=".10" />
        <stop offset=".35" stopColor="currentColor" stopOpacity=".44" />
        <stop offset=".63" stopColor="currentColor" stopOpacity=".07" />
        <stop offset=".79" stopColor="currentColor" stopOpacity=".14" />
        <stop offset="1" stopColor="currentColor" stopOpacity=".18" />
      </linearGradient>
      <linearGradient id={gleam} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="500">
        <stop stopColor="currentColor" stopOpacity=".27" />
        <stop offset=".34" stopColor="currentColor" stopOpacity=".88" />
        <stop offset=".65" stopColor="currentColor" stopOpacity=".12" />
        <stop offset="1" stopColor="currentColor" stopOpacity=".27" />
      </linearGradient>
    </defs>
    <g transform={reverse ? 'translate(360 0) scale(-1 1)' : undefined}>
      <path d={RIBBON_FACE} transform="translate(0 5)" className="kelvin-path-ribbon-shadow" />
      <path d={RIBBON_FACE} fill={`url(#${material})`} />
      <path d={RIBBON_EDGE} stroke={`url(#${gleam})`} className="kelvin-path-ribbon-rim" />
    </g>
  </svg>;
}

function trackFor(positions) {
  let path = `M ${positions[0]} 0 V ${FIRST_Y}`;
  for (let i = 1; i < positions.length; i += 1) {
    const from = positions[i - 1], to = positions[i], sign = Math.sign(to - from);
    const y = FIRST_Y + i * STEP;
    path += ` C ${from - sign * 12} ${y - 46}, ${to + sign * 13} ${y - 58}, ${to} ${y}`;
  }
  return path + ` V ${positions.length * STEP}`;
}

function PathUnit({ T, unit, human, labels, unitLabels, mastery, nowMs, missionId, onChapter, onGuide, onTopics, projector, typeName, paged, resumePreviewId }) {
  const heading = useId();
  const gradient = useId();
  const light = useId();
  const trackRef = useRef(null);
  const chapters = unit.chs;
  const total = chapters.length;
  const done = chapters.filter(chapter => mastery[chapter.id]?.ts).length;
  const unitLabel = human && !typeName ? unitLabels[unit.uId] ?? unit.title : unit.title;
  const tone = T.C[unit.tone] ?? T.C.blue;
  const positions = useMemo(() => Array.from({ length: total }, (_, i) => POINTS[i % POINTS.length]), [total]);
  const track = useMemo(() => projector ? projector.projectTrail(positions, STEP, FIRST_Y) : trackFor(positions), [positions, projector]);
  const pilot = !typeName && unit.uId === 'u2';
  useEffect(() => {
    if (!pilot || !projector || T.appearance === 'contrast') return undefined;
    return attachTrailCamera(trackRef.current, projector.createTrailCamera(positions, STEP, FIRST_Y));
  }, [pilot, positions, projector, T.appearance]);

  const unitHeader = <UnitFieldGuideHeader T={T} onOpen={onGuide} unitId={unit.uId} title={unitLabel}
    headingId={heading} progress={[done, total]} onTopics={onTopics} fallbackIdentity={typeName ? chapters[0]?.identity : undefined} />;
  return (
    <section className="kelvin-path-unit" aria-labelledby={heading} style={{ '--trail-accent': unit.tone === 'blue' ? 'var(--kelvin-icon-blue-trail)' : tone.hex }}>
      {!paged && unitHeader}
      <div ref={trackRef} className="kelvin-trail-track" data-spatial={projector ? 'perspective' : 'flat'}>
        {!paged && <svg aria-hidden="true" focusable="false" preserveAspectRatio="none" viewBox={`0 0 100 ${total * STEP}`}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".04" />
              <stop offset=".19" stopColor="currentColor" stopOpacity=".19" />
              <stop offset=".81" stopColor="currentColor" stopOpacity=".19" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".04" />
            </linearGradient>
            {pilot && <radialGradient id={light} data-camera-light cx="50%" cy="0%" rx="53%" r="42%">
              <stop stopColor="var(--kelvin-ink)" stopOpacity=".78" />
              <stop offset=".58" stopColor="currentColor" stopOpacity=".61" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".17" />
            </radialGradient>}
          </defs>
          {pilot && <g className="kelvin-trail-camera">
            <path data-camera-ribbon fill={`url(#${light})`} />
            <path data-camera-gleam stroke={`url(#${light})`} strokeWidth="1.2" />
          </g>}
          <g className="kelvin-trail-static">
          <path d={track} className="kelvin-trail-contact" strokeWidth="18" />
          <path d={track} stroke={`url(#${gradient})`} strokeWidth="14" />
          <path d={track} stroke="currentColor" strokeOpacity=".32" strokeWidth="1.5" />
          </g>
        </svg>}
        <ol>
          {chapters.map((chapter, index) => {
            const state = lessonStatus(mastery[chapter.id], nowMs);
            const applied = Boolean(mastery[chapter.id]?.appliedAt);
            const done = state === 'remembered' || applied || Boolean(typeName && state === 'finished');
            const current = missionId === chapter.id;
            const identity = done ? 'lessonRemembered' : state === 'practice' ? 'lessonReview' : chapterIdentity(chapter);
            const label = chapterLabel(chapter, human ? labels : undefined);
            const status = state === 'remembered' ? 'Remembered' : applied ? (chapter.id === 'ch2' ? 'Clue found' : 'Solved a new case')
              : state === 'practice' ? 'Practice again' : state === 'finished' ? 'Finished' : current ? 'Up next' : '';
            if (paged) {
              const action = typeName ? 'Open lesson' : 'Preview lesson';
              const quietPreview = chapter.id === resumePreviewId && !current;
              const reverse = (chapter.num - (typeName ? 1 : 2)) % 2 !== 0;
              return <li key={chapter.id} id={checkpointId(chapter.id)} className="kelvin-path-story kelvin-path-canvas-copy"
                data-path-stop={chapter.id} data-resume-preview={quietPreview || undefined} data-pattern={reverse ? 'right' : 'left'}>
                <StoryRibbon reverse={reverse} />
                <header className="kelvin-path-story-top kelvin-story-copy">
                  {quietPreview ? <span className="kelvin-path-preview-orb" aria-hidden="true">
                    <IdentityOrb T={T} identity={identity} compact className="kelvin-path-preview-orb__full" />
                    <IdentityOrb T={T} identity={identity} compact quiet className="kelvin-path-preview-orb__quiet" />
                  </span> : <IdentityOrb T={T} identity={identity} compact featured={current && !done} />}
                  <div className="min-w-0">
                    <h3 className="kelvin-type-title kelvin-path-story-title">{label}</h3>
                    <p className={`kelvin-type-small ${T.sub}`}>{typeName ? `${typeName} · Lesson ${chapter.num}` : `Chapter ${chapter.num}`}</p>
                  </div>
                </header>
                {index === 0 && unitHeader}
                <div className="kelvin-path-story-content kelvin-story-reading">
                  <PathChapterArt T={T} chapter={chapter} type={Boolean(typeName)} />
                  {status && <span id={gradient + chapter.id} className={`kelvin-type-caption ${T.sub}`}>{status}</span>}
                  <button type="button" data-path-lesson aria-label={`${typeName ? `${typeName} lesson` : 'Chapter'} ${chapter.num}: ${label} · ${action}`}
                    aria-haspopup="dialog" aria-current={current ? 'step' : undefined}
                    aria-describedby={status ? gradient + chapter.id : undefined} onClick={event => onChapter(chapter, event.currentTarget)}
                    className={`kelvin-path-story-action kelvin-story-action kelvin-choice-press kelvin-type-label kelvin-canvas-control kelvin-glass-clear kelvin-path-lesson-glass`}>
                    {action} <NavigationGlyph direction="next" size={15} />
                  </button>
                </div>
              </li>;
            }
            return (
              <li key={chapter.id} id={checkpointId(chapter.id)} className="kelvin-trail-stop" style={{ '--trail-x': positions[index] + '%' }} data-side={index % 2 === 0 ? 'left' : 'right'}>
                <button type="button" data-path-lesson aria-label={`${typeName ? `${typeName} lesson` : 'Chapter'} ${chapter.num}: ${label}`}
                  aria-haspopup="dialog" aria-current={current ? 'step' : undefined}
                  aria-describedby={status ? gradient + chapter.id : undefined} onClick={event => onChapter(chapter, event.currentTarget)}>
                  <span className="kelvin-trail-waypoint" aria-hidden="true">
                    <IdentityOrb T={T} identity={identity} featured={current && !done && state !== 'practice'} quiet={!current && !done && state !== 'practice'} className="kelvin-trail-face" />
                  </span>
                  <span className="kelvin-trail-caption">
                    <span className="kelvin-trail-title kelvin-type-label"><span>{label}</span>{current && <NavigationGlyph direction="disclosure" size={13} />}</span>
                    {status && <span id={gradient + chapter.id} className={`block kelvin-type-small ${T.sub}`}>{status}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default function PathTrail(props) {
  const nav = useRef(null);
  const [projector, setProjector] = useState(null);
  useEffect(() => props.paged ? attachPathSwipe(nav.current) : attachTrailSettle(nav.current), [props.paged]);
  useEffect(() => props.paged ? undefined : attachTrailSpotlight(nav.current), [props.paged]);
  useEffect(() => {
    const root = nav.current;
    if (!root || props.paged) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let live = true;
    let load;
    const start = () => {
      if (motion.matches) {
        load?.disconnect();
        setProjector(null);
        return;
      }
      const project = () => {
        load?.disconnect();
        import('./trailProjection.js').then(projection => {
          if (live && !motion.matches) setProjector(projection);
        }).catch(() => {}); // The offline trail uses the same waypoints.
      };
      if (typeof IntersectionObserver === 'undefined') return;
      load = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) project(); }, { rootMargin: '420px 0px' });
      load.observe(root);

    };
    start();
    motion.addEventListener?.('change', start);
    return () => { live = false; motion.removeEventListener?.('change', start); load?.disconnect(); };
  }, [props.paged]);
  return (
    <nav ref={nav} aria-label={`${props.typeName ?? 'Core'} lesson trail`} className="kelvin-path-trail" data-type-trail={props.typeName ? true : undefined} data-paged={props.paged || undefined}>
      {props.units.map(unit => <PathUnit key={unit.uId} {...props} unit={unit} projector={props.paged ? null : projector} />)}
      <p className="kelvin-path-finish kelvin-type-caption"><Flag size={15} aria-hidden="true" /> {`End of ${props.typeName ?? 'Core'} trail`}</p>
    </nav>
  );
}
