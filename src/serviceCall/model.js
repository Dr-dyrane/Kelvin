export const GAME_KEY = 'kelvin_service_call_v1';
export const COMPONENTS = [
 {id:'evaporator',name:'Evaporator',role:'Absorbs cabinet heat'},
 {id:'compressor',name:'Compressor',role:'Moves vapor'},
 {id:'condenser',name:'Condenser',role:'Rejects heat outside'},
 {id:'drier',name:'Filter-drier',role:'Protects the liquid line'},
 {id:'control',name:'Controller',role:'Calls for cooling'},
];
const source='https://www.danfoss.com/en-us/industries/food-and-beverage/dcs/cold-rooms/system-design-component-selection/application-vertical-market-sizing/troubleshooting-fault-diagnosis/';
const normal={evaporator:'Air moves freely across the evaporator.',compressor:'Compressor responds to the cooling call.',condenser:'Outdoor fan is turning; coil face clear.',drier:'No unusual temperature difference across the filter-drier.',control:'Cooling call active; target 38°F.'};
export const HEALTHY={low:50,high:50,heat:10,sub:10,air:100,outdoorAir:100,ambient:75};
const make=(id,title,component,values,clue,readings,fix,reason,next,ref=source)=>Object.freeze({id,title,component,values:{...HEALTHY,...values},clue,readings:{...normal,...readings},fix,reason,next,ref});
export const CASES=Object.freeze([
 make('condenser','Restricted condenser airflow','condenser',{high:82,outdoorAir:38},'Head-pressure index is high; indoor airflow is normal.',{condenser:'Lint and debris obstruct the condenser intake; the fan can turn but airflow is weak.'},'Clear the simulated condenser air path','Restricted condenser airflow reduces heat rejection and drives condensing pressure up.','Inspect the condenser intake and heat rejection path.'),
 make('evaporator','Restricted evaporator airflow','evaporator',{low:25,heat:5,air:45},'Suction index is low; the cabinet remains warm.',{evaporator:'A blocked return opening limits air across the evaporator; the coil is cold but little air passes.'},'Restore the simulated evaporator airflow','A cold evaporator cannot absorb sufficient cabinet heat without adequate airflow. Low suction alone is not proof of low refrigerant charge.','Check the cold-side air path before interpreting low suction.'),
 make('drier','Restricted liquid-line filter-drier','drier',{low:23,heat:26,sub:18,air:100},'Low suction and elevated superheat; a starved evaporator.',{drier:'A clear temperature drop occurs across the filter-drier.',evaporator:'Only the beginning of the evaporator is fed; airflow is normal.'},'Authorize simulated filter-drier service','A liquid-line obstruction limits refrigerant feed. Elevated superheat and the localized temperature drop distinguish this model from an airflow obstruction.','Compare the temperature at each side of the filter-drier.','https://reftools.danfoss.com/tools/cooling/troubleshooter/system-areas/compressor/compressor/suction-gas-temperature-too-high/defect-in-liquid-line-or-components-in-liquid-line/'),
 make('control','Incorrect controller setpoint','control',{low:50,high:50,heat:null,sub:null,air:100},'Cabinet warm; compressor is not being called to run.',{control:'Setpoint is 56°F; cabinet is 48°F. There is no cooling demand.',compressor:'Compressor stationary, no call from controller.'},'Restore the simulated 38°F setpoint','The system is not requesting cooling because the target is too warm. Refrigerant readings at rest do not represent operating superheat or subcooling.','Check the controller target and whether it is requesting cooling.'),
 make('fan','Evaporator fan stopped','evaporator',{low:22,heat:5,air:0},'Suction index is low; cooling is uneven.',{evaporator:'Air path is clear, but the evaporator fan has no rotation.'},'Authorize simulated fan service','A stopped evaporator fan reduces the heat load entering the coil; the cabinet can remain warm despite a cold coil. The fan is different from a blocked opening.','Observe the evaporator fan: is it turning or only obstructed?'),
 make('charge','Refrigerant loss','compressor',{low:20,high:31,heat:25,sub:2,air:100},'Low suction and discharge indices; high superheat and low subcooling.',{compressor:'A simulated leak detector confirms a leak at a nearby line joint.',evaporator:'Air passage is clear; evaporator appears starved.',drier:'No unusual temperature drop across the filter-drier.'},'Authorize simulated leak repair and verified recharge','In this single-fault model the measured leak explains loss of charge. Low suction alone would not identify it. Real refrigerant repairs require appropriate recovery, repair, verification and approved charging procedures.','Check airflow, drier restriction, and the independent leak indication.','https://e360blog.copeland.com/refrigeration-basics-troubleshooting-fundamentals/'),
]);
// Fictional customer reports establish the situation without giving away the fault.
export const CALL_CONTEXT=Object.freeze({
 condenser:{ticket:'SC-104',location:'North Market · service alcove',contact:'Mara · shift lead',report:'It was cold this morning. Now the display keeps climbing, and we open in twenty minutes.',close:'The cabinet is recovering. I can get the opening checks done.'},
 evaporator:{ticket:'SC-118',location:'North Market · service alcove',contact:'Jon · stockroom',report:'The cabinet feels cold near the back, but the stock at the front is still warm.',close:'The cabinet is cooling evenly again. Thank you.'},
 drier:{ticket:'SC-126',location:'North Market · service alcove',contact:'Mara · shift lead',report:'The system has been running almost nonstop. It just cannot reach the target.',close:'I can see the temperature coming down. That’s a relief.'},
 control:{ticket:'SC-142',location:'North Market · service alcove',contact:'Lena · night shift',report:'I checked the cabinet after closing. It’s warm and unusually quiet.',close:'I hear the unit running again. I’ll log the temperature.'},
 fan:{ticket:'SC-155',location:'North Market · service alcove',contact:'Jon · stockroom',report:'Some shelves are cold and others are not. Can you check the unit before we restock?',close:'The airflow is back. I’ll check the cabinet as it recovers.'},
 charge:{ticket:'SC-167',location:'North Market · service alcove',contact:'Lena · night shift',report:'It has been warming gradually over the last few shifts. Tonight it finally missed its target.',close:'I’ll monitor the cabinet now that cooling has returned.'},
});
export const dayKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
export function dailyCase(day){const n=Date.parse(day+'T00:00:00Z')/86400000;return CASES[((Math.floor(n)||0)%CASES.length+CASES.length)%CASES.length];}
export function fresh(day=dayKey(),id=dailyCase(day).id,mode='daily'){return {version:1,day,id,mode,phase:'inspect',inspected:[],gauges:false,attempts:0,hints:0,seconds:0,notice:'',finished:false};}
export function restore(value,day=dayKey()){
 if(!value||value.version!==1||!CASES.some(c=>c.id===value.id)||!['daily','practice'].includes(value.mode)||!/^\d{4}-\d{2}-\d{2}$/.test(value.day)||!['inspect','repair','verify','done'].includes(value.phase))return fresh(day);
 if(value.mode==='daily'&&value.day!==day)return fresh(day);
 const inspected=Array.isArray(value.inspected)?[...new Set(value.inspected.filter(x=>COMPONENTS.some(c=>c.id===x)))]:[];
 const gauges=value.gauges===true;
 if(value.phase!=='inspect'&&(!gauges||!inspected.includes(CASES.find(x=>x.id===value.id).component)||inspected.length<2))return fresh(day);
 return {...fresh(value.day,value.id,value.mode),phase:value.phase,inspected,gauges,attempts:Math.min(99,Math.max(0,Math.trunc(Number(value.attempts)||0))),hints:Math.min(99,Math.max(0,Math.trunc(Number(value.hints)||0))),seconds:Math.min(35999,Math.max(0,Math.trunc(Number(value.seconds)||0))),finished:value.phase==='done'};
}
export function canDiagnose(state){return state.phase==='inspect'&&state.gauges&&state.inspected.length>=2;}
export function transition(state,action){
 const c=CASES.find(x=>x.id===state.id);
 if(!c)return state;
 if(action.type==='tick')return state.phase==='done'?state:{...state,seconds:Math.min(35999,state.seconds+1)};
 if(action.type==='inspect'&&state.phase==='inspect'&&COMPONENTS.some(x=>x.id===action.id))return {...state,inspected:[...new Set([...state.inspected,action.id])],notice:''};
 if(action.type==='gauge'&&state.phase==='inspect')return {...state,gauges:true,notice:''};
 if(action.type==='hint'&&state.phase==='inspect')return {...state,hints:state.hints+1,notice:c.next};
 if(action.type==='diagnose'&&canDiagnose(state)&&CASES.some(x=>x.id===action.id)){
  if(action.id!==c.id)return {...state,attempts:state.attempts+1,notice:'The evidence does not support that diagnosis. '+c.next};
  if(!state.inspected.includes(c.component))return {...state,notice:'Confirm your hypothesis by inspecting the relevant component before authorizing service.'};
  return {...state,phase:'repair',notice:''};
 }
 if(action.type==='repair'&&state.phase==='repair')return {...state,phase:'verify',notice:''};
 if(action.type==='verify'&&state.phase==='verify')return {...state,phase:'done',finished:true,notice:''};
 return state;
}
export const score=state=>Math.max(0,100-15*state.attempts-5*state.hints);
export function recordResult(history,state){
 if(state.phase!=='done'||state.mode!=='daily')return history;
 const item={day:state.day,id:state.id,score:score(state),seconds:state.seconds};
 const old=history.find(x=>x.day===item.day);
 if(old&&(old.score>item.score||(old.score===item.score&&old.seconds<=item.seconds)))return history;
 return [item,...history.filter(x=>x.day!==item.day)].sort((a,b)=>b.day.localeCompare(a.day)).slice(0,30);
}
export function restoreHistory(value){return Array.isArray(value)?value.filter(x=>x&&typeof x.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.day)&&CASES.some(c=>c.id===x.id)&&Number.isInteger(x.score)&&x.score>=0&&x.score<=100&&Number.isInteger(x.seconds)&&x.seconds>=0).slice(0,30):[];}
