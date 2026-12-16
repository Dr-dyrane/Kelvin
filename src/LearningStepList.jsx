import { IdentityRow } from './StudyIdentity.jsx';

// A directory of real destinations, not a progress indicator.
export default function LearningStepList({ T, label, steps, currentId, onSelect }) {
  return <ol className="kelvin-identity-group kelvin-sheet-directory kelvin-learning-directory" aria-label={label}>
    {steps.map(({ id, identity, title, detail, value, completed }) => <li key={id}>
      <IdentityRow T={T} identity={identity} title={title} detail={detail} value={value} stackValue={typeof value === 'string'} compact
        currentStep={id === currentId} completedStep={completed} onClick={() => onSelect(id)} />
    </li>)}
  </ol>;
}
