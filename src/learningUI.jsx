export function PageFrame({ children, tab }) {
  return <main className="kelvin-page" data-kelvin-tab={tab}>{children}</main>;
}

export function beatCopy(beat, lens) {
  return lens === 'exam' ? [beat.eTitle, beat.eHook] : [beat.sTitle, beat.sHook];
}

export function BeatCopy({ beat, lens, Heading = 'h2' }) {
  const [title, hook] = beatCopy(beat, lens);
  return <>
    <Heading className="text-xl font-black leading-tight tracking-tight sm:text-2xl">{title}</Heading>
    <p className="text-sm font-bold leading-relaxed">{hook}</p>
  </>;
}
