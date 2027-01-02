/*
 * FormationGuided.jsx: guided Class Diagram Formation (/skill-development/class-diagram-formation).
 * Purpose: Pip builds a class with the learner one typed answer at a time, so they learn the
 * rules while they form the diagram. (Learn the Basics already practises picking pieces with
 * drag and drop; here the learner writes each part.)
 * What it does:
 *   - Pip introduces the scenario and highlights the words for the class name. The learner types
 *     the class name, then each highlighted attribute (visibility, name : Type), then each method
 *     (visibility, name() : Type).
 *   - One try per box: Check grades it once. Right: Pip congratulates. Wrong: Pip says which
 *     rule it broke and the rules for that part, never the answer. Either way it moves on.
 *   - There is no Next while a question runs; "Next question" shows once it is finished.
 *   - Nothing is scored here. Every finished question is saved under GUIDED_FORMATION_KEY as
 *     completed or not (1/1 or 0/1), with how each part went. After GUIDED_GOAL all right in a
 *     row (a miss starts the count over), Pip sends the learner to Challenge mode, which keeps
 *     the metrics. The top bar shows the streak.
 *   - Adaptive: when the learner keeps missing one kind of part (class name, attribute or
 *     method, over this and earlier sessions), Pip shows its rules before the next try of that
 *     kind and offers the Learn the Basics lesson that teaches it.
 * Look and motion: the class box sits in the middle with Pip under it, in the same black
 * dialogue box and 3D owl as the Pip tour (no music here). A pointer glides to the row Pip is
 * talking about, the highlighted words float from the scenario into that row, Pip's words type
 * out while its beak moves (click to skip), and a check makes the row flash (right) or shake
 * (wrong) while Pip hops or thinks. Clicking a checked row shows Pip's notes on it again.
 * Every moving part has its space reserved, and the motion is off for reduced motion.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SCENARIOS } from "../questionBank/classDiagramFormation.jsx";
import {
  GUIDED_FORMATION,
  GUIDED_FORMATION_KEY,
  GUIDED_GOAL,
  GUIDED_LESSONS,
  guidedHistory,
  guidedPassed,
  guidedRuns,
  guidedStreakOf,
  guidedNeedsLesson,
  guidedSegments,
  guidedSteps,
} from "../questionBank/formationGuided.js";
import {
  ATTRIBUTE_RULES,
  CLASS_NAME_RULES,
  METHOD_RULES,
  gradeAttribute,
  gradeClassName,
  gradeMethod,
  guidedVariants,
} from "../utils/formationGrade.js";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { CHALLENGES } from "../utils/challenges";
import ChallengeTopNav from "../components/challenge/ChallengeTopNav";
import ActivityTopBar from "../components/ActivityTopBar";
import PipAvatar from "../components/pip/PipAvatar";
import { StreakMeter, TypeOut } from "../components/guided/GuidedParts";
import { levelFor, pickByLevel, reducedMotion, shuffle } from "../components/guided/guidedUtils";
import PartyPop from "../components/PartyPop";
import TestAnswerKey from "../components/TestAnswerKey";
import { playDropTing } from "../utils/practiceSounds";
import "../css/class_diagram_formation.css";
import "../css/pip_tutor.css";
import "../css/formation_guided.css";

const RULES = { class: CLASS_NAME_RULES, attr: ATTRIBUTE_RULES, method: METHOD_RULES };
const PLACEHOLDER = { class: "ClassName", attr: "sign name : Type", method: "sign name() : Type" };
const CHALLENGE = CHALLENGES["class-diagram-formation"];
// Testing-only answer key: every line the box accepts, each accepted name with each accepted
// type (gradeClassName / gradeAttribute / gradeMethod in formationGrade.js).
const LISTS = ["List", "ArrayList", "Set", "Map"];
// The "also" groups are the other names and types the grader takes for the part (guidedVariants).
function answerFor(step, guide) {
  if (step.kind === "class") return { head: "Class name", options: guide.className };
  const also = (part, kind) => {
    const v = guidedVariants(part, kind, gradeCtx(step, guide));
    return [{ label: "also as names", items: v.names }, { label: "other types", items: v.types }];
  };
  if (step.kind === "attr") {
    const a = guide.attributes[step.index];
    return {
      head: `Attribute ${step.index + 1}`,
      options: a.names.flatMap((name) => a.types.map((type) => `- ${name} : ${type}`)),
      note: a.types.some((type) => LISTS.includes(type)) ? "List<Item> counts as List" : null,
      also: also(a, "attribute"),
    };
  }
  const m = guide.methods[step.index];
  return {
    head: `Method ${step.index + 1}`,
    options: m.names.flatMap((name) => m.returns.map((type) => `+ ${name}() : ${type}`)),
    note: "parameters are optional, written name : Type",
    also: also(m, "method"),
  };
}

const ALL_IDS = Object.keys(GUIDED_FORMATION).map(Number);

// What the grader knows for one part: the scenario's words and the class name widen what counts
// as the same name, and the other parts of the same kind (siblings) narrow it (formationGrade.js).
function gradeCtx(step, guide) {
  const others = (list) => list.filter((_, i) => i !== step.index).flatMap((part) => part.names);
  return {
    className: guide.className[0],
    text: guide.text.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, "$1"),
    siblings: others(step.kind === "attr" ? guide.attributes : guide.methods),
  };
}

function grade(step, guide, typed) {
  if (step.kind === "class") return gradeClassName(typed, guide.className);
  if (step.kind === "attr") return gradeAttribute(typed, guide.attributes[step.index], gradeCtx(step, guide));
  return gradeMethod(typed, guide.methods[step.index], gradeCtx(step, guide));
}

// What Pip asks for a step. first: the first attribute (or method) after the step before it.
function askFor(step, first, title) {
  const said = <mark className={`gf-said is-${step.kind}`}>{step.mark}</mark>;
  if (step.kind === "class") {
    return <>Let&apos;s build <strong>{title}</strong>! First, name the class for {said}.</>;
  }
  if (step.kind === "attr") {
    return first
      ? <>Attributes next. Type {said} as <code>sign name : Type</code>.</>
      : <>Next attribute: {said}.</>;
  }
  return first
    ? <>Methods next. Type {said} as <code>sign name() : Type</code>.</>
    : <>Next method: {said}.</>;
}

// The headline when a whole class is right (picked per scenario, so it varies).
const WIN_LINES = ["Flawless build!", "Clean class!", "Spot on!", "Nailed it!", "Perfect blueprint!"];

const PRAISE = {
  class: (typed) => <>Yes! <code>{typed}</code> is right.</>,
  attr: (typed) => <>Nice! <code>{typed}</code> is right.</>,
  method: (typed) => <>Great! <code>{typed}</code> is right.</>,
};

export default function FormationGuided() {
  const location = useLocation();
  const navigate = useNavigate();
  const { attempts, priorAttempts, recordAttempt, trackingError } = useLearningAttemptTracking(location.state?.learningAttempts);
  // Finished here counts at once, even before (or if) the save gets through.
  const [justPassed, setJustPassed] = useState([]);
  const passed = new Set([...guidedPassed(attempts), ...justPassed]);

  const [queue] = useState(() => shuffle(ALL_IDS));
  const [currentId, setCurrentId] = useState(null);
  const [sessionRuns, setSessionRuns] = useState([]);
  // The level of the next question follows this visit's results (levelFor), from level 1: up after a perfect run, down only after two misses.
  const levelOf = (x) => GUIDED_FORMATION[x]?.level ?? 1;
  const runs = sessionRuns;
  const id = currentId ?? pickByLevel(queue, levelOf, levelFor(runs), passed);
  const guide = GUIDED_FORMATION[id];
  // The newer, harder questions carry their own title; the first ten share it with SCENARIOS.
  const title = guide.title ?? SCENARIOS.find((s) => s.id === id)?.title;
  const steps = guidedSteps(guide);

  const [results, setResults] = useState([]);
  // How each part went this visit ([{ kind, ok }]); with the saved ones, Pip adapts to it.
  const [sessionLog, setSessionLog] = useState([]);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  // A checked row the learner clicked to see Pip's notes on it again (null: the current part).
  const [viewing, setViewing] = useState(null);
  const inputRef = useRef(null);

  const at = results.length;
  const finished = at >= steps.length;
  const step = steps[at];
  const allRight = finished && results.every((r) => r.ok);
  const { progress: doneCount, unlocked, streak } = guidedStreakOf([...guidedRuns(priorAttempts), ...sessionRuns]);
  const history = [...guidedHistory(priorAttempts), ...sessionLog];
  // One round = one try of one question on this visit (the same scenario again is a new round).
  const [round, setRound] = useState(0);
  const roundKey = `visit-${round}`;

  // ---- Motion: where Pip sits, and the word that floats into the row ----
  const boxRef = useRef(null);

  const [pointer, setPointer] = useState(null);
  const [flyer, setFlyer] = useState(null);
  const flyerRef = useRef(null);

  // The pointer beside the box glides to the row Pip is talking about (none once finished).
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const fit = () => {
      const row = viewing !== null ? box.querySelector(`[data-k="${viewing}"]`) : box.querySelector(".gf-row.is-active");
      if (!row) { setPointer(null); return; }
      const r = row.getBoundingClientRect();
      setPointer(r.top - box.getBoundingClientRect().top + r.height / 2);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [at, id, viewing]);

  // The 3D Pip: its mood follows the last answer (it hops when happy), it cheers for a class
  // with every part right, and its beak moves while its words type out.
  const pipRef = useRef(null);
  const beakRef = useRef(false);

  // The highlighted words lift out of the scenario and float into the row Pip is asking about.
  useLayoutEffect(() => {
    if (finished || reducedMotion()) return;
    const mark = document.querySelector(".gf-scenario .gf-mark.is-active");
    const row = boxRef.current?.querySelector(".gf-row.is-active");
    if (!mark || !row) return;
    const a = mark.getBoundingClientRect();
    const b = row.getBoundingClientRect();
    setFlyer({ key: `${id}-${at}`, text: mark.textContent, kind: step.kind, x: a.left, y: a.top, dx: b.left + 14 - a.left, dy: b.top + b.height / 2 - a.top - a.height / 2 });
  }, [at, id, finished, step?.kind]);
  useEffect(() => {
    const el = flyerRef.current;
    if (!el || !flyer) return undefined;
    const anim = el.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1, offset: 0 },
        { transform: "translate(0, -14px) scale(1.12)", opacity: 1, offset: 0.25 },
        { transform: `translate(${flyer.dx}px, ${flyer.dy}px) scale(0.92)`, opacity: 0.9, offset: 0.85 },
        { transform: `translate(${flyer.dx}px, ${flyer.dy}px) scale(0.8)`, opacity: 0, offset: 1 },
      ],
      { duration: 950, delay: 250, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "both" },
    );
    anim.onfinish = () => setFlyer(null);
    return () => anim.cancel();
  }, [flyer]);

  useEffect(() => { inputRef.current?.focus({ preventScroll: true }); }, [at, id]);

  async function check() {
    const typed = draft.trim();
    if (!typed || finished || saving) return;
    setCurrentId(id);
    setViewing(null);
    const result = { ...grade(step, guide, typed), typed };
    const next = [...results, result];
    setResults(next);
    setDraft("");
    setSessionLog((log) => [...log, { kind: step.kind, ok: result.ok, round: roundKey }]);
    if (result.ok) playDropTing(next.filter((r) => r.ok).length);
    if (next.length === steps.length) {
      const allOk = next.every((r) => r.ok);
      if (allOk) {
        setCelebrate(true);
        setJustPassed((list) => [...list, String(id)]);
      }
      setSessionRuns((runs) => [...runs, allOk]);
      // Completion only (no score); the per-part results feed Pip's adaptive help.
      setSaving(true);
      await recordAttempt({
        activityKey: GUIDED_FORMATION_KEY,
        scenarioKey: id,
        correctElements: allOk ? 1 : 0,
        requiredElements: 1,
        completed: allOk,
        submittedResponse: {
          answers: next.map((r) => r.typed),
          results: next.map((r, i) => ({ kind: steps[i].kind, ok: r.ok })),
        },
      });
      setSaving(false);
    }
  }

  // Testing only (shown by TestAnswerKey while SHOW_ANSWER_KEY is on): undo the last checked
  // box so it can be tried again, with what was typed still in it. A question that was already
  // saved stays saved.
  function retryLast() {
    if (!at || saving) return;
    setViewing(null);
    setDraft(results[at - 1].typed);
    setResults(results.slice(0, -1));
    setSessionLog((log) => log.slice(0, -1));
    if (finished) setSessionRuns((runs) => runs.slice(0, -1));
  }

  function nextQuestion() {
    setCurrentId(pickByLevel(queue, levelOf, levelFor(runs), passed, id));
    setResults([]);
    setDraft("");
    setViewing(null);
    setRound((n) => n + 1);
  }

  // Pip's notes on one checked part: praise, or what was off plus the rules for that part.
  // withRules: the rules too (when a past box is opened); right after a check Pip keeps it short.
  const notesOn = (result, kind, withRules = false) => (result.ok
    ? (
      <div className="gf-pip-line is-ok">
        <p>{PRAISE[kind](result.typed)}</p>
        {result.note && <p className="gf-note">{result.note}</p>}
      </div>
    )
    : (
      <div className="gf-pip-line is-wrong">
        <p>Not quite.</p>
        <ul className="gf-problems">{result.problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>
        {withRules && (
          <>
            <p className="gf-rules-head">The rules for {kind === "class" ? "a class name" : kind === "attr" ? "an attribute" : "a method"}:</p>
            <ul className="gf-rules">{RULES[kind].map((rule) => <li key={rule}>{rule}</li>)}</ul>
          </>
        )}
      </div>
    ));
  // Pip's box: what the last answer showed, then what comes next.
  const last = results[at - 1];
  const lastStep = steps[at - 1];
  // With every part right, the win takes the whole box (no note on the last line).
  const feedback = last && !(allRight && !last.note) && notesOn(last, lastStep.kind);
  const reached = allRight && unlocked;
  const ask = !finished
    ? askFor(step, at === 0 || steps[at - 1].kind !== step.kind, title)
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
  // The lesson Pip suggests: only when a kind missed in an earlier question is missed again in
  // this one (never for a first miss, nor for two misses in the same question).
  const needsLesson = (kind) => guidedNeedsLesson(history, kind, roundKey);
  // Once the class is finished, every kind that needs it gets its lesson (attributes and methods,
  // say), not just the first one.
  const reviewKinds = finished
    ? ["class", "attr", "method"].filter(needsLesson)
    : last && !last.ok && needsLesson(lastStep.kind) ? [lastStep.kind] : [];
  const lessons = reviewKinds.map((kind) => ({ kind, ...GUIDED_LESSONS[kind] }));
  const missedWhat = lessons.map((l) => l.what).join(" and ");
  const review = lessons.length > 0 && (
    <div className="gf-review">
      <p>You missed {missedWhat} in an earlier question too. Want a quick refresher?</p>
      <div className="gf-review-btns">
        {lessons.map((l) => (
          <button
            key={l.kind}
            type="button"
            className="gf-review-btn"
            onClick={() => navigate(l.path, { state: { openConcept: l.concept } })}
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

  const viewed = viewing !== null ? results[viewing] : null;
  const moodName = viewed ? (viewed.ok ? "happy" : "thinking") : !last ? "normal" : last.ok ? "happy" : "thinking";
  useEffect(() => {
    // Back to normal first, so Pip hops again for each right answer in a row.
    pipRef.current?.setMood("normal");
    pipRef.current?.setMood(moodName);
  }, [moodName, at, id, viewing]);
  useEffect(() => { if (allRight) pipRef.current?.cheer(); }, [allRight, id]);
  // When Pip glides to another row, it beats its wings for the trip.
  const lastPointer = useRef(null);
  // Pip points its wand at the row while there is one to point at.
  const pointerOnRef = useRef(false);
  useEffect(() => {
    pointerOnRef.current = pointer !== null;
    pipRef.current?.point(pointer !== null);
  }, [pointer]);
  useEffect(() => {
    const from = lastPointer.current;
    lastPointer.current = pointer;
    if (from !== null && pointer !== null && Math.abs(pointer - from) > 4) pipRef.current?.fly(pointer < from ? 1 : -1, 0.65);
  }, [pointer]);
  // The owl itself reacts too: a hop for a right part, a puzzled wobble for a wrong one,
  // a little spin for a class with every part right.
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

  // The diagram: every row is there from the start, so nothing moves as it fills in.
  const resultOf = (kind, index) => {
    const k = steps.findIndex((s) => s.kind === kind && s.index === index);
    return { k, result: results[k], active: k === at };
  };
  const row = (kind, index) => {
    const { k, result, active } = resultOf(kind, index);
    if (result) {
      // Click a checked row to see Pip's notes on it again (click again, or Back, to return).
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
          <code>{result.typed}</code>
          <span className={`gf-row-mark gf-row-star${result.ok ? " is-on" : ""}`} role="img" aria-label={result.ok ? "Right" : "Not right"} />
        </button>
      );
    }
    if (active) {
      return (
        <form key={k} data-k={k} className={`gf-row is-active is-${kind}`} onSubmit={(e) => { e.preventDefault(); check(); }}>
          {/* The box Pip is asking about shines: twinkling sparkles round its edge. */}
          <span className="gf-input-wrap">
            <input
              ref={inputRef}
              className="gf-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={PLACEHOLDER[kind]}
              aria-label={kind === "class" ? "Class name" : kind === "attr" ? "Attribute line" : "Method line"}
              spellCheck={false}
              autoComplete="off"
            />
            <span className="gf-glints" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
          </span>
          <button type="submit" className="cdf-btn cdf-btn-check gf-check" disabled={!draft.trim() || saving}>Check</button>
        </form>
      );
    }
    return <div key={k} className="gf-row is-pending" aria-hidden="true" />;
  };

  const markState = (part) => {
    const { result, active } = resultOf(part.kind, part.index);
    if (active) return "is-active";
    if (result) return result.ok ? "is-ok" : "is-wrong";
    return "is-plain";
  };

  return (
    <div className="app-shell">
      <ChallengeTopNav />
      <main className="class-diagram-formation formation-guided">
        <ActivityTopBar right={<StreakMeter count={doneCount} unlocked={unlocked} onOpen={() => navigate(CHALLENGE.path, { state: { learningAttempts: attempts } })} />} />
        <div className="gf-head">
          <h1 className="cdf-title">{title}</h1>
          <span className="gf-tag">Guided by Pip</span>
        </div>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <p className="cdf-description gf-scenario ch-brief">
          <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
          {guidedSegments(guide.text).map((part, i) => (typeof part === "string"
            ? <span key={i}>{part}</span>
            : <mark key={i} className={`gf-mark is-${part.kind} ${markState(part)}`}>{part.text}</mark>))}
        </p>

        {/* Three columns: Pip (left), the class box (centre), Pip's dialogue box (right). */}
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
            {allRight && <span key={`stamp-${id}`} className="gf-stamp" aria-hidden="true">★ Class built ★</span>}
            {pointer !== null && <span className="gf-pointer" style={{ top: pointer }} aria-hidden="true">▶</span>}
            <div ref={boxRef} className={`cdf-uml-box gf-box${steps.length > 4 ? " is-long" : ""}${allRight ? " is-complete" : ""}`} key={id}>
              <div className="cdf-uml-section cdf-uml-class gf-section">
                <span className="cdf-section-label">Class Name</span>
                {row("class", 0)}
              </div>
              <div className="cdf-uml-section cdf-uml-attributes gf-section">
                <span className="cdf-section-label">Attributes</span>
                {guide.attributes.map((_, i) => row("attr", i))}
              </div>
              <div className="cdf-uml-section cdf-uml-methods gf-section">
                <span className="cdf-section-label">Methods</span>
                {guide.methods.map((_, i) => row("method", i))}
              </div>
            </div>
          </div>
          <p className={`gf-box-tip${at > 0 ? "" : " is-off"}`}>Click a checked box to see Pip&apos;s notes on it.</p>
          </div>

          {/* Pip's words, in the same dialogue box as the Pip tour. */}
          <section className="gf-pip-panel">
            <div className={`pip-dialog gf-dialog is-${moodName}${allRight && viewing === null ? " is-win" : ""}`} key={`${id}-${at}-${viewing}`}>
              <div className="pip-dialog-head">
                <span className="pip-name">PIP</span>
              </div>
              <div className="gf-pip-bubble" key={`${id}-${at}-${viewing}`} aria-live="polite">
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
                    <p className="gf-pip-recall">Your answer for <mark className={`gf-said is-${steps[viewing].kind}`}>{steps[viewing].mark}</mark>:</p>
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
          answers={steps.map((s) => answerFor(s, guide))}
          current={at}
          tools={at > 0 && <button type="button" onClick={retryLast} className="gf-answer-toggle" disabled={saving}>Retry last box (testing)</button>}
        />
        {flyer && (
          <span
            key={flyer.key}
            ref={flyerRef}
            className={`gf-flyer is-${flyer.kind}`}
            style={{ left: flyer.x, top: flyer.y }}
            aria-hidden="true"
          >
            {flyer.text}
          </span>
        )}
        <PartyPop active={celebrate} message={null} onDone={() => setCelebrate(false)} />
      </main>
    </div>
  );
}
