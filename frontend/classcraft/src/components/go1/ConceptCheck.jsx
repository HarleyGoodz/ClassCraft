/*
 * ConceptCheck.jsx: the "Check yourself" activity of one GO1 concept.
 * Purpose: learners apply the concept with their hands, not through a multiple-choice quiz.
 * What it does:
 *   - sort:   choose a label (e.g. "Class" / "Not a class"), then select each highlighted word
 *             of a paragraph, or each line of a list (layout "list").
 *   - rename: fix names or UML lines by typing; good ones are left alone. With match "code"
 *             spaces don't matter ("+ getName() : String" = "+getName():String"); with
 *             layout "wide" each box is a full-width row (for whole lines of code).
 *   - preview (sort): drag and drop instead of labels. The lines start in a tray and are
 *             dragged into a class box's compartments or onto "Doesn't belong" (BuildBoard.jsx).
 *   - board "bins" (sort): drag and drop too, onto one bin per label beside the tray (Visibility).
 *   - link:   draw.io style. The set's classes are UML boxes on a canvas with a numbered,
 *             dashed line for each pair. Select one; a format panel sets its kind, which end
 *             gets the diamond or triangle, and the multiplicity at both ends (check.mult). The
 *             canvas draws the answers live (Relationships and Multiplicity, see linkCheck.js).
 *             A kind can also be dragged from the panel onto any line; dropped near one class,
 *             its diamond or triangle goes at that class.
 * "Check" grades everything at once and saves it as one attempt (onChecked). Right answers
 * lock. Wrong ones show a short hint, not the answer, and stay changeable, so the learner fixes
 * them and checks again. Selecting a graded item shows why. "Try a different set" brings new
 * items for the same concept, so passing comes from understanding, not memory.
 * Harder sets: three standard sets in a row right on their first check (streak, from the saved
 * attempts) unlock the concept's hardSets. A Standard / Harder switch then picks the level.
 */
import { useRef, useState } from "react";
import LessonFeedback from "../LessonFeedback";
import { HARD_UNLOCK_STREAK, checkItems, setBins } from "../../questionBank/go1Concepts";
import UmlDiagram from "./UmlDiagram";
import BuildBoard from "./BuildBoard";
import { dropAt, swallowNextClick, trackDrag } from "./dragDrop";
import {
  DIRECTIONAL, LINK_LABEL, asksMult, defaultEnd, encodeLink, linkAnswered, linkResult, pairLink, parseLink, readLink,
} from "../../questionBank/linkCheck";

// Rename starts from the names as given; link from the given line (if any); sort starts empty.
function startAnswers(check, set) {
  if (check.type === "rename") return Object.fromEntries(set.boxes.map((box, i) => [i, box.given]));
  const fixedType = check.type === "link" ? linkFixedType(check, set) : null;
  if (fixedType) {
    return Object.fromEntries(set.pairs.map((_, i) => [i, encodeLink({ type: fixedType })]));
  }
  return {};
}

// A set may change the line kinds it offers (harder sets add "No line" as a distractor), or
// lift the check's given line (fixedType: null).
const linkTypes = (check, set) => set.types ?? check.types;
const linkFixedType = (check, set) => (set.fixedType !== undefined ? set.fixedType : check.fixedType);

// The canvas / panel split (side by side), in % of the editor's width, kept between visits.
const SPLIT_KEY = "go3-split";
const SPLIT_MIN = 35;
const SPLIT_MAX = 75;
const readSplit = () => {
  const saved = Number(typeof window !== "undefined" ? window.localStorage?.getItem(SPLIT_KEY) : NaN);
  return saved >= SPLIT_MIN && saved <= SPLIT_MAX ? saved : 64;
};

// What each kind of line means, in a few words (under its name in the panel).
const KIND_HELP = {
  association: "works with",
  aggregation: "part of, lives on",
  composition: "part of, deleted with it",
  inheritance: "is a kind of",
  none: "not connected",
};

// A small picture of one line type, with its symbol at the chosen end. len: the width drawn
// (a long line in the pair row, a short one on the buttons).
function LineGlyph({ type, end, len = 120 }) {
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

// For a paragraph: the item number of each segment (null for plain text).
const itemNumbers = (segments) => {
  let count = 0;
  return segments.map((segment) => (typeof segment === "string" ? null : count++));
};

export default function ConceptCheck({ concept, onChecked, streak = 0, hardUnlocked = false }) {
  const { check } = concept;
  const [level, setLevel] = useState("standard"); // "standard" | "hard"
  const [setIndex, setSetIndex] = useState(0);
  const sets = level === "hard" ? check.hardSets : check.sets;
  const set = sets[setIndex];
  const hasHard = check.hardSets.length > 0;
  // This set was all right on its first check, in this visit (for the streak message).
  const [firstTryWin, setFirstTryWin] = useState(false);
  const items = checkItems(check, set);

  const [answers, setAnswers] = useState(() => startAnswers(check, set)); // index -> bin id or name
  const [graded, setGraded] = useState(null); // the answers as they were at the last check
  const [brush, setBrush] = useState(null); // sort: the label being applied
  const [nudge, setNudge] = useState("");
  const [saving, setSaving] = useState(false);
  const [why, setWhy] = useState(null); // the graded item whose reason is shown
  const [selected, setSelected] = useState(0); // link: the line being edited
  const [moved, setMoved] = useState({}); // link: class boxes the learner dragged, by name
  const [split, setSplit] = useState(readSplit); // link: canvas width, in %
  const editorRef = useRef(null);
  const [kindDrag, setKindDrag] = useState(null); // link: { type, x, y, over } while a kind is dragged
  const kindDragged = useRef(false);

  const bins = check.type === "sort" ? setBins(check, set) : [];
  const binById = Object.fromEntries(bins.map((bin) => [bin.id, bin]));

  const clean = (value) => String(value ?? "").trim();
  // How typed answers are compared: as written (trimmed), or as code, ignoring spaces.
  const normal = (value) => (check.match === "code" ? clean(value).replace(/\s+/g, "") : clean(value));
  const isRightAnswer = (i, value) => {
    if (check.type === "rename") return items[i].accept.some((a) => normal(a) === normal(value)) || Boolean(items[i].pattern?.test(normal(value)));
    if (check.type === "link") return linkResult(check, items[i], value).ok;
    return value === items[i].bin;
  };
  const isAnswered = (i) => (check.type === "link" ? linkAnswered(check, answers[i]) : clean(answers[i]) !== "");
  // An item is graded when its answer hasn't changed since the last check.
  const gradedState = (i) => {
    if (!graded || graded[i] === undefined || graded[i] !== answers[i]) return null;
    return isRightAnswer(i, answers[i]) ? "right" : "wrong";
  };
  const locked = (i) => gradedState(i) === "right";

  const allAnswered = items.every((_, i) => isAnswered(i));
  const changedSinceCheck = !graded || items.some((_, i) => graded[i] !== answers[i]);
  const rightCount = graded ? items.filter((_, i) => gradedState(i) === "right").length : 0;
  const wrongCount = graded ? items.filter((_, i) => gradedState(i) === "wrong").length : 0;
  const allRight = Boolean(graded) && rightCount === items.length;
  const unanswered = items.filter((_, i) => !isAnswered(i)).length;

  function answer(i, value) {
    if (locked(i) || saving) return;
    setNudge("");
    setAnswers((current) => ({ ...current, [i]: value }));
  }

  function selectItem(i) {
    if (gradedState(i)) setWhy(i);
    if (locked(i)) return;
    if (!brush) {
      setNudge("Choose a label first.");
      return;
    }
    answer(i, brush);
  }

  async function runCheck() {
    const correct = items.filter((_, i) => isRightAnswer(i, answers[i])).length;
    const firstCheck = graded === null;
    setFirstTryWin(firstCheck && correct === items.length);
    setGraded({ ...answers });
    setWhy(null);
    if (check.type === "link") {
      const firstWrong = items.findIndex((_, i) => !isRightAnswer(i, answers[i]));
      if (firstWrong >= 0) setSelected(firstWrong);
    }
    setSaving(true);
    await onChecked({
      correct,
      required: items.length,
      completed: correct === items.length,
      response: { level, set: setIndex, setTitle: set.title, firstCheck, answers },
    });
    setSaving(false);
  }

  function openSet(nextLevel, index) {
    const list = nextLevel === "hard" ? check.hardSets : check.sets;
    setLevel(nextLevel);
    setSetIndex(index);
    setAnswers(startAnswers(check, list[index]));
    setFirstTryWin(false);
    setGraded(null);
    setBrush(null);
    setNudge("");
    setWhy(null);
    setSelected(0);
    setMoved({});
  }

  const nextSet = () => openSet(level, (setIndex + 1) % sets.length);

  // The reason shown for the selected graded sort item.
  function reasonFor(i) {
    const item = items[i];
    if (gradedState(i) === "right") return <><strong>{binById[item.bin].label}.</strong> {item.why}</>;
    return item.hint;
  }

  // One selectable sort item: a word in the paragraph, or a row in the list.
  function renderSortItem(item, i, key, asRow) {
    const state = gradedState(i);
    const chosen = binById[answers[i]];
    const label = `${item.text}${chosen ? `, labelled ${chosen.label}` : ", no label yet"}${state ? `, ${state === "right" ? "correct" : "incorrect"}` : ""}`;
    const className = [
      asRow ? "go1-line-item" : "go1-word",
      chosen ? `tone-${chosen.tone} is-marked` : "",
      state ? `is-${state}` : "",
      why === i ? "is-selected" : "",
    ].join(" ");
    const mark = state === "right" ? "✓" : state === "wrong" ? "✗" : "";
    if (asRow) {
      return (
        <button key={key} type="button" className={className} onClick={() => selectItem(i)} aria-label={label}>
          <code className="go1-line-code">{item.text}</code>
          {item.note && <span className="go1-line-note">{item.note}</span>}
          <span className="go1-line-tag">{chosen ? chosen.label : "—"}</span>
          <span className="go1-mark" aria-hidden="true">{mark}</span>
        </button>
      );
    }
    return (
      <button key={key} type="button" className={className} onClick={() => selectItem(i)} aria-label={label} title={chosen?.label}>
        {item.text}
        {mark && <span className="go1-mark" aria-hidden="true">{mark}</span>}
      </button>
    );
  }

  // After a first-try win on a standard set: how far the streak is, or that it unlocked.
  const justUnlocked = firstTryWin && level === "standard" && hardUnlocked && streak === HARD_UNLOCK_STREAK;
  let streakNote = null;
  if (firstTryWin && level === "standard" && hasHard && !saving) {
    if (justUnlocked) streakNote = <span className="go1-streak-note is-unlocked">Three in a row on the first try. Harder sets unlocked.</span>;
    else if (!hardUnlocked) {
      const left = HARD_UNLOCK_STREAK - streak;
      streakNote = <span className="go1-streak-note">Right on the first try: streak {streak} of {HARD_UNLOCK_STREAK}. {left} more {left === 1 ? "set" : "sets"} like this unlocks harder sets.</span>;
    }
  }

  // link: change one part of a pair's answer (type, end, a, b).
  function setLink(i, change) {
    const current = parseLink(answers[i]);
    const next = { ...current, ...change };
    if (change.type && change.type !== current.type) next.end = defaultEnd(change.type);
    answer(i, encodeLink(next));
  }

  // link: the hint for a wrong pair (what is off: the line, its end, or which number).
  function linkHint(pair, value) {
    const r = linkResult(check, pair, value);
    const fill = (text) => String(text ?? "").replaceAll("{A}", pair.a).replaceAll("{B}", pair.b);
    if (!r.typeOk) return fill(pair.hint ?? check.hint ?? "Reread what the story says about {A} and {B}.");
    if (!r.endOk) return fill(check.endHint);
    const off = [!r.aOk && pair.a, !r.bOk && pair.b].filter(Boolean).join(" and ");
    return `${fill(check.multHint)} Check the number next to ${off}.`;
  }

  // link, draw.io style: select a line on the canvas (or its number), edit it in the panel.
  function renderLinkPanel() {
    const i = Math.min(selected, items.length - 1);
    const pair = items[i];
    const state = gradedState(i);
    const v = parseLink(answers[i]);
    const showMult = asksMult(check, v.type);
    const symbol = v.type === "inheritance" ? "Triangle" : "Diamond";
    const multField = (side, cls, other) => (
      <label className="go3-field">
        <span className="go3-field-label">Next to <code>{cls}</code></span>
        <input
          type="text"
          value={v[side]}
          onChange={(event) => setLink(i, { [side]: event.target.value })}
          readOnly={locked(i)}
          placeholder="?"
          spellCheck={false}
          autoComplete="off"
          aria-describedby={`go3-help-${side}`}
        />
        <span className="go3-field-help" id={`go3-help-${side}`}>how many {cls} for one {other}</span>
      </label>
    );
    return (
      <aside className={`go3-panel ${state ? `is-${state}` : ""}`} aria-label="Format the selected line">
        <div className="go3-panel-top">
          <div>
            <span className="go1-eyebrow">Line {i + 1} of {items.length}</span>
            <h4 className="go3-panel-title">
              <code>{pair.a}</code><span aria-hidden="true">—</span><code>{pair.b}</code>
              {state && <span className="go1-mark" aria-hidden="true">{state === "right" ? "✓" : "✗"}</span>}
            </h4>
          </div>
          <div className="go3-chips" role="group" aria-label="Lines to draw">
            {items.map((p, k) => {
              const st = gradedState(k);
              const status = st === "right" ? "correct" : st === "wrong" ? "incorrect" : isAnswered(k) ? "drawn" : "not drawn yet";
              return (
                <button
                  key={k}
                  type="button"
                  className={`go3-chip ${st ? `is-${st}` : isAnswered(k) ? "is-done" : ""}`}
                  aria-pressed={k === i}
                  aria-label={`Line ${k + 1}: ${p.a} and ${p.b}, ${status}`}
                  onClick={() => setSelected(k)}
                >
                  {k + 1}
                </button>
              );
            })}
          </div>
        </div>

        {pair.note && <p className="go3-panel-note">{pair.note}</p>}

        <div className={`go3-panel-body ${linkFixedType(check, set) ? "is-single" : ""}`}>
        {!linkFixedType(check, set) && (
          <fieldset className="go3-section">
            <legend>Line <span className="go3-legend-tip">select, or drag onto a line</span></legend>
            <div className="go3-kinds">
              {linkTypes(check, set).map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`go3-kind ${locked(i) ? "is-off" : ""} ${kindDrag?.type === type ? "is-dragging" : ""}`}
                  aria-pressed={v.type === type}
                  onPointerDown={(event) => startKindDrag(event, type)}
                  onClick={() => {
                    if (kindDragged.current) {
                      kindDragged.current = false;
                      return;
                    }
                    setLink(i, { type });
                  }}
                  disabled={saving}
                  title="Select to use it on this line, or drag it onto any line"
                >
                  <span className="go3-kind-grip" aria-hidden="true">⋮⋮</span>
                  <LineGlyph type={type} end={defaultEnd(type)} len={44} />
                  <span className="go3-kind-name">{LINK_LABEL[type]}</span>
                  <span className="go3-kind-help">{KIND_HELP[type]}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="go3-panel-side">
        {DIRECTIONAL.includes(v.type) && (
          <fieldset className="go3-section">
            <legend>{symbol} at {v.type === "inheritance" ? "the parent" : "the whole"}</legend>
            <div className="go3-ends">
              {[["a", pair.a], ["b", pair.b]].map(([end, name]) => (
                <button
                  key={end}
                  type="button"
                  className="go3-end"
                  aria-pressed={v.end === end}
                  onClick={() => setLink(i, { end })}
                  disabled={locked(i) || saving}
                >
                  <code>{name}</code>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {showMult && (
          <fieldset className="go3-section">
            <legend>Multiplicity</legend>
            <div className="go3-fields">
              {multField("a", pair.a, pair.b)}
              {multField("b", pair.b, pair.a)}
            </div>
          </fieldset>
        )}

        {state === "wrong" && <p className="go3-panel-msg is-wrong">{linkHint(pair, answers[i])}</p>}
        {state === "right" && <p className="go3-panel-msg is-right">{pair.why || readLink(pairLink(pair))}</p>}

        <div className="go3-panel-nav">
          <button type="button" className="go1-btn go1-btn--ghost" onClick={() => setSelected(i - 1)} disabled={i === 0}>← Previous</button>
          <button type="button" className="go1-btn" onClick={() => setSelected(i + 1)} disabled={i === items.length - 1}>Next line →</button>
        </div>
        </div>
        </div>
      </aside>
    );
  }

  // link: drag the divider (or use the arrow keys on it) to give the canvas or the panel more room.
  function saveSplit(value) {
    const next = Math.round(Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, value)));
    setSplit(next);
    window.localStorage?.setItem(SPLIT_KEY, String(next));
  }

  // link: drag a kind from the panel onto a line. Dropped along the line nearer one class, a
  // diamond or triangle goes at that class (on the number: the default end).
  function nearerEnd(pair, x, y) {
    const centre = (name) => {
      const box = editorRef.current?.querySelector(`[data-class="${name}"]`)?.getBoundingClientRect();
      return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
    };
    const a = centre(pair.a);
    const b = centre(pair.b);
    if (!a || !b) return null;
    return Math.hypot(x - a.x, y - a.y) <= Math.hypot(x - b.x, y - b.y) ? "a" : "b";
  }

  function startKindDrag(event, type) {
    if (event.button > 0 || saving) return;
    // The line under the pointer. A numbered badge wins over a line drawn across it.
    const badgeAt = (e) => document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.closest(".uml-badge"));
    const lineAt = (e) => {
      const badge = badgeAt(e);
      const hit = badge ? badge.closest("[data-link]")?.getAttribute("data-link") : dropAt(e.clientX, e.clientY, "data-link");
      return hit == null ? null : Number(hit);
    };
    trackDrag(event, {
      onMove: (e) => setKindDrag({ type, x: e.clientX, y: e.clientY, over: lineAt(e) }),
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(kindDragged);
        setKindDrag(null);
        const k = dropped ? lineAt(e) : null;
        if (k === null) return;
        setSelected(k);
        if (locked(k)) return;
        const change = { type };
        // On the number itself, neither end is nearer: keep the default end there.
        const end = DIRECTIONAL.includes(type) && !badgeAt(e) ? nearerEnd(items[k], e.clientX, e.clientY) : null;
        if (end) change.end = end;
        const current = parseLink(answers[k]);
        const next = { ...current, ...change };
        if (!change.end && type !== current.type) next.end = defaultEnd(type);
        answer(k, encodeLink(next));
      },
    });
  }

  function startSplitDrag(event) {
    const box = editorRef.current?.getBoundingClientRect();
    if (!box) return;
    event.preventDefault();
    const handle = event.currentTarget;
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      // Not every pointer can be captured; the drag still follows it while it stays on the element.
    }
    const move = (e) => saveSplit(((e.clientX - box.left) / box.width) * 100);
    const stop = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }

  function splitKey(event) {
    const step = { ArrowLeft: -5, ArrowRight: 5, Home: SPLIT_MIN - split, End: SPLIT_MAX - split }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    saveSplit(split + step);
  }

  // link: the class boxes, where the learner dragged them.
  const linkClasses = check.type === "link" ? set.classes.map((c) => (moved[c.name] ? { ...c, ...moved[c.name] } : c)) : [];
  const moveClass = (name, x, y) => setMoved((current) => ({ ...current, [name]: { x, y } }));
  const anyMoved = Object.keys(moved).length > 0;

  // link: the learner's lines on the set's diagram. Every pair gets a numbered badge, so even an
  // undrawn (dashed) line can be selected.
  const linkDiagram = check.type === "link" ? set.pairs.map((pair, i) => {
    const v = parseLink(answers[i]);
    const st = gradedState(i);
    const base = {
      a: pair.a, b: pair.b, badge: String(i + 1), badgeState: st ?? (isAnswered(i) ? "done" : undefined),
      ariaLabel: `Line ${i + 1}: ${pair.a} and ${pair.b}. Select to edit it.`,
    };
    if (!v.type || v.type === "none") return { ...base, type: "association", state: "ghost" };
    const mult = asksMult(check, v.type);
    return { ...base, type: v.type, end: v.end, ma: mult ? v.a.trim() : "", mb: mult ? v.b.trim() : "", state: st ?? undefined };
  }).map((link, i) => (kindDrag?.over === i ? { ...link, focus: true } : link)) : [];
  const canDragKinds = check.type === "link" && !linkFixedType(check, set);

  const numbers = check.type === "sort" && check.layout !== "list" ? itemNumbers(set.segments) : [];

  return (
    <section className="go1-check" aria-labelledby={`go1-check-${concept.id}`}>
      <div className="go1-check-top">
        <div>
          <span className="go1-eyebrow">Check yourself</span>
          <h3 id={`go1-check-${concept.id}`}>{check.prompt}</h3>
        </div>
        <div className="go1-check-meta">
          <span className="go1-check-set">
            {level === "hard" && <span className="go1-hard-badge">Harder</span>}
            {set.title} · {setIndex + 1} of {sets.length}
          </span>
          {hasHard && (hardUnlocked ? (
            <div className="go1-level" role="group" aria-label="Difficulty">
              {[["standard", "Standard"], ["hard", "Harder"]].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="go1-level-btn"
                  aria-pressed={level === id}
                  onClick={() => level !== id && openSet(id, 0)}
                  disabled={saving}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <span className="go1-streak" title="Get three sets in a row right on the first check to unlock harder sets.">
              <span className="go1-streak-pips" aria-hidden="true">
                {Array.from({ length: HARD_UNLOCK_STREAK }, (_, i) => (
                  <span key={i} className={i < Math.min(streak, HARD_UNLOCK_STREAK) ? "is-on" : ""} />
                ))}
              </span>
              <span className="go1-sr-only">First-try streak {Math.min(streak, HARD_UNLOCK_STREAK)} of {HARD_UNLOCK_STREAK}.</span>
              Harder sets locked
            </span>
          ))}
        </div>
      </div>

      {set.story && <p className="go1-check-story">{set.story}</p>}

      {check.type === "sort" && (check.preview || check.board === "bins") && (
        <BuildBoard
          key={`${level}-${setIndex}`}
          layout={check.preview ? "box" : "bins"}
          noun={check.noun}
          items={items}
          answers={answers}
          bins={bins}
          gradedState={gradedState}
          locked={locked}
          disabled={saving}
          onPlace={(i, bin) => answer(i, bin)}
          onInspect={setWhy}
          inspected={why}
        />
      )}

      {check.type === "sort" && !check.preview && check.board !== "bins" && (
        <>
          <div className="go1-check-tools">
            <div className="go1-bins" role="group" aria-label="Label to apply">
              {bins.map((bin) => (
                <button
                  key={bin.id}
                  type="button"
                  className={`go1-bin tone-${bin.tone}`}
                  aria-pressed={brush === bin.id}
                  onClick={() => { setBrush(bin.id); setNudge(""); }}
                >
                  {bin.label}
                </button>
              ))}
            </div>
            <span className="go1-check-how">
              {brush
                ? `Select every ${check.layout === "list" ? "line" : "word"} that is “${binById[brush].label}”.`
                : "Choose a label to start."}
            </span>
          </div>

          {check.layout === "list" ? (
            <ul className="go1-lines">
              {items.map((item, i) => (
                <li key={`${setIndex}-${i}`}>{renderSortItem(item, i, i, true)}</li>
              ))}
            </ul>
          ) : (
            <p className="go1-paragraph">
              {set.segments.map((segment, s) =>
                typeof segment === "string"
                  ? <span key={s}>{segment}</span>
                  : renderSortItem(segment, numbers[s], `${setIndex}-${s}`, false)
              )}
            </p>
          )}
        </>
      )}

      {check.type === "rename" && (
        <>
          <p className="go1-check-how go1-check-how--block">{check.how}</p>
          <ul className={`go1-rename ${check.layout === "wide" ? "is-wide" : ""}`}>
            {items.map((box, i) => {
              const state = gradedState(i);
              return (
                <li key={`${setIndex}-${i}`} className={`go1-rename-box ${state ? `is-${state}` : ""}`}>
                  <label className="go1-rename-name">
                    <span className="go1-sr-only">{check.fieldLabel ?? "Class name"} for: {box.context}</span>
                    <input
                      type="text"
                      value={answers[i] ?? ""}
                      onChange={(event) => answer(i, event.target.value)}
                      readOnly={locked(i)}
                      spellCheck={false}
                      autoComplete="off"
                    />
                    {state && <span className="go1-mark" aria-hidden="true">{state === "right" ? "✓" : "✗"}</span>}
                  </label>
                  <p className="go1-rename-context">{box.context}</p>
                  {state === "wrong" && <p className="go1-rename-hint">{box.why}</p>}
                  {state === "right" && <p className="go1-rename-ok">{box.okWhy}</p>}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {check.type === "link" && (
        <>
          <p className="go1-check-how go1-check-how--block">{check.how}</p>
          <div className={`go3-editor ${kindDrag ? "is-dragging" : ""}`} ref={editorRef} style={{ "--go3-split": `${split}%` }}>
            <figure className="go3-canvas">
              <figcaption className="go3-canvas-bar">
                <span className="go1-eyebrow">Diagram</span>
                <span className="go3-canvas-tip">
                  {kindDrag
                    ? kindDrag.over === null
                      ? `Drop ${LINK_LABEL[kindDrag.type].toLowerCase()} on a line.`
                      : DIRECTIONAL.includes(kindDrag.type)
                        ? `Drop it nearer the ${kindDrag.type === "inheritance" ? "parent" : "whole"}: the ${kindDrag.type === "inheritance" ? "triangle" : "diamond"} goes there.`
                        : `Drop it on line ${kindDrag.over + 1}.`
                    : canDragKinds
                      ? "Select a line, or drag a kind from the panel onto it. Drag a box to move it."
                      : "Select a line or its number to edit it. Drag a box to move it."}
                </span>
                {anyMoved && (
                  <button type="button" className="go3-canvas-reset" onClick={() => setMoved({})}>Reset layout</button>
                )}
              </figcaption>
              <UmlDiagram
                w={set.w}
                h={set.h}
                sx={1.25}
                members
                classes={linkClasses}
                links={linkDiagram}
                onPick={setSelected}
                picked={selected}
                onMoveClass={moveClass}
                title="Your diagram so far"
              />
            </figure>
            <div
              className="go3-splitter"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize the diagram and the format panel"
              aria-valuemin={SPLIT_MIN}
              aria-valuemax={SPLIT_MAX}
              aria-valuenow={split}
              tabIndex={0}
              onPointerDown={startSplitDrag}
              onKeyDown={splitKey}
              onDoubleClick={() => saveSplit(64)}
              title="Drag to resize. Double-click to reset."
            >
              <span aria-hidden="true" />
            </div>
            {renderLinkPanel()}
          </div>
          {kindDrag && (
            <div className="go3-kind-float" style={{ left: kindDrag.x + 14, top: kindDrag.y + 10 }} aria-hidden="true">
              <LineGlyph type={kindDrag.type} end={defaultEnd(kindDrag.type)} len={44} />
              <span>{LINK_LABEL[kindDrag.type]}</span>
            </div>
          )}
        </>
      )}

            {nudge && <p className="go1-nudge" role="status">{nudge}</p>}

      {check.type === "sort" && graded && (
        <div className="go1-explain-bar" aria-live="polite">
          {why !== null && gradedState(why) ? (
            <p className={`go1-why is-${gradedState(why)}`}>
              <code>{items[why].text}</code> {reasonFor(why)}
            </p>
          ) : (
            <p className="go1-why-tip">
              {wrongCount > 0
                ? "Select an item marked ✗ for a hint, or one marked ✓ to see why it's correct."
                : "Select any item to see why."}
            </p>
          )}
        </div>
      )}

      {graded && !changedSinceCheck && (
        allRight ? (
          <LessonFeedback tone="ok">
            <strong>All {items.length} correct.</strong> {concept.summary}
            {streakNote}
          </LessonFeedback>
        ) : (
          <LessonFeedback tone="warn">
            <strong>{rightCount} of {items.length} correct.</strong> Change the {wrongCount} marked ✗ and check again.
          </LessonFeedback>
        )
      )}

      <div className="go1-check-actions">
        {!allRight && (
          <button
            type="button"
            className="go1-btn go1-btn--primary"
            onClick={runCheck}
            disabled={!allAnswered || !changedSinceCheck || saving}
          >
            {saving ? "Checking…" : graded ? "Check again" : "Check"}
          </button>
        )}
        {justUnlocked && allRight && (
          <button type="button" className="go1-btn go1-btn--primary" onClick={() => openSet("hard", 0)} disabled={saving}>
            Try a harder set
          </button>
        )}
        {sets.length > 1 && graded && (
          <button type="button" className="go1-btn" onClick={nextSet} disabled={saving}>
            {allRight ? "Practice with a different set" : "Try a different set"}
          </button>
        )}
        {!graded && unanswered > 0 && <span className="go1-check-left">{unanswered} left</span>}
      </div>
    </section>
  );
}
