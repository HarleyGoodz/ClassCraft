/*
 * LineGlyph.jsx: a small drawing of one UML line kind (association, aggregation, composition,
 * inheritance, or none), with its symbol at end "a" (left) or "b" (right).
 * Used on the line pieces of the GO3 checks (ConceptCheck.jsx) and of the Relationships &
 * Multiplicity Challenge. Styles: concept_breakdown.css (.go3-glyph).
 */
// A small picture of one line type, with its symbol at the chosen end. len: the width drawn
// (a long line in the pair row, a short one on the buttons).
export default function LineGlyph({ type, end, len = 120 }) {
  const y = 10;
  const atLeft = end === "a";
  const L = len - 3;
  let symbol = null;
  let x1 = 3;
  let x2 = L;
  if (type === "inheritance") {
    symbol = atLeft
      ? <polygon points={`3,${y} 15,${y - 6} 15,${y + 6}`} />
      : <polygon points={`${L},${y} ${L - 12},${y - 6} ${L - 12},${y + 6}`} />;
    if (atLeft) x1 = 15; else x2 = L - 12;
  } else if (type === "aggregation" || type === "composition") {
    symbol = atLeft
      ? <polygon points={`3,${y} 10,${y - 5} 17,${y} 10,${y + 5}`} />
      : <polygon points={`${L},${y} ${L - 7},${y - 5} ${L - 14},${y} ${L - 7},${y + 5}`} />;
    if (atLeft) x1 = 17; else x2 = L - 14;
  }
  const mid = len / 2;
  return (
    <svg className={`go3-glyph is-${type || "empty"}`} viewBox={`0 0 ${len} 20`} aria-hidden="true">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      {symbol}
      {type === "none" && <path d={`M${mid - 5} 5 L${mid + 5} 15 M${mid + 5} 5 L${mid - 5} 15`} />}
    </svg>
  );
}
