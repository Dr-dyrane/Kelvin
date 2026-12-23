import assert from 'node:assert/strict';
import test from 'node:test';
import {CASES,CALL_CONTEXT,COMPONENTS,HEALTHY,fresh,restore,transition,dayKey,dailyCase,canDiagnose,score,recordResult,restoreHistory} from '../src/serviceCall/model.js';
test('daily case is deterministic across each six-day cycle and independent of practice',()=>{
 const day='2026-12-22';assert.equal(dailyCase(day).id,dailyCase(day).id);const ids=[];for(let i=22;i<=27;i++)ids.push(dailyCase('2026-12-'+i).id);assert.equal(new Set(ids).size,6);
 assert.equal(dayKey(new Date(2026,11,22,23,59)),day);
});
for(const c of CASES)test(c.title+' requires independent evidence, repair and verification',()=>{
 const start=fresh('2026-12-22',c.id,'practice');
 assert.equal(transition(start,{type:'repair'}),start);
 assert.equal(transition(start,{type:'verify'}),start);
 assert.equal(transition(start,{type:'diagnose',id:c.id}),start);
 let g=transition(start,{type:'gauge'});g=transition(g,{type:'inspect',id:c.component});
 assert.equal(canDiagnose(g),false);g=transition(g,{type:'inspect',id:COMPONENTS.find(x=>x.id!==c.component).id});assert.ok(canDiagnose(g));
 const bad=transition(g,{type:'diagnose',id:CASES.find(x=>x.id!==c.id).id});assert.equal(bad.phase,'inspect');assert.equal(score(bad),85);assert.ok(bad.notice.includes(c.next));
 assert.equal(transition(bad,{type:'hint'}).hints,1);
 let r=transition(g,{type:'diagnose',id:c.id});assert.equal(r.phase,'repair');
 assert.equal(transition(r,{type:'verify'}),r);r=transition(r,{type:'repair'});assert.equal(r.phase,'verify');r=transition(r,{type:'verify'});assert.equal(r.phase,'done');assert.equal(score(r),100);
 assert.deepEqual(restore(r,'2026-12-22').phase,'done');assert.equal(recordResult([],r).length,0);
 assert.equal(transition(r,{type:'tick'}),r);assert.ok(c.ref.startsWith('https://'));assert.ok(c.readings[c.component]);assert.notDeepEqual(c.values,HEALTHY);
});
test('daily result replacement is bounded, best accuracy then time; storage cannot bypass inspection',()=>{
 const day='2026-12-22',c=dailyCase(day);let g=fresh(day);assert.equal(restore({...g,phase:'done'},day).phase,'inspect');assert.equal(restore(g,'2026-12-23').day,'2026-12-23');
 g=transition(g,{type:'gauge'});g=transition(g,{type:'inspect',id:c.component});g=transition(g,{type:'inspect',id:COMPONENTS.find(x=>x.id!==c.component).id});g=transition(g,{type:'diagnose',id:c.id});g=transition(g,{type:'repair'});g=transition(g,{type:'verify'});
 let h=recordResult([],g);assert.equal(h.length,1);assert.equal(h[0].score,100);assert.deepEqual(recordResult(h,{...g,seconds:10}),h);assert.deepEqual(recordResult(h,{...g,attempts:1}),h);assert.deepEqual(restoreHistory([...h,null,{day:'x',score:-1}]),h);
});

test('every service call has a unique fictional dispatch report and closing acknowledgment',()=>{
 assert.equal(Object.keys(CALL_CONTEXT).length,CASES.length);
 assert.equal(new Set(Object.values(CALL_CONTEXT).map(c=>c.ticket)).size,CASES.length);
 for(const c of CASES){const report=CALL_CONTEXT[c.id];assert.ok(report.location&&report.contact&&report.report&&report.close);assert.ok(!report.report.toLowerCase().includes(c.title.toLowerCase()));}
});
