/*
 * RelationshipLine.jsx: the UML line pieces both Class Relationships pages draw (guided and
 * Challenge mode): Symbol, a triangle or diamond at the end of a line, and MiniLine, a small line
 * with its symbol on the right (tray pieces, chips). Styles: relationships_guided.css (.rg-*).
 */
/** The symbol of a line, drawn at the end it touches (it points away from the line). */
export function Symbol({ type, at = "b", size = 1 }) {
  const flip = at === "a" ? "translate(22 0) scale(-1 1)" : undefined;
  return (
    <svg className={`rg-sym is-${type.toLowerCase()}`} width={22 * size} height={14 * size} viewBox="0 0 22 14" aria-hidden="true">
      <g transform={flip}>
        {type === "Inheritance"
          ? <polygon points="21,7 6,0.8 6,13.2" />
          : <polygon points="21,7 12,1 3,7 12,13" />}
      </g>
    </svg>
  );
}

/** A small picture of a line, symbol on the right, for the tray pieces and the row values. large: the tray's bigger drawing. */
export function MiniLine({ type, large = false }) {
  return (
    <span className={`rg-mini${large ? " is-lg" : ""}`} aria-hidden="true">
      <span className="rg-mini-wire" />
      {type !== "Association" && <Symbol type={type} at="b" size={large ? 1.15 : 0.8} />}
    </span>
  );
}

