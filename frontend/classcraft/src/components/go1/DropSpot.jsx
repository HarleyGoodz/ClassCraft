/*
 * DropSpot.jsx: the sparkling outline on the place a piece should be dragged to (the dashed
 * line, a class box, a number box). Put it inside the target; the target must be positioned.
 */
export default function DropSpot({ className = "" }) {
  return (
    <span className={`gf-drop-spot ${className}`} aria-hidden="true">
      <span className="gf-glints"><i /><i /><i /><i /><i /><i /><i /></span>
    </span>
  );
}
