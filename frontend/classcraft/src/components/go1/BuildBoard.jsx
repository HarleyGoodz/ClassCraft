/*
 * BuildBoard.jsx: the drag-and-drop board of the sorting checks that use it.
 * Purpose: learners sort with their hands: they drag each item from the tray to where it goes.
 *   layout "box" (Build the class, GO2): into a class box's name, attribute or method
 *     compartment, or onto "Doesn't belong" under it.
 *   layout "bins" (Visibility, GO1): onto one bin per label, side by side with the tray. A
 *     member dropped on a sign bin shows its line with that sign, like "- balance : double".
 *   layout "family" (Inheritance, GO4): the bins parent / a / b are drawn as a UML diagram, the
 *     parent's class box on top and its two subclasses under it, joined by an inheritance arrow.
 *     Other bins (Neither) sit under the diagram. A bin's help is shown under its label.
 * What it does: pointer dragging (mouse, pen and touch). A line can be dragged back to the
 * tray or to another place until it's checked right; right lines lock. Without dragging, the
 * learner selects a line and then the place it goes, which also works from the keyboard.
 * The parent (ConceptCheck) keeps the answers and grades them; this only places lines.
 *   items: the lines ({ text, note }); answers[i]: the bin id a line is in (undefined: in the tray);
 *   bins: name / attr / method go in the box, any other bin is drawn below it;
 *   gradedState(i): "right" | "wrong" | null; locked(i): can't move any more;
 *   onPlace(i, bin | undefined); onInspect(i): a graded line was selected (show why).
 *   noun: what one item is called in the tips ("bins" layout), e.g. "member" or "fact".
 *   signBins, signs, onSign(i, sign): in "box", a line in one of signBins (attributes, methods)
 *     gets a sign button in front of it: the learner sets its visibility, ? then + - # in turn.
 */
import { useRef, useState } from "react";
import { dropAt, swallowNextClick, trackDrag } from "./dragDrop";

const BOX_ZONES = ["name", "attr", "method"];
const FAMILY_ZONES = ["parent", "a", "b"];
const EMPTY_TEXT = { name: "Class name", attr: "Attributes", method: "Methods" };

// A bin whose label starts with its id as a sign ("- private"): that sign, else null.
// The visibility signs drawn as shapes, so each one sits exactly in the middle of its badge
// (as text, -, +, # and ~ each sit at a different height).
const SIGN_PATHS = {
  "-": "M4 8 H12",
  "+": "M4 8 H12 M8 4 V12",
  "#": "M6.5 3.5 L5.5 12.5 M10.5 3.5 L9.5 12.5 M3.5 6.5 H12.5 M3 9.5 H12",
  "~": "M3 9 Q5.5 5.5 8 8 T13 7",
};
const SignGlyph = ({ sign }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d={SIGN_PATHS[sign]} />
  </svg>
);

// The visibility a line can be given in the class box: one button each, in front of the line.
const VIS_ORDER = ["+", "-", "#"];
const VIS_WORD = { "+": "public", "-": "private", "#": "protected" };

// The tray's order: shuffled once per set, so the lines don't come in answer order. Of many
// random tries it keeps the one that looks least ordered: few neighbours sharing an answer (no
// "two encapsulations in a row"), no repeating rhythm of answers (A B C A B C), few neighbours
// in the labels' own order, and few lines left where they were written. Never the written order.
function trayOrder(items, bins = []) {
  const ids = items.map((_, i) => i);
  if (ids.length < 3) return ids;
  const binAt = Object.fromEntries(bins.map((bin, k) => [bin.id, k]));
  const kinds = new Set(items.map((item) => item.bin)).size;
  const mess = (order) => {
    const bin = order.map((i) => items[i].bin);
    let score = 0;
    for (let k = 1; k < bin.length; k++) {
      if (bin[k] === bin[k - 1]) score += 4; // the same answer twice in a row
      if (binAt[bin[k]] === binAt[bin[k - 1]] + 1) score += 1; // follows the labels' order
    }
    for (let k = kinds; k < bin.length; k++) if (bin[k] === bin[k - kinds]) score += 2; // A B C A B C
    order.forEach((i, k) => { if (i === k) score += 1; }); // still where it was written
    return score;
  };
  let best = null;
  let bestScore = Infinity;
  for (let t = 0; t < 300; t++) {
    const order = [...ids];
    for (let k = order.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [order[k], order[j]] = [order[j], order[k]];
    }
    if (order.every((i, k) => i === k)) continue;
    const score = mess(order);
    if (score < bestScore) [best, bestScore] = [order, score];
    if (score === 0) break;
  }
  return best ?? ids;
}

const signOf = (bin) => (bin && bin.id.length === 1 && bin.label.startsWith(`${bin.id} `) ? bin.id : null);

export default function BuildBoard({ items, answers, bins, gradedState, locked, disabled, onPlace, onInspect, inspected, layout = "box", noun = "member", signBins = [], signs = {}, onSign }) {
  const [picked, setPicked] = useState(null); // the line chosen to place by selecting
  const [drag, setDrag] = useState(null); // { i, x, y, dx, dy, width }
  const [over, setOver] = useState(null); // the drop place under the pointer
  const [order] = useState(() => trayOrder(items, bins)); // the tray's shuffled order
  const justDragged = useRef(false);

  const binById = Object.fromEntries(bins.map((bin) => [bin.id, bin]));
  const asBox = layout === "box";
  const asFamily = layout === "family";
  const boxBins = asBox ? BOX_ZONES.map((id) => binById[id]).filter(Boolean)
    : asFamily ? FAMILY_ZONES.map((id) => binById[id]).filter(Boolean) : [];
  const sideBins = bins.filter((bin) => !boxBins.includes(bin));
  const inTray = order.filter((i) => i < items.length && !answers[i]);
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
        {!asBox && items[i].note && !(asFamily && bin) && <span className="go1-dchip-note">{items[i].note}</span>}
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

  // A line in the attributes or methods: the three visibility buttons, then the line.
  function signed(i) {
    const sign = signs[i];
    const off = locked(i) || disabled;
    return (
      <div key={i} className="go1-dsigned">
        <div className={`go1-dsign-pick ${sign ? "is-set" : "is-unset"}`} role="radiogroup" aria-label={`Visibility of ${items[i].text}`}>
          {VIS_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={sign === s}
              className={`go1-dsign is-${VIS_WORD[s]} ${sign === s ? "is-on" : ""}`}
              onClick={() => !off && onSign?.(i, s)}
              disabled={off}
              title={`${s} ${VIS_WORD[s]}`}
              aria-label={VIS_WORD[s]}
            >
              <SignGlyph sign={s} />
            </button>
          ))}
        </div>
        {chip(i)}
      </div>
    );
  }

  // One class box of the family diagram: its name, then the members dropped into it.
  const familyBox = (bin, role) => bin && (
    <div {...zone(bin.id, `go1-fam-box tone-${bin.tone}`)} aria-label={`${bin.cls ?? bin.label} (${role}): drop here`}>
      <div className="go1-fam-name">
        <code>{bin.cls ?? bin.label}</code>
        <span className="go1-fam-role">{role}</span>
      </div>
      <div className="go1-fam-body">
        {inBin(bin.id).length ? inBin(bin.id).map(signBins.includes(bin.id) ? signed : chip) : <span className="go1-dzone-empty">Drop members here</span>}
      </div>
    </div>
  );

  const tip = picked !== null
    ? <>Now select where <code>{items[picked].text}</code> goes.</>
    : asFamily
      ? <>Drag each {noun} into the class that has it. If both subclasses have it, it goes up to the parent, once.{signBins.length > 0 && <> Then pick <strong>+</strong>, <strong>-</strong> or <strong>#</strong> in front of each one to give it its visibility.</>}</>
      : asBox
      ? <>Drag each line into the class box{sideBins[0] ? `, or onto “${sideBins[0].label}”` : ""}. Or select a line, then where it goes.{signBins.length > 0 && <> Then pick <strong>+</strong>, <strong>-</strong> or <strong>#</strong> in front of each attribute and method to give it its visibility.</>}</>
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
          <span className="go1-eyebrow">{asBox ? "Your class box" : asFamily ? "Your classes" : "Labels"}</span>
          {asFamily && (
            <div className="go1-fam">
              {familyBox(binById.parent, "parent")}
              <div className="go1-fam-links" aria-hidden="true">
                <svg className="go1-fam-lines" width="100%" height="100%">
                  <line x1="50%" y1="12" x2="50%" y2="50%" />
                  <line x1="25%" y1="50%" x2="75%" y2="50%" />
                  <line x1="25%" y1="50%" x2="25%" y2="100%" />
                  <line x1="75%" y1="50%" x2="75%" y2="100%" />
                </svg>
                <svg className="go1-fam-tri" viewBox="0 0 16 13"><path d="M8 1 L15 12 H1 Z" /></svg>
              </div>
              <div className="go1-fam-kids">
                {familyBox(binById.a, "subclass")}
                {familyBox(binById.b, "subclass")}
              </div>
            </div>
          )}
          {asBox && (
            <div className="go1-dbox">
              {boxBins.map((bin) => (
                <div key={bin.id} {...zone(bin.id, `go1-dzone go1-dzone--${bin.id} tone-${bin.tone}`)} aria-label={`${bin.label}: drop here`}>
                  {inBin(bin.id).length ? inBin(bin.id).map(signBins.includes(bin.id) ? signed : chip) : <span className="go1-dzone-empty">{EMPTY_TEXT[bin.id]}</span>}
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
                  {sign && <span className="go1-dzone-sign" title={sign}><SignGlyph sign={sign} /></span>}
                  {sign ? bin.label.slice(2) : bin.label}
                  {!asBox && <span className="go1-dzone-count">{inBin(bin.id).length || ""}</span>}
                </span>
                {bin.help && <span className="go1-dzone-help">{bin.help}</span>}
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
