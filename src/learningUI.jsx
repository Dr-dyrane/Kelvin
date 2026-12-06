export function PageFrame({ children, tab }) {
  return <main className="kelvin-page" data-kelvin-tab={tab}>{children}</main>;
}

export function beatCopy(beat, lens) {
  return lens === 'exam' ? [beat.eTitle, beat.eHook] : [beat.sTitle, beat.sHook];
}

export function BeatCopy({ beat, lens, Heading = 'h2' }) {
  const [title, hook] = beatCopy(beat, lens);
  return <>
    <Heading className="kelvin-type-title ">{title}</Heading>
    <p className="kelvin-type-body ">{hook}</p>
  </>;
}
