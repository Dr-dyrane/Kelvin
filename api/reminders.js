import { createHash, timingSafeEqual } from 'node:crypto';
import webpush from 'web-push';
import { nextReminderSlot, parseReviewTarget, validateReminderPlan } from '../src/reminderPlan.js';

const endpointHosts = new Set(['web.push.apple.com','fcm.googleapis.com','updates.push.services.mozilla.com','push.services.mozilla.com']);
const key = id => 'kelvin:reminder:v1:' + id;
const queue = 'kelvin:reminder:dispatch:v1';
const ttl = 90 * 24 * 60 * 60;
const live = () => Boolean(process.env.KELVIN_PUSH_PUBLIC_KEY && process.env.KELVIN_PUSH_PRIVATE_KEY && process.env.KELVIN_PUSH_CONTACT
  && process.env.KELVIN_REMINDER_DISPATCH_SECRET && process.env.KELVIN_KV_URL && process.env.KELVIN_KV_TOKEN && process.env.KELVIN_PUSH_ORIGIN);
function json(res, code, body) { res.setHeader('Cache-Control', 'no-store'); return res.status(code).json(body); }
async function redis(command) {
  const response = await fetch(process.env.KELVIN_KV_URL, { method: 'POST',
    headers: { Authorization: 'Bearer '+process.env.KELVIN_KV_TOKEN, 'Content-Type':'application/json' },
    body: JSON.stringify(command), signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('storage unavailable');
  const payload = await response.json();
  if (payload.error) throw new Error('storage unavailable');
  return payload.result;
}
const UPSERT = `
local old=redis.call('GET',KEYS[1])
local doc=cjson.decode(ARGV[1])
if old then doc.lastDay=cjson.decode(old).lastDay end
redis.call('SET',KEYS[1],cjson.encode(doc),'EX',ARGV[2])
if type(doc.slot)=='table' then redis.call('ZADD',KEYS[2],doc.slot.at,ARGV[3]) else redis.call('ZREM',KEYS[2],ARGV[3]) end
return 1
`;
const CLAIM = `
local raw=redis.call('GET',KEYS[1])
if not raw then redis.call('ZREM',KEYS[2],ARGV[1]); return nil end
local doc=cjson.decode(raw)
if type(doc.slot)~='table' or doc.slot.at>tonumber(ARGV[2]) then return nil end
redis.call('ZREM',KEYS[2],ARGV[1])
if doc.lastDay==doc.slot.day or tonumber(ARGV[2])-doc.slot.at>900000 then return nil end
doc.lastDay=doc.slot.day
doc.slot=nil
redis.call('SET',KEYS[1],cjson.encode(doc),'KEEPTTL')
return raw
`;
const REMOVE_MATCH = `
local raw=redis.call('GET',KEYS[1])
if raw and cjson.decode(raw).subscription.endpoint==ARGV[2] then redis.call('DEL',KEYS[1]); redis.call('ZREM',KEYS[2],ARGV[1]) end
return 1
`;
function subscription(input) {
  try {
    const url = new URL(input.endpoint);
    const keys = input.keys;
    if (input.endpoint.length > 2048 || url.protocol !== 'https:' || url.username || url.password || url.port || !endpointHosts.has(url.hostname)
      || !/^B[A-Za-z0-9_-]{86}$/.test(keys.p256dh) || !/^[A-Za-z0-9_-]{22}$/.test(keys.auth)) return null;
    return { endpoint: url.href, keys: { p256dh: keys.p256dh, auth: keys.auth } };
  } catch { return null; }
}
function sameSecret(a,b) {
  const digest = s => createHash('sha256').update(String(s ?? '')).digest();
  return timingSafeEqual(digest(a), digest(b));
}
async function dispatch(now) {
  const ids = await redis(['ZRANGEBYSCORE',queue,'-inf',now,'LIMIT',0,50]);
  const vapidDetails = { subject: process.env.KELVIN_PUSH_CONTACT, publicKey: process.env.KELVIN_PUSH_PUBLIC_KEY, privateKey: process.env.KELVIN_PUSH_PRIVATE_KEY };
  let sent = 0;
  for (let i=0;i<ids.length;i+=5) await Promise.all(ids.slice(i,i+5).map(async id => {
    const raw = await redis(['EVAL',CLAIM,2,key(id),queue,id,now]);
    if (!raw) return;
    const doc = JSON.parse(raw);
    const pushTo = subscription(doc.subscription);
    if (!pushTo || !parseReviewTarget(doc.target)) return;
    try {
      await webpush.sendNotification(pushTo, JSON.stringify({ target: doc.target }), { vapidDetails, TTL: 900, timeout: 3500 });
      sent++;
    } catch (error) {
      if (error.statusCode === 404 || error.statusCode === 410) await redis(['EVAL',REMOVE_MATCH,2,key(id),queue,id,pushTo.endpoint]);
    }
  }));
  return sent;
}

export default async function handler(req,res) {
  if (req.method === 'GET') return json(res,200,{ available: live(), key: live() ? process.env.KELVIN_PUSH_PUBLIC_KEY : null });
  if (req.method !== 'POST') return json(res,405,{ error:'Method not allowed' });
  if (!live()) return json(res,503,{ error:'Push service not enabled' });
  try {
    if (req.query?.dispatch === '1') {
      if (!sameSecret(req.headers.authorization,'Bearer '+process.env.KELVIN_REMINDER_DISPATCH_SECRET)) return json(res,401,{ error:'Unauthorized' });
      return json(res,200,{ sent: await dispatch(Date.now()) });
    }
    if (req.headers.origin !== process.env.KELVIN_PUSH_ORIGIN || !req.headers['content-type']?.startsWith('application/json')) return json(res,403,{ error:'Forbidden' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || !/^[a-f0-9]{64}$/.test(body.token)) return json(res,400,{ error:'Invalid reminder' });
    const id = createHash('sha256').update(body.token).digest('hex');
    if (body.disable) {
      await redis(['EVAL',"return redis.call('DEL',KEYS[1])+redis.call('ZREM',KEYS[2],ARGV[1])",2,key(id),queue,id]);
      return json(res,200,{ ok:true });
    }
    const plan = validateReminderPlan(body.plan), pushTo = subscription(body.subscription);
    const targetOk = body.target === null || parseReviewTarget(body.target);
    if (!plan || !pushTo || !targetOk || (body.target && (!Number.isSafeInteger(body.dueAt) || body.dueAt < 0))) return json(res,400,{ error:'Invalid reminder' });
    const now = Date.now();
    const slot = body.target && body.dueAt < now + 30*86400000
      ? nextReminderSlot(plan,Math.max(body.dueAt,now)) : null;
    await redis(['EVAL',UPSERT,2,key(id),queue,JSON.stringify({ subscription:pushTo, slot, target:body.target }),ttl,id]);
    return json(res,200,{ ok:true });
  } catch { return json(res,503,{ error:'Reminder service temporarily unavailable' }); }
}
