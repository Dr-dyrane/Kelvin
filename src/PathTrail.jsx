import { useId } from 'react';
import { BookOpen, Check, ChevronRight, Compass, RotateCcw } from 'lucide-react';
import { UnitFieldGuideLinks } from './UnitFieldGuide.jsx';
import { lessonStatus } from './lessonProgress.js';

const POINTS = [28, 72];
const STEP = 104;
const FIRST_Y = 44;

function trackFor(count) {
  let path = `M ${POINTS[0]} 0 V ${FIRST_Y}`;
  for (let index = 1; index < count; index += 1) {
    const from = POINTS[(index - 1) % POINTS.length];
    const to = POINTS[index % POINTS.length];
    const y = FIRST_Y + index * STEP;
    path += ` C ${from} ${y - 47}, ${to} ${y - 57}, ${to} ${y}`;
  }
  return path + ` V ${count * STEP}`;
}

function PathUnit({ T, unit, human, labels, unitLabels, mastery, nowMs, missionId, onChapter, onGuide }) {
  const heading = useId();
  const gradient = useId();
  const chapters = unit.chs;
  const total = chapters.length;
  const done = chapters.filter(chapter => mastery[chapter.id]?.ts).length;
  const unitLabel = human ? unitLabels[unit.uId] ?? unit.title : unit.title;
  const tone = T.C[unit.tone] ?? T.C.blue;
  const track = trackFor(total);

  return (
    <section className="kelvin-path-unit" aria-labelledby={heading} style={{ '--trail-accent': tone.hex }}>
      <header className={`kelvin-trail-header ${T.canvasCard}`}>
        <BookOpen size={17} aria-hidden="true" />
        <h2 id={heading} className="kelvin-type-label">{unitLabel}</h2>
        <span className={`kelvin-type-caption tabular-nums ${T.sub}`} aria-label={`${done} of ${total} finished`}>{done}/{total}</span>
      </header>
      {unit.uId === 'u2' && <UnitFieldGuideLinks T={T} onOpen={onGuide} />}
      <div className="kelvin-trail-track">
        <svg aria-hidden="true" focusable="false" preserveAspectRatio="none" viewBox={`0 0 100 ${total * STEP}`}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".04" />
              <stop offset=".19" stopColor="currentColor" stopOpacity=".28" />
              <stop offset=".81" stopColor="currentColor" stopOpacity=".28" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".04" />
            </linearGradient>
          </defs>
          <path d={track} stroke={`url(#${gradient})`} strokeWidth="15" />
          <path d={track} stroke="currentColor" strokeOpacity=".31" strokeWidth="1.5" strokeDasharray="2 6" />
        </svg>
        <ol>
          {chapters.map((chapter, index) => {
            const state = lessonStatus(mastery[chapter.id], nowMs);
            const applied = Boolean(mastery[chapter.id]?.appliedAt);
            const done = state === 'remembered' || applied;
            const current = missionId === chapter.id;
            const toneClass = done ? T.C.emerald.solid : state === 'practice' ? T.C.amber.solid : current ? tone.solid : T.card;
            const label = human ? labels[chapter.num - 1] ?? chapter.label : chapter.label;
            const status = state === 'remembered' ? 'Remembered' : applied ? (chapter.id === 'ch2' ? 'Clue found' : 'Applied')
              : state === 'practice' ? 'Practice again' : state === 'finished' ? 'Finished' : current ? 'Up next' : '';
            return (
              <li key={chapter.id} className="kelvin-trail-stop" data-side={index % 2 === 0 ? 'left' : 'right'}>
                <button type="button" aria-label={`Chapter ${chapter.num}: ${label}`}
                  aria-haspopup="dialog" aria-current={current ? 'step' : undefined}
                  aria-describedby={status ? gradient + chapter.id : undefined} onClick={event => onChapter(chapter, event.currentTarget)}>
                  <span className="kelvin-trail-waypoint" aria-hidden="true">
                    <span className={`kelvin-trail-face ${toneClass}`}>
                      {done ? <Check size={22} /> : state === 'practice' ? <RotateCcw size={20} /> : current ? <Compass size={23} /> : <span>{chapter.num}</span>}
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
  return (
    <nav aria-label="Core lesson trail" className="kelvin-path-trail">
      {props.units.map(unit => <PathUnit key={unit.uId} {...props} unit={unit} />)}
    </nav>
  );
}
