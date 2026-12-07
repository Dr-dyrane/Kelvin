import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, RotateCcw } from 'lucide-react';
import { UnitFieldGuideHeader } from './UnitFieldGuide.jsx';
import { IdentityGlyph } from './StudyIdentity.jsx';
import { lessonStatus } from './lessonProgress.js';
import { attachTrailSettle } from './trailSettle.js';

const POINTS = [22, 74, 31, 79];
const STEP = 104;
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

function PathUnit({ T, unit, human, labels, unitLabels, mastery, nowMs, missionId, onChapter, onGuide, projector }) {
  const heading = useId();
  const gradient = useId();
  const chapters = unit.chs;
  const total = chapters.length;
  const done = chapters.filter(chapter => mastery[chapter.id]?.ts).length;
  const unitLabel = human ? unitLabels[unit.uId] ?? unit.title : unit.title;
  const tone = T.C[unit.tone] ?? T.C.blue;
  const positions = useMemo(() => Array.from({ length: total }, (_, i) => POINTS[i % POINTS.length]), [total]);
  const track = useMemo(() => projector ? projector(positions, STEP, FIRST_Y) : trackFor(positions), [positions, projector]);

  return (
    <section className="kelvin-path-unit" aria-labelledby={heading} style={{ '--trail-accent': tone.hex }}>
      <UnitFieldGuideHeader T={T} onOpen={onGuide} unitId={unit.uId} title={unitLabel}
        headingId={heading} progress={[done, total]} />
      <div className="kelvin-trail-track" data-spatial={projector ? 'perspective' : 'flat'}>
        <svg aria-hidden="true" focusable="false" preserveAspectRatio="none" viewBox={`0 0 100 ${total * STEP}`}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".04" />
              <stop offset=".19" stopColor="currentColor" stopOpacity=".28" />
              <stop offset=".81" stopColor="currentColor" stopOpacity=".28" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".04" />
            </linearGradient>
          </defs>
          <path d={track} className="kelvin-trail-contact" strokeWidth="18" />
          <path d={track} stroke={`url(#${gradient})`} strokeWidth="14" />
          <path d={track} stroke="currentColor" strokeOpacity=".31" strokeWidth="1.5" strokeDasharray="2 6" />
        </svg>
        <ol>
          {chapters.map((chapter, index) => {
            const state = lessonStatus(mastery[chapter.id], nowMs);
            const applied = Boolean(mastery[chapter.id]?.appliedAt);
            const done = state === 'remembered' || applied;
            const current = missionId === chapter.id;
            const toneClass = done ? T.C.emerald.solid : state === 'practice' ? T.C.amber.solid : current ? tone.solid : T.flatCard;
            const label = human ? labels[chapter.num - 1] ?? chapter.label : chapter.label;
            const status = state === 'remembered' ? 'Remembered' : applied ? (chapter.id === 'ch2' ? 'Clue found' : 'Solved a new case')
              : state === 'practice' ? 'Practice again' : state === 'finished' ? 'Finished' : current ? 'Up next' : '';
            return (
              <li key={chapter.id} className="kelvin-trail-stop" style={{ '--trail-x': positions[index] + '%' }} data-side={index % 2 === 0 ? 'left' : 'right'}>
                <button type="button" aria-label={`Chapter ${chapter.num}: ${label}`}
                  aria-haspopup="dialog" aria-current={current ? 'step' : undefined}
                  aria-describedby={status ? gradient + chapter.id : undefined} onClick={event => onChapter(chapter, event.currentTarget)}>
                  <span className="kelvin-trail-waypoint" aria-hidden="true">
                    <span className={`kelvin-trail-face ${toneClass}`}>
                      {done ? <Check size={23} /> : state === 'practice' ? <RotateCcw size={21} />
                        : <IdentityGlyph identity={WAYPOINTS[chapter.num - 1] ?? 'chapter'} size={23} strokeWidth={1.8} />}
                    </span>
                  </span>
                  <span className="kelvin-trail-caption">
                    <span className="kelvin-trail-title kelvin-type-label">{label}<ChevronRight aria-hidden="true" size={13} /></span>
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
  useEffect(() => attachTrailSettle(nav.current), []);
  useEffect(() => {
    const root = nav.current;
    if (!root) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let live = true;
    let load;
    let faces;
    const start = () => {
      if (motion.matches) {
        load?.disconnect();
        faces?.disconnect();
        setProjector(null);
        return;
      }
      const project = () => {
        load?.disconnect();
        import('./trailProjection.js').then(({ projectTrail }) => {
          if (live && !motion.matches) setProjector(() => projectTrail);
        }).catch(() => {}); // The offline trail uses the same waypoints.
      };
      if (typeof IntersectionObserver === 'undefined') return;
      load = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) project(); }, { rootMargin: '420px 0px' });
      load.observe(root);
      if (!CSS.supports('view-timeline-inset', '36%')) {
        faces = new IntersectionObserver(entries => entries.forEach(entry => {
          entry.target.toggleAttribute('data-trail-near', entry.isIntersecting);
        }), { rootMargin: '-24% 0px -28% 0px', threshold: .55 });
        root.querySelectorAll('.kelvin-trail-stop').forEach(stop => faces.observe(stop));
      }
    };
    start();
    motion.addEventListener?.('change', start);
    return () => { live = false; motion.removeEventListener?.('change', start); load?.disconnect(); faces?.disconnect(); };
  }, []);
  return (
    <nav ref={nav} aria-label="Core lesson trail" className="kelvin-path-trail">
      {props.units.map(unit => <PathUnit key={unit.uId} {...props} unit={unit} projector={projector} />)}
    </nav>
  );
}
