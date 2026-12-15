import { NavigationGlyph } from './SheetNavigation.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';

export default function PathNotice({ T, identity, title, detail, onOpen, onDismiss, status = false }) {
  const copy = <span className="min-w-0">
    <span className="kelvin-type-label block wrap-anywhere">{title}</span>
    {detail && <span className={`kelvin-type-caption block wrap-anywhere ${T.sub}`}>{detail}</span>}
  </span>;
  return <div className="kelvin-path-notice kelvin-path-lesson-glass kelvin-glass-clear kelvin-canvas-control" data-path-notice>
    {onOpen ? <button type="button" aria-haspopup="dialog" onClick={onOpen}
      className="kelvin-path-notice-content kelvin-choice-press min-h-11 min-w-0 rounded-xl text-left">
      <IdentityOrb T={T} identity={identity} compact />{copy}
    </button> : <div role={status ? 'status' : undefined} className="kelvin-path-notice-content">
      <IdentityOrb T={T} identity={identity} compact />{copy}
    </div>}
    <button type="button" aria-label={`Dismiss ${title}`} onClick={onDismiss}
      className="kelvin-path-notice-close grid min-h-11 min-w-11 place-items-center rounded-full kelvin-choice-press">
      <NavigationGlyph direction="close" size={17} />
    </button>
  </div>;
}
