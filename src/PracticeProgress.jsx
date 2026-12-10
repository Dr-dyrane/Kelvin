export default function PracticeProgress({ label, value, total }) {
  return <div className="kelvin-progress-track" role="progressbar" aria-label={label}
    aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}>
    <span className="kelvin-progress-fill" style={{ '--kelvin-progress': `${100 * value / total}%` }} />
  </div>;
}
