/*
 * GuidedParts.jsx: the pieces both guided Skill Development pages share (FormationGuided.jsx
 * and RelationshipsGuided.jsx).
 *   - StreakMeter: the top bar's "Practice | Challenge 2/3" switch, in the Learn the Basics
 *     style (its Standard / Harder switch).
 *   - SkipPrompt: "Skip this scenario?", asked in Challenge mode when Next comes before the one check.
 *   - TypeOut: Pip's words typing out, with the box at its final size from the start.
 *   (reducedMotion and shuffle are in guidedUtils.js.)
 * Styles: formation_guided.css.
 */
import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react";
import { GUIDED_GOAL } from "../../questionBank/formationGuided.js";
import { reducedMotion } from "./guidedUtils";

/**
 * The streak in the top bar, in the Learn the Basics style (its Standard / Harder switch):
 * "Practice | Challenge 2/3" with a lock and a bar under Challenge that fills a third per
 * question all right in a row, and a hint under it. Once unlocked, Challenge opens it.
 */
export function StreakMeter({ count, unlocked, onOpen }) {
  if (unlocked) {
    return (
      <div className="gf-level-wrap">
        <div className="gf-level" role="group" aria-label="Mode">
          <button type="button" className="gf-level-btn" aria-pressed="true" disabled>Practice</button>
          <button type="button" className="gf-level-btn is-challenge" onClick={onOpen}>Challenge</button>
        </div>
        <span className="gf-level-hint">Challenge mode is unlocked</span>
      </div>
    );
  }
  return (
    <div className="gf-level-wrap">
      <div className="gf-level" role="group" aria-label="Mode">
        <button type="button" className="gf-level-btn" aria-pressed="true" disabled>Practice</button>
        <span
          className="gf-level-btn is-locked"
          style={{ "--fill": `${(count / GUIDED_GOAL) * 100}%` }}
          title={`Locked. Get ${GUIDED_GOAL} questions in a row with every part right to unlock. A mistake starts over.`}
        >
          <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
            <rect x="2" y="5.5" width="8" height="5.5" rx="1" />
            <path d="M4 5.5 V4 a2 2 0 0 1 4 0 V5.5" />
          </svg>
          Challenge
          <span className="gf-level-count">{count}/{GUIDED_GOAL}</span>
          <span className="gf-sr">locked: {count} of {GUIDED_GOAL} questions in a row with every part right</span>
        </span>
      </div>
      <span className="gf-level-hint">{GUIDED_GOAL} in a row, every part right, unlock it</span>
    </div>
  );
}

// ---- Pip's words type out ----------------------------------------------------------------
function textLength(node) {
  if (typeof node === "string" || typeof node === "number") return String(node).length;
  if (Array.isArray(node)) return node.reduce((n, child) => n + textLength(child), 0);
  if (isValidElement(node)) return textLength(Children.toArray(node.props.children));
  return 0;
}
// The node with only its first `budget` letters; parts not reached yet are left out.
function clip(node, budget) {
  if (typeof node === "string" || typeof node === "number") {
    const s = String(node);
    return [budget > 0 ? s.slice(0, budget) : null, Math.min(s.length, Math.max(budget, 0))];
  }
  if (Array.isArray(node)) {
    let used = 0;
    const out = node.map((child) => {
      const [kept, n] = clip(child, budget - used);
      used += n;
      return kept;
    });
    return [out, used];
  }
  if (isValidElement(node)) {
    const total = textLength(node);
    if (total > 0 && budget <= 0) return [null, 0];
    if (node.props.children === undefined) return [node, 0];
    const [kids, used] = clip(Children.toArray(node.props.children), budget);
    return [cloneElement(node, undefined, kids), used];
  }
  return [node, 0];
}
/**
 * Types its children out in about a second. The full text sits underneath, hidden, so the box
 * is its final size from the start. Click to show it all. `after` shows once it is done.
 */
export function TypeOut({ children: given, after, onTick, onDone }) {
  const children = Children.toArray(given);
  const total = textLength(children);
  const [shown, setShown] = useState(() => (reducedMotion() ? Infinity : 0));
  const done = shown >= total;
  const tickRef = useRef(onTick);
  const doneRef = useRef(onDone);
  useEffect(() => { tickRef.current = onTick; doneRef.current = onDone; });
  useEffect(() => {
    if (done) { doneRef.current?.(); return undefined; }
    const step = Math.max(2, Math.ceil(total / 55));
    const timer = setInterval(() => { setShown((n) => n + step); tickRef.current?.(); }, 18);
    return () => clearInterval(timer);
  }, [done, total]);
  return (
    <div className={`gf-type${done ? " is-done" : ""}`} onClick={() => setShown(Infinity)}>
      <div className="gf-type-ghost" aria-hidden="true">{children}</div>
      <div className="gf-type-live" aria-hidden="true">{done ? children : clip(children, shown)[0]}{!done && <span className="pip-caret gf-caret" />}</div>
      <div className="gf-sr">{children}</div>
      {after && <div className={`gf-type-after${done ? "" : " is-waiting"}`}>{after}</div>}
    </div>
  );
}

/** "Skip this scenario?": asked when Next is pressed before the one check. */
export function SkipPrompt({ empty, last, onStay, onSkip, emptyText = "You haven't built anything yet. It will count as not done, and you can't come back to it.", savedText = "You haven't checked it yet. Your class is saved as it is, unchecked, and you can't come back to it." }) {
  const stayRef = useRef(null);
  useEffect(() => {
    stayRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onStay(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStay]);
  const verb = last ? "Finish" : "Skip";
  return (
    <div className="ch-prompt-layer" onClick={onStay}>
      <div className="pip-dialog ch-prompt" role="alertdialog" aria-modal="true" aria-labelledby="ch-prompt-title" onClick={(e) => e.stopPropagation()}>
        <div className="pip-dialog-head"><span className="pip-name">Hold on</span></div>
        <p id="ch-prompt-title" className="ch-prompt-title">{last ? "Finish without checking?" : "Skip this scenario?"}</p>
        <p className="ch-prompt-text">
          {empty ? emptyText : savedText}
        </p>
        <div className="pip-actions">
          <button type="button" ref={stayRef} className="pip-btn" onClick={onStay}>Keep working</button>
          <span className="pip-actions-spacer" />
          <button type="button" className="pip-btn ch-prompt-skip" onClick={onSkip}>{verb} scenario ▶</button>
        </div>
      </div>
    </div>
  );
}
