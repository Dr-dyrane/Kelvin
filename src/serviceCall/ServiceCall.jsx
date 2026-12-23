import {useState,useEffect,useRef,useCallback} from 'react';
import {ArrowLeft,ArrowRight,Check,ChevronRight,Clock3,MapPin,Crosshair,Gauge,HelpCircle,RotateCcw,ScanLine,Snowflake,Volume2,VolumeX,Wrench} from 'lucide-react';
import Bench from './Bench.jsx';
import {CASES,CALL_CONTEXT,COMPONENTS,GAME_KEY,dayKey,dailyCase,fresh,restore,restoreHistory,transition,canDiagnose,score,recordResult,HEALTHY} from './model.js';
import './serviceCall.css';

function read(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
function time(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function playTone(enabled,success=false){if(!enabled)return;try{
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
 const ctx=new Audio();ctx.resume().catch(()=>{});
 const notes=success?[392,523.25,659.25]:[440];notes.forEach((f,i)=>{
 const v=ctx.createOscillator(),g=ctx.createGain();v.type='sine';v.frequency.value=f;v.connect(g);g.connect(ctx.destination);
 const t=ctx.currentTime+i*.075;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.16);v.start(t);v.stop(t+.18);});
 setTimeout(()=>ctx.close().catch(()=>{}),550);
 }catch{}}
function DiagnosisDialog({guess,setGuess,onClose,onConfirm}){
 const ref=useRef(null);
 useEffect(()=>{const d=ref.current;d.showModal();d.querySelector('button')?.focus();return()=>d.close();},[]);
 return <dialog ref={ref} className="sc-choice sc-choice-native" aria-label="Choose a diagnosis" onCancel={e=>{e.preventDefault();e.stopPropagation();onClose();}} onClick={e=>{if(e.target===ref.current)onClose();}}>
 <section onClick={e=>e.stopPropagation()}><div className="sc-sectionhead"><h2>What's the fault?</h2><button className="sc-icon" onClick={onClose} aria-label="Close diagnosis">×</button></div>
 <p>Choose the explanation supported by your readings and observations.</p>
 <div className="sc-options">{CASES.map(c=><button key={c.id} className={guess===c.id?'selected':''} aria-pressed={guess===c.id} onClick={()=>setGuess(c.id)}>{c.title}{guess===c.id&&<Check size={18}/>}</button>)}</div>
 <button className="sc-primary" disabled={!guess} onClick={onConfirm}>Confirm diagnosis <ArrowRight size={19}/></button>
 </section></dialog>;
}
function useMachineAudio(enabled,running){
 useEffect(()=>{
  if(!enabled||!running)return;
  let ctx,osc,g;
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx=new Audio();osc=ctx.createOscillator();g=ctx.createGain();osc.type='sine';osc.frequency.value=55;g.gain.value=.027;osc.connect(g);g.connect(ctx.destination);osc.start();ctx.resume().catch(()=>{});}catch{return;}
  const visibility=()=>{if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{});};document.addEventListener('visibilitychange',visibility);
  return()=>{document.removeEventListener('visibilitychange',visibility);try{osc.stop();ctx.close().catch(()=>{});}catch{}};
 },[enabled,running]);
}
function Meter({label,value,kind='low'}){
 const display=value===null?'—':value; const angle=value===null?-120:(Math.max(0,Math.min(100,value))/100*240-120);
 return <div className="sc-meter" data-kind={kind}><svg viewBox="0 0 108 72" aria-hidden="true">
 <path d="M 15 65 A 42 42 0 1 1 93 65" fill="none" stroke="#263c51" strokeWidth="6" strokeLinecap="round"/>
 <path d="M 40 20 A42 42 0 0 1 68 20" fill="none" stroke="#6bbfa9" strokeWidth="6" strokeLinecap="round"/>
 {Array.from({length:9},(_,i)=>{const a=(-120+i*30)*Math.PI/180;return <line key={i} x1={54+34*Math.sin(a)} y1={54-34*Math.cos(a)} x2={54+29*Math.sin(a)} y2={54-29*Math.cos(a)} stroke="#71849b" strokeWidth="1.4"/>;})}
 <g className="sc-needle" style={{transform:'rotate('+angle+'deg)',transformOrigin:'54px 54px',color:kind==='high'?'#ffc078':'#74d7ff'}}><path d="M54 57V23" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/><circle cx="54" cy="54" r="4" fill="currentColor"/></g></svg>
 <div className="sc-meter-value">{display}<small>{value===null?'': '/100'}</small></div><span>{label}</span><small>{value===null?'Not measured':value<35?'Low':value>65?'High':'Normal band'}</small></div>;
}
export default function ServiceCall({onClose}){
 const dialog=useRef(null),panel=useRef(null),initial=useRef(null);
 const [game,setGame]=useState(()=>restore(read(GAME_KEY)));
 const [history,setHistory]=useState(()=>restoreHistory(read(GAME_KEY+'_history')));
 const [started,setStarted]=useState(()=>{const raw=read(GAME_KEY);return Boolean(raw&&restore(raw).id===raw.id&&raw.day===dayKey());});
 const [selected,setSelected]=useState(null),[guess,setGuess]=useState(null),[sound,setSound]=useState(()=>read(GAME_KEY+'_sound')===true);
 const [sheet,setSheet]=useState(false);
 const [focusSerial,setFocusSerial]=useState(0);
 const diagnosisOpener=useRef(null),phaseHeading=useRef(null),fieldAction=useRef(null),lastPhase=useRef(null);
 const current=CASES.find(c=>c.id===game.id),fixed=['verify','done'].includes(game.phase),running=fixed||current.id!=='control';
 const ticket=CALL_CONTEXT[current.id];
 const live=game.gauges?fixed?HEALTHY:current.values:null;
 const activePhase=game.phase;
 useMachineAudio(sound,running&&started&&game.phase!=='done');
 useEffect(()=>{if(lastPhase.current&&lastPhase.current!==activePhase){if(activePhase==='repair'||activePhase==='verify'){fieldAction.current?.focus();if(activePhase==='repair'){setSelected(current.component);setFocusSerial(n=>n+1);}}else phaseHeading.current?.focus();}lastPhase.current=activePhase;},[activePhase]);
 function closeDiagnosis(){setSheet(false);setGuess(null);requestAnimationFrame(()=>diagnosisOpener.current?.focus({preventScroll:true}));}
 useEffect(()=>{dialog.current?.showModal();initial.current?.focus();return()=>dialog.current?.close();},[]);
 useEffect(()=>{if(started)save(GAME_KEY,game);if(game.finished){setHistory(old=>recordResult(old,game));}},[game,started]);
 useEffect(()=>{save(GAME_KEY+'_history',history);},[history]);
 useEffect(()=>{save(GAME_KEY+'_sound',sound);},[sound]);
 useEffect(()=>{if(!started||game.phase==='done')return;const timer=setInterval(()=>{if(!document.hidden)setGame(g=>transition(g,{type:'tick'}));},1000);return()=>clearInterval(timer);},[started,game.phase]);
 const action=useCallback((type,id)=>{setGame(g=>transition(g,{type,id}));playTone(sound,type==='verify');},[sound]);
 function inspect(id){setSelected(id);setFocusSerial(n=>n+1);if(activePhase==='inspect')action('inspect',id);}
 function restart(id,mode){setGame(fresh(dayKey(),id,mode));setSelected(null);setFocusSerial(n=>n+1);setGuess(null);setStarted(true);setSheet(false);panel.current?.scrollTo?.(0,0);}
 const today=history.find(x=>x.day===dayKey());
 const phaseName={inspect:'Diagnose',repair:'Repair',verify:'Verify',done:'Complete'}[game.phase];
 const start=()=>{setStarted(true);panel.current?.scrollTo?.(0,0);playTone(sound);};
 const close=()=>onClose();
 return <dialog ref={dialog} className="sc-dialog" aria-label="Kelvin Service Call" onCancel={e=>{if(e.target!==e.currentTarget)return;e.preventDefault();close();}}><div className="sc-shell" ref={panel}>
 <header className="sc-top">
 <button className="sc-icon" onClick={close} aria-label="Back to Kelvin" ref={initial}><ArrowLeft/></button>
 <div className="sc-brand"><span><Snowflake size={15}/> KELVIN<span className="sc-brand-slash"> / </span> FIELD LAB</span><strong>Service Call</strong></div>
 <button className="sc-icon" onClick={()=>setSound(s=>!s)} aria-label={sound?'Mute game sound':'Enable game sound'} aria-pressed={sound}>{sound?<Volume2/>:<VolumeX/>}</button>
 </header>
 <main className="sc-layout">
 <section className="sc-stage" aria-label="Virtual refrigeration bench">
 <div className="sc-stage-head"><div><span className="sc-location"><MapPin size={14}/>{ticket.location}</span><h1>{started?(fixed?'Cooling restored.':'Cold room 01'):'You’re on call.'}</h1><p>{started?(fixed?'Cabinet recovering · target 38°F':'Cabinet 48°F · target 38°F'):'Dispatch received · refrigeration service'}</p></div>
 {started&&<div className="sc-time"><Clock3 size={14}/><span>{time(game.seconds)}</span></div>}</div>
 <div className="sc-scene" data-phase={game.phase}><div className="sc-scene-tag"><span className="sc-led" data-good={fixed}/>{fixed?'ONLINE':running&&started?'RUNNING':'STANDBY'}</div>
 <Bench selected={selected} focusSerial={focusSerial} arriving={!started} onSelect={started?inspect:()=>{}} onConnect={started&&game.phase==='inspect'?()=>action('gauge'):undefined} readings={live} running={running&&started} healthy={fixed} fanStopped={current.id==='fan'} fault={started?current.id:null}/>
 <div className="sc-world-hud"><span className="sc-world-location">{started?(selected?COMPONENTS.find(c=>c.id===selected)?.name:'At the service bench'):'NORTH MARKET / 01'}</span>{started&&<button className="sc-icon sc-recenter" aria-label="Return to room view" onClick={()=>{setSelected(null);setFocusSerial(n=>n+1);}}><Crosshair size={20}/></button>}</div>
 <div className="sc-scene-caption"><span><i className="sc-low-dot"/> Low side</span><span><i className="sc-high-dot"/> High side</span><span className="sc-orbit">Drag to walk · tap equipment</span></div></div>
 {started&&live&&<div className="sc-world-readout" aria-label="Connected manifold readings"><span><i className="sc-low-dot"/> Suction <b>{live.low}<small>/100</small></b></span><span><i className="sc-high-dot"/> Discharge <b>{live.high}<small>/100</small></b></span></div>}
 {started&&selected&&<div className="sc-observation" role="status"><span className="sc-eyebrow">{COMPONENTS.find(c=>c.id===selected)?.name} · OBSERVATION</span><p>{fixed?'Simulated inspection after authorized repair: condition normal.':current.readings[selected]}</p></div>}
 {started&&<div className="sc-components" aria-label="Inspect a component">{COMPONENTS.map(c=><button key={c.id} aria-pressed={selected===c.id} className={selected===c.id?'selected':''} onClick={()=>inspect(c.id)}>{game.inspected.includes(c.id)?<Check size={14}/>:<ScanLine size={14}/>}<span>{c.name}</span></button>)}</div>}

 {started&&game.phase==='inspect'&&!game.gauges&&<button className="sc-tool sc-field-tool" onClick={()=>action('gauge')}><Gauge size={18}/> Connect virtual gauges <ChevronRight size={17}/></button>}
 {started&&game.phase==='repair'&&<div className="sc-service-action"><span className="sc-eyebrow">AUTHORIZED COMPONENT · {COMPONENTS.find(c=>c.id===current.component)?.name}</span><button className="sc-primary" ref={fieldAction} onClick={()=>{setSelected(current.component);setFocusSerial(n=>n+1);action('repair');}}><Wrench size={19}/>{current.fix}</button><p className="sc-small">Simulated correction only.</p></div>}
 {started&&game.phase==='verify'&&<div className="sc-service-action"><div className="sc-cooling"><Snowflake/><div><strong>38°F</strong><span>Target restored in the training model</span></div><Check size={22}/></div><button className="sc-primary" ref={fieldAction} onClick={()=>action('verify')}>Verify and finish <Check size={20}/></button></div>}
 <div className="sc-stage-footer"><span>Service location 01</span><span>First-person view</span></div>
 </section>
 <section className="sc-console" aria-label="Service console">
 {!started?<div className="sc-intro">
 <span className="sc-eyebrow">DISPATCH · {ticket.ticket}</span><h2>Cold room service call</h2>
 <div className="sc-radio"><span className="sc-radio-avatar">{ticket.contact[0]}</span><div><strong>{ticket.contact}</strong><p>“{ticket.report}”</p></div></div><p>Step up to the equipment, gather evidence, and restore cooling.</p>
 <div className="sc-start-stats"><div><strong>{CASES.length}</strong><span>Faults</span></div><div><strong>2–5 min</strong><span>One call</span></div><div><strong>{today?today.score+'/100':'Daily'}</strong><span>{today?'Today’s best':'Challenge'}</span></div></div>
 <button className="sc-primary" onClick={start}>Start service call <ArrowRight size={20}/></button>
 <p className="sc-small">A simulated trainer, not real service instructions. No timer penalty.</p>
 </div>:<>
 <div className="sc-progress" aria-label={'Current stage: '+phaseName}>{['Diagnose','Repair','Verify','Complete'].map((p,i)=><div key={p} data-current={p===phaseName} data-complete={i<['inspect','repair','verify','done'].indexOf(game.phase)}><i>{i<['inspect','repair','verify','done'].indexOf(game.phase)?<Check size={12}/>:i+1}</i><span>{p}</span></div>)}</div>
 {game.phase==='done'?<div className="sc-result">
 <div className="sc-result-mark"><Check size={30}/></div><span className="sc-eyebrow">CALL COMPLETE</span><h2 tabIndex={-1} ref={phaseHeading}>Good work, technician.</h2><div className="sc-score"><strong>{score(game)}</strong><span>/ 100</span></div><div className="sc-result-row"><span>Time <b>{time(game.seconds)}</b></span><span>Evidence <b>{game.inspected.length}/5</b></span><span>Attempts <b>{game.attempts+1}</b></span></div>
 <div className="sc-radio"><span className="sc-radio-avatar">{ticket.contact[0]}</span><div><strong>{ticket.contact}</strong><p>“{ticket.close}”</p></div></div><div className="sc-info"><strong>{current.title}</strong><p>{current.reason}</p><a href={current.ref} target="_blank" rel="noreferrer">Read the technical reference ↗</a></div>
 <button className="sc-primary" onClick={()=>restart(CASES[(CASES.findIndex(c=>c.id===game.id)+1)%CASES.length].id,'practice')}>Another fault <ArrowRight size={20}/></button>
 <button className="sc-secondary" onClick={()=>restart(dailyCase(dayKey()).id,'daily')}><RotateCcw size={17}/> Replay today's call</button>
 <button className="sc-secondary" onClick={close}>Return to Kelvin</button>
 </div>:<>
 <div className="sc-console-title"><span className="sc-eyebrow">WORK ORDER · {ticket.ticket}</span><h2 tabIndex={-1} ref={phaseHeading}>{game.phase==='inspect'?'Find the fault.':game.phase==='repair'?'Authorize the repair.':'Check the result.'}</h2><p>{game.phase==='inspect'?'Inspect the actual equipment or use the station controls. Gather evidence before making a diagnosis.':game.phase==='repair'?current.reason:'Compare the post-repair readings and confirm normal cooling.'}</p></div>
 {game.phase==='inspect'&&<details className="sc-dispatch"><summary>Dispatch report</summary><p>{ticket.contact}: “{ticket.report}”</p></details>}
 <div className="sc-instruments">
 <div className="sc-sectionhead"><div><Gauge size={17}/><strong>Instruments</strong></div><span>{game.gauges?'Connected':'Disconnected'}</span></div>
 <div className="sc-meters"><Meter label="Suction index" value={live?.low??null}/><Meter label="Discharge index" value={live?.high??null} kind="high"/></div>
 {live?<><div className="sc-readouts"><div><span>Superheat</span><b>{live.heat===null?'—':live.heat+'°F'}</b></div><div><span>Subcooling</span><b>{live.sub===null?'—':live.sub+'°F'}</b></div><div><span>Indoor airflow</span><b>{live.air}%</b></div><div><span>Outdoor airflow</span><b>{live.outdoorAir}%</b></div></div><p className="sc-small">{fixed?'Both pressure indices are back in the normal band.':current.clue} Teaching model; not service targets.</p></>:<p className="sc-small">Connect the manifold at the bench to get readings.</p>}
 </div>
 {game.phase==='inspect'&&<><div className="sc-evidence"><span><ScanLine size={17}/> Evidence collected</span><strong>{game.inspected.length}/5</strong><div className="sc-evidence-track"><i style={{width:game.inspected.length/5*100+'%'}}/></div></div>
 {game.notice&&<p className="sc-feedback" role="status">{game.notice}</p>}
 <button className="sc-primary" disabled={!canDiagnose(game)} ref={diagnosisOpener} onClick={()=>setSheet(true)}> {canDiagnose(game)?'Diagnose fault':'Inspect two components and connect gauges'} <ArrowRight size={19}/></button>
 <button className="sc-secondary" onClick={()=>action('hint')}><HelpCircle size={17}/> Give me a clue</button>
 </>}
 {game.phase==='repair'&&<><div className="sc-info"><span className="sc-eyebrow">CONFIRMED DIAGNOSIS</span><strong>{current.title}</strong></div><p className="sc-small">Perform the simulated correction at the equipment above.</p></>}
 {game.phase==='verify'&&<><p className="sc-small">Check the restored readings at the equipment before finishing.</p></>}
 </>}
 </>}
 </section></main>
 {sheet&&game.phase==='inspect'&&<DiagnosisDialog guess={guess} setGuess={setGuess} onClose={closeDiagnosis} onConfirm={()=>{action('diagnose',guess);closeDiagnosis();}}/>}
 </div></dialog>;
}
