import { IdentityRow } from './StudyIdentity.jsx';

export default function UniversalPath({ T, journey, label, actionRef, onOpen, onSelect }) {
  return <>
    <section aria-label="Universal study" className={`space-y-3 rounded-[26px] p-4 ${T.canvasCard}`}>
      <div className="flex min-w-0 items-baseline flex-wrap justify-between gap-1">
        <h1 className="kelvin-type-title">Universal</h1>
        <span className={`kelvin-type-caption tabular-nums ${T.sub}`}>
          {journey.finished}/{journey.total} finished
        </span>
      </div>
      <button type="button" ref={actionRef} onClick={onOpen} aria-haspopup="dialog"
        className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 kelvin-type-label ${T.primary}`}>
        {label}
      </button>
    </section>
    <nav aria-label="Universal study tracks">
      <ul className="kelvin-identity-group">
        {journey.courses.map(({ id, name, label: detail, identity, finished, total }) => <li key={id}>
          <IdentityRow T={T} identity={identity} compact title={name} detail={detail}
            value={`${finished}/${total}`} label={`View ${name} trail, ${finished} of ${total} finished`}
            onClick={() => onSelect(id)} />
        </li>)}
      </ul>
    </nav>
  </>;
}
