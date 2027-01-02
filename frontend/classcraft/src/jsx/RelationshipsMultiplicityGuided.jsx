/*
 * RelationshipsMultiplicityGuided.jsx: guided "Relationships & Multiplicity"
 * (/skill-development/relationships-multiplicity).
 * Purpose: Pip connects two classes with the learner one part at a time, as Learn the Basics
 * GO3 teaches it: the kind of line, the end its symbol sits on, then the number at each end.
 * What it does:
 *   - The line: Pip highlights the words that tell what kind of link it is. The learner drags a
 *     line from the tray onto the dashed line between the classes (or clicks it), then Check.
 *   - Only when the line is right does the question go on (so later parts never hint at the
 *     line): the symbol's end (drag it to the parent or the whole, or click that end), then the
 *     numbers (drag a multiplicity chip into the box next to each class, or click the chip).
 *     Inheritance has no numbers; Association has no symbol.
 *   - One Check per part. Right: Pip says so. Wrong: Pip reads the learner's own choice back and
 *     asks a question about it, never the answer.
 *   - Nothing is scored. Every finished question is saved under RM_GUIDED_KEY as completed or not
 *     (1/1 or 0/1), with how each part went. GUIDED_GOAL in a row with every part right opens
 *     Challenge mode (the top bar shows the streak). A part missed again in a later question gets
 *     a Learn the Basics lesson suggested.
 * Look and motion: the same stage as guided Formation (FormationGuided.jsx): 3D Pip on the left
 * pointing at the line, the diagram in the middle, Pip's tour-style box on the right. Clicking a
 * checked row shows Pip's notes on it again. Styles: formation_guided.css, relationships_guided.css.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LINES,
  LINE_CONCEPT,
  LINE_MEANING,
  MULT_CHIPS,
  RM_GUIDED_KEY,
  RM_LESSON_PATH,
  RM_LESSON_WHAT,
  RM_SCENARIOS,
  SYMBOL,
  an,
  howMany,
  lineQuestion,
  plural,
  rmGrade,
  rmSegments,
  rmSteps,
} from "../questionBank/relationshipsMultiplicity.js";
import { GUIDED_GOAL, guidedHistory, guidedNeedsLesson, guidedPassed, guidedRuns, guidedStreakOf } from "../questionBank/formationGuided.js";
import { multAnswer } from "../questionBank/linkCheck.js";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { usePointerDragDrop } from "../hooks/usePointerDragDrop.jsx";
import { CHALLENGES } from "../utils/challenges";
import ChallengeTopNav from "../components/challenge/ChallengeTopNav";
import ActivityTopBar from "../components/ActivityTopBar";
import PipAvatar from "../components/pip/PipAvatar";
import PartyPop from "../components/PartyPop";
import TestAnswerKey from "../components/TestAnswerKey";
import { StreakMeter, TypeOut } from "../components/guided/GuidedParts";
import { MiniLine, Symbol } from "../components/guided/RelationshipLine";
import { levelFor, pickByLevel, reducedMotion, shuffle } from "../components/guided/guidedUtils";
import { playDropTing } from "../utils/practiceSounds";
import "../css/class_diagram_formation.css";
import "../css/pip_tutor.css";
import DropSpot from "../components/go1/DropSpot";
import "../css/formation_guided.css";
import "../css/relationships_guided.css";

const CHALLENGE = CHALLENGES["relationships-multiplicity"];
const WIN_LINES = ["Perfect link!", "Well connected!", "Spot on!", "Nailed it!", "Clean connection!"];
const ROWS = 4; // the most parts a question has: line, symbol, two numbers
const ROW_LABEL = { kind: "Line", end: "Symbol", multB: "Number", multA: "Number" };
// The two number parts count as one kind for the history Pip adapts to.
const historyKind = (kind) => (kind === "multA" || kind === "multB" ? "mult" : kind);
const isMult = (kind) => kind === "multA" || kind === "multB";

export default function RelationshipsMultiplicityGuided() {
  const location = useLocation();
  const navigate = useNavigate();
  const { startDrag, previewElement } = usePointerDragDrop();
  const { attempts, priorAttempts, recordAttempt, trackingError } = useLearningAttemptTracking(location.state?.learningAttempts);
  const [justPassed, setJustPassed] = useState([]);
  const passed = new Set([...guidedPassed(attempts, RM_GUIDED_KEY), ...justPassed]);

  const [queue] = useState(() => shuffle(RM_SCENARIOS.map((s) => s.id)));
  const [currentId, setCurrentId] = useState(null);
  const [sessionRuns, setSessionRuns] = useState([]);
  // The level of the next question follows this visit's results (levelFor), from level 1: up after a perfect run, down only after two misses.
  const levelOf = (x) => RM_SCENARIOS.find((s) => s.id === x)?.level ?? 1;
  const runs = sessionRuns;
  const id = currentId ?? pickByLevel(queue, levelOf, levelFor(runs), passed);
  const scenario = RM_SCENARIOS.find((s) => s.id === id);
  const A = scenario.classA;
  const B = scenario.classB;
  const nameAt = (end) => (end === "a" ? A : B);
  const otherOf = (end) => (end === "a" ? B : A);

  const [results, setResults] = useState([]);
  const [sessionLog, setSessionLog] = useState([]);
  // What is on the diagram for the part being asked: a line, an end ("a" / "b") or a number.
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [round, setRound] = useState(0);
  const roundKey = `visit-${round}`;

  const steps = rmSteps(scenario, results);
  const at = results.length;
  const finished = at >= steps.length;
  const step = steps[at];
  const allRight = finished && results.every((r) => r.ok);
  const chosen = results[0]?.choice ?? null;
  const { progress: doneCount, unlocked, streak } = guidedStreakOf([...guidedRuns(priorAttempts, RM_GUIDED_KEY), ...sessionRuns]);
  const history = [...guidedHistory(priorAttempts, RM_GUIDED_KEY), ...sessionLog];
  const resultOf = (kind) => results[steps.findIndex((s) => s.kind === kind)];

  // ---- Motion: Pip points at the line; the highlighted words float onto it ----
  const boxRef = useRef(null);
  // Once the question is done the tray empties: the diagram glides up to the middle of the space
  // the tray leaves, so there is no gap above it (--rg-lift, relationships_guided.css).
  useLayoutEffect(() => {
    const box = boxRef.current;
    const tray = box?.querySelector(".rg-tray");
    if (!tray) return;
    const gap = parseFloat(getComputedStyle(box).rowGap) || 0;
    box.style.setProperty("--rg-lift", finished ? `${(tray.offsetHeight + gap) / 2}px` : "0px");
  }, [finished, id]);
  const [pointer, setPointer] = useState(null);
  const [flyer, setFlyer] = useState(null);
  const flyerRef = useRef(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const fit = () => {
      const target = finished && viewing === null ? null : box.querySelector(".rg-gap");
      if (!target) { setPointer(null); return; }
      const r = target.getBoundingClientRect();
      setPointer(r.top - box.getBoundingClientRect().top + r.height / 2);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [at, id, viewing, finished]);

  useLayoutEffect(() => {
    if (finished || reducedMotion()) return;
    const mark = document.querySelector(".gf-scenario .gf-mark.is-active");
    const target = boxRef.current?.querySelector(".rg-mult.is-active") ?? boxRef.current?.querySelector(".rg-gap");
    if (!mark || !target) return;
    // Starts on the first line of the words (a highlight can wrap onto two lines) and flies to
    // the centre of the target; the flight is measured from the copy's own size (below).
    const a = mark.getClientRects()[0] ?? mark.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    setFlyer({ key: `${id}-${at}`, text: mark.textContent, x: a.left, y: a.top, tx: b.left + b.width / 2, ty: b.top + b.height / 2 });
  }, [at, id, finished]);
  useEffect(() => {
    const el = flyerRef.current;
    if (!el || !flyer) return undefined;
    // The copy can be narrower than the words it copies (it wraps), so aim its own centre.
    const r = el.getBoundingClientRect();
    const dx = flyer.tx - (r.left + r.width / 2);
    const dy = flyer.ty - (r.top + r.height / 2);
    const anim = el.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1, offset: 0 },
        { transform: "translate(0, -14px) scale(1.08)", opacity: 1, offset: 0.25 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.7)`, opacity: 0.85, offset: 0.85 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0, offset: 1 },
      ],
      { duration: 950, delay: 250, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "both" },
    );
    anim.onfinish = () => setFlyer(null);
    return () => anim.cancel();
  }, [flyer]);

  // ---- Placing ----
  function place(value) {
    if (finished || saving) return;
    playDropTing(1);
    setDraft(value);
    setViewing(null);
  }
  function handleDrop(payload, target) {
    if (!step) return;
    if (step.kind === "kind" && target === "line") place(payload);
    if (step.kind === "end" && (target === "end-a" || target === "end-b")) place(target.slice(4));
    if (isMult(step.kind) && target === `mult-${step.at}`) place(payload);
  }

  const typedOf = (kind, r) => {
    if (kind === "kind") return r.choice;
    if (kind === "end") return `${SYMBOL[chosen]} at ${nameAt(r.end)}`;
    return `${r.value} next to ${kind === "multA" ? A : B}`;
  };

  async function check() {
    if (!draft || finished || saving) return;
    setCurrentId(id);
    setViewing(null);
    const graded = rmGrade(scenario, step, draft);
    const result = { ...graded, typed: typedOf(step.kind, graded) };
    const next = [...results, result];
    setResults(next);
    setDraft(null);
    setSessionLog((log) => [...log, { kind: historyKind(step.kind), ok: result.ok, round: roundKey }]);
    if (result.ok) playDropTing(next.filter((r) => r.ok).length);
    const nextSteps = rmSteps(scenario, next);
    if (next.length === nextSteps.length) {
      const allOk = next.every((r) => r.ok);
      if (allOk) {
        setCelebrate(true);
        setJustPassed((list) => [...list, String(id)]);
      }
      setSessionRuns((runs) => [...runs, allOk]);
      const valueOf = (kind) => next[nextSteps.findIndex((s) => s.kind === kind)];
      setSaving(true);
      await recordAttempt({
        activityKey: RM_GUIDED_KEY,
        scenarioKey: id,
        correctElements: allOk ? 1 : 0,
        requiredElements: 1,
        completed: allOk,
        submittedResponse: {
          relationship: next[0].choice,
          end: valueOf("end")?.end ?? null,
          multA: valueOf("multA")?.value ?? null,
          multB: valueOf("multB")?.value ?? null,
          results: next.map((r, i) => ({ kind: historyKind(nextSteps[i].kind), ok: r.ok })),
        },
      });
      setSaving(false);
    }
  }

  // Testing only (TestAnswerKey): undo the last checked part, with the choice put back.
  function retryLast() {
    if (!at || saving) return;
    const lastResult = results[at - 1];
    setViewing(null);
    setDraft(lastResult.choice ?? lastResult.end ?? lastResult.value);
    setResults(results.slice(0, -1));
    setSessionLog((log) => log.slice(0, -1));
    if (finished) setSessionRuns((runs) => runs.slice(0, -1));
  }

  function nextQuestion() {
    setCurrentId(pickByLevel(queue, levelOf, levelFor(runs), passed, id));
    setResults([]);
    setDraft(null);
    setViewing(null);
    setRound((n) => n + 1);
  }

  // ---- What Pip says ----
  const notesOn = (result, kind, withRules = false) => {
    const rules = (head, items) => withRules && (
      <>
        <p className="gf-rules-head">{head}</p>
        <ul className="gf-rules">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      </>
    );
    if (kind === "kind") {
      const meaning = LINE_MEANING[result.choice] ?? "";
      if (result.ok) return <div className="gf-pip-line is-ok"><p>Yes! <code>{result.choice}</code> is right: {meaning}</p></div>;
      return (
        <div className="gf-pip-line is-wrong">
          <p>Not quite.</p>
          <ul className="gf-problems">
            <li>You picked <code>{result.choice}</code>: {meaning}</li>
            <li>Ask yourself: {lineQuestion(result.choice, A, B)}</li>
          </ul>
          {rules("What each line means:", LINES.map((line) => `${line}: ${LINE_MEANING[line]}`))}
        </div>
      );
    }
    if (kind === "end") {
      const top = nameAt(result.end);
      const other = otherOf(result.end);
      const triangle = chosen === "Inheritance";
      if (result.ok) {
        return (
          <div className="gf-pip-line is-ok">
            <p>{triangle
              ? <>Yes! The triangle points at <code>{top}</code>: {an(other)} is a kind of {top}.</>
              : <>Yes! The diamond sits at the whole, <code>{top}</code>.</>}</p>
          </div>
        );
      }
      return (
        <div className="gf-pip-line is-wrong">
          <p>Not quite.</p>
          <ul className="gf-problems">
            {triangle ? (
              <>
                <li>Your triangle points at <code>{top}</code>, so you said {an(other)} is a kind of {top}.</li>
                <li>Say it out loud: is it that way round?</li>
              </>
            ) : (
              <>
                <li>Your diamond is at <code>{top}</code>, so you made {top} the whole and {other} its part.</li>
                <li>Which one does the scenario say has the other?</li>
              </>
            )}
          </ul>
          {rules("The rule:", [triangle ? "The triangle points at the more general class, the parent." : "The diamond sits at the whole, the class that has the parts."])}
        </div>
      );
    }
    // A number: next to `here`, how many `here` go with one `from`.
    const here = kind === "multA" ? A : B;
    const from = kind === "multA" ? B : A;
    const says = howMany(result.value, here);
    if (result.ok) {
      return <div className="gf-pip-line is-ok"><p>Yes! <code>{result.value}</code> next to {here}: each {from} has {says}.</p></div>;
    }
    return (
      <div className="gf-pip-line is-wrong">
        <p>Not quite.</p>
        <ul className="gf-problems">
          <li>You put <code>{result.value}</code> next to {here}: that says each {from} has {says}.</li>
          <li>How many {plural(here)} can one {from} have? Is it ever zero? Can it be more than one?</li>
        </ul>
        {rules("The rule:", ["The number next to a class says how many of that class go with one of the other."])}
      </div>
    );
  };

  const said = <mark className="gf-said is-kind">highlighted words</mark>;
  const last = results[at - 1];
  const lastStep = steps[at - 1];
  // With every part right, the win takes the whole box.
  const feedback = last && !allRight && notesOn(last, lastStep.kind);
  const reached = allRight && unlocked;
  const askFor = (s) => {
    if (s.kind === "kind") return <>Let&apos;s connect <strong>{A}</strong> and <strong>{B}</strong>! Read the {said}. Which line fits? Drag it onto the dashed line.</>;
    if (s.kind === "end") {
      return chosen === "Inheritance"
        ? <>Now the triangle. It points at the more general class. Read the {said}, then drag it to that end.</>
        : <>Now the diamond. It sits at the whole, the class that has the other. Read the {said}, then drag it to that end.</>;
    }
    if (s.kind === "multB") return <>Now the numbers. Next to <strong>{B}</strong>: how many {plural(B)} go with one {A}? Read the {said}, then drag a number into its box.</>;
    return <>And next to <strong>{A}</strong>: how many {plural(A)} go with one {B}? Read the {said}.</>;
  };
  const ask = !finished
    ? askFor(step)
    : allRight
      ? (
        <span className="gf-win">
          <span className="gf-win-title">{WIN_LINES[(Number(id) || 0) % WIN_LINES.length]}</span>
          {/* One star per part, as on the box: every one earned. */}
          <span className="gf-win-stars" aria-label={`${results.length} stars`}>
            {Array.from({ length: results.length }, (_, i) => (
              <i key={i} className={`is-on${i === results.length - 1 ? " is-new" : ""}`} style={{ "--i": i }} />
            ))}
            <span className="gf-win-count" aria-hidden="true">{results.length} stars</span>
          </span>
          <span className="gf-win-line">
            {reached
              ? <>{streak >= GUIDED_GOAL ? `${GUIDED_GOAL} in a row!` : "Another one right!"} <strong>Challenge mode</strong> is open: no highlights there, I only point out mistakes.</>
              : <>{doneCount} in a row. {GUIDED_GOAL - doneCount} more in a row to unlock Challenge mode.</>}
          </span>
        </span>
      )
      : unlocked
        ? <>Some parts were off. Try another!</>
        : <>Some parts were off, so your streak starts over. Get {GUIDED_GOAL} in a row to unlock Challenge mode.</>;

  // A part missed in an earlier question and again now gets its lesson: for the line or the
  // symbol, the lesson of the line the learner picked; for the numbers, the multiplicity lesson.
  const needsLesson = (kind) => guidedNeedsLesson(history, kind, roundKey);
  const reviewKinds = (finished
    ? [...new Set(steps.map((s) => historyKind(s.kind)))]
    : last && !last.ok ? [historyKind(lastStep.kind)] : []).filter(needsLesson);
  const lessons = [...new Map(reviewKinds.map((kind) => {
    const concept = kind === "mult" ? "multiplicity" : LINE_CONCEPT[chosen];
    return [concept, { concept, title: kind === "mult" ? "Multiplicity" : chosen }];
  })).values()];
  const review = lessons.length > 0 && (
    <div className="gf-review">
      <p>You missed {reviewKinds.map((k) => RM_LESSON_WHAT[k]).join(" and ")} in an earlier question too. Want a quick refresher?</p>
      <div className="gf-review-btns">
        {lessons.map((l) => (
          <button
            key={l.concept}
            type="button"
            className="gf-review-btn"
            onClick={() => navigate(RM_LESSON_PATH, { state: { openConcept: l.concept } })}
          >
            {l.title} lesson ▶
          </button>
        ))}
      </div>
    </div>
  );
  const actions = finished && (
    <div className="gf-pip-actions">
      {reached ? (
        <>
          <button type="button" className="pip-btn" onClick={nextQuestion} disabled={saving}>Keep practicing</button>
          <span className="pip-actions-spacer" />
          <button type="button" className="pip-btn pip-btn--primary gf-go" onClick={() => navigate(CHALLENGE.path, { state: { learningAttempts: attempts } })} disabled={saving}>
            Go to Challenge mode ★
          </button>
        </>
      ) : (
        <>
          <span className="pip-actions-spacer" />
          <button type="button" className="pip-btn pip-btn--primary" onClick={nextQuestion} disabled={saving}>Next question ▶</button>
        </>
      )}
    </div>
  );

  // ---- Pip's mood and moves (as in FormationGuided) ----
  const pipRef = useRef(null);
  const beakRef = useRef(false);
  const viewed = viewing !== null ? results[viewing] : null;
  const moodName = viewed ? (viewed.ok ? "happy" : "thinking") : !last ? "normal" : last.ok ? "happy" : "thinking";
  useEffect(() => {
    pipRef.current?.setMood("normal");
    pipRef.current?.setMood(moodName);
  }, [moodName, at, id, viewing]);
  useEffect(() => { if (allRight) pipRef.current?.cheer(); }, [allRight, id]);
  const pointerOnRef = useRef(false);
  useEffect(() => {
    pointerOnRef.current = pointer !== null;
    pipRef.current?.point(pointer !== null);
  }, [pointer]);
  const bounceRef = useRef(null);
  useEffect(() => {
    const el = bounceRef.current;
    if (!el || reducedMotion() || viewing !== null || !last) return;
    const frames = allRight
      ? [{ transform: "none" }, { transform: "translateY(-26px) rotate(-8deg)" }, { transform: "translateY(0) rotate(4deg)" }, { transform: "translateY(-14px) rotate(-4deg)" }, { transform: "none" }]
      : last.ok
        ? [{ transform: "none" }, { transform: "translateY(-18px) scale(1.04)" }, { transform: "translateY(0) scale(0.97, 1.03)" }, { transform: "none" }]
        : [{ transform: "none" }, { transform: "rotate(-9deg)" }, { transform: "rotate(7deg)" }, { transform: "rotate(-4deg)" }, { transform: "none" }];
    el.animate(frames, { duration: allRight ? 1100 : 650, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
  }, [at, id, allRight, last, viewing]);
  const beak = {
    onTick: () => { beakRef.current = !beakRef.current; pipRef.current?.talk(beakRef.current); },
    onDone: () => pipRef.current?.talk(false),
  };

  // ---- The diagram ----
  const asking = step?.kind ?? null;
  const lineType = asking === "kind" ? draft : chosen;
  const endResult = resultOf("end");
  const placedEnd = endResult?.end ?? (asking === "end" ? draft : null);
  const lineState = results[0] ? (results[0].ok ? "is-ok" : "is-wrong") : "";
  const gapState = endResult ? (endResult.ok ? "is-ok" : "is-wrong") : lineState;
  // Part 1 shows the picked line as its tray piece sitting on the wire; once the question goes
  // on, the symbol sits at the end it was put on (none yet: the two ends wait for it).
  const showChip = lineType && (asking === "kind" || (finished && !scenario.end) || (finished && !results[0]?.ok));
  const showSymbol = chosen && results[0]?.ok && placedEnd;
  // The number boxes appear once the question gets to its numbers, not while the line or symbol is asked.
  // The part of the diagram a clicked (checked) row is about, so it lights up while its notes show.
  const viewedKind = viewing !== null ? steps[viewing]?.kind : null;
  const showMults = steps.some((s, i) => isMult(s.kind) && (i <= at || finished));
  const endSpot = (end) => (
    <button
      type="button"
      className={`rg-end at-${end}${placedEnd === end ? " is-placed" : ""}`}
      data-drop-target={`end-${end}`}
      onClick={() => place(end)}
      disabled={saving}
      aria-label={`Put the ${SYMBOL[chosen]} at ${nameAt(end)}`}
    >
      {placedEnd !== end && <span className="rg-end-ring" aria-hidden="true" />}
    </button>
  );
  const multBox = (end) => {
    const kind = end === "a" ? "multA" : "multB";
    const r = resultOf(kind);
    const active = asking === kind;
    const value = r?.value ?? (active ? draft : null);
    return (
      <span
        className={`rg-mult at-${end}${active ? " is-active" : ""}${r ? (r.ok ? " is-ok" : " is-wrong") : ""}${viewedKind === kind ? " is-viewed" : ""}`}
        data-drop-target={active ? `mult-${end}` : undefined}
        aria-label={`Number next to ${nameAt(end)}`}
      >
        {value ?? (active ? "?" : "")}
        {active && <DropSpot className="is-tight" />}
        {active && draft && <button type="button" className="rg-x at-corner" onClick={(e) => { e.stopPropagation(); setDraft(null); }} disabled={saving} aria-label="Remove this number" title="Remove this number">×</button>}
      </span>
    );
  };
  const classBox = (end) => (
    <div className={`rg-class${asking === "end" ? " is-target gf-spot-host" : ""}`} data-drop-target={asking === "end" ? `end-${end}` : undefined} onClick={asking === "end" ? () => place(end) : undefined}>
      {nameAt(end)}
      {asking === "end" && <DropSpot />}
    </div>
  );

  // ---- The rows under the diagram: one per part (checked rows open Pip's notes again) ----
  const row = (k) => {
    const s = steps[k];
    const result = results[k];
    if (s && result) {
      return (
        <button
          key={k}
          type="button"
          data-k={k}
          className={`gf-row is-done ${result.ok ? "is-ok" : "is-wrong"}${viewing === k ? " is-viewing" : ""}`}
          style={{ "--i": k }}
          onClick={() => setViewing(viewing === k ? null : k)}
          aria-pressed={viewing === k}
          title="See Pip's notes on this part"
        >
          <span className="rg-row-label">{ROW_LABEL[s.kind]}</span>
          <code>{result.typed}</code>
          <span className={`gf-row-mark gf-row-star${result.ok ? " is-on" : ""}`} role="img" aria-label={result.ok ? "Right" : "Not right"} />
        </button>
      );
    }
    if (s && k === at && !finished) {
      const here = s.kind === "multA" ? A : B;
      const value = s.kind === "kind"
        ? (draft ? draft : <span className="rg-placeholder">Drag a line onto the dashed line</span>)
        : s.kind === "end"
          ? (draft ? `${SYMBOL[chosen]} at ${nameAt(draft)}` : <span className="rg-placeholder">Drag the {SYMBOL[chosen]} to one end</span>)
          : (draft ? `${draft} next to ${here}` : <span className="rg-placeholder">Drag a number to its box</span>);
      return (
        <form key={k} data-k={k} className={`gf-row is-active is-status is-${s.kind}`} onSubmit={(e) => { e.preventDefault(); check(); }}>
          <span className="rg-row-label">{ROW_LABEL[s.kind]}</span>
          <span className="gf-input-wrap">
            <span className="gf-input rg-value">{value}</span>
          </span>
          <button type="submit" className="cdf-btn cdf-btn-check gf-check" disabled={!draft || saving}>Check</button>
        </form>
      );
    }
    // Rows still to come are dashed; rows the question turned out not to need keep their space.
    const needed = !results[0] || k < steps.length;
    return <div key={k} className={`gf-row ${needed ? "is-pending" : "rg-row-gone"}`} aria-hidden="true" />;
  };

  const markState = (part) => {
    if (step && !finished && part.kinds.includes(step.kind)) return "is-active";
    const graded = steps.map((s, i) => ({ s, r: results[i] })).filter(({ s, r }) => r && part.kinds.includes(s.kind));
    if (graded.length) return graded.at(-1).r.ok ? "is-ok" : "is-wrong";
    return "is-plain";
  };

  const tray = asking === "kind"
    ? { label: "Drag a line", pieces: LINES.map((type) => ({ key: type, value: type, drag: type, icon: <MiniLine type={type} large />, name: type, help: null, click: () => place(type) })) }
    : asking === "end"
      ? { label: "Drag the symbol", symbol: true, pieces: [{ key: chosen, value: chosen, drag: SYMBOL[chosen], icon: <Symbol type={chosen} at="b" size={1.3} />, name: SYMBOL[chosen], click: null }] }
      : isMult(asking)
        ? { label: "Drag a number", pieces: MULT_CHIPS.map(([value, words]) => ({ key: value, value, drag: value, icon: <code className="rg-chip-num">{value}</code>, name: null, help: words, click: () => place(value) })) }
        : { label: "", pieces: [] };

  return (
    <div className="app-shell">
      <ChallengeTopNav />
      <main className="class-diagram-formation formation-guided rel-guided">
        <ActivityTopBar right={<StreakMeter count={doneCount} unlocked={unlocked} onOpen={() => navigate(CHALLENGE.path, { state: { learningAttempts: attempts } })} />} />
        <div className="gf-head">
          <h1 className="cdf-title">{A} and {B}</h1>
          <span className="gf-tag">Guided by Pip</span>
        </div>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <p className="cdf-description gf-scenario ch-brief">
          <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
          {rmSegments(scenario.text).map((part, i) => (typeof part === "string"
            ? <span key={i}>{part}</span>
            : <mark key={i} className={`gf-mark is-kind ${markState(part)}`}>{part.text}</mark>))}
        </p>

        <div className="gf-stage">
          <div className="gf-avatar-wrap" style={{ "--pip-y": `${pointer ?? 0}px` }}>
            <div ref={bounceRef} className="gf-avatar-bounce">
              <PipAvatar
                className="gf-avatar"
                music={false}
                onReady={(pip) => { pipRef.current = pip; pip?.setMood(moodName); pip?.hover(true); pip?.point(pointerOnRef.current); }}
              />
              <span key={`spark-${id}-${at}`} className={`gf-sparks${last?.ok && viewing === null ? " is-on" : ""}${allRight ? " is-big" : ""}`} aria-hidden="true">
                <i /><i /><i /><i /><i /><i />
              </span>
            </div>
          </div>

          <div className="gf-centre">
            <div className="gf-box-wrap">
              {allRight && <span key={`stamp-${id}`} className="gf-stamp" aria-hidden="true">★ Connected ★</span>}
              {pointer !== null && <span className="gf-pointer" style={{ top: pointer }} aria-hidden="true">▶</span>}
              <div ref={boxRef} className={`gf-box rg-board${allRight ? " is-complete" : ""}`} key={id}>
                {/* The tray keeps its height when it empties, so nothing below it moves. */}
                <div className={`rg-tray${tray.pieces.length ? "" : " is-empty"}`} role="group" aria-label={tray.label || "Tray"}>
                  <span className="rg-tray-label">{tray.label || "Done"}</span>
                  <div className="rg-pieces">
                    {tray.pieces.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        className={`rg-piece${tray.symbol ? " is-symbol" : ""}${asking === "kind" ? " is-line" : ""}${p.click && draft === p.value ? " is-picked" : ""}`}
                        onPointerDown={(e) => startDrag(e, p.value, p.drag, handleDrop)}
                        onClick={() => p.click?.()}
                        disabled={saving}
                        title={tray.symbol ? "Drag it to one end of the line, or click an end" : "Drag it onto the diagram, or click it"}
                      >
                        {p.icon}
                        {p.name && <span className="rg-piece-name">{p.name}</span>}
                        {p.help && <span className="rg-piece-help">{p.help}</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rg-diagram">
                  {classBox("a")}
                  <div
                    className={`rg-gap${lineType ? " is-filled" : ""}${asking === "kind" ? " is-waiting" : ""}${viewedKind === "kind" ? " is-viewed" : ""} ${asking === "end" ? lineState : gapState}`}
                    data-drop-target={asking === "kind" ? "line" : undefined}
                  >
                    <span className={`rg-wire${lineType ? "" : " is-dashed"}`} aria-hidden="true" />
                    {asking === "kind" && <DropSpot className="is-wire" />}
                    {showChip && (
                      <span className="rg-chip" key={lineType}>
                        <MiniLine type={lineType} /> {lineType}
                        {asking === "kind" && draft && <button type="button" className="rg-x at-corner" onClick={() => setDraft(null)} disabled={saving} aria-label="Remove this line" title="Remove this line">×</button>}
                      </span>
                    )}
                    {showSymbol && (
                      <span className={`rg-end-sym at-${placedEnd}${viewedKind === "end" ? " is-viewed" : ""}`} key={placedEnd}>
                        <Symbol type={chosen} at={placedEnd} size={1.2} />
                        {asking === "end" && draft && <button type="button" className="rg-x at-corner" onClick={(e) => { e.stopPropagation(); setDraft(null); }} disabled={saving} aria-label="Remove the symbol" title="Remove the symbol">×</button>}
                      </span>
                    )}
                    {asking === "end" && <>{endSpot("a")}{endSpot("b")}</>}
                    {showMults && <>{multBox("a")}{multBox("b")}</>}
                  </div>
                  {classBox("b")}
                </div>

                <div className="rg-rows">
                  {Array.from({ length: ROWS }, (_, k) => row(k))}
                </div>
              </div>
            </div>
            <p className={`gf-box-tip${at > 0 ? "" : " is-off"}`}>Click a checked row to see Pip&apos;s notes on it.</p>
          </div>

          <section className="gf-pip-panel">
            <div className={`pip-dialog gf-dialog is-${moodName}${allRight && viewing === null ? " is-win" : ""}`} key={`${id}-${at}-${viewing}`}>
              <div className="pip-dialog-head">
                <span className="pip-name">PIP</span>
              </div>
              <div className="gf-pip-bubble" aria-live="polite">
                {viewed ? (
                  <TypeOut
                    {...beak}
                    after={(
                      <div className="gf-pip-actions">
                        <span className="pip-actions-spacer" />
                        <button type="button" className="pip-btn" onClick={() => setViewing(null)}>◀ Back to {finished ? "the summary" : "the current part"}</button>
                      </div>
                    )}
                  >
                    <p className="gf-pip-recall">Your answer for the <mark className="gf-said is-kind">{ROW_LABEL[steps[viewing].kind].toLowerCase()}</mark>:</p>
                    {notesOn(viewed, steps[viewing].kind, true)}
                  </TypeOut>
                ) : (
                  <TypeOut {...beak} after={(review || actions) && <>{review}{actions}</>}>
                    {feedback}
                    <p className="gf-pip-ask">{ask}</p>
                  </TypeOut>
                )}
              </div>
            </div>
          </section>
        </div>
        <TestAnswerKey
          answers={[
            scenario.line,
            ...(scenario.end ? [`${SYMBOL[scenario.line]} at ${nameAt(scenario.end)}`] : []),
            ...(scenario.multB ? [`${multAnswer(scenario.multB)} next to ${B}`, `${multAnswer(scenario.multA)} next to ${A}`] : []),
          ]}
          current={finished ? -1 : at}
          tools={at > 0 && <button type="button" onClick={retryLast} className="gf-answer-toggle" disabled={saving}>Retry last part (testing)</button>}
        />
        {previewElement}
        {flyer && (
          <span key={flyer.key} ref={flyerRef} className="gf-flyer is-kind" style={{ left: flyer.x, top: flyer.y }} aria-hidden="true">
            {flyer.text}
          </span>
        )}
        <PartyPop active={celebrate} message={null} onDone={() => setCelebrate(false)} />
      </main>
    </div>
  );
}
