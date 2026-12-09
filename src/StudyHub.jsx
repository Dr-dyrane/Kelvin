import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, Bell, Bookmark, CalendarDays, Check, ChevronRight, CircleUserRound, Download, Sun, Settings, Upload, UserRound, X } from 'lucide-react';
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

const displayModes = [['light', 'Light'], ['dark', 'Dark']];

function AppearanceRow({ T, themeMode, open }) {
  const valueId = useId();
  const mode = themeMode === 'tinted' ? 'High contrast' : themeMode === 'auto' ? 'Device' : themeMode === 'light' ? 'Light' : 'Dark';
  return <button type="button" className={`${layout} w-full ${T.chip}`} onClick={open}
    aria-label="Appearance" aria-describedby={valueId}>
    <Sun size={17} className="shrink-0" aria-hidden="true" /><span className="flex-1 min-w-0 break-words">Appearance</span>
    <span id={valueId} className={`kelvin-type-caption break-words ${T.sub}`}>{mode}</span>
    <ChevronRight size={15} className="shrink-0" aria-hidden="true" />
  </button>;
}

function AppearanceSwitch({ label, checked, change }) {
  return <button type="button" role="switch" aria-checked={checked} onClick={change}
    className="kelvin-appearance-switch kelvin-type-label kelvin-choice-press">
    <span>{label}</span><span aria-hidden="true" className="kelvin-switch-track"><span /></span>
  </button>;
}

function ModeThumbnail({ mode }) {
  return <span aria-hidden="true" className="kelvin-mode-thumbnail" data-preview={mode}>
    <span className="kelvin-preview-top"><span /><span /></span>
    <span className="kelvin-preview-card"><span /><span /><i /></span>
    <span className="kelvin-preview-dock"><i /><i /><i /><i /></span>
  </span>;
}

function AppearanceSettings({ T, themeMode, baseMode, sysDark, changeBase, toggleContrast, goBack }) {
  const effective = baseMode === 'auto' ? sysDark ? 'dark' : 'light' : baseMode;
  const contrast = themeMode === 'tinted';
  return <>
    <button type="button" className={`${layout} ${T.chip}`} onClick={goBack}><ArrowLeft size={16} aria-hidden="true" />Back to Settings</button>
    <section className={`rounded-[24px] p-4 ${T.canvasCard}`} aria-label="Light or Dark">
      <div className="kelvin-appearance-previews" role="group" aria-label="Choose Light or Dark">
        {displayModes.map(([mode,label]) => <button type="button" key={mode} aria-pressed={effective === mode}
          className="kelvin-mode-option kelvin-type-label kelvin-choice-press" onClick={() => changeBase(mode)}>
          <ModeThumbnail mode={mode} /><span>{label}</span>
          <span className="kelvin-mode-check" aria-hidden="true">{effective === mode && <Check size={13} strokeWidth={2.5} />}</span>
        </button>)}
      </div>
      <AppearanceSwitch label="Match device appearance" checked={baseMode === 'auto'}
        change={() => changeBase(baseMode === 'auto' ? effective : 'auto')} />
    </section>
    <section className={`rounded-[24px] px-4 py-2 ${T.canvasCard}`} aria-label="Display accessibility">
      <AppearanceSwitch label="High contrast" checked={contrast} change={toggleContrast} />
      <p className={`kelvin-type-caption pb-2 ${T.sub}`}>Uses Kelvin’s dark high-contrast palette until you turn it off.</p>
    </section>
  </>;
}

export function ProfileOrb({ name, ...props }) {
  const initials = name?.trim().split(/\s+/u).slice(0,2)
    .map(word => Array.from(word)[0]).join('').toLocaleUpperCase();
  return <button type="button" aria-label="Study menu" aria-haspopup="dialog"
    className="kelvin-profile-orb kelvin-header-target kelvin-motion-touch" {...props}>
    {initials ? <span aria-hidden="true">{initials}</span> : <UserRound size={25} strokeWidth={1.65} aria-hidden="true" />}
  </button>;
}

export function StudyMenu({ T, opener, onClose, onChoose, themeMode }) {
  return <ChoiceSheet T={T} side="bottom" label="Study menu" className="kelvin-study-menu" returnFocusRef={opener} containPageScroll onClose={onClose}>
    <HubNavigation T={T} onChoose={onChoose} />
    <AppearanceRow T={T} themeMode={themeMode} open={event => onChoose('appearance', event)} />
  </ChoiceSheet>;
}

function readableDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return '';
  const date = new Date(value + 'T12:00:00Z');
  return Number.isNaN(+date) ? '' : new Intl.DateTimeFormat(undefined, {
    month:'short', day:'numeric', year:'numeric', timeZone:'UTC',
  }).format(date);
}

function ExamDateField({ value, onChange, T }) {
  const date = readableDate(value);
  return <div className="space-y-1">
    <p className="kelvin-type-label">Exam date <span className={T.sub}>(optional)</span></p>
    <div className="kelvin-exam-date-group">
      <label className="kelvin-exam-date min-w-0">
        <span aria-hidden="true" className={`flex min-w-0 items-center gap-2 kelvin-type-callout ${date ? '' : T.sub}`}>
          <CalendarDays size={17} className="shrink-0" /><span className="min-w-0 flex-1">{date || 'Set a date'}</span>
          <ChevronRight size={15} className="shrink-0" />
        </span>
        <input type="date" aria-label="Exam date (optional)" value={date ? value : ''} onChange={event => onChange(event.target.value)} />
      </label>
      {date && <button type="button" className={`kelvin-exam-date-clear kelvin-choice-press grid shrink-0 place-items-center rounded-full ${T.chip}`}
        aria-label="Clear exam date" onClick={() => onChange('')}><X size={16} aria-hidden="true" /></button>}
    </div>
  </div>;
}

function TrackProgress({ id, title, done, total, T }) {
  return <div className="kelvin-study-track">
    <div className="flex items-baseline justify-between gap-2 kelvin-type-caption"><span>{title}</span><span className={`tabular-nums ${T.sub}`}>{done}/{total}</span></div>
    <div className="kelvin-progress-track" data-track={id} role="progressbar" aria-label={title + ' progress'}
      aria-valuemin={0} aria-valuenow={done} aria-valuemax={total} aria-valuetext={`${done} of ${total} lessons`}>
      <span className="kelvin-progress-fill" style={{ '--kelvin-progress': `${total ? 100 * done / total : 0}%` }} />
    </div>
  </div>;
}

function MyStudy({ T, profile, tracks, best, scores, review, primaryLabel, savedCount, onContinue, onReview, onMissed, onBadges, onSaved, onSettings }) {
  const date = readableDate(profile.examDate);
  return <>
    <section className={`rounded-[24px] p-4 space-y-3 ${T.canvasCard}`}>
      <p className="kelvin-type-callout break-words">{profile.name ? `Your study plan, ${profile.name}` : 'Your study plan'}</p>
      {date && <p className={`kelvin-type-caption ${T.sub}`}>Exam date: <time dateTime={profile.examDate}>{date}</time></p>}
      <button type="button" className={`${layout} ${T.primary} w-full justify-center`} onClick={onContinue}>{primaryLabel}</button>
    </section>
    {review.total > 0 && <section className="kelvin-identity-group kelvin-sheet-directory" aria-label="Ready to review">
      {review.lessons.length > 0 && <IdentityRow T={T} identity="storyFocus" title="Lessons due" value={review.lessons.length} onClick={onReview} />}
      {review.questions.length > 0 && <IdentityRow T={T} identity="lessonReview" title="Retry missed questions" value={review.questions.length} onClick={onMissed} />}
    </section>}
    <section className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`} aria-label="Progress by section">
      <h3 className="kelvin-type-headline">Progress</h3>
      {tracks.map(track => <TrackProgress key={track.id} {...track} T={T} />)}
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

function SettingsContent({ T, profile, setProfile, themeMode, muted, setMuted, openAppearance, openReminders }) {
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
      <ExamDateField T={T} value={profile.examDate} onChange={examDate => setProfile({ ...profile, examDate })} />
    </section>
    <section className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`}>
      <AppearanceRow T={T} themeMode={themeMode} open={openAppearance} />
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
  const title = page === 'study' ? 'My Study' : page === 'reminders' ? 'Reminders' : page === 'appearance' ? 'Appearance' : 'Settings';
  useEffect(() => {
    const el = body.current;
    el?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
    if (wide) el?.querySelector('h1')?.focus({ preventScroll: true });
    else el?.closest('dialog')?.querySelector('header h2')?.focus({ preventScroll: true });
  }, [page, wide]);
  const content = <div ref={body} className="space-y-3 min-w-0">
    {wide && <header className="flex items-center justify-between gap-3">
      <h1 tabIndex={-1} className="kelvin-type-display">{title}</h1>
      <button type="button" className={`${layout} ${T.chip}`} onClick={onClose}>Back to study</button>
    </header>}
    {page === 'study' ? <MyStudy T={T} {...props} onSettings={() => onChange('settings')} /> :
      page === 'settings' ? <SettingsContent T={T} {...props} openAppearance={() => onChange('appearance')} openReminders={() => onChange('reminders')} /> :
      page === 'appearance' ? <AppearanceSettings T={T} {...props} goBack={() => onChange('settings')} /> :
        <><button type="button" className={`${layout} ${T.chip}`} onClick={() => onChange('settings')}><ArrowLeft size={16} aria-hidden="true" />Back to Settings</button>
        <StudyReminders T={T} reminders={props.reminders} /></>}
  </div>;
  if (wide) return <main className="kelvin-study-hub mx-auto w-full max-w-xl min-w-0 space-y-3 p-5">{content}</main>;
  return <ChoiceSheet T={T} label={title} side="bottom" studyHeight containPageScroll returnFocusRef={opener} onClose={onClose}>{content}</ChoiceSheet>;
}
