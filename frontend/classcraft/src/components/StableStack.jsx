/*
 * StableStack.jsx: keeps a box the same size while its content changes.
 * Purpose: "Show another scenario" swaps in content of a different length. Without this the
 * box grows and shrinks and everything below it jumps.
 * What it does: draws the visible content and invisible copies of every other version
 * (`ghosts`) in the same grid cell. The cell is as tall as the tallest version, so the box
 * never moves. Ghosts are hidden from screen readers and can't be clicked or focused.
 */
export default function StableStack({ children, ghosts = [], className = "" }) {
  return (
    <div className={`stable-stack${className ? ` ${className}` : ""}`}>
      <div className="stable-stack-item">{children}</div>
      {ghosts.map((ghost, i) =>
        ghost ? (
          <div key={i} className="stable-stack-item stable-stack-ghost" aria-hidden="true" inert>
            {ghost}
          </div>
        ) : null,
      )}
    </div>
  );
}
