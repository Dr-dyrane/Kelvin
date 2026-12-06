import React, { useId, useState } from 'react';

const FIGURE_PALETTES = {
  dark: { cold: '#38BDF8', warm: '#FB923C', green: '#34D399', yellow: '#FACC15', red: '#FB7185', muted: '#94A3B8' },
  light: { cold: '#0369A1', warm: '#9A3412', green: '#047857', yellow: '#854D0E', red: '#BE123C', muted: '#475569' },
};

const figures = {
  5: [{
    title: 'Follow the refrigerant', source: 'Fig. 1 · p. 3', kind: 'cycle',
    steps: [
      ['Compress', 'The compressor takes in low-pressure vapor and sends out high-pressure, high-temperature vapor.'],
      ['Reject heat', 'In the condenser, vapor cools and becomes liquid. The liquid can then cool below saturation.'],
      ['Drop pressure', 'The metering device drops the pressure. Some of the liquid flashes into vapor.'],
      ['Absorb heat', 'In the evaporator, refrigerant absorbs heat and boils. Superheated vapor returns to the compressor.'],
    ],
  }],
  7: [{
    title: 'Read the manifold', source: 'Figs. 3–4 · p. 4', kind: 'manifold',
    steps: [
      ['Low side', 'The blue compound gauge can show low-side pressure and a vacuum reading. It is not a micron gauge.'],
      ['High side', 'The red gauge measures high-side pressure. Gauges and hoses must be rated for the equipment.'],
      ['Center port', 'The center port is the service connection used during recovery, evacuation, or charging.'],
      ['Digital', 'A digital manifold can use line-temperature probes and pressure readings to calculate superheat or subcooling.'],
    ],
  }],
  9: [{
    title: 'Why chlorine keeps reacting', source: 'Fig. 5 · p. 5', kind: 'ozone',
    steps: [
      ['Meet ozone', 'A free chlorine atom encounters ozone, a molecule made of three oxygen atoms.'],
      ['Break it apart', 'The first reaction produces chlorine monoxide (ClO) and oxygen (O₂).'],
      ['Repeat', 'When ClO reacts with atomic oxygen, free chlorine is regenerated. It can react with another ozone molecule.'],
    ],
  }],
  10: [{
    title: 'Decode the safety class', source: 'ASHRAE chart · p. 6', kind: 'classes',
    steps: [
      ['A1', 'Lower toxicity and no flame propagation in the classification test. R-410A is an example.'],
      ['B1', 'Higher toxicity and no flame propagation in the classification test. R-123 is an example.'],
      ['A2L', 'Lower toxicity and lower burning velocity within class 2. R-32 and R-454B are examples.'],
      ['A3', 'Lower toxicity and higher flammability. R-290 (propane) is an example.'],
    ],
  }],
  14: [{
    title: 'Identify the equipment label', source: 'Fig. 8 · pp. 11–12', kind: 'recovery',
    steps: [
      ['Machine', 'Identify the recovery machine. A technician’s certification card does not certify the equipment.'],
      ['Certification label', 'Check that recovery or recycling equipment is certified and labeled by an EPA-approved testing organization. This drawing is not a real certification mark.'],
      ['Separate cylinders', 'Keep different refrigerants in separate recovery cylinders. Use a separate cylinder for refrigerant known to be mixed.'],
    ],
  }],
  15: [{
    title: 'Find the micron gauge', source: 'Figs. 9–11 · p. 13', kind: 'vacuum',
    steps: [
      ['System', 'The gauge is meant to represent the vacuum in the system, not merely at the pump.'],
      ['Pump', 'Short, large-diameter vacuum hoses reduce restriction. This diagram shows relative placement, not a service hookup.'],
      ['Gauge', 'Place the micron gauge away from the pump. Check the final vacuum with the system isolated and the pump off.'],
    ],
  }, {
    title: 'Recognize the red service marking', source: 'Fig. 12 · p. 14', kind: 'mark',
    steps: [
      ['Service connection', 'The marking identifies a possible service connection on tubing that carries a flammable refrigerant.'],
      ['Red marking', 'The manual shows the red marking extending at least one inch in both directions from the service connection.'],
    ],
  }],
  16: [{
    title: 'Recognize cylinder types', source: 'Figs. 13–14 · p. 15', kind: 'cylinder',
    steps: [
      ['Recovery', 'In the manual’s example, an approved refillable recovery cylinder is gray with a yellow top. Never use a disposable cylinder for recovery.'],
      ['A1 example', 'The A1 disposable example in the manual uses a rupture disc. The drawing is for identification only.'],
      ['A2L example', 'The A2L disposable example uses a spring-loaded relief valve and a left-hand connection. Check the actual cylinder and its label.'],
    ],
  }, {
    title: 'Tell the shipping markings apart', source: 'Fig. 15 · p. 15', kind: 'shipping',
    steps: [
      ['Red stripe', 'The manual shows a red stripe on disposable cylinders for flammable refrigerants. A stripe is not a shipping classification label.'],
      ['Contents label', 'The contents label identifies the recovered refrigerant. It helps prevent mixing and supports records.'],
      ['DOT label', 'The transport class label serves a different purpose: it communicates the applicable shipping hazard. Always check the actual classification.'],
    ],
  }],
};

// Hit regions use the same coordinate system as the drawings. The step
// buttons below are the keyboard and screen-reader equivalents.
const hitRegions = {
  cycle: [[145, 38, 90, 51], [240, 72, 130, 78], [145, 148, 90, 51], [8, 77, 130, 78]],
  manifold: [[63, 14, 75, 86], [242, 14, 75, 86], [161, 103, 59, 84]],
  ozone: [[76, 64, 92, 88], [212, 64, 92, 88], [77, 154, 226, 44]],
  classes: [[130, 143, 102, 31], [247, 143, 102, 31], [130, 106, 102, 31], [130, 32, 102, 31]],
  recovery: [[36, 36, 178, 47], [48, 83, 155, 56], [259, 24, 95, 147]],
  vacuum: [[124, 24, 134, 52], [24, 130, 119, 52], [236, 130, 119, 52]],
  mark: [[111, 25, 158, 57], [86, 92, 209, 67]],
  cylinder: [[12, 22, 96, 147], [142, 22, 96, 147], [272, 22, 96, 147]],
  shipping: [[15, 20, 92, 149], [125, 56, 120, 74], [252, 40, 116, 108]],
};

const simpleNotes = {
  cycle: [
    'The compressor squeezes vapor, making it hotter and raising its pressure.',
    'The condenser sends heat outside until the vapor turns to liquid.',
    'The metering device drops the pressure, like easing a cap off a fizzy drink.',
    'The evaporator soaks up heat as the refrigerant boils.',
  ],
  manifold: [
    'The blue gauge reads the low side, but not a deep vacuum.',
    'The red gauge reads the high side. Use the right gauge and hoses.',
    'The center port connects the tools you need to service the system.',
    'The digital manifold combines pressure readings with temperatures from the probes.',
  ],
  ozone: [
    'One chlorine atom meets an ozone molecule made of three oxygen atoms.',
    'Chlorine grabs one oxygen atom, leaving two joined together.',
    'Chlorine is released again and can repeat the process.',
  ],
  classes: [
    'A1 means lower toxicity and no flame spread in the test.',
    'B1 means higher toxicity and no flame spread in the test.',
    'A2L means lower toxicity and slower burning than the rest of class 2.',
    'A3 means lower toxicity but higher flammability.',
  ],
  recovery: [
    'The machine needs its own approval label. Your card does not cover it.',
    'Look for the machine’s certification label before relying on it.',
    'Use a separate cylinder for each gas and for known mixtures.',
  ],
  vacuum: [
    'Measure the vacuum in the system, not just at the pump.',
    'Short, wide hoses let the vacuum pump work with less resistance.',
    'Put the micron gauge away from the pump to read the system.',
  ],
  mark: [
    'The mark points out where a technician might connect to flammable refrigerant tubing.',
    'The red band extends at least one inch on either side.',
  ],
  cylinder: [
    'The yellow-top example is refillable. A disposable cylinder is not a recovery tank.',
    'This A1 cylinder example uses a disc that ruptures to relieve pressure.',
    'This A2L example has a spring relief and a left-hand connection.',
  ],
  shipping: [
    'The red stripe is not the shipping hazard label.',
    'The contents label tells you which refrigerant is inside.',
    'The DOT label tells transport workers what kind of hazard to expect.',
  ],
};

const examNotes = {
  cycle: [
    'Inlet: low-pressure superheated vapor. Outlet: high-pressure superheated vapor. The compressor divides the low and high sides.',
    'The condenser first desuperheats the vapor, then condenses it and subcools the high-pressure liquid. It rejects heat.',
    'At the metering device, pressure falls and some liquid flashes to vapor. A low-pressure saturated mixture enters the evaporator.',
    'The evaporator absorbs heat. Refrigerant boils, then leaves as low-pressure superheated vapor. The drawing includes a suction accumulator, which is not a metering device.',
  ],
  manifold: [
    'The compound gauge measures low-side pressure in psig and vacuum in inches of mercury; deep vacuum is measured with a separate micron gauge.',
    'The high-side gauge measures discharge pressure. Gauge and hose ratings must match the refrigerant and equipment.',
    'The yellow service connection is used for recovery, evacuation, and charging.',
    'The temperature probes provide line temperature. Combine it with the correct saturation temperature for superheat or subcooling.',
  ],
  ozone: [
    'Stratospheric ozone is O₃. Chlorine released from CFCs and HCFCs can break down ozone.',
    'An ozone molecule loses an oxygen atom to chlorine, producing ClO and O₂.',
    'The reaction regenerates chlorine. It is not consumed in one pass, so it can keep breaking down ozone.',
  ],
  classes: [
    'A = lower toxicity; 1 = no flame propagation under the classification test.',
    'B = higher toxicity; 1 = no flame propagation under the classification test.',
    'A2L combines lower toxicity and lower burning velocity within class 2. It is not the same as A1 or A3.',
    'Class 3 identifies higher flammability; the A identifies lower toxicity.',
  ],
  recovery: [
    'Equipment certification and technician certification are different requirements.',
    'The equipment label must identify certification by an EPA-approved testing organization. This is an illustration, not an actual mark.',
    'Use separate recovery cylinders for different refrigerants, and a separate cylinder for refrigerant known to be mixed.',
  ],
  vacuum: [
    'A gauge near the pump can reflect the pump vacuum instead of the vacuum in the system.',
    'Short, large-diameter vacuum lines reduce restriction. The drawing is schematic, not a field hookup.',
    'To verify the final vacuum, isolate the system and read the micron gauge with the pump off.',
  ],
  mark: [
    'The reference figure marks likely service connections on tubing that carries flammable refrigerant.',
    'The red marking extends a minimum of one inch in both directions from a likely service connection in the manual’s example.',
  ],
  cylinder: [
    'The gray cylinder with a yellow top illustrates a refillable recovery cylinder. Never use a disposable cylinder for recovery.',
    'Recognize the pictured rupture disc on the manual’s A1 disposable example.',
    'Recognize the spring-loaded relief and left-hand connection on the manual’s A2L disposable example. Check the actual label.',
  ],
  shipping: [
    'A red stripe identifies the manual’s flammable disposable-cylinder example; it is not a DOT hazard label.',
    'The contents label identifies the refrigerant and helps prevent mixing.',
    'The DOT label communicates the applicable transport hazard. Do not assume every refrigerant has the same class.',
  ],
};

function Card({ x, y, w = 112, h = 48, label, detail, color = '#64748B', active, ink, titleSize = 14, labelY, detailY = 36 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="12" fill={color} fillOpacity={active ? '.23' : '.09'} stroke={color} strokeWidth={active ? '2.5' : '1'} />
    <text x={x + w / 2} y={y + (labelY ?? (detail ? 21 : h / 2 + 5))} textAnchor="middle" fill={ink} fontSize={titleSize} fontWeight="700">{label}</text>
    {detail && <text x={x + w / 2} y={y + detailY} textAnchor="middle" fill={ink} fontSize="11">{detail}</text>}
    {active && <circle cx={x + w - 10} cy={y + 10} r="4" fill={color} className="motion-safe:animate-pulse" />}
  </g>;
}

function Artwork({ kind, step, dark, contrast, label, onSelect }) {
  const id = useId();
  const ink = 'currentColor';
  const sub = dark ? '#D4D4D8' : '#374151';
  const { cold: COLD, warm: WARM, green: GREEN, yellow: YELLOW, red: RED, muted: MUTED } = FIGURE_PALETTES[dark ? 'dark' : 'light'];
  const K = (x, y, label, color, active, extra = {}) => <Card x={x} y={y} label={label} color={color} active={active} ink={ink} {...extra} />;
  const line = (d, color, highlighted, arrow = false) => (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={highlighted ? 5 : 3} strokeOpacity={highlighted || contrast ? '1' : dark ? '.72' : '.88'}
        strokeLinecap="round" strokeLinejoin="round" markerEnd={arrow ? 'url(#' + id + '-arrow)' : undefined} />
      {kind === 'cycle' && highlighted && arrow &&
        <path d={d} pathLength="100" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" className="kelvin-flow" />}
    </g>
  );
  const note = (x, y, label) => <text x={x} y={y} fill={sub} textAnchor="middle" fontSize="11" fontWeight="600">{label}</text>;
  const tank = (x, y, top, active) => <g>
    <path d={`M ${x} ${y + 30} v 71 q 0 12 12 12 h 51 q 12 0 12 -12 v -71 q 0 -18 -20 -22 h -35 q -20 4 -20 22Z`} fill="#94A3B8" fillOpacity={active ? '.54' : '.22'} stroke={active ? top : MUTED} strokeWidth={active ? '3' : '1.5'} />
    <path d={`M ${x} ${y + 30} q 0 -18 20 -22 h 35 q 20 4 20 22Z`} fill={top} />
    <rect x={x + 28} y={y} width="19" height="10" rx="3" fill={top} />
  </g>;
  const gauge = (x, color, active, name, angle) => <g>
    <circle cx={x} cy="54" r="33" fill={color} fillOpacity={active ? '.26' : '.1'} stroke={color} strokeWidth={active ? '3' : '1.5'} />
    <path d={`M ${x-22} 61 a22 22 0 1 1 44 0`} fill="none" stroke={ink} strokeWidth="2" strokeOpacity=".72" />
    <path d={`M ${x} 58 l 0 -17`} stroke={ink} strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} ${x} 58)`} />
    <circle cx={x} cy="58" r="3" fill={ink} />{note(x, 74, name)}
  </g>;
  let art;
  if (kind === 'cycle') {
    art = <>
      <rect x="8" y="20" width="178" height="178" rx="16" fill={COLD} fillOpacity=".06" />
      <rect x="194" y="20" width="178" height="178" rx="16" fill={WARM} fillOpacity=".06" />
      <path d="M190 28 V197" fill="none" stroke={MUTED} strokeOpacity=".62" strokeDasharray="4 5" />
      {note(79, 40, 'Low pressure')}
      {note(300, 40, 'High pressure')}
      {line('M231 67 H314 V78', WARM, step === 0, true)}
      {line('M314 78 H340 Q359 78 359 89 Q359 100 340 100 H277 Q256 100 256 112 Q256 124 277 124 H331 Q344 124 344 137 Q344 150 331 150 V166 H224', WARM, step === 1, true)}
      {line('M156 166 H49 V149 H40 Q22 149 22 136 Q22 123 40 123 H104 Q125 123 125 111 Q125 99 104 99 H46 Q30 99 30 88 Q30 77 46 77 H153', COLD, step === 3, true)}
      {line('M154 166 H95', COLD, step === 2, true)}
      <rect x="90" y="69" width="20" height="16" rx="5" fill={COLD} stroke={ink} strokeWidth="1" />
      {note(99, 65, 'Accumulator')}
      <rect x="267" y="156" width="18" height="21" rx="5" fill={WARM} stroke={ink} strokeWidth="1" />
      <circle cx="246" cy="166" r="5.5" fill={ink} stroke={WARM} strokeWidth="2" />
      {note(276, 191, 'Receiver')}
      {note(252, 151, 'Sight glass')}
      {K(152, 47, 'Compressor', WARM, step === 0, { w: 78, h: 37, titleSize: 11 })}
      {K(148, 151, 'Metering', COLD, step === 2, { w: 84, h: 41, detail: 'device', titleSize: 12, detailY: 31, labelY: 17 })}
      {note(74, 140, 'Evaporator')}
      {note(302, 116, 'Condenser')}
      {note(74, 186, 'Heat in')}
      {note(315, 57, 'Heat out')}
    </>;
  } else if (kind === 'manifold') {
    art = step === 3 ? <>
      <rect x="117" y="20" width="146" height="102" rx="20" fill={GREEN} fillOpacity=".12" stroke={GREEN} strokeWidth="2.5" />
      <rect x="132" y="36" width="116" height="44" rx="8" fill={GREEN} fillOpacity=".22" />
      <text x="190" y="55" fill={ink} textAnchor="middle" fontSize="15" fontWeight="700">Digital manifold</text>
      {note(190, 71, 'Pressure + temperature')}
      <circle cx="175" cy="101" r="5" fill={COLD} /><circle cx="205" cy="101" r="5" fill={RED} />
      {line('M117 94 H83 V144', COLD, true)}
      {line('M263 94 H297 V144', RED, true)}
      {K(33, 144, 'Line probe', COLD, true, { w: 100, h: 37 })}
      {K(247, 144, 'Line probe', RED, true, { w: 100, h: 37 })}
    </> : <>
      {gauge(100, COLD, step === 0, 'Low side', -46)}
      {gauge(280, RED, step === 1, 'High side', 48)}
      {line('M100 87 V103 M280 87 V103', MUTED, false)}
      <rect x="79" y="103" width="222" height="25" rx="9" fill={ink} fillOpacity=".13" stroke={MUTED} />
      {line('M100 128 C100 157 66 153 66 172', COLD, step === 0)}
      {line('M280 128 C280 157 314 153 314 172', RED, step === 1)}
      {line('M190 128 V170', YELLOW, step === 2)}
      {note(190, 188, 'Center service port')}
    </>;
  } else if (kind === 'ozone') {
    const atoms = step === 0 ? [['Cl', GREEN], ['O₃', COLD]] : step === 1 ? [['ClO', GREEN], ['O₂', COLD]] : [['Cl', GREEN], ['O₂', COLD]];
    art = <>
      {note(190, 38, ['Chlorine meets ozone', 'Chlorine monoxide and oxygen form', 'Chlorine is available again'][step])}
      {atoms.map(([name, color], index) => <g key={name} transform={`translate(${index ? 258 : 122} 108)`}>
        <circle r="44" fill={color} fillOpacity=".18" stroke={color} strokeWidth="3" className="motion-safe:animate-pulse" />
        <text y="10" textAnchor="middle" fill={ink} fontSize="26" fontWeight="800">{name}</text>
      </g>)}
      <text x="190" y="116" textAnchor="middle" fill={sub} fontSize="22">+</text>
      {note(190, 177, 'One chlorine atom can take part in repeated reactions.')}
    </>;
  } else if (kind === 'classes') {
    art = <>
      {note(181, 24, 'A · Lower toxicity')}{note(298, 24, 'B · Higher toxicity')}
      {['3', '2', '2L', '1'].map((row, i) => <g key={row}>
        {note(45, 51 + i * 37, row)}
        {['A', 'B'].map((col, j) => {
          const value = col + row;
          return <Card key={value} x={130 + 117 * j} y={32 + i * 37} w={102} h={31} label={value} ink={ink}
            color={[RED, WARM, YELLOW, GREEN][i]} active={value === ['A1', 'B1', 'A2L', 'A3'][step]} />;
        })}
      </g>)}
      {note(54, 183, 'Flammability')}
    </>;
  } else if (kind === 'recovery') {
    art = <>
      {line('M207 118 C248 116 250 147 280 145', GREEN, step === 2)}
      <rect x="36" y="40" width="178" height="111" rx="17" fill={COLD} fillOpacity=".12" stroke={COLD} strokeWidth={step === 0 ? 3 : 1} />
      <path d="M72 41 v-12 h57 v12" fill="none" stroke={MUTED} strokeWidth="3" />
      <text x="125" y="71" fill={ink} textAnchor="middle" fontSize="14" fontWeight="700">Recovery machine</text>
      {K(56, 86, 'Certification label', YELLOW, step === 1, { w: 138, h: 38 })}
      {tank(272, 28, YELLOW, step === 2)}{note(310, 162, 'Separate cylinder')}
    </>;
  } else if (kind === 'vacuum') {
    art = <>
      {line('M191 81 V106 H84 V133 M191 106 H296 V133', COLD, step === 0)}
      {K(124, 26, 'System', COLD, step === 0, { w: 134 })}
      {K(24, 132, 'Vacuum pump', WARM, step === 1, { w: 119 })}
      {K(236, 132, 'Micron gauge', GREEN, step === 2, { w: 119 })}
      {note(191, 124, 'Gauge away from pump')}
    </>;
  } else if (kind === 'mark') {
    art = <>
      {line('M31 107 H349', MUTED, false)}
      <rect x="94" y="100" width="192" height="14" rx="7" fill={RED} fillOpacity={step === 1 ? '1' : '.66'} />
      {line('M190 103 V81', ink, step === 0)}
      {K(111, 30, 'Service connection', COLD, step === 0, { w: 158 })}
      {line('M99 133 H180 M200 133 H281', RED, step === 1)}
      {note(140, 157, '≥1 in')}{note(240, 157, '≥1 in')}
    </>;
  } else if (kind === 'cylinder') {
    art = <>
      {tank(22, 29, YELLOW, step === 0)}
      {tank(152, 29, MUTED, step === 1)}
      {tank(282, 29, RED, step === 2)}
      {step === 1 && <path d="M180 31 h19" stroke={ink} strokeWidth="3" />}
      {step === 2 && <path d="M308 31 l4-4 4 4 4-4 4 4 4-4 4 4" stroke={ink} strokeWidth="2" fill="none" />}
      {note(60, 164, 'Recovery')}{note(190, 164, 'A1 disposable')}{note(320, 164, 'A2L disposable')}
      {note(190, 183, 'Schematic examples · not to scale')}
    </>;
  } else {
    art = <>
      {tank(24, 21, RED, step === 0)}
      <path d="M24 75 h75" stroke={RED} strokeWidth={step === 0 ? '10' : '7'} />
      {note(62, 159, 'Red stripe')}
      {K(129, 62, 'Contents', COLD, step === 1, { w: 113, h: 65, detail: 'Refrigerant ID' })}
      <polygon points="309,46 363,96 309,146 255,96" fill={YELLOW} fillOpacity={step === 2 ? '.26' : '.11'} stroke={YELLOW} strokeWidth={step === 2 ? 3 : 1.5} />
      {note(309, 94, 'DOT class')}{note(309, 110, 'Hazard label')}
    </>;
  }
  const regions = kind === 'manifold' && step === 3 ? [] : hitRegions[kind];
  return <svg viewBox="0 0 380 200" role="img" aria-labelledby={id} className="block w-full">
    <title id={id}>{label}</title>
    <defs><marker id={`${id}-arrow`} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 Z" fill={sub} /></marker></defs>
    {art}
    {regions?.map(([x, y, width, height], i) => <rect key={i} aria-hidden="true" data-diagram-part={i}
      x={x} y={y} width={width} height={height} fill="transparent" className="cursor-pointer" onClick={() => onSelect(i)} />)}
  </svg>;
}

function Figure({ figure, dark, theme, lens, onTap, surface }) {
  const [step, setStep] = useState(0);
  const detailsId = useId();
  const base = (surface === 'sheet' ? theme?.sheetCard : theme?.card) ?? (dark ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900');
  const well = theme?.well ?? (dark ? 'bg-slate-900' : 'bg-slate-100');
  const secondary = theme?.sub ?? (dark ? 'text-slate-300' : 'text-slate-600');
  const selected = theme?.C.blue.soft ?? 'bg-[#005BB5] text-white';
  const choose = (i) => { onTap?.(); setStep(i); };
  const description = lens === 'exam' ? (examNotes[figure.kind]?.[step] ?? figure.steps[step][1]) : (simpleNotes[figure.kind]?.[step] ?? figure.steps[step][1]);
  return <div data-study-surface={surface} className={'min-w-0 space-y-3 rounded-[28px] p-4 ' + base}>
    <div>
      <p className={'text-[11px] font-bold ' + secondary}>{figure.source} · Kelvin illustration</p>
      <h3 className="text-base font-extrabold">{figure.title}</h3>
    </div>
    <div data-figure-canvas className={'rounded-2xl p-1 ' + well}>
      <Artwork kind={figure.kind} step={step} dark={dark} contrast={theme?.contrast} label={figure.title + ': ' + figure.steps[step][0]} onSelect={choose} />
    </div>
    <div role="group" aria-label={'Explore ' + figure.title.toLowerCase()} className="flex flex-wrap gap-2">
      {figure.steps.map(([name], i) => <button key={name} type="button" aria-pressed={step === i} aria-controls={detailsId} onClick={() => choose(i)}
        className={'min-h-11 rounded-full px-3 text-xs font-bold focus-visible:underline ' + (step === i ? selected : well)}>{name}</button>)}
    </div>
    <p id={detailsId} aria-live="polite" className={'text-sm leading-relaxed ' + secondary}>{description}</p>
  </div>;
}

export default function StudyFigures({ chapter, dark, theme, lens, onTap, surface = 'page' }) {
  if (!figures[chapter]) return null;
  return <div className="space-y-3">
    {figures[chapter].map(figure => <Figure key={figure.kind} figure={figure} dark={dark} theme={theme} lens={lens} onTap={onTap} surface={surface} />)}
  </div>;
}
