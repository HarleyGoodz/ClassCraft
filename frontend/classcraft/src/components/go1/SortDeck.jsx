/*
 * SortDeck.jsx: the sorting deck used by the paragraph and list "Check yourself" sorts.
 * Purpose: sorting feels like a game instead of a form. Each word is dealt as a card, shown
 * inside its own sentence, and the learner flicks it into a big coloured pile (Class,
 * Not a class, …). Every pile shows what is in it, so the learner's answers stay visible.
 * What it does:
 *   - Deals one card at a time: the item `current` (chosen by ConceptCheck).
 *   - Drag the card onto a pile, click a pile, or use the keys (← → for two piles, 1–4 always).
 *   - The card flies to its pile; the pile bumps and lists the item as a chip.
 *   - Clicking a chip (or a word in the paragraph) deals that card again to change it.
 *   - After a check, a wrong card shows what the learner said, struck through.
 */
import { useRef, useState } from "react";
import { dropAt, swallowNextClick, trackDrag } from "./dragDrop";

const FLY_MS = 320;

export default function SortDeck({
  items,
  bins,
  answers,
  gradedState,
  locked,
  current,
  onPlace,
  onFocus,
  contextFor,
  disabled = false,
  noun = "word",
}) {
  const pair = bins.length === 2;
  const cardRef = useRef(null);
  const dragged = useRef(false);
  const [drag, setDrag] = useState(null); // { dx, dy, over } while the card is dragged
  const dragNow = useRef(null); // the same, read when the card is dropped
  const [flying, setFlying] = useState(null); // { i, text, dx, dy, tone } for the card on its way
  const [bump, setBump] = useState({}); // bin id -> counter, to replay the pile's bump

  const placedIn = (binId) => items.map((_, i) => i).filter((i) => answers[i] === binId);
  const sorted = items.filter((_, i) => answers[i]).length;
  const binById = Object.fromEntries(bins.map((bin) => [bin.id, bin]));

  // Send the current card to a pile, with the flying animation.
  function place(binId) {
    if (current === null || disabled || locked(current)) return;
    const d = dragNow.current;
    dragNow.current = null;
    const card = cardRef.current?.getBoundingClientRect();
    const pile = document.querySelector(`.go1-deck [data-bin="${binId}"] .go1-pile-list`)?.getBoundingClientRect();
    if (card && pile) {
      setFlying({
        i: current,
        text: items[current].text,
        tone: binById[binId].tone,
        x: card.left + (d?.dx ?? 0),
        y: card.top + (d?.dy ?? 0),
        w: card.width,
        dx: pile.left + pile.width / 2 - (card.left + card.width / 2) - (d?.dx ?? 0),
        dy: pile.top + pile.height / 2 - (card.top + card.height / 2) - (d?.dy ?? 0),
      });
      setTimeout(() => setFlying(null), FLY_MS);
    }
    setBump((b) => ({ ...b, [binId]: (b[binId] ?? 0) + 1 }));
    setDrag(null);
    onPlace(current, binId);
  }

  function startDrag(event) {
    if (current === null || disabled || event.button > 0) return;
    const start = { x: event.clientX, y: event.clientY };
    trackDrag(event, {
      onMove: (e) => {
        const over = dropAt(e.clientX, e.clientY, "data-bin");
        dragNow.current = { dx: e.clientX - start.x, dy: e.clientY - start.y, over };
        setDrag(dragNow.current);
      },
      onEnd: (e, wasDragged, dropped) => {
        if (!wasDragged) return;
        swallowNextClick(dragged);
        const dx = e.clientX - start.x;
        let target = dropped ? dropAt(e.clientX, e.clientY, "data-bin") : null;
        // In a pair, a strong flick left or right is enough.
        if (!target && dropped && pair && Math.abs(dx) > 110) target = bins[dx < 0 ? 0 : 1].id;
        if (target) place(target);
        else {
          dragNow.current = null;
          setDrag(null);
        }
      },
    });
  }

  function onKey(event) {
    if (current === null) return;
    const n = Number(event.key);
    if (n >= 1 && n <= bins.length) place(bins[n - 1].id);
    else if (pair && event.key === "ArrowLeft") place(bins[0].id);
    else if (pair && event.key === "ArrowRight") place(bins[1].id);
    else return;
    event.preventDefault();
  }

  function renderPile(bin, k) {
    const inside = placedIn(bin.id);
    const hot = drag?.over === bin.id;
    // A row of piles shows its number key; two piles show none (the arrow keys still work).
    const key = pair ? null : String(k + 1);
    return (
      <div
        key={bin.id}
        className={`go1-pile tone-${bin.tone} ${hot ? "is-hot" : ""} ${pair ? (k === 0 ? "is-left" : "is-right") : ""} ${current !== null && !disabled ? "is-open" : ""}`}
        data-bin={bin.id}
        onClick={() => !dragged.current && place(bin.id)}
      >
        <button
          type="button"
          className="go1-pile-drop"
          disabled={current === null || disabled}
          aria-label={current === null ? bin.label : `Put “${items[current].text}” in ${bin.label}`}
        >
          {key && <span className="go1-pile-key" aria-hidden="true">{key}</span>}
          <span className="go1-pile-label">{bin.label}</span>
          <span className="go1-pile-count" key={bump[bin.id] ?? 0}>{inside.length}</span>
        </button>
        <ul className="go1-pile-list" aria-label={`In ${bin.label}`}>
          {inside.map((i) => {
            const state = gradedState(i);
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`go1-pile-chip ${state ? `is-${state}` : ""} ${current === i ? "is-current" : ""}`}
                  onClick={(e) => { e.stopPropagation(); onFocus(i); }}
                  title={locked(i) ? "Correct. Select to see why." : "Select to sort it again."}
                >
                  {items[i].text}
                  {state && <span aria-hidden="true">{state === "right" ? " ✓" : " ✗"}</span>}
                </button>
              </li>
            );
          })}
          {inside.length === 0 && <li className="go1-pile-empty">Nothing yet</li>}
        </ul>
      </div>
    );
  }

  function renderCard() {
    if (current === null) {
      return (
        <div className="go1-card is-done" ref={cardRef}>
          <span className="go1-card-done-mark" aria-hidden="true">✓</span>
          <p className="go1-card-done">
            {sorted === items.length ? `Every ${noun} is in a pile.` : `Pick a ${noun} to sort.`}
          </p>
          <p className="go1-card-sub">Select any chip to change it.</p>
        </div>
      );
    }
    const item = items[current];
    const ctx = contextFor(current);
    const was = gradedState(current) === "wrong" ? binById[answers[current]] : null;
    const style = drag
      ? { transform: `translate(${drag.dx}px, ${drag.dy}px) rotate(${Math.max(-14, Math.min(14, drag.dx / 14))}deg)` }
      : undefined;
    return (
      <div
        key={`card-${current}`}
        ref={cardRef}
        className={`go1-card ${drag ? "is-dragging" : ""} ${was ? "is-wrong" : ""}`}
        style={style}
        tabIndex={0}
        role="group"
        aria-label={`Card: ${item.text}. ${pair ? "Press left or right arrow" : `Press 1 to ${bins.length}`} to sort it, or drag it onto a pile.`}
        onPointerDown={startDrag}
        onKeyDown={onKey}
      >
        <span className="go1-card-count">{noun === "line" ? "Line" : "Card"} {current + 1} of {items.length}</span>
        <p className={`go1-card-word ${noun === "line" ? "is-code" : ""}`}>{item.text}</p>
        {ctx && (
          <p className="go1-card-context">
            {ctx.before}<mark>{ctx.word}</mark>{ctx.after}
          </p>
        )}
        {was && (
          <p className="go1-card-was">
            You said <span className={`tone-${was.tone}`}>{was.label}</span>. Where does it really go?
          </p>
        )}
        <span className="go1-card-hint" aria-hidden="true">
          {pair ? "Drag or flick it" : `Drag it  ·  keys 1–${bins.length}`}
        </span>
      </div>
    );
  }

  return (
    <div className={`go1-deck ${pair ? "is-pair" : `has-${bins.length}`}`}>
      <div className="go1-deck-table">
        {pair && renderPile(bins[0], 0)}
        <div className="go1-deck-slot">
          {/* A stack under the card shows how many are left. */}
          <div className="go1-deck-stack" aria-hidden="true" style={{ "--left": items.length - sorted }} />
          {renderCard()}
        </div>
        {pair && renderPile(bins[1], 1)}
      </div>
      {!pair && <div className="go1-deck-piles">{bins.map((bin, k) => renderPile(bin, k))}</div>}
      <p className="go1-deck-progress" aria-live="polite">
        <span className="go1-deck-bar"><span style={{ width: `${(sorted / items.length) * 100}%` }} /></span>
        {sorted} of {items.length} sorted
      </p>
      {flying && (
        <div
          className={`go1-card-ghost tone-${flying.tone}`}
          style={{ left: flying.x, top: flying.y, width: flying.w, "--dx": `${flying.dx}px`, "--dy": `${flying.dy}px` }}
          aria-hidden="true"
        >
          {flying.text}
        </div>
      )}
    </div>
  );
}
