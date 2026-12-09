import { useEffect, useState } from 'react';
import { useStore } from './appHooks.js';
import { DEFAULT_REMINDERS, REMINDERS_KEY, validateReminderPlan } from './reminderPlan.js';

const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const colorBox = 'kelvin-choice-press kelvin-type-label min-h-11 rounded-xl px-3 py-2';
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
  const [pilotAccepted,setPilotAccepted] = useState(false);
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
    const code = pilotCode.trim();
    if (!/^[a-zA-Z0-9_-]{22}$/.test(code) || !registration || !ready?.manual || busy || pilotAccepted) return;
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
      setPilotCode(''); setPilotAccepted(true);
      setStatus(`Test requested. Return to the Home Screen now. It should arrive in about ${result.delaySeconds} seconds.`);
    } catch (err) {
      if (created) await subscription?.unsubscribe().catch(()=>{});
      setStatus(err?.message || 'Couldn’t send the test.');
    } finally {setBusy(false);}
  }

  async function disconnectTest() {
    setBusy(true); setStatus('');
    try {
      const subscription = await registration?.pushManager.getSubscription();
      await subscription?.unsubscribe();
      setPilotDevice(false);
      setPilotAccepted(false);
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

  return <section className={`rounded-[24px] p-4 space-y-3 ${T.canvasCard}`}>
    <h3 className="kelvin-type-headline">Review reminders</h3>
    <p className={`kelvin-type-caption ${T.sub}`}>One nudge on a selected day when a review is ready. No scores or personal details on the Lock Screen.</p>
    {needsInstall && <p className={`kelvin-type-caption ${T.sub}`}>On iPhone or iPad, add Kelvin to your Home Screen and open it there to enable push.</p>}
    {permission === 'denied' && <p className={`kelvin-type-caption ${T.sub}`}>Notifications are blocked on this device. You can change this in device Settings.</p>}
    {ready?.available !== true && <p className={`kelvin-type-caption ${T.sub}`}>Scheduled reminders aren’t available right now. Due reviews still show in Kelvin.</p>}
    <fieldset className="space-y-2 min-w-0">
      <legend className="kelvin-type-label">Days</legend>
      <div className="flex flex-wrap gap-1">{days.map((day,i) => {
        const selected=draft.days.includes(i);
        return <button key={day} type="button" aria-pressed={selected} className={`${colorBox} ${selected ? T.chipOn : T.chip}`}
          onClick={()=>setDraft({ ...draft, days:selected ? draft.days.filter(x=>x!==i) : [...draft.days,i] })}>{day}</button>;
      })}</div>
    </fieldset>
    {[['time','Reminder time'],['quietStart','Quiet hours start'],['quietEnd','Quiet hours end']].map(([id,label]) => <label key={id} className="block kelvin-type-label">{label}
      <input type="time" step="900" className="kelvin-study-field min-h-11 w-full rounded-xl px-3" value={draft[id]}
        onChange={event=>setDraft({ ...draft,[id]:event.target.value })} /></label>)}
    <p className={`kelvin-type-caption ${T.sub}`}>{plan ? 'Times follow this device’s time zone.' : 'Choose a day and a quarter-hour time outside quiet hours.'}</p>
    {ready?.available && !needsInstall && availableOnDevice() && permission !== 'denied' && <button type="button" disabled={!plan || !registration || busy}
      className={`${colorBox} ${T.primary}`} onClick={enable}>{saved.enabled ? 'Save reminder settings' : 'Enable reminders'}</button>}
    {saved.enabled && <button type="button" disabled={busy} className={`${colorBox} ${T.chip}`} onClick={disable}>Turn reminders off</button>}
    {ready?.manual && !needsInstall && availableOnDevice() && permission !== 'denied' && <form onSubmit={sendTest} className="space-y-2 min-w-0">
      <h4 className="kelvin-type-label">Test a notification</h4>
      <p className={`kelvin-type-caption ${T.sub}`}>Send one test to this device. This doesn’t turn on scheduled reminders.</p>
      {!pilotAccepted && <>
        <label className="block kelvin-type-label">Test code<input type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={22}
          className="kelvin-study-field min-h-11 w-full min-w-0 rounded-xl px-3" value={pilotCode} onChange={event=>setPilotCode(event.target.value)} /></label>
        <button type="submit" disabled={!registration || busy || !/^[a-zA-Z0-9_-]{22}$/.test(pilotCode.trim())} className={`${colorBox} ${T.primary}`}>Send test notification</button>
      </>}
    </form>}
    {pilotDevice && !saved.enabled && <button type="button" disabled={busy || !registration} className={`${colorBox} ${T.chip}`} onClick={disconnectTest}>Disconnect test device</button>}
    {status && <p role="status" className="kelvin-type-caption">{status}</p>}
  </section>;
}
