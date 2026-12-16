import { useEffect, useId, useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { PhasePane } from './learningUI.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { CYCLE_CLASS_NOTES } from './cycleClassNotes.js';
import VesselLines from './VesselLines.jsx';
import CondenserAirflow from './CondenserAirflow.jsx';
import HeatTransferModes from './HeatTransferModes.jsx';
import CompressionBoiling from './CompressionBoiling.jsx';
import PressureZeros from './PressureZeros.jsx';
import SuctionClues from './SuctionClues.jsx';

const topicsForChapter = {
  ch5: ['compressor', 'condenser', 'receiver', 'evaporator', 'worksheet-heat', 'worksheet-cycle'],
  ch6: ['r22-superheat', 'two-temps', 'suction', 'worksheet-convert', 'worksheet-r22'],
  ch7: ['worksheet-air', 'worksheet-gauge'],
  ch8: ['worksheet-gauge', 'worksheet-pressure-phase'],
};

function AirflowExamples({ T, sfx }) {
  const [indoor, setIndoor] = useState(false);
  return <section className="kelvin-copy-group" aria-label="Choose an airflow example">
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose a symptom">
      {['High head', 'Low suction'].map((label, i) => <button key={label} type="button"
        aria-pressed={indoor === Boolean(i)} onClick={() => { if (indoor !== Boolean(i)) { sfx.tap(); setIndoor(Boolean(i)); } }}
        className={`kelvin-choice-press min-h-11 min-w-0 whitespace-normal rounded-xl px-2 py-2 kelvin-type-label ${indoor === Boolean(i) ? T.C.blue.soft : T.chip}`}>{label}</button>)}
    </div>
    {indoor ? <SuctionClues T={T} sfx={sfx} /> : <CondenserAirflow T={T} sfx={sfx} />}
  </section>;
}

export default function CycleClassNotes({ T, chapter, sfx }) {
  const topics = topicsForChapter[chapter];
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState(null);
  const trigger = useRef(null), detail = useRef(null), lastRow = useRef(null), list = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (topic) detail.current?.focus();
    else if (open && lastRow.current) list.current?.querySelector(`[data-identity-action="${lastRow.current}"]`)?.focus();
  }, [open, topic]);
  if (!topics) return null;
  const close = () => { setOpen(false); setTopic(null); lastRow.current = null; };
  return <>
    <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open}
      className={`kelvin-choice-press kelvin-type-caption min-h-11 inline-flex items-center gap-2 rounded-full px-3 ${T.chip}`}
      onClick={() => { sfx.tap(); setOpen(true); }}><BookOpen size={16} aria-hidden="true" />Refrigeration class notes</button>
    <ChoiceSheet T={T} open={open} label={topic?.title ?? 'Refrigeration class notes'} fadeEdges containPageScroll
      roomy side="bottom" onClose={close} returnFocusRef={trigger}
      onBack={topic ? () => { sfx.tap(); setTopic(null); } : undefined} backLabel="Back to class topics">
      {open && <PhasePane phase={topic?.id ?? 'topics'} fadeOnly>
        {topic ? <section className="kelvin-copy-group min-w-0" aria-labelledby={titleId}>
          <h3 ref={detail} tabIndex={-1} id={titleId} className="sr-only">{topic.title}</h3>
          <p className="kelvin-type-body">{topic.summary}</p>
          {topic.id === 'worksheet-air' && <AirflowExamples T={T} sfx={sfx} />}
          {topic.id === 'worksheet-heat' && <HeatTransferModes T={T} sfx={sfx} />}
          {topic.id === 'worksheet-pressure-phase' && <CompressionBoiling T={T} sfx={sfx} />}
          {topic.id === 'worksheet-gauge' && <PressureZeros T={T} sfx={sfx} />}
          {topic.id === 'receiver' && <VesselLines T={T} sfx={sfx} />}
          <p className={`kelvin-type-callout rounded-xl p-3 ${T.well}`}>{topic.example}</p>
          <a href={topic.source[1]} target="_blank" rel="noreferrer"
            className={`inline-flex min-h-11 items-center underline underline-offset-4 kelvin-type-caption ${T.sub}`}>{topic.source[0]}</a>
        </section> : <div ref={list} className="kelvin-identity-group kelvin-sheet-directory" aria-label="Class topics">
          {CYCLE_CLASS_NOTES.filter(note => topics.includes(note.id)).map(note =>
            <IdentityRow key={note.id} T={T} identity="diagrams" actionId={note.id} title={note.title}
              onClick={() => { sfx.tap(); lastRow.current = note.id; setTopic(note); }} />)}
          <a href="/?reels=worksheet" className={`inline-flex min-h-11 items-center gap-2 px-3 kelvin-type-caption ${T.sub}`}>Watch class worksheet Reels</a>
        </div>}
      </PhasePane>}
    </ChoiceSheet>
  </>;
}
