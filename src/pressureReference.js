// Rounded standard atmosphere, suitable for worked examples. An actual site
// may have a different ambient absolute pressure.
export const STANDARD_ATMOSPHERE_PSI = 14.7;
export const NIST_PRESSURE_UNITS = 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9';

export function gaugeToAbsolute(gaugePsi, ambientPsi) {
  return gaugePsi + ambientPsi;
}
