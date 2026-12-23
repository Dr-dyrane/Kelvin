import TargetedReview from './TargetedReview.jsx';
import ExamReadiness from './ExamReadiness.jsx';
import { canVibrate } from './practiceFeedback.js';
import PracticeProgress from './PracticeProgress.jsx';
import { PRACTICE_TARGET } from './dailyPractice.js';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, UserRound, X } from 'lucide-react';
import StudyReminders from './studyReminders.jsx';
import OfflineAudioSettings from './OfflineAudioSettings.jsx';
import KelvinGuide from './KelvinGuide.jsx';
import useStudyViewport from './useStudyViewport.js';
import ChoiceSheet from './ChoiceSheet.jsx';
import { NavigationGlyph, SheetHeader } from './SheetNavigation.jsx';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
import { GlassSelection, PhasePane, StudyBlockHeading, StudySection } from './learningUI.jsx';
import { inspectStudyBackup, makeStudyBackup, resetStudyProgress, restoreStudyBackup } from './studyHubData.js';

export const HUB_NAV = [
  ['study', 'My Study', 'profile'],
  ['guide', 'Kelvin Guide', 'kelvinCoach'],
  ['saved', 'Saved', 'saved'],
  ['serviceCall', 'Service Call', 'shopNotes'],
  ['settings', 'Settings', 'settings'],
];
const layout = 'kelvin-type-label kelvin-choice-press flex min-h-11 min-w-0 items-center gap-2 rounded-2xl px-3 py-2 text-left';
const input = 'kelvin-study-field block min-h-11 w-full min-w-0 rounded-xl px-3 py-2';

export function HubNavigation({ T, current, onChoose, themeMode }) {
  return <>
    <nav aria-label="Personal study" className="kelvin-identity-group kelvin-sheet-directory">
      {HUB_NAV.map(([id, title, identity]) => <IdentityRow key={id} T={T} identity={identity}
        title={title} actionId={id} currentPage={current === id} className={current === id ? T.chipOn : ''} compact
        onClick={event => onChoose(id, event)} />)}
      {themeMode && <AppearanceRow T={T} themeMode={themeMode} open={event => onChoose('appearance', event)} />}
    </nav>
    <footer className={`px-2 pt-4 pb-1 text-center kelvin-type-small ${T.muted}`} aria-label="About Kelvin">
      <p className="tabular-nums">
        <span>Kelvin</span>{' · '}<span className="whitespace-nowrap">Made by dyrane</span>{' · '}
        <span className="whitespace-nowrap">Version {__KELVIN_RELEASE__}</span>
      </p>
    </footer>
  </>;
}

const displayModes = [['light', 'Light'], ['dark', 'Dark']];

function AppearanceRow({ T, themeMode, open }) {
  const mode = themeMode === 'tinted' ? 'High contrast' : themeMode === 'auto' ? 'Device' : themeMode === 'light' ? 'Light' : 'Dark';
  return <IdentityRow T={T} identity="appearance" title="Appearance" valueNote={mode}
    label="Appearance" actionId="appearance" describeValue compact onClick={open} />;
}

function StudySwitch({ T, identity, label, checked, change }) {
  return <button type="button" role="switch" aria-checked={checked} onClick={change}
    className={`kelvin-appearance-switch kelvin-type-label kelvin-choice-press ${identity ? 'kelvin-identity-fact' : ''}`}>
    {identity && <IdentityOrb T={T} identity={identity} compact quiet />}
    <span className={identity ? 'kelvin-identity-row-label' : undefined}>{label}</span><span aria-hidden="true" className="kelvin-switch-track"><span /></span>
  </button>;
}

function ModeThumbnail({ mode }) {
  return <span aria-hidden="true" className="kelvin-mode-thumbnail" data-preview={mode}>
    <span className="kelvin-preview-top"><span /><span /></span>
    <span className="kelvin-preview-card"><span /><span /><i /></span>
    <span className="kelvin-preview-dock"><i /><i /><i /><i /></span>
  </span>;
}

function AppearanceSettings({ T, themeMode, baseMode, sysDark, changeBase, toggleContrast, onFeedback }) {
  const effective = baseMode === 'auto' ? sysDark ? 'dark' : 'light' : baseMode;
  const contrast = themeMode === 'tinted';
  return <div className="kelvin-study-flow">
    <StudySection T={T} className="kelvin-appearance-card" aria-label="Light or Dark">
      <StudyBlockHeading T={T} identity="appearance" compact quiet heading="h3" title="Theme" />
      <div className="kelvin-appearance-previews kelvin-glass-switch" role="group" aria-label="Choose Light or Dark"
        style={{ '--kelvin-switch-index': effective === 'dark' ? 1 : 0, '--kelvin-switch-count': 2, '--kelvin-switch-inset': '.25rem' }}>
        <GlassSelection />
        {displayModes.map(([mode,label]) => <button type="button" key={mode} aria-pressed={effective === mode}
          className="kelvin-mode-option kelvin-glass-button kelvin-type-label kelvin-choice-press" onClick={() => { if (baseMode !== mode) { onFeedback?.(); changeBase(mode); } }}>
          <ModeThumbnail mode={mode} /><span>{label}</span>
          <span className="kelvin-mode-check" aria-hidden="true">{effective === mode && <Check size={13} strokeWidth={2.5} />}</span>
        </button>)}
      </div>
      <StudySwitch label="Match device appearance" checked={baseMode === 'auto'}
        change={() => { onFeedback?.(); changeBase(baseMode === 'auto' ? effective : 'auto'); }} />
    </StudySection>
    <StudySection T={T} className="kelvin-appearance-card" aria-label="Display accessibility">
      <StudyBlockHeading T={T} identity="safety" compact quiet heading="h3" title="Accessibility">
        <p className={`kelvin-type-caption ${T.sub}`}>High contrast uses Kelvin’s dark high-contrast palette.</p>
      </StudyBlockHeading>
      <StudySwitch label="High contrast" checked={contrast} change={() => { onFeedback?.(); toggleContrast(); }} />
    </StudySection>
  </div>;
}

export function ProfileOrb({ name, ...props }) {
  const initials = name?.trim().split(/\s+/u).slice(0,2)
    .map(word => Array.from(word)[0]).join('').toLocaleUpperCase();
  return <button type="button" aria-label="Study menu" aria-haspopup="dialog"
    className="kelvin-profile-orb kelvin-header-target kelvin-motion-touch" {...props}>
    {initials ? <span aria-hidden="true">{initials}</span> : <UserRound size={25} strokeWidth={1.65} aria-hidden="true" />}
  </button>;
}

function readableDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return '';
  const date = new Date(value + 'T12:00:00Z');
  return Number.isNaN(+date) ? '' : new Intl.DateTimeFormat(undefined, {
    month:'short', day:'numeric', year:'numeric', timeZone:'UTC',
  }).format(date);
}

function ExamDateField({ value, onChange, T }) {
  const dateField = useRef(null);
  const date = readableDate(value);
  return <div className="space-y-1">
    <p className="kelvin-type-label">Exam date <span className={T.sub}>(optional)</span></p>
    <div className="kelvin-exam-date-group">
      <label className="kelvin-exam-date kelvin-native-field min-w-0">
        <span aria-hidden="true" className={`flex min-w-0 items-center gap-2 kelvin-type-callout ${date ? '' : T.sub}`}>
          <CalendarDays size={17} className="shrink-0" /><span className="min-w-0 flex-1">{date || 'Set a date'}</span>
          <NavigationGlyph direction="picker" size={15} />
        </span>
        <input ref={dateField} type="date" aria-label="Exam date (optional)" value={date ? value : ''} onChange={event => onChange(event.target.value)} />
      </label>
      {date && <button type="button" className={`kelvin-exam-date-clear kelvin-choice-press grid shrink-0 place-items-center rounded-full ${T.chip}`}
        aria-label="Clear exam date" onClick={() => { onChange(''); dateField.current?.focus({ preventScroll: true }); }}><X size={16} aria-hidden="true" /></button>}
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

function MyStudy({ T, profile, tracks, review, targetReview, onTargetReview, primaryLabel, savedCount, onContinue, onReview, onMemory, onMissed, onBadges, onSaved, onSettings, onProgress, onReadiness }) {
  const date = readableDate(profile.examDate);
  const finished = tracks.reduce((sum, track) => sum + track.done, 0);
  return <div className="kelvin-my-study">
    <section className="kelvin-my-study-next kelvin-study-flow" aria-label="Next study session">
      <StudyBlockHeading T={T} identity="chapter" compact quiet heading="h3"
        titleClass="kelvin-type-reading-title" title={profile.name ? `Study plan for ${profile.name}` : 'Next up'}>
        {date && <p className={`kelvin-type-caption ${T.sub}`}>Exam date: <time dateTime={profile.examDate}>{date}</time></p>}
      </StudyBlockHeading>
      {targetReview && <p className={`kelvin-type-callout wrap-anywhere ${T.sub}`}>{targetReview.item.title}</p>}
      <button type="button" className={`${layout} ${T.primary} w-full justify-center`}
        data-identity-action={targetReview ? 'targetedReview' : undefined} data-study-primary
        onClick={targetReview ? event => onTargetReview(targetReview, event) : onContinue}>{targetReview ? 'Review this topic' : primaryLabel}</button>
      {targetReview && <button type="button" className={`${layout} ${T.chip} w-full justify-center`} onClick={onContinue}>{primaryLabel}</button>}
    </section>
    {review.total > 0 && <section className="kelvin-identity-group" aria-label="Ready to review">
      {review.memory?.length > 0 && <IdentityRow T={T} identity="lessonReview" title="Memory checks" actionId="memoryChecks" value={review.memory.length} onClick={onMemory} />}
      {review.lessons.length > 0 && <IdentityRow T={T} identity="lessonReview" title="Lessons due" actionId="lessonsDue" value={review.lessons.length} onClick={onReview} />}
      {review.questions.length > 0 && <IdentityRow T={T} identity="lessonReview" title="Retry missed questions" actionId="missedQuestions" value={review.questions.length} onClick={onMissed} />}
    </section>}
    <nav className="kelvin-identity-group" aria-label="Study shortcuts">
      <IdentityRow T={T} identity="exam" title="Exam readiness" actionId="readiness" detail="Find topics to revisit" onClick={onReadiness} />
      <IdentityRow T={T} identity="chapter" title="Progress" actionId="progress" valueNote={`${finished} finished`} onClick={onProgress} />
      <IdentityRow T={T} identity="saved" title="Saved reels" value={savedCount || undefined} onClick={onSaved} />
      <IdentityRow T={T} identity="badge" title="Practice badges" onClick={onBadges} />
      <IdentityRow T={T} identity="settings" title="Settings" actionId="settings" onClick={onSettings} />
    </nav>
  </div>;
}

function StudyProgress({ T, tracks, best, scores, week }) {
  return <div className="kelvin-study-flow">
    <StudySection T={T} aria-label="Progress by section">
      <StudyBlockHeading T={T} identity="chapter" compact quiet heading="h3" title="Lessons finished" />
      <div className="space-y-2">
        {tracks.map(track => <TrackProgress key={track.id} {...track} T={T} />)}
      </div>
      {best > 0 && <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>Best Core practice test: {best}/25</p>}
    </StudySection>
    {week && <StudySection T={T} aria-label="Practice goal">
      <StudyBlockHeading T={T} identity="round" compact quiet heading="h3" title="Practice goal" />
      <div className="kelvin-study-track">
        <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>{week.count} of the last 7 days</p>
        <PracticeProgress label="Three-day practice goal" value={Math.min(week.count, PRACTICE_TARGET)} total={PRACTICE_TARGET} />
      </div>
    </StudySection>}
    {scores.length > 0 && <StudySection T={T} aria-label="Recent scores">
      <StudyBlockHeading T={T} identity="exam" compact quiet heading="h3" title="Recent scores" />
      <div className="space-y-2">{scores.slice(0,3).map(({kind,id,score,at}) => {
        const [label,total] = kind === 'quick' ? ['Quick Round',3] : kind === 'core' ? ['Core practice test',25] : ['Universal practice',100];
        return <div key={kind+id} className="flex justify-between gap-2 kelvin-type-caption">
          <span>{label} <span className={T.sub}>· {new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(at)}</span></span>
          <span className="tabular-nums">{score}/{total}</span>
        </div>;
      })}</div>
    </StudySection>}
  </div>;
}

function SettingsContent({ T, profile, setProfile, themeMode, muted, setMuted, openAppearance, openReminders, openBackup, openProgressSettings, openOfflineAudio }) {
  return <div className="kelvin-study-flow">
    <StudySection T={T} className="kelvin-study-profile" aria-label="Study profile">
      <StudyBlockHeading T={T} identity="profile" compact quiet heading="h3" title="Study profile" />
      <label className="block kelvin-type-label">Name <span className={T.sub}>(optional)</span>
        <input className={input} value={profile.name} maxLength={40} onChange={event => setProfile({ ...profile, name: event.target.value })} autoComplete="off" />
      </label>
      <ExamDateField T={T} value={profile.examDate} onChange={examDate => setProfile({ ...profile, examDate })} />
    </StudySection>
    <section className="kelvin-study-section kelvin-identity-group kelvin-sheet-directory" aria-label="Preferences">
      <AppearanceRow T={T} themeMode={themeMode} open={openAppearance} />
      <IdentityRow T={T} identity="reminders" title="Reminders" actionId="reminders" compact onClick={openReminders} />
      <IdentityRow T={T} identity="lessonReview" title="Study progress" actionId="progressSettings" compact onClick={openProgressSettings} />
      <IdentityRow T={T} identity="download" title="Study backup" actionId="backup" compact onClick={openBackup} />
      <IdentityRow T={T} identity="audio" title="Offline audio" actionId="offlineAudio" compact onClick={openOfflineAudio} />
      <StudySwitch T={T} identity="audio" label={canVibrate() ? "Sound and vibration" : "Sound"} checked={!muted} change={() => setMuted(!muted)} />
    </section>
  </div>;
}

function ProgressSettings({ T, onReplay, onReset }) {
  return <div className="kelvin-identity-group kelvin-sheet-directory">
    <IdentityRow T={T} identity="cycle" title="Replay first visit" detail="Restart the Basics walkthrough without changing progress." compact onClick={onReplay} />
    <IdentityRow T={T} identity="lessonReview" title="Reset study progress" actionId="resetProgress" detail="Start fresh on this device." compact onClick={onReset} />
  </div>;
}

function ResetProgress({ T, onCancel, onBackup }) {
  const [error, setError] = useState('');
  const busy = useRef(false);
  function confirm() {
    if (busy.current) return;
    busy.current = true;
    try { resetStudyProgress(localStorage); location.reload(); }
    catch { setError('Kelvin couldn’t finish the reset. Check that browser storage is available before trying again.'); busy.current = false; }
  }
  return <section className="min-w-0 space-y-3">
    <p className={`kelvin-type-body ${T.sub}`}>This clears lesson progress, practice scores, badges, and unfinished attempts on this device.</p>
    <p className={`kelvin-type-caption ${T.sub}`}>Your profile, saved Reels, appearance, sound, and reminder settings stay.</p>
    <div className="kelvin-identity-group kelvin-sheet-directory">
      <IdentityRow T={T} identity="download" title="Back up progress first" actionId="backup" compact onClick={onBackup} />
    </div>
    <button type="button" className={`${layout} ${T.C.red.solid} w-full justify-center rounded-full`} onClick={confirm}>Erase study progress</button>
    <button type="button" className={`${layout} ${T.chip} w-full justify-center rounded-full`} onClick={onCancel}>Keep my progress</button>
    {error && <p role="alert" className="kelvin-type-caption">{error}</p>}
  </section>;
}

function StudyBackup({ T, backup, setBackup }) {
  const upload = useRef(null);
  const actionHeading = useRef(null);
  const backupOptions = useRef(null);
  const [status, setStatus] = useState(null);
  const errorRef = useRef(null);
  const report = (message, error = false) => setStatus({ message, error });
  useEffect(() => {
    const error = status?.error && errorRef.current;
    const pane = error?.closest?.('[data-kelvin-sheet-scroll]');
    if (!error) return;
    error.focus({ preventScroll: true });
    if (pane) {
      const target = error.getBoundingClientRect(), frame = pane.getBoundingClientRect();
      if (target.top < frame.top || target.bottom > frame.bottom) {
        pane.scrollTop += target.top - frame.top - 8;
      }
    }
  }, [status]);
  const confirmed = useRef(false);
  useEffect(() => {
    if (backup) actionHeading.current?.focus({ preventScroll: true });
    else if (confirmed.current) {
      setStatus(null);
      backupOptions.current?.querySelector('[data-identity-action=choose-backup]')?.focus({ preventScroll: true });
    }
    confirmed.current = Boolean(backup);
  }, [backup]);
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([makeStudyBackup(localStorage)], { type: 'application/json' }));
      const link = Object.assign(document.createElement('a'), { href: url, download: 'kelvin-study-backup.json' });
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      report('Backup downloaded. Keep the file somewhere you can find it.');
    } catch { report('Kelvin couldn’t create a backup on this device.', true); }
  }
  async function preview(file) {
    if (!file) return;
    setBackup(null); setStatus(null);
    try {
      if (file.size > 350000) throw new Error('That file is too large to be a Kelvin backup.');
      const records = inspectStudyBackup(await file.text());
      if (upload.current?.isConnected) setBackup(records);
    } catch (error) { report(error.message, true); }
  }
  function apply() {
    try { restoreStudyBackup(localStorage, backup); location.reload(); }
    catch { report('Restore failed. Your previous data was kept where possible.', true); }
  }
  return <PhasePane phase={backup ? 'confirm' : 'options'} fadeOnly>
    <section className="min-w-0 space-y-3">
      {backup ? <>
        <h3 ref={actionHeading} tabIndex={-1} className="kelvin-type-title">Restore this backup?</h3>
        <p className={`kelvin-type-body ${T.sub}`}>This replaces matching progress and preferences on this device.</p>
        <button type="button" className={`${layout} ${T.primary} w-full justify-center`} onClick={apply}>Restore and reopen Kelvin</button>

      </> : <>
        <p className={`kelvin-type-caption px-2 ${T.sub}`}>Back up your progress before switching devices or clearing browser data.</p>
        <div ref={backupOptions} className="kelvin-identity-group kelvin-sheet-directory">
          <IdentityRow T={T} identity="download" title="Download backup" compact affordance={false} onClick={download} />
          <IdentityRow T={T} identity="restore" title="Choose a backup" actionId="choose-backup" compact onClick={() => upload.current?.click()} />
        </div>
      </>}
      <input ref={upload} type="file" hidden accept=".json,application/json" onChange={event => { preview(event.target.files?.[0]); event.target.value = ''; }} />
      {status?.error
        ? <p ref={errorRef} tabIndex={-1} role="alert" className={`kelvin-type-caption rounded-xl p-2 focus-visible:outline-2 ${T.C.red.soft}`}>{status.message}</p>
        : <p role="status" className="kelvin-type-caption">{status?.message}</p>}
    </section>
  </PhasePane>;
}


export function StudyHub({ T, page, wide, opener, returnTo, onClose, onChange, onBack, backLabel, onChoose, ...props }) {
  const body = useRef(null);
  const [guideThread, setGuideThread] = useState(false);
  const [guideComposer, setGuideComposer] = useState(null);
  const guideReset = useRef(null);
  const guideViewport = useStudyViewport(page === 'guide' && !wide);
  const [backup, setBackup] = useState(null);
  const [focusedReview, setFocusedReview] = useState(null);
  const returnByPage = useRef(new Map());
  const pendingReturn = useRef(null);
  const confirmingBackup = page === 'backup' && Boolean(backup);
  function enter(next, event, change = onChange) {
    const action = event?.currentTarget?.dataset.identityAction;
    const scroll = body.current?.closest('[data-kelvin-sheet-scroll]');
    if (action) returnByPage.current.set(next, { page, action, top: scroll?.scrollTop });
    else returnByPage.current.delete(next);
    change(next, event);
  }
  const back = confirmingBackup ? () => setBackup(null) : onBack ? () => {
    pendingReturn.current = returnByPage.current.get(page) ?? null;
    returnByPage.current.delete(page);
    onBack();
  } : undefined;
  const activeBackLabel = confirmingBackup ? 'Back to backup options' : backLabel;
  const titles = { menu: 'Study menu', study: 'My Study', targetedReview: 'Review topic', guide: 'Kelvin Guide', readiness: 'Exam readiness', reminders: 'Reminders',
    appearance: 'Appearance', offlineAudio: 'Offline audio', progress: 'Progress', progressSettings: 'Study progress', resetProgress: 'Reset study progress?', backup: 'Study backup' };
  const thread = page === 'guide' && guideThread;
  const sheetBack = thread ? () => guideReset.current?.() : back;
  const sheetBackLabel = thread ? 'Back to suggestions' : activeBackLabel;
  const title = titles[page] ?? 'Settings';
  useEffect(() => {
    const el = body.current;
    const external = returnTo?.current?.page === page ? returnTo.current : null;
    const origin = pendingReturn.current ?? external;
    pendingReturn.current = null;
    if (external) returnTo.current = null;
    const target = origin?.page === page
      ? Array.from(el?.querySelectorAll('[data-identity-action]') ?? []).find(row => row.dataset.identityAction === origin.action)
      : null;
    el?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, target ? origin.top ?? 0 : 0);
    if (target) target.focus();
    else if (origin?.fallbackToPrimary && el?.querySelector('[data-study-primary]')) {
      el.querySelector('[data-study-primary]').focus({ preventScroll: true });
    } else if (wide) el?.querySelector('h1')?.focus({ preventScroll: true });
    else el?.closest('dialog')?.querySelector('header h2')?.focus({ preventScroll: true });
  }, [page, wide, returnTo]);
  const content = <div ref={body} className="space-y-3 min-w-0">
    {wide && <SheetHeader title={title} heading="h1" onBack={sheetBack} backLabel={sheetBackLabel}
      onClose={onClose} closeLabel="Close study panel" />}
    <PhasePane phase={page} fadeOnly>
    {(page === 'guide' || props.showGuideHistory) && <div hidden={page !== 'guide'} className="min-w-0">
      <KelvinGuide T={T} visible={page === 'guide'} guideContext={props.guideContext} onAction={props.onGuideAction} sfx={props.sfx}
        resetRef={guideReset} onThreadChange={setGuideThread} composerTarget={guideComposer} />
    </div>}
    {page === 'menu' ? <HubNavigation T={T} onChoose={(next, event) => enter(next, event, onChoose)} themeMode={props.themeMode} /> :
      page === 'guide' ? null :
      page === 'study' ? <MyStudy T={T} {...props}
        onTargetReview={(target, event) => { setFocusedReview(target); props.onFeedback(); enter('targetedReview', event); }} onSettings={event => enter('settings', event)} onProgress={event => enter('progress', event)} onReadiness={event => enter('readiness', event)} /> :
      page === 'readiness' ? <ExamReadiness T={T} readiness={props.readiness} onAction={props.onReadinessAction} onExam={props.onReadinessExam} /> :
      page === 'targetedReview' && focusedReview ? <TargetedReview key={focusedReview.id} T={T} target={focusedReview}
        onAnswer={props.onTargetedAnswer} onMemoryAnswer={props.onMemoryAnswer} onDone={back} sfx={props.sfx} lens={props.lens} /> :
      page === 'settings' ? <SettingsContent T={T} {...props} openAppearance={event => enter('appearance', event)} openReminders={event => enter('reminders', event)} openBackup={event => enter('backup', event)} openProgressSettings={event => enter('progressSettings', event)} openOfflineAudio={event => enter('offlineAudio', event)} /> :
      page === 'offlineAudio' ? <OfflineAudioSettings T={T} /> :
      page === 'appearance' ? <AppearanceSettings T={T} {...props} /> :
      page === 'progress' ? <StudyProgress T={T} {...props} /> :
      page === 'progressSettings' ? <ProgressSettings T={T} onReplay={props.onReplayBasics} onReset={event => enter('resetProgress', event)} /> :
      page === 'resetProgress' ? <ResetProgress T={T} onCancel={back} onBackup={event => enter('backup', event)} /> :
      page === 'backup' ? <StudyBackup T={T} backup={backup} setBackup={setBackup} /> :
        <StudyReminders T={T} reminders={props.reminders} />}
    </PhasePane>
  </div>;
  const compact = ['menu', 'progressSettings', 'resetProgress'].includes(page);
  if (wide) return <main className="kelvin-study-hub mx-auto w-full max-w-xl min-w-0 space-y-3 p-5">{content}{thread && <div ref={setGuideComposer} className="sticky bottom-0 min-w-0 py-2" />}</main>;
  return <ChoiceSheet T={T} label={title} side="bottom" studyHeight={page === 'guide' ? thread : !compact} viewportStyle={guideViewport} footer={thread ? <div ref={setGuideComposer} /> : undefined} material={page === 'resetProgress' || page === 'targetedReview' ? undefined : 'clear'} className={page === 'guide' ? 'kelvin-guide-sheet' : page === 'menu' ? 'kelvin-study-menu' : compact ? 'kelvin-content-sheet' : ''} containPageScroll returnFocusRef={opener} onClose={onClose} onBack={sheetBack} backLabel={sheetBackLabel} onEscape={back}>{content}</ChoiceSheet>;
}
