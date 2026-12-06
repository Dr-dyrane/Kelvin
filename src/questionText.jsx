export function renderStem(stem, hi) {
  if (!hi || !/\b(NOT|EXCEPT|NEVER|LEAST)\b/.test(stem)) return stem;
  return stem.split(/\b(NOT|EXCEPT|NEVER|LEAST)\b/g).map((p, i) =>
    /^(NOT|EXCEPT|NEVER|LEAST)$/.test(p) ? <span key={i} className="kelvin-weight-medium underline decoration-2 decoration-[#DC2626] px-1 rounded bg-[#DC2626]/15 ">{p}</span> : p
  );
}
