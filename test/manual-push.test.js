import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createReminderHandler } from '../api/reminders.js';

test('manual sends are opt-in, time-bounded, origin checked, fixed, and independent of scheduled setup', async t => {
  const start = Date.parse('2026-12-01T00:00:00Z');
  const env = {
    KELVIN_PUSH_PUBLIC_KEY:'public', KELVIN_PUSH_PRIVATE_KEY:'private',
    KELVIN_PUSH_CONTACT:'https://escoepa.vercel.app', KELVIN_PUSH_ORIGIN:'https://escoepa.vercel.app',
    KELVIN_PUSH_PILOT_CODE:'a'.repeat(22), KELVIN_PUSH_PILOT_UNTIL:'2026-12-01T01:00:00Z',
    KELVIN_KV_URL:undefined, KELVIN_KV_TOKEN:undefined, KELVIN_REMINDER_DISPATCH_SECRET:undefined,
  };
  const original = Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
  function apply(values) { for (const [key,value] of Object.entries(values)) value === undefined ? delete process.env[key] : process.env[key] = value; }
  apply(env); t.after(()=>apply(original));
  let now = start, delay, job;
  const sent = [];
  const h = createReminderHandler({ defer:p=>{job=p;}, sleep:async n=>{delay=n;}, push:async (...args)=>sent.push(args), now:()=>now });
  const body = { code:env.KELVIN_PUSH_PILOT_CODE, subscription:{endpoint:'https://web.push.apple.com/fixture',keys:{p256dh:'B'+'a'.repeat(86),auth:'a'.repeat(22)}} };
  const headers = { origin:env.KELVIN_PUSH_ORIGIN, 'content-type':'application/json' };
  async function req(method, query={}, data=body, over={}) {
    const res = {setHeader:(k,v)=>{assert.equal(k,'Cache-Control');assert.equal(v,'no-store');},status(n){this.code=n;return this;},json(value){this.body=value;return this;}};
    await h({method,query,headers:{...headers,...over},body:data},res);
    return [res.code,res.body];
  }
  assert.deepEqual(await req('GET'),[200,{available:false,manual:true,key:'public'}]);
  assert.equal((await req('POST',{dispatch:'1'}))[0],503);
  const q={manual:'1'};
  assert.equal((await req('POST',q,{...body,code:'b'.repeat(22)}))[0],401);
  assert.equal((await req('POST',q,body,{origin:'https://example.com'}))[0],403);
  assert.equal((await req('POST',q,{...body,subscription:{...body.subscription,endpoint:'https://example.com'}}))[0],400);
  assert.equal(job,undefined);
  assert.deepEqual(await req('POST',q,{...body,target:'injected'}),[202,{accepted:true,delaySeconds:12}]);
  assert.equal(delay,12000); await job;
  assert.equal(sent.length,1);
  assert.equal(sent[0][0].endpoint,body.subscription.endpoint);
  assert.deepEqual(JSON.parse(sent[0][1]),{kind:'pilot'});
  now += 3600000;
  assert.deepEqual(await req('GET'),[200,{available:false,key:null}]);
  assert.equal((await req('POST',q))[0],503);
});

test('worker shows a distinct test alert and routes its click to My Study', async () => {
  const handlers={}, notifications=[], routed=[];
  const self = {
    location:{origin:'https://escoepa.vercel.app'},
    addEventListener:(event,fn)=>{handlers[event]=fn;},
    registration:{showNotification:(...args)=>{notifications.push(args);}},
    clients:{matchAll:async()=>[],openWindow:path=>{routed.push(path);}},
  };
  vm.runInNewContext(readFileSync(new URL('../public/sw.js',import.meta.url),'utf8'),{self,Set,URL,Response});
  handlers.push({data:{json:()=>({kind:'pilot',target:'not-used'})},waitUntil:()=>{}});
  assert.equal(notifications[0][1].body,'Your test notification arrived.');
  assert.equal(notifications[0][1].tag,'kelvin-push-test');
  let done;
  handlers.notificationclick({notification:{close:()=>{},data:notifications[0][1].data},waitUntil:p=>{done=p;}});
  await done;
  assert.deepEqual(routed,['/?review=study']);
  handlers.push({data:{json:()=>({target:'study'})},waitUntil:()=>{}});
  assert.equal(notifications[1][1].tag,'kelvin-study-review');
});
