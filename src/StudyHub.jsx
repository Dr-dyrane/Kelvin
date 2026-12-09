import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, Bookmark, ChevronRight, CircleUserRound, Download, Settings, Upload } from 'lucide-react';
import StudyReminders from './studyReminders.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { inspectStudyBackup, makeStudyBackup, restoreStudyBackup } from './studyHubData.js';

export const HUB_NAV = [
  ['study', 'My Study', CircleUserRound],
  ['saved', 'Saved', Bookmark],
  ['settings', 'Settings', Settings],
];
const layout = 'kelvin-type-label kelvin-choice-press flex min-h-11 min-w-0 items-center gap-2 rounded-2xl px-3 py-2 text-left';
const input = 'kelvin-study-field block min-h-11 w-full min-w-0 rounded-xl px-3 py-2';

export function HubNavigation({ T, current, onChoose }) {
  return <nav aria-label="Personal study" className="grid gap-1">
    {HUB_NAV.map(([id, label, Icon]) =>
      <button type="button" key={id} className={`${layout} ${current === id ? T.chipOn : T.chip}`}
        aria-current={current === id ? 'page' : undefined} onClick={event => onChoose(id, event)}>
        <Icon size={17} className="shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1">{label}</span><ChevronRight size={14} className="shrink-0" aria-hidden="true" />
      </button>)}
  </nav>;
}

export function StudyDrawer({ T, opener, onClose, onChoose }) {
  return <ChoiceSheet T={T} side="drawer" label="Study menu" icon={CircleUserRound} returnFocusRef={opener} containPageScroll onClose={onClose}>
    <HubNavigation T={T} onChoose={onChoose} />
  </ChoiceSheet>;
}

function MyStudy({ T, profile, tracks, best, scores, review, primaryLabel, savedCount, onContinue, onReview, onMissed, onBadges, onSaved, onSettings }) {
  const date = profile.examDate;
  return <>
    <section className={`rounded-[24px] p-4 space-y-3 ${T.canvasCard}`}>
      <p className="kelvin-type-title break-words">{profile.name ? `Your study plan, ${profile.name}` : 'Your study plan'}</p>
      {date && <p className={`kelvin-type-caption ${T.sub}`}>Exam date: <time dateTime={date}>{date}</time></p>}
      <button type="button" className={`${layout} ${T.primary} w-full justify-center`} onClick={onContinue}>{primaryLabel}</button>
    </section>
    {review.total > 0 && <section className="kelvin-identity-group kelvin-sheet-directory" aria-label="Ready to review">
      {review.lessons.length > 0 && <IdentityRow T={T} identity="storyFocus" title="Lessons due" value={review.lessons.length} onClick={onReview} />}
      {review.questions.length > 0 && <IdentityRow T={T} identity="lessonReview" title="Retry missed questions" value={review.questions.length} onClick={onMissed} />}
    </section>}
    <section className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`} aria-label="Progress by section">
      <h3 className="kelvin-type-headline">Progress</h3>
      {tracks.map(({ id, title, done, total }) => <div className="kelvin-study-track" key={id}>
        <div className="flex items-baseline justify-between gap-2 kelvin-type-caption"><span>{title}</span><span className={`tabular-nums ${T.sub}`}>{done}/{total}</span></div>
        <progress className="block w-full" aria-label={title + ' progress'} max={total} value={done} />
      </div>)}
      {best > 0 && <p className={`kelvin-type-caption ${T.sub}`}>Best Core practice test: {best}/25</p>}
    </section>
    {scores.length > 0 && <section className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`}>
      <h3 className="kelvin-type-headline">Recent scores</h3>
      {scores.slice(0,3).map(({kind,id,score,at}) => {
        const [label,total] = kind === 'quick' ? ['Quick Round',3] : kind === 'core' ? ['Core practice test',25] : ['Universal practice',100];
        return <div key={kind+id} className="flex justify-between gap-2 kelvin-type-caption">
          <span>{label} <span className={T.sub}>· {new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(at)}</span></span>
          <span className="tabular-nums">{score}/{total}</span>
        </div>;
      })}
    </section>}
    <div className="kelvin-identity-group kelvin-sheet-directory">
      <IdentityRow T={T} identity="saved" title="Saved reels" value={savedCount || undefined} onClick={onSaved} />
      <IdentityRow T={T} identity="badge" title="Practice badges" onClick={onBadges} />
      <IdentityRow T={T} identity="tools" title="Settings" onClick={onSettings} />
    </div>
  </>;
}

function SettingsContent({ T, profile, setProfile, themeMode, setThemeMode, muted, setMuted, openReminders }) {
  const upload = useRef(null);
  const actionHeading = useRef(null);
  const [backup, setBackup] = useState(null);
  const [status, setStatus] = useState('');
  useEffect(() => { if (backup) actionHeading.current?.focus({ preventScroll: true }); }, [backup]);
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([makeStudyBackup(localStorage)], { type: 'application/json' }));
      const link = Object.assign(document.createElement('a'), { href: url, download: 'kelvin-study-backup.json' });
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setStatus('Backup downloaded. Keep the file somewhere you can find it.');
    } catch { setStatus('Kelvin couldn’t create a backup on this device.'); }
  }
  async function preview(file) {
    if (!file) return;
    setBackup(null); setStatus('');
    try {
      if (file.size > 350000) throw new Error('That file is too large to be a Kelvin backup.');
      setBackup(inspectStudyBackup(await file.text()));
    } catch (error) { setStatus(error.message); }
  }
  function apply() {
    try { restoreStudyBackup(localStorage, backup); location.reload(); }
    catch { setStatus('Restore failed. Your previous data was kept where possible.'); }
  }
  return <>
    <section className={`rounded-[24px] p-4 space-y-3 ${T.canvasCard}`}>
      <h3 className="kelvin-type-headline">Profile</h3>
      <label className="block kelvin-type-label">Name <span className={T.sub}>(optional)</span>
        <input className={input} value={profile.name} maxLength={40} onChange={event => setProfile({ ...profile, name: event.target.value })} autoComplete="off" />
      </label>
      <label className="block kelvin-type-label">Exam date <span className={T.sub}>(optional)</span>
        <input type="date" className={input} value={profile.examDate} onChange={event => setProfile({ ...profile, examDate: event.target.value })} />
      </label>
    </section>
    <section className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`}>
      <label className="block kelvin-type-label">Appearance
        <select className={input} value={themeMode} onChange={event => setThemeMode(event.target.value)}>
          <option value="auto">System</option><option value="light">Light</option><option value="dark">Dark</option><option value="tinted">High Contrast</option>
        </select>
      </label>
      <button type="button" role="switch" aria-checked={!muted} onClick={() => setMuted(!muted)} className={`${layout} w-full justify-between ${T.chip}`}>
        Sound <span aria-hidden="true">{muted ? 'Off' : 'On'}</span>
      </button>
    </section>
    <button type="button" className={`${layout} w-full ${T.chip}`} onClick={openReminders}><Bell size={17} aria-hidden="true" />Reminders<ChevronRight className="ml-auto shrink-0" size={15} aria-hidden="true" /></button>
    <section className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`}>
      <h3 className="kelvin-type-headline">Study backup</h3>
      <p className={`kelvin-type-caption ${T.sub}`}>Progress is saved on this device. Take a backup before switching phones or clearing browser data.</p>
      <button type="button" className={`${layout} w-full ${T.chip}`} onClick={download}><Download size={17} aria-hidden="true" />Download backup</button>
      <button type="button" className={`${layout} w-full ${T.chip}`} onClick={() => upload.current?.click()}><Upload size={17} aria-hidden="true" />Choose a backup</button>
      <input ref={upload} type="file" hidden accept=".json,application/json" onChange={event => { preview(event.target.files?.[0]); event.target.value = ''; }} />
      {backup && <div className={`rounded-2xl p-3 space-y-2 ${T.well}`}>
        <h4 ref={actionHeading} tabIndex={-1} className="kelvin-type-label">Restore this backup?</h4>
        <p className="kelvin-type-caption">The saved progress and preferences in this file will replace the matching records on this device.</p>
        <button type="button" className={`${layout} ${T.primary}`} onClick={apply}>Restore and reopen Kelvin</button>
        <button type="button" className={`${layout} ${T.chip}`} onClick={() => setBackup(null)}>Cancel</button>
      </div>}
      {status && <p role="status" className="kelvin-type-caption">{status}</p>}
    </section>
  </>;
}

export function StudyHub({ T, page, wide, opener, onClose, onChange, ...props }) {
  const body = useRef(null);
  const title = page === 'study' ? 'My Study' : page === 'reminders' ? 'Reminders' : 'Settings';
  useEffect(() => {
    const el = body.current;
    el?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
    if (wide) el?.querySelector('h1')?.focus({ preventScroll: true });
  }, [page, wide]);
  const content = <div ref={body} className="space-y-3 min-w-0">
    {wide && <header className="flex items-center justify-between gap-3">
      <h1 tabIndex={-1} className="kelvin-type-display">{title}</h1>
      <button type="button" className={`${layout} ${T.chip}`} onClick={onClose}>Back to study</button>
    </header>}
    {page === 'study' ? <MyStudy T={T} {...props} onSettings={() => onChange('settings')} /> :
      page === 'settings' ? <SettingsContent T={T} {...props} openReminders={() => onChange('reminders')} /> :
        <><button type="button" className={`${layout} ${T.chip}`} onClick={() => onChange('settings')}><ArrowLeft size={16} aria-hidden="true" />Back to Settings</button>
        <StudyReminders T={T} reminders={props.reminders} /></>}
  </div>;
  if (wide) return <main className="kelvin-study-hub mx-auto w-full max-w-xl min-w-0 space-y-3 p-5">{content}</main>;
  return <ChoiceSheet T={T} label={title} side="bottom" studyHeight containPageScroll returnFocusRef={opener} onClose={onClose}>{content}</ChoiceSheet>;
}
