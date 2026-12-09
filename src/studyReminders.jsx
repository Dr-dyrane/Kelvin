import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { IdentityOrb } from './StudyIdentity.jsx';
import { useStore } from './appHooks.js';
import { DEFAULT_REMINDERS, REMINDERS_KEY, validateReminderPlan } from './reminderPlan.js';

const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
// The private code is remembered only while this page is running.
let verifiedTestCode = '';
let nextTestAt = 0;
const PILOT_COOLDOWN = 20000;
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const capsule = 'kelvin-choice-press kelvin-type-label min-h-[44px] min-w-0 rounded-full px-4 py-2';
const glass = 'kelvin-glass-clear kelvin-canvas-control';
const pilotPattern = /^[a-zA-Z0-9_-]{22}$/;
const api = async (body, manual = false) => {
  const response = await fetch(manual ? '/api/reminders?manual=1' : '/api/reminders', { method:'POST', headers:{ 'Content-Type':'application/json' },
    body:JSON.stringify(body), cache:'no-store' });
  if (manual && response.status === 401) throw new Error('That test code wasn’t accepted. Check it and try again.');
  if (manual && response.status === 503) throw new Error('This test window has closed.');
  if (!response.ok) throw new Error('Kelvin couldn’t reach the reminder service. Try again when you’re online.');
  return response.json();
};
const availableOnDevice = () => typeof Notification !== 'undefined' && 'serviceWorker' in navigator && typeof PushManager !== 'undefined';
function installationToken() {
  return [...crypto.getRandomValues(new Uint8Array(32))].map(n => n.toString(16).padStart(2,'0')).join('');
}
function keyBytes(value) {
  const base = (value + '='.repeat((4-value.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/');
  return Uint8Array.from(atob(base), c => c.charCodeAt(0));
}

function timeLabel(value) {
  if (!/^\d{2}:\d{2}$/.test(value)) return 'Choose time';
  const [hour, minute] = value.split(':').map(Number);
  return new Intl.DateTimeFormat(undefined, { hour:'numeric', minute:'2-digit', timeZone:'UTC' })
    .format(Date.UTC(2000, 0, 1, hour, minute));
}

function ReminderHeading({ T, title, children }) {
  return <div className="kelvin-identity-fact kelvin-reminder-heading">
    <IdentityOrb T={T} identity="reminders" compact />
    <div className="min-w-0">
      <h3 className="kelvin-type-row-title">{title}</h3>
      {children && <p className={`kelvin-type-caption mt-0.5 ${T.sub}`}>{children}</p>}
    </div>
  </div>;
}

function ReminderTimeRow({ T, id, label, value, onChange }) {
  return <label className="kelvin-identity-fact kelvin-native-field kelvin-reminder-time">
    <IdentityOrb T={T} identity={id === 'time' ? 'reminderTime' : 'quietHours'} compact />
    <span aria-hidden="true" className="kelvin-identity-row-label kelvin-type-row-title">{label}</span>
    <span aria-hidden="true" className={`kelvin-type-caption kelvin-reminder-value ${T.sub}`}>{timeLabel(value)}</span>
    <ChevronRight size={14} className={`shrink-0 ${T.muted}`} aria-hidden="true" />
    <input type="time" step="900" aria-label={label} value={value} onChange={e=>onChange(e.target.value)} />
  </label>;
}

function ScheduleSettings({ T, draft, setDraft, plan, saved, busy, registration, enable }) {
  const pattern = [...new Set(draft.days)].sort((a,b)=>a-b).join(',');
  const when = pattern === '1,2,3,4,5' ? 'Weekdays' : pattern === '0,1,2,3,4,5,6' ? 'Every day' : draft.days.map(day=>days[day]).join(', ');
  return <section className="min-w-0 space-y-3" aria-label="Review schedule">
    <ReminderHeading T={T} title="Study reminders">{when}, only when a review is ready.</ReminderHeading>
    <div className="kelvin-identity-group kelvin-sheet-directory">
      <ReminderTimeRow T={T} id="time" label="Reminder time" value={draft.time} onChange={value=>setDraft({ ...draft,time:value })} />
    </div>
    {!plan && <p className={`kelvin-type-caption px-1 ${T.sub}`}>Pick a quarter-hour between {timeLabel(draft.quietEnd)} and {timeLabel(draft.quietStart)}.</p>}
    <button type="button" disabled={!plan || !registration || busy} className={`${capsule} kelvin-reminder-action w-full ${T.primary}`}
      onClick={enable}>{saved.enabled ? 'Save reminder time' : 'Turn on reminders'}</button>
  </section>;
}

export function useStudyReminders(target, dueAt) {
  const [saved,setSaved] = useStore(REMINDERS_KEY, { ...DEFAULT_REMINDERS, token:null, enabled:false });
  const zone = browserZone();
  useEffect(() => {
    if (!saved.enabled || !saved.token || !availableOnDevice() || Notification.permission !== 'granted') return;
    const sync = async () => {
      if (!navigator.onLine) return;
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        const subscription = await registration?.pushManager.getSubscription();
        const plan = validateReminderPlan({ ...saved, zone });
        if (subscription && plan) await api({ token:saved.token, plan, target, dueAt, subscription:subscription.toJSON() });
      } catch { /* Keep offline study working; retry when it reconnects. */ }
    };
    sync();
    window.addEventListener('online',sync);
    return () => window.removeEventListener('online',sync);
  }, [saved,zone,target,dueAt]);
  return { saved, setSaved, target, dueAt, zone };
}

export default function StudyReminders({ T, reminders }) {
  const { saved, setSaved, target, dueAt, zone } = reminders;
  const [draft,setDraft] = useState(() => ({ days:saved.days, time:saved.time, quietStart:saved.quietStart, quietEnd:saved.quietEnd }));
  const [ready,setReady] = useState(null);
  const [registration,setRegistration] = useState(null);
  const [busy,setBusy] = useState(false);
  const [status,setStatus] = useState('');
  const [pilotCode,setPilotCode] = useState('');
  const [testUnlocked,setTestUnlocked] = useState(Boolean(verifiedTestCode));
  const [pilotWait,setPilotWait] = useState(() => Date.now() < nextTestAt);
  const [pilotDevice,setPilotDevice] = useStore('kelvin_manual_push_device_v1',false);
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const needsInstall = appleMobile && !installed;
  const permission = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
  const plan = validateReminderPlan({ ...draft, zone });

  useEffect(() => {
    let mounted=true;
    fetch('/api/reminders',{cache:'no-store'}).then(res=>res.json()).then(config=>{if(mounted)setReady(config);})
      .catch(()=>{if(mounted)setReady({available:false});});
    navigator.serviceWorker?.ready.then(value=>{if(mounted)setRegistration(value);}).catch(()=>{});
    return () => {mounted=false;};
  }, []);

  useEffect(() => {
    if (!pilotWait) return undefined;
    const timer = setTimeout(() => setPilotWait(false), Math.max(0, nextTestAt - Date.now()));
    return () => clearTimeout(timer);
  }, [pilotWait]);

  async function enable() {
    if (!plan || !registration || !ready?.key || busy) return;
    setBusy(true);setStatus('');
    let subscription;
    let created=false;
    try {
      // Invoke the permission prompt directly from the button gesture.
      const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (permission !== 'granted') {setStatus('Notifications are off. You can still review inside Kelvin.');return;}
      subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:keyBytes(ready.key) });
        created=true;
      }
      const token=saved.token??installationToken();
      await api({ token, plan, target, dueAt, subscription:subscription.toJSON() });
      setSaved({ ...draft, token, enabled:true });
      setPilotDevice(false);
      setStatus('Review reminders are on for this device.');
    } catch (err) {
      if (created) await subscription?.unsubscribe().catch(()=>{});
      setStatus(err?.message || 'Couldn’t enable reminders.');
    } finally {setBusy(false);}
  }
  async function sendTest(event) {
    event.preventDefault();
    const code = (testUnlocked ? verifiedTestCode : pilotCode).trim();
    if (!pilotPattern.test(code) || !registration || !ready?.manual || busy || Date.now() < nextTestAt) return;
    setBusy(true); setStatus('');
    let subscription, created = false;
    try {
      const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus('Notifications are off. You can still review inside Kelvin.');
        return;
      }
      subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:keyBytes(ready.key) });
        created = true;
      }
      const result = await api({ code, subscription:subscription.toJSON() }, true);
      if (!result.accepted) throw new Error('Kelvin couldn’t start the test.');
      if (created && !saved.enabled) setPilotDevice(true);
      verifiedTestCode = code; nextTestAt = Date.now() + PILOT_COOLDOWN; setTestUnlocked(true); setPilotCode(''); setPilotWait(true);
      setStatus(`Test requested. Return to the Home Screen now. It should arrive in about ${result.delaySeconds} seconds.`);
    } catch (err) {
      if (created) await subscription?.unsubscribe().catch(()=>{});
      if (testUnlocked) { verifiedTestCode = ''; setTestUnlocked(false); }
      setStatus(err?.message || 'Couldn’t send the test.');
    } finally {setBusy(false);}
  }

  async function disconnectTest() {
    setBusy(true); setStatus('');
    try {
      const subscription = await registration?.pushManager.getSubscription();
      await subscription?.unsubscribe();
      setPilotDevice(false);
      verifiedTestCode = ''; nextTestAt = 0; setTestUnlocked(false); setPilotWait(false);
      setStatus('This device is disconnected from the notification test.');
    } catch {setStatus('Couldn’t disconnect the test. You can turn notifications off in device Settings.');}
    finally {setBusy(false);}
  }

  async function disable() {
    setBusy(true);setStatus('');
    try {
      const subscription=await registration?.pushManager.getSubscription();
      await subscription?.unsubscribe();
      // On-device unsubscribe stops delivery even if Kelvin is offline.
      if (saved.token && navigator.onLine) await api({ token:saved.token, disable:true }).catch(()=>{});
      setSaved({ ...draft, token:null, enabled:false });
      setStatus('Review reminders are off for this device.');
    } catch {setStatus('Couldn’t turn reminders off here. You can disable them in device Settings.');}
    finally {setBusy(false);}
  }

  const canNotify = !needsInstall && availableOnDevice() && permission !== 'denied';
  const showTest = Boolean(ready?.manual && canNotify);
  const showSchedule = Boolean(ready?.available && canNotify);
  const deviceNote = needsInstall ? 'Add Kelvin to your Home Screen, then open it there to receive notifications.'
    : permission === 'denied' ? 'Allow Kelvin notifications in your device’s Settings.'
    : !availableOnDevice() ? 'Notifications aren’t available in this browser.' : '';
  const message = <div role="status" className={`kelvin-type-caption px-2 ${T.sub}`}>{status}</div>;
  return <div className="min-w-0 space-y-3">
    {showTest && <form onSubmit={sendTest} className="kelvin-reminder-pilot kelvin-sheet-directory min-w-0 space-y-2">
      <ReminderHeading T={T} title="Test a notification">Send one alert to this device.</ReminderHeading>
      {!testUnlocked && <label className="block min-w-0 kelvin-type-label">Test code
        <input type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={22}
          placeholder="Paste your test code" className={`kelvin-reminder-code kelvin-study-field rounded-full px-3 ${glass}`}
          value={pilotCode} onChange={event=>setPilotCode(event.target.value)} />
      </label>}
      <button type="submit" disabled={!registration || busy || pilotWait || (!testUnlocked && !pilotPattern.test(pilotCode.trim()))}
        className={`${capsule} kelvin-reminder-action w-full ${T.primary}`}>{busy ? 'Requesting test…' : pilotWait ? 'Test requested' : 'Send test notification'}</button>
      {message}
    </form>}
    {deviceNote && <section className="kelvin-identity-group kelvin-sheet-directory">
      <ReminderHeading T={T} title={needsInstall ? 'Open from your Home Screen' : 'Notifications are off'}>{deviceNote}</ReminderHeading>
    </section>}
    {showSchedule ? <ScheduleSettings {...{ T, draft, setDraft, plan, saved, busy, registration, enable }} />
      : ready?.available !== true && <section className="kelvin-identity-group kelvin-sheet-directory">
        <ReminderHeading T={T} title={ready ? 'Scheduled reminders are off' : 'Checking reminders…'}>
          {ready ? 'Due reviews still show in My Study.' : undefined}
        </ReminderHeading>
      </section>}
    {saved.enabled && <button type="button" disabled={busy} className={`${capsule} w-full ${glass}`} onClick={disable}>Turn reminders off</button>}
    {pilotDevice && !saved.enabled && <button type="button" disabled={busy || !registration} className={`${capsule} w-full ${glass}`} onClick={disconnectTest}>Disconnect test device</button>}
    {!showTest && message}
  </div>;
}
