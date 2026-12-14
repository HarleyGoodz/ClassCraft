/*
 * ConnectorVisual.jsx: one UML connector line (Association, Inheritance, Aggregation,
 * Composition), drawn with its symbol on the right end.
 * `symbolAt="left"` mirrors it so the diamond / triangle sits on the left end instead.
 */
export default function ConnectorVisual({ type, symbolAt = "right" }) {
  const color = "var(--cc-wire)";
  const stroke = 2;
  const flip = symbolAt === "left" ? "translate(100 0) scale(-1 1)" : undefined;

  let shape = null;
  if (type === "Association") {
    shape = <line x1="0" y1="10" x2="100" y2="10" stroke={color} strokeWidth={stroke} />;
  } else if (type === "Inheritance") {
    shape = (
      <>
        <line x1="0" y1="10" x2="90" y2="10" stroke={color} strokeWidth={stroke} />
        <polygon points="90,5 100,10 90,15" fill="var(--cc-surface)" stroke={color} strokeWidth={stroke} />
      </>
    );
  } else if (type === "Aggregation" || type === "Composition") {
    shape = (
      <>
        <line x1="0" y1="10" x2="85" y2="10" stroke={color} strokeWidth={stroke} />
        <polygon
          points="85,5 95,10 85,15 75,10"
          fill={type === "Composition" ? color : "var(--cc-surface)"}
          stroke={color}
          strokeWidth={stroke}
        />
      </>
    );
  }
  if (!shape) return null;

  return (
    <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <g transform={flip}>{shape}</g>
    </svg>
  );
}
