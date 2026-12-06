export default function GasSummary({ gas, T }) {
  const rows = [
    ['Family', gas.family],
    ['ASHRAE 34 safety', gas.ashrae],
    ['ODP / 100-year GWP', gas.odp + ' / ' + gas.gwp],
    ['Liquid pressure at 104°F', gas.pressure],
  ];
  return <div className="min-w-0 space-y-2.5">
    <section aria-label="Composition" className={`rounded-2xl p-4 space-y-1 ${T.sheetCard}`}>
      <h3 className={`kelvin-type-label ${T.sub}`}>Composition</h3>
      <p className="kelvin-type-body [overflow-wrap:anywhere]">{gas.name}</p>
    </section>
    <dl aria-label="Refrigerant properties" className={`rounded-2xl p-4 space-y-2 ${T.sheetCard}`}>
      {rows.map(([label, value]) => <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <dt className={`kelvin-type-callout ${T.sub}`}>{label}</dt>
        <dd className="kelvin-type-label tabular-nums">{value}</dd>
      </div>)}
    </dl>
    <section aria-label="Common use and rule" className={`rounded-2xl p-4 space-y-1 ${T.C.blue.soft}`}>
      <h3 className="kelvin-type-headline">Common use and rule</h3>
      <p className="kelvin-type-callout">{gas.use}. {gas.rule}</p>
    </section>
  </div>;
}
