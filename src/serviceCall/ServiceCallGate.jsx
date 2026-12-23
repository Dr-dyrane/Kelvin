import {Component,lazy,Suspense,useRef,useEffect,useState} from 'react';
function Fallback({onClose,onRetry}){
 const dialog=useRef(null);
 useEffect(()=>{const d=dialog.current;d.showModal();return()=>d.close();},[]);
 return <dialog ref={dialog} aria-label="Field lab status" onCancel={e=>{e.preventDefault();onClose();}} className="fixed inset-0 m-auto w-[min(90vw,400px)] rounded-3xl border-0 bg-[#152536] text-white p-5 shadow-2xl">
  <h2 className="text-xl font-semibold">{onRetry?'Field lab unavailable':'Preparing the field lab…'}</h2>
  <p className="mt-3 text-sm">{onRetry?'Reconnect if needed and try again. If Kelvin has updated, reload to open the latest lab. Your saved study and game progress are safe.':'Loading the interactive rig.'}</p>
  {onRetry&&<button className="mt-4 min-h-11 w-full rounded-full bg-[#b5e5fa] text-[#0a253b]" onClick={onRetry}>Try again</button>}
  {onRetry&&<button className="mt-3 min-h-11 w-full rounded-full bg-white/10" onClick={()=>{const url=new URL(window.location.href);url.searchParams.set('fieldLab','1');window.location.replace(url);}}>Reload Kelvin</button>}
  <button className="mt-3 min-h-11 w-full rounded-full bg-white/10" onClick={onClose}>Back to Kelvin</button>
 </dialog>;
}
class GameBoundary extends Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<Fallback onClose={this.props.onClose} onRetry={this.props.onRetry}/>:this.props.children;}
}
const load=()=>lazy(()=>import('./ServiceCall.jsx'));
export default function ServiceCallGate({onClose}){
 const [candidate,setCandidate]=useState(()=>({Game:load(),id:0}));
 const Game=candidate.Game;
 return <GameBoundary key={candidate.id} onClose={onClose} onRetry={()=>setCandidate(x=>({Game:load(),id:x.id+1}))}>
  <Suspense fallback={<Fallback onClose={onClose}/>}><Game onClose={onClose}/></Suspense>
 </GameBoundary>;
}
