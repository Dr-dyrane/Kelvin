import { NavigationGlyph } from './SheetNavigation.jsx';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Flag } from 'lucide-react';
import { PathChapterArt } from './PathStart.jsx';
import { UnitFieldGuideHeader } from './UnitFieldGuide.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';
import { lessonStatus } from './lessonProgress.js';
import { attachTrailSpotlight } from './trailSpotlight.js';
import { attachTrailSettle } from './trailSettle.js';
import { attachTrailCamera } from './trailCameraMotion.js';

const POINTS = [22, 74, 31, 79];
const STEP = 88;
const FIRST_Y = 44;
const WAYPOINTS = [
  'chapter', 'equipment', 'question', 'exam', 'cycle', 'ptTable', 'pressure', 'vacuum',
  'ozone', 'safety', 'blend', 'storyOil', 'chapter', 'storyRecovery', 'vacuum', 'tank',
];

function trackFor(positions) {
  let path = `M ${positions[0]} 0 V ${FIRST_Y}`;
  for (let i = 1; i < positions.length; i += 1) {
    const from = positions[i - 1], to = positions[i], sign = Math.sign(to - from);
    const y = FIRST_Y + i * STEP;
    path += ` C ${from - sign * 12} ${y - 46}, ${to + sign * 13} ${y - 58}, ${to} ${y}`;
  }
  return path + ` V ${positions.length * STEP}`;
}

function PathUnit({ T, unit, human, labels, unitLabels, mastery, nowMs, missionId, onChapter, onGuide, onTopics, projector, typeName, paged }) {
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
            const identity = done ? 'lessonRemembered' : state === 'practice' ? 'lessonReview'
              : chapter.identity ?? WAYPOINTS[chapter.num - 1] ?? 'chapter';
            const label = human ? labels[chapter.num - 1] ?? chapter.label : chapter.label;
            const status = state === 'remembered' ? 'Remembered' : applied ? (chapter.id === 'ch2' ? 'Clue found' : 'Solved a new case')
              : state === 'practice' ? 'Practice again' : state === 'finished' ? 'Finished' : current ? 'Up next' : '';
            if (paged) return <li key={chapter.id} className={`kelvin-path-story kelvin-feature-card ${T.canvasCard}`}
              data-path-stop={chapter.id} data-pattern={index % 2 ? 'right' : 'left'}>
              <div className="kelvin-path-story-top">
                <IdentityOrb T={T} identity={identity} compact featured={current && !done} />
                <span className="kelvin-type-caption">{typeName ? `${typeName} · Lesson ${chapter.num}` : `Chapter ${chapter.num}`}</span>
              </div>
              {index === 0 && unitHeader}
              <button type="button" className="kelvin-path-story-content kelvin-choice-press"
                aria-label={`${typeName ? `${typeName} lesson` : 'Chapter'} ${chapter.num}: ${label}`}
                aria-haspopup="dialog" aria-current={current ? 'step' : undefined}
                aria-describedby={status ? gradient + chapter.id : undefined} onClick={event => onChapter(chapter, event.currentTarget)}>
                <PathChapterArt T={T} chapter={chapter} type={Boolean(typeName)} />
                <span className="kelvin-type-display kelvin-path-story-title">{label}</span>
                {status && <span id={gradient + chapter.id} className={`kelvin-type-caption ${T.sub}`}>{status}</span>}
                <span className={`kelvin-path-story-action kelvin-type-label ${T.chip}`}>
                  Open lesson <NavigationGlyph direction="next" size={15} />
                </span>
              </button>
            </li>;
            return (
              <li key={chapter.id} className="kelvin-trail-stop" style={{ '--trail-x': positions[index] + '%' }} data-side={index % 2 === 0 ? 'left' : 'right'}>
                <button type="button" aria-label={`${typeName ? `${typeName} lesson` : 'Chapter'} ${chapter.num}: ${label}`}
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
  useEffect(() => props.paged ? undefined : attachTrailSettle(nav.current), [props.paged]);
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
    <nav ref={nav} aria-label={`${props.typeName ?? 'Core'} lesson trail`} className="kelvin-path-trail" data-paged={props.paged || undefined}>
      {props.units.map(unit => <PathUnit key={unit.uId} {...props} unit={unit} projector={props.paged ? null : projector} />)}
      <p className="kelvin-path-finish kelvin-type-caption"><Flag size={15} aria-hidden="true" /> {`End of ${props.typeName ?? 'Core'} trail`}</p>
    </nav>
  );
}
