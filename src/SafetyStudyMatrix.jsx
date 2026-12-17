import { Flame, Minus } from 'lucide-react';

const columns = ['1', '2L', '2', '3'];
const groups = [['A', 'Lower toxicity'], ['B', 'Higher toxicity']];
const fire = ['No flame propagation', 'Lower burning velocity', 'Class 2 flammability', 'Higher flammability'];

export default function SafetyStudyMatrix({ code, onSelect, detailsId, theme }) {
  const secondary = theme?.sub ?? 'text-current';
  const inactive = theme?.chip ?? '';
  const selected = theme?.C.blue.solid ?? 'bg-[#005BB5] text-white';
  const level = columns.indexOf(code.slice(1));
  const FireIcon = level === 0 ? Minus : Flame;

  return <div role="group" aria-label="Refrigerant safety classes by flammability and toxicity"
    className="kelvin-safety-matrix min-w-0 space-y-1.5">
    {groups.map(([letter, toxicity]) => <div key={letter} role="group" aria-label={letter + ' · ' + toxicity} className="min-w-0">
      <p aria-hidden="true" className={'kelvin-type-caption mb-1 ' + secondary}>{letter} · {toxicity}</p>
      <div className="kelvin-safety-matrix-options grid gap-1.5">
        {columns.map((number, i) => {
          const value = letter + number;
          return <button key={value} type="button" aria-label={value} title={fire[i]} aria-pressed={code === value}
            aria-controls={detailsId} onClick={() => onSelect(value)}
            className={`kelvin-type-label kelvin-choice-press min-w-0 min-h-[44px] rounded-xl px-0 tabular-nums focus-visible:underline ${code === value ? selected : inactive}`}>{value}</button>;
        })}
      </div>
    </div>)}
    <p data-safety-flame-cue className={'kelvin-type-caption flex items-center gap-1.5 ' + secondary}>
      <FireIcon size={14} className="shrink-0" aria-hidden="true" /> <span>{code.slice(1)} · {fire[level]}</span>
    </p>
  </div>;
}
