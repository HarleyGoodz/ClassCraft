/*
 * BuildBoard.jsx: the drag-and-drop board of the sorting checks that use it.
 * Purpose: learners sort with their hands: they drag each item from the tray to where it goes.
 *   layout "box" (Build the class, GO2): into a class box's name, attribute or method
 *     compartment, or onto "Doesn't belong" under it.
 *   layout "bins" (Visibility, GO1): onto one bin per label, side by side with the tray. A
 *     member dropped on a sign bin shows its line with that sign, like "- balance : double".
 * What it does: pointer dragging (mouse, pen and touch). A line can be dragged back to the
 * tray or to another place until it's checked right; right lines lock. Without dragging, the
 * learner selects a line and then the place it goes, which also works from the keyboard.
 * The parent (ConceptCheck) keeps the answers and grades them; this only places lines.
 *   items: the lines ({ text, note }); answers[i]: the bin id a line is in (undefined: in the tray);
 *   bins: name / attr / method go in the box, any other bin is drawn below it;
 *   gradedState(i): "right" | "wrong" | null; locked(i): can't move any more;
 *   onPlace(i, bin | undefined); onInspect(i): a graded line was selected (show why).
 *   noun: what one item is called in the tips ("bins" layout), e.g. "member" or "fact".
 */
import { useRef, useState } from "react";
import { dropAt, swallowNextClick, trackDrag } from "./dragDrop";

const BOX_ZONES = ["name", "attr", "method"];
const EMPTY_TEXT = { name: "Class name", attr: "Attributes", method: "Methods" };

// A bin whose label starts with its id as a sign ("- private"): that sign, else null.
const signOf = (bin) => (bin && bin.id.length === 1 && bin.label.startsWith(`${bin.id} `) ? bin.id : null);

export default function BuildBoard({ items, answers, bins, gradedState, locked, disabled, onPlace, onInspect, inspected, layout = "box", noun = "member" }) {
  const [picked, setPicked] = useState(null); // the line chosen to place by selecting
  const [drag, setDrag] = useState(null); // { i, x, y, dx, dy, width }
  const [over, setOver] = useState(null); // the drop place under the pointer
  const justDragged = useRef(false);

  const binById = Object.fromEntries(bins.map((bin) => [bin.id, bin]));
  const asBox = layout === "box";
  const boxBins = asBox ? BOX_ZONES.map((id) => binById[id]).filter(Boolean) : [];
  const sideBins = bins.filter((bin) => !boxBins.includes(bin));
  const inTray = items.map((_, i) => i).filter((i) => !answers[i]);
  const inBin = (id) => items.map((_, i) => i).filter((i) => answers[i] === id);

  function place(i, zone) {
    onPlace(i, zone === "tray" ? undefined : zone);
    setPicked(null);
  }

  function startDrag(event, i) {
    if (event.button > 0 || locked(i) || disabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left;
    const dy = event.clientY - rect.top;
    trackDrag(event, {
      onMove: (e) => {
        setPicked(null);
        setDrag({ i, x: e.clientX, y: e.clientY, dx, dy, width: rect.width });
        setOver(dropAt(e.clientX, e.clientY));
      },
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(justDragged);
        const zone = dropped ? dropAt(e.clientX, e.clientY) : null;
        if (zone) place(i, zone);
        setDrag(null);
        setOver(null);
      },
    });
  }

  function selectChip(i) {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    if (gradedState(i)) onInspect(i);
    if (locked(i) || disabled) return;
    setPicked((current) => (current === i ? null : i));
  }

  // A drop place: drag onto it, or select it after selecting a line.
  const zone = (id, extra = "") => ({
    "data-drop": id,
    className: `${extra} ${over === id ? "is-over" : ""} ${picked !== null ? "is-target" : ""}`,
    onClick: () => picked !== null && place(picked, id),
    onKeyDown: (event) => {
      if (picked !== null && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        place(picked, id);
      }
    },
    role: picked !== null ? "button" : undefined,
    tabIndex: picked !== null ? 0 : undefined,
  });

  // The text of an item: in "bins", a member on a sign bin is shown with that sign.
  const textOf = (i, bin) => (!asBox && signOf(bin) ? `${signOf(bin)} ${items[i].text}` : items[i].text);
  const body = (i, bin) => (
    <>
      <span className="go1-dchip-grip" aria-hidden="true">⋮⋮</span>
      <span className="go1-dchip-text">
        <code>{textOf(i, bin)}</code>
        {!asBox && items[i].note && <span className="go1-dchip-note">{items[i].note}</span>}
      </span>
    </>
  );

  function chip(i) {
    const state = gradedState(i);
    const bin = binById[answers[i]];
    const label = `${items[i].text}${bin ? `, in ${bin.label}` : ", not placed yet"}${state ? `, ${state === "right" ? "correct" : "incorrect"}` : ""}`;
    return (
      <button
        key={i}
        type="button"
        className={[
          "go1-dchip",
          bin ? `tone-${bin.tone}` : "",
          state ? `is-${state}` : "",
          picked === i ? "is-picked" : "",
          inspected === i ? "is-selected" : "",
          drag?.i === i ? "is-dragging" : "",
          locked(i) ? "is-locked" : "",
        ].join(" ")}
        onPointerDown={(event) => startDrag(event, i)}
        onClick={(event) => {
          event.stopPropagation();
          selectChip(i);
        }}
        aria-pressed={picked === i}
        aria-label={label}
      >
        {body(i, bin)}
        {state && <span className="go1-mark" aria-hidden="true">{state === "right" ? "✓" : "✗"}</span>}
      </button>
    );
  }

  const tip = picked !== null
    ? <>Now select where <code>{items[picked].text}</code> goes.</>
    : asBox
      ? `Drag each line into the class box${sideBins[0] ? `, or onto “${sideBins[0].label}”` : ""}. Or select a line, then where it goes.`
      : `Drag each ${noun} onto its label. Or select a ${noun}, then its label.`;

  return (
    <div className={`go1-board is-${layout} ${drag ? "is-dragging" : ""}`}>
      <p className="go1-board-tip" aria-live="polite">{tip}</p>
      <div className="go1-board-grid">
        <section {...zone("tray", "go1-tray")} aria-label="Lines to place">
          <span className="go1-eyebrow">{asBox ? "Lines" : `${noun[0].toUpperCase()}${noun.slice(1)}s`} · {inTray.length} left</span>
          <div className="go1-tray-chips">
            {inTray.map(chip)}
            {inTray.length === 0 && <span className="go1-tray-empty">All placed. Drag one back here to take it out.</span>}
          </div>
        </section>

        <div className="go1-board-side">
          <span className="go1-eyebrow">{asBox ? "Your class box" : "Labels"}</span>
          {asBox && (
            <div className="go1-dbox">
              {boxBins.map((bin) => (
                <div key={bin.id} {...zone(bin.id, `go1-dzone go1-dzone--${bin.id} tone-${bin.tone}`)} aria-label={`${bin.label}: drop here`}>
                  {inBin(bin.id).length ? inBin(bin.id).map(chip) : <span className="go1-dzone-empty">{EMPTY_TEXT[bin.id]}</span>}
                </div>
              ))}
            </div>
          )}
          {sideBins.map((bin) => {
            const sign = signOf(bin);
            return (
              <div
                key={bin.id}
                {...zone(bin.id, `go1-dzone ${asBox ? "go1-dzone--out" : "go1-dzone--bin"} tone-${bin.tone}`)}
                aria-label={`${bin.label}: drop here`}
              >
                <span className="go1-dzone-label">
                  {sign && <code className="go1-dzone-sign">{sign}</code>}
                  {sign ? bin.label.slice(2) : bin.label}
                  {!asBox && <span className="go1-dzone-count">{inBin(bin.id).length || ""}</span>}
                </span>
                {inBin(bin.id).map(chip)}
              </div>
            );
          })}
        </div>
      </div>

      {drag && (
        <div
          className="go1-dchip is-floating"
          style={{ left: drag.x - drag.dx, top: drag.y - drag.dy, width: drag.width }}
          aria-hidden="true"
        >
          {body(drag.i, null)}
        </div>
      )}
    </div>
  );
}
