/*
 * dragDrop.js: the pointer dragging shared by the drag-and-drop checks (BuildBoard.jsx, and the
 * line kinds dragged onto the diagram in ConceptCheck.jsx).
 * Purpose: one way to drag with mouse, pen and touch, so every board feels the same.
 * What it does: trackDrag follows a press; it becomes a drag only after the pointer moves a few
 * pixels (so a plain click stays a click). dropAt finds the drop place under a point: the
 * nearest element with the given data attribute (HTML or SVG).
 */
const DRAG_START = 5; // px the pointer moves before a press becomes a drag

export const dropAt = (x, y, attr = "data-drop") =>
  document.elementFromPoint(x, y)?.closest(`[${attr}]`)?.getAttribute(attr) ?? null;

// onMove(e) while dragging; onEnd(e, dragged, dropped): dropped is false when cancelled.
// Returns nothing; listeners are removed when the press ends.
export function trackDrag(event, { onMove, onEnd }) {
  const start = { x: event.clientX, y: event.clientY };
  let dragging = false;
  const move = (e) => {
    if (!dragging) {
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_START) return;
      dragging = true;
    }
    e.preventDefault();
    onMove(e);
  };
  const finish = (e, dropped) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", cancel);
    onEnd(e, dragging, dropped);
  };
  const up = (e) => finish(e, true);
  const cancel = (e) => finish(e, false);
  window.addEventListener("pointermove", move, { passive: false });
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", cancel);
}

// A click can follow the pointerup that ended a drag; mark it so the click is ignored once.
export function swallowNextClick(ref) {
  ref.current = true;
  setTimeout(() => {
    ref.current = false;
  }, 0);
}
