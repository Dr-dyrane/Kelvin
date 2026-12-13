import { formatStudyReference } from './studyCopy.js';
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
  manifold: [[83, 14, 78, 86], [219, 14, 78, 86], [161, 103, 59, 84]],
  ozone: [[76, 64, 92, 88], [212, 64, 92, 88], [77, 154, 226, 44]],
  classes: [[130, 143, 102, 31], [247, 143, 102, 31], [130, 106, 102, 31], [130, 32, 102, 31]],
  recovery: [[45, 30, 179, 53], [95, 84, 50, 80], [259, 24, 95, 147]],
  vacuum: [[124, 19, 134, 63], [24, 111, 124, 80], [248, 104, 92, 86]],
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
    {active && <circle cx={x + w - 10} cy={y + 10} r="4" fill={color}  />}
  </g>;
}

function Artwork({ kind, step, dark, contrast, label, onSelect }) {
  const id = useId();
  const ink = 'var(--kelvin-ink)';
  const sub = 'var(--kelvin-secondary)';
  const { cold: COLD, warm: WARM, green: GREEN, yellow: YELLOW, red: RED, muted: MUTED } = FIGURE_PALETTES[dark ? 'dark' : 'light'];
  const K = (x, y, label, color, active, extra = {}) => <Card x={x} y={y} label={label} color={color} active={active} ink={ink} {...extra} />;
  const line = (d, color, highlighted, arrow = false) => (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={highlighted ? 5 : 3} strokeOpacity={highlighted || contrast ? '1' : dark ? '.72' : '.88'}
        strokeLinecap="round" strokeLinejoin="round" markerEnd={arrow ? 'url(#' + id + '-arrow)' : undefined} />
      {['cycle', 'vacuum', 'ozone'].includes(kind) && highlighted && arrow &&
        <path d={d} pathLength="100" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" className="kelvin-flow" />}
    </g>
  );
  const note = (x, y, label) => <text x={x} y={y} fill={sub} textAnchor="middle" fontSize="12" fontWeight="500">{label}</text>;
  const shell = (color, active) => ({ fill: color, fillOpacity: active ? '.31' : '.14', stroke: color, strokeWidth: active ? 2.8 : 1.5 });
  const tank = (x, y, top, active) => <g transform={`translate(${x} ${y})`}>
    <path d="M1 38c0-17 14-25 37-25s37 8 37 25v66q0 10-11 10H12Q1 114 1 104Z" {...shell(MUTED, active)} stroke={active ? top : MUTED} />
    <path d="M2 38C2 22 16 14 38 14s36 8 36 24Z" fill={top} fillOpacity=".78"/>
    <path d="M8 104h60M12 42v48" fill="none" stroke={ink} strokeOpacity=".23" strokeWidth="2"/>
    <path d="M21 20V3h34v17M29 5v8h18V5" fill="none" stroke={top} strokeWidth="4" strokeLinejoin="round"/>
    <path d="M34 12V0h8v12M34 2h-8m16 0h8" fill="none" stroke={ink} strokeWidth="2.5"/>
  </g>;
  const gauge = (x, color, active, name, angle) => <g>
    <circle cx={x} cy="54" r="36" {...shell(color, active)} />
    <circle cx={x} cy="54" r="29" fill={dark ? '#1e293b' : '#fff'} stroke={color} strokeWidth="2"/>
    {[-117,-90,-63,-36,-9,18,45,72,99].map(n => <path key={n} d={`M ${x} 30 v 4`} stroke={ink} transform={`rotate(${n} ${x} 54)`} />)}
    <path d={`M ${x-21} 58 a21 21 0 1 1 42 0`} fill="none" stroke={color} strokeWidth="1.5" strokeOpacity=".75" />
    <path d={`M ${x} 58 l 0 -19`} stroke={ink} strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} ${x} 58)`} />
    <circle cx={x} cy="58" r="3" fill={ink} />{note(x, 74, name)}
  </g>;
  const pump = (x,y,active) => <g transform={`translate(${x} ${y})`}>
    <path d="M3 56h119v8H3zM15 49v-28q0-10 10-10h43v45H25q-10 0-10-7Z" {...shell(WARM,active)} />
    <path d="M65 20h33q15 0 15 15v8q0 13-15 13H65Z" {...shell(MUTED,active)} />
    <path d="M31 12V2h55v14M78 29h18m-18 7h18m-18 7h18M38 16V7m-5 0h10" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round"/>
    <circle cx="37" cy="37" r="8" fill={COLD} fillOpacity=".35" stroke={ink} strokeWidth="1.5"/>
  </g>;
  const micron = (x,y,active) => <g transform={`translate(${x} ${y})`}>
    <path d="M12 50V25Q12 6 33 6h11q19 0 19 19v26q0 10-10 10H23q-11 0-11-11Z" {...shell(GREEN,active)} />
    <rect x="22" y="19" width="31" height="16" rx="2" fill={GREEN} fillOpacity=".36" stroke={GREEN}/>
    <path d="M32 61v10h11V61m-14 9h17" fill="none" stroke={ink} strokeWidth="2.3"/>
    <circle cx="38" cy="46" r="3" fill={GREEN}/>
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
      <ellipse cx="191" cy="67" rx="39" ry="18" {...shell(WARM, step === 0)} />
      <path d="M156 61v13q0 12 35 12t35-12v-13M172 83v5m38-5v5" fill="none" stroke={WARM} strokeWidth="2" />
      {note(191, 70, 'Compressor')}
      {K(148, 151, 'Metering', COLD, step === 2, { w: 84, h: 41, detail: 'device', titleSize: 12, detailY: 31, labelY: 17 })}
      {note(74, 140, 'Evaporator')}
      {note(302, 116, 'Condenser')}
      {note(74, 186, 'Heat in')}
      {note(315, 57, 'Heat out')}
    </>;
  } else if (kind === 'manifold') {
    art = step === 3 ? <>
      <path d="M157 24v-8h66v8" fill="none" stroke={ink} strokeWidth="3"/>
      <rect x="127" y="22" width="126" height="99" rx="13" {...shell(GREEN, true)} />
      <rect x="139" y="35" width="102" height="42" rx="4" fill={GREEN} fillOpacity=".24" stroke={GREEN} />
      <path d="M190 42v27" stroke={GREEN} />
      {note(165, 59, 'LOW')}{note(216, 59, 'HIGH')}
      {[160,175,190,205,220].map(x => <circle key={x} cx={x} cy="94" r="3.5" fill={ink} fillOpacity=".66" />)}
      <rect x="139" y="110" width="102" height="21" rx="6" {...shell(MUTED, true)}/>
      <circle cx="138" cy="120" r="8" fill={COLD}/><circle cx="242" cy="120" r="8" fill={RED}/>
      {line('M153 131 C150 166 72 120 72 159', COLD, true)}
      {line('M227 131 C230 166 308 120 308 159', RED, true)}
      {line('M190 131 V164', YELLOW, true)}
      {note(72, 180, 'Low-side hose')}{note(191, 180, 'Service')}{note(308, 180, 'High-side hose')}
    </> : <>
      {gauge(122, COLD, step === 0, 'Low side', -46)}
      {gauge(258, RED, step === 1, 'High side', 48)}
      {line('M122 90 V104 M258 90 V104 M190 104 V92 Q190 80 199 83', MUTED, false)}
      <rect x="108" y="102" width="164" height="23" rx="7" {...shell(MUTED, false)} />
      <path d="M95 109h16v10H95zm174 0h16v10h-16z" fill={dark ? '#475569' : '#64748b'} />
      <circle cx="104" cy="114" r="10" {...shell(COLD, step===0)} /><circle cx="276" cy="114" r="10" {...shell(RED, step===1)} />
      {line('M122 125 C122 151 71 144 71 170', COLD, step === 0)}
      {line('M258 125 C258 151 309 144 309 170', RED, step === 1)}
      {line('M190 125 V170', YELLOW, step === 2)}
      {note(190, 188, 'Center service port')}
    </>;
  } else if (kind === 'ozone') {
    const atom = (x,y,name,active) => <g key={x + ':' + y} >
      <circle cx={x} cy={y} r="14" {...shell(name === 'Cl' ? GREEN : COLD, active)} />
      <circle cx={x-4} cy={y-5} r="3" fill={ink} fillOpacity=".25" />
      <text x={x} y={y+4} fill={ink} textAnchor="middle" fontSize="11" fontWeight="800">{name}</text>
    </g>;
    const rows = [
      [[78,82,'Cl'],[142,82,'O'],[166,67,'O'],[166,96,'O']],
      [[229,82,'Cl'],[253,82,'O'],[303,70,'O'],[303,95,'O']],
      [[229,82,'Cl'],[291,82,'O'],[317,82,'O']]
    ];
    art = <>
      {note(190, 32, ['Chlorine meets ozone', 'Chlorine takes an oxygen atom', 'Free chlorine can start over'][step])}
      <path d="M50 82h280" stroke={MUTED} strokeOpacity=".17"/>
      {(step === 2 ? [[63,82,'Cl'],[89,82,'O'],[143,82,'O']] : rows[0]).map(([x,y,n]) => atom(x,y,n,step===0))}
      <text x="112" y="87" textAnchor="middle" fill={sub} fontSize="19">+</text>
      {line('M184 82h22',MUTED, step > 0, true)}
      {rows[step === 2 ? 2 : 1].map(([x,y,n],i) => atom(x,y,n,step>0 && (step===2 ? i===0 : i===1)))}
      {note(113, 130, step === 2 ? 'ClO + O' : 'Cl + O₃')}
      {note(281, 130, step === 2 ? 'Cl + O₂' : 'ClO + O₂')}
      {note(190, 170, step === 2 ? 'Chlorine is free again' : 'Follow the oxygen atom')}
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
      {line('M219 118 C238 120 247 51 307 39', GREEN, step === 2)}
      <path d="M47 61l27-21h131l19 16v90H47Z" {...shell(COLD,step===0)} />
      <path d="M80 43V30h80v13M47 65h177M63 80v49m8-49v49m8-49v49m8-49v49" fill="none" stroke={ink} strokeOpacity=".68" strokeWidth="2.5"/>
      <circle cx="169" cy="87" r="10" {...shell(COLD,step===0)} /><circle cx="194" cy="87" r="10" {...shell(RED,step===0)} />
      <path d="M143 114h9m42 0h14M58 147v7m150-7v7" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M100 86h41v36h-41z" {...shell(YELLOW,step===1)} />
      {[94,100,106,112].map(y=><path key={y} d={`M106 ${y}h29`} stroke={YELLOW} strokeOpacity=".8"/>)}
      {tank(274, 29, YELLOW, step === 2)}
      {note(110, 178, 'Certification label')}{note(311, 170, 'Recovery cylinder')}
      {line('M122 126v35', YELLOW, step === 1)}
    </>;
  } else if (kind === 'vacuum') {
    art = <>
      <rect x="125" y="19" width="132" height="58" rx="8" {...shell(COLD,step===0)} />
      <path d="M138 48h16l9-10 10 21 12-21 12 21 12-21 10 10h25M154 77v13m74-13v13" fill="none" stroke={COLD} strokeWidth="2.5"/>
      {line('M154 90 C154 117 64 80 64 116', COLD, step !== 2, true)}
      {line('M228 90 C228 107 294 79 294 109', GREEN, step === 2, true)}
      {note(191, 33, 'System')}
      {pump(26, 111, step === 1)}
      {micron(257, 103, step === 2)}
      {note(90, 191, 'Vacuum pump')}{note(294, 191, 'Micron gauge')}
      {note(191, 132, 'Read the system,')}
      {note(191, 148, 'not the pump')}
    </>;
  } else if (kind === 'mark') {
    art = <>
      <rect x="18" y="84" width="112" height="44" rx="9" {...shell(MUTED,false)}/>
      <path d="M130 99h217q9 0 9 8t-9 8H130Z" fill={dark?'#635043':'#dad1c6'} stroke={MUTED} strokeWidth="1.5"/>
      <path d="M139 100h150v14H139z" fill={RED} fillOpacity={step === 1 ? '1' : '.72'} />
      <path d="M190 105V79h19v26zm-5-35h29v11h-29z" {...shell(COLD,step===0)} />
      {note(199, 58, 'Service connection')}
      {line('M140 135h46 M213 135h73', RED, step === 1)}
      <path d="M141 130v11m45-11v11m27-11v11m73-11v11" stroke={RED} strokeWidth="1.5"/>
      {note(163, 161, '≥1 in')}{note(249, 161, '≥1 in')}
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
  return <svg viewBox="-4 -4 388 208" role="img" aria-labelledby={id} className="block w-full">
    <title id={id}>{label}</title>
    <defs><marker id={`${id}-arrow`} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 Z" fill={sub} /></marker></defs>
    {art}
    {onSelect && regions?.map(([x, y, width, height], i) => <rect key={i} aria-hidden="true" data-diagram-part={i}
      x={x} y={y} width={width} height={height} fill="transparent" className="cursor-pointer" onClick={() => onSelect(i)} />)}
  </svg>;
}

export function ServiceMarkDiagram({ T }) {
  return <Artwork kind="mark" step={1} dark={T.dark} contrast={T.contrast}
    label="A service connection with a red marking extending at least one inch on each side in the manual example." />;
}

export function ShippingMarkDiagram({ T }) {
  return <Artwork kind="shipping" step={2} dark={T.dark} contrast={T.contrast}
    label="Three distinct clues: a cylinder stripe, a contents label, and a DOT hazard label." />;
}

function Figure({ figure, dark, theme, lens, onTap, surface, unframed }) {
  const [step, setStep] = useState(0);
  const detailsId = useId();
  const base = (surface === 'sheet' ? theme?.sheetCard : theme?.card) ?? (dark ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900');
  const well = theme?.well ?? (dark ? 'bg-slate-900' : 'bg-slate-100');
  const secondary = theme?.sub ?? (dark ? 'text-slate-300' : 'text-slate-600');
  const selected = theme?.C.blue.soft ?? 'bg-[#005BB5] text-white';
  const choose = (i) => { onTap?.(); setStep(i); };
  const humanPrompts = {
    cycle: 'Follow the refrigerant. Where does the heat go?',
    manifold: 'You walk up to a unit and see two dials. What is each one telling you?',
    ozone: 'One chlorine atom leaves the reaction free to do it again. Watch how.',
    classes: 'Two questions: how toxic is it, and how easily can it catch fire?',
    recovery: 'Before trusting the machine, find the label that tells you what it was tested for.',
    vacuum: 'A pump can pull a vacuum at its own inlet while the system reading is still different.',
    mark: 'You spot red paint by the service connection. What is it telling you?',
    cylinder: 'Three cylinders, different jobs. Look at the hardware before making assumptions.',
    shipping: 'The cylinder color can catch your eye, but what actually identifies its contents?',
  };
  const description = lens === 'exam' ? (examNotes[figure.kind]?.[step] ?? figure.steps[step][1]) : (simpleNotes[figure.kind]?.[step] ?? figure.steps[step][1]);
  return <div data-study-surface={surface} className={unframed ? 'kelvin-study-flow' : 'min-w-0 space-y-3 rounded-[28px] p-4 ' + base}>
    <div className={unframed ? 'kelvin-copy-group' : undefined}>
      <p className={"kelvin-type-small " + secondary}>{formatStudyReference(figure.source)} · Study illustration</p>
      <h3 className={unframed ? 'kelvin-type-reading-title' : 'kelvin-type-headline'}>{figure.title}</h3>
      {lens !== 'exam' && humanPrompts[figure.kind] && <p className={`${unframed ? 'kelvin-type-body' : 'kelvin-type-callout mt-1'} ${secondary}`}>{humanPrompts[figure.kind]}</p>}
    </div>
    <div data-figure-canvas className={'rounded-2xl p-1 ' + well}>
      <Artwork kind={figure.kind} step={step} dark={dark} contrast={theme?.contrast} label={figure.title + ': ' + figure.steps[step][0]} onSelect={choose} />
    </div>
    <div role="group" aria-label={'Explore ' + figure.title.toLowerCase()} className="flex flex-wrap gap-2">
      {figure.steps.map(([name], i) => <button key={name} type="button" aria-pressed={step === i} aria-controls={detailsId} onClick={() => choose(i)}
        className={"kelvin-type-caption min-h-11 rounded-full px-3 focus-visible:underline " + (step === i ? selected : well)}>{name}</button>)}
    </div>
    <p id={detailsId} aria-live="polite" className={`${unframed ? 'kelvin-type-body' : 'kelvin-type-callout'} ${secondary}`}>{description}</p>
  </div>;
}

export default function StudyFigures({ chapter, dark, theme, lens, onTap, surface = 'page', oneFigure = false, unframed = false }) {
  if (!figures[chapter]) return null;
  return <div className={unframed ? 'kelvin-study-flow' : 'space-y-3'}>
    {(oneFigure ? figures[chapter].slice(0, 1) : figures[chapter]).map(figure => <Figure key={figure.kind} figure={figure} dark={dark} theme={theme} lens={lens} onTap={onTap} surface={surface} unframed={unframed} />)}
  </div>;
}
