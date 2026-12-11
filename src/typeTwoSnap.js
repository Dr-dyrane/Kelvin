export const TYPE_II_SNAP = 'type2-snap';
export const SNAP_AC_SOURCE = 'https://www.epa.gov/snap/substitutes-residential-and-light-commercial-air-conditioning-and-heat-pumps';

export const SNAP_WORK_ORDERS = Object.freeze([
  { id: 'new', title: 'New AC designed for R-454B', tag: 'N · New', finding: 'Listed with conditions',
    explanation: 'EPA lists R-454B for new residential and light-commercial AC and heat pumps, subject to use conditions. The equipment must be designed and identified for it.' },
  { id: 'retrofit', title: 'Existing R-410A AC, proposed conversion', tag: 'R · Retrofit', finding: 'Not covered by the listing',
    explanation: 'The R-454B listing is new-only for this use. It does not allow converting this R-410A system to R-454B. Similar pressures don’t change that.' },
]);

export const isSnapWorkOrder = id => SNAP_WORK_ORDERS.some(order => order.id === id);
