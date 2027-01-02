/*
 * OOPModelingGuided.jsx: guided "OOP-Based Class Modeling" (/skill-development/oop-class-modeling).
 * Purpose: Pip models two classes with the learner one part at a time, as Learn the Basics GO4
 * teaches the pillars: each member's class and visibility (encapsulation), the line between the
 * classes, then «abstract» for a parent (abstraction) or the number next to the other class.
 * What it does:
 *   - A member: Pip highlights the words about it. The learner drags it into one of the two
 *     classes (or clicks a class) and picks + - # for it, then Check. Both are checked together.
 *   - The line: drag one of the four lines onto the dashed line (or click it), then Check. Only
 *     when it is right does the last part come (so it never hints at the line): «abstract» or
 *     plain for an Inheritance parent, or the number next to the right-hand class.
 *   - A part that shows an OOP pillar (pillarOf: a member, an inheritance line, «abstract»)
 *     asks one more thing once it is right: which pillar it is. The tray turns into the four
 *     pillars and the same row is checked again; a wrong pillar makes the question not all right.
 *   - One Check per part. Right: Pip says so. Wrong: Pip reads the learner's own choice back and
 *     asks about it, never the answer.
 *   - Nothing is scored. Every finished question is saved under OOP_GUIDED_KEY as completed or
 *     not (1/1 or 0/1), with how each part went. GUIDED_GOAL in a row with every part right opens
 *     Challenge mode. A part missed again in a later question gets a Learn the Basics lesson.
 * Look and motion: the stage of the other guided activities (RelationshipsMultiplicityGuided.jsx):
 * 3D Pip on the left, the two classes in the middle, Pip's box on the right. Clicking a checked
 * step (or a checked member in a class) shows Pip's notes on it again.
 * Styles: formation_guided.css, relationships_guided.css, oop_guided.css.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  OOP_GUIDED_KEY,
  OOP_GUIDED_SCENARIOS,
  OOP_LESSONS,
  PILLARS,
  PILLAR_CONCEPT,
  PILLAR_MEANS,
  VIS,
  VIS_MEANS,
  VIS_NAME,
  VIS_SHORT,
  isMethod,
  memberName,
  oopAnswers,
  oopGrade,
  oopSegments,
  oopSteps,
  pillarOf,
} from "../questionBank/oopModelingGuided.js";
import { LINES, LINE_CONCEPT, LINE_MEANING, MULT_CHIPS, howMany, lineQuestion, plural } from "../questionBank/relationshipsMultiplicity.js";
import { GUIDED_GOAL, guidedHistory, guidedNeedsLesson, guidedPassed, guidedRuns, guidedStreakOf } from "../questionBank/formationGuided.js";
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
import "../css/oop_guided.css";

const CHALLENGE = CHALLENGES["oop-class-modeling"];
const WIN_LINES = ["Perfect model!", "Well built!", "Spot on!", "Nailed it!", "Clean design!"];
const STEP_LABEL = { member: "Member", line: "Line", abstract: "Abstract", mult: "Number", pillar: "Pillar" };

export default function OOPModelingGuided() {
  const location = useLocation();
  const navigate = useNavigate();
  const { startDrag, previewElement } = usePointerDragDrop();
  const { attempts, priorAttempts, recordAttempt, trackingError } = useLearningAttemptTracking(location.state?.learningAttempts);
  const [justPassed, setJustPassed] = useState([]);
  const passed = new Set([...guidedPassed(attempts, OOP_GUIDED_KEY), ...justPassed]);

  const [queue] = useState(() => shuffle(OOP_GUIDED_SCENARIOS.map((s) => s.id)));
  const [currentId, setCurrentId] = useState(null);
  const [sessionRuns, setSessionRuns] = useState([]);
  // The level of the next question follows this visit's results (levelFor), from level 1: up after a perfect run, down only after two misses.
  const levelOf = (x) => OOP_GUIDED_SCENARIOS.find((s) => s.id === x)?.level ?? 1;
  const runs = sessionRuns;
  const id = currentId ?? pickByLevel(queue, levelOf, levelFor(runs), passed);
  const scenario = OOP_GUIDED_SCENARIOS.find((s) => s.id === id);
  const A = scenario.classA;
  const B = scenario.classB;
  const nameAt = (end) => (end === "a" ? A : B);

  const [results, setResults] = useState([]);
  const [sessionLog, setSessionLog] = useState([]);
  // What is on the diagram for the part being asked: for a member { owner, vis }; otherwise the
  // line, "abstract" / "plain", or the number.
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [round, setRound] = useState(0);
  const roundKey = `visit-${round}`;

  const steps = oopSteps(scenario, results);
  const at = results.length;
  // A right part that shows a pillar waits for its pillar before the next part comes.
  const pillarDueIn = (rs) => {
    const r = rs.at(-1);
    return Boolean(r && r.ok && r.pillar === undefined && pillarOf(scenario, oopSteps(scenario, rs)[rs.length - 1]));
  };
  const pillarDue = pillarDueIn(results);
  const finished = at >= steps.length && !pillarDue;
  const step = pillarDue ? steps[at - 1] : steps[at];
  const asking = finished ? null : pillarDue ? "pillar" : step.kind;
  const nowAt = pillarDue ? at - 1 : at; // the part being asked about
  const partOk = (r) => r.ok && r.pillarOk !== false;
  const allRight = finished && results.every(partOk);
  const lineAt = scenario.members.length;
  const lineResult = results[lineAt];
  const chosen = lineResult?.choice ?? null;
  const { progress: doneCount, unlocked, streak } = guidedStreakOf([...guidedRuns(priorAttempts, OOP_GUIDED_KEY), ...sessionRuns]);
  const history = [...guidedHistory(priorAttempts, OOP_GUIDED_KEY), ...sessionLog];
  const draftReady = asking === "member" ? Boolean(draft?.owner && draft?.vis) : Boolean(draft);

  // ---- Motion: Pip points at the diagram; the highlighted words float onto the part ----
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
      const target = finished && viewing === null ? null : box.querySelector(".og-diagram");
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
    const box = boxRef.current;
    const target = asking === "pillar" ? box?.querySelector(".gf-row .rg-value")
      : asking === "member" ? box?.querySelector(".og-member-piece")
      : asking === "mult" ? box?.querySelector(".rg-mult.is-active")
        : asking === "abstract" ? box?.querySelector(".og-class.at-a .og-name")
          : box?.querySelector(".rg-gap");
    if (!mark || !target) return;
    // Starts on the first line of the words (a highlight can wrap onto two lines) and flies to
    // the centre of the target; the flight is measured from the copy's own size (below).
    const a = mark.getClientRects()[0] ?? mark.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    setFlyer({ key: `${id}-${at}`, text: mark.textContent, x: a.left, y: a.top, tx: b.left + b.width / 2, ty: b.top + b.height / 2 });
  }, [at, id, finished, asking]);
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
  const placeOwner = (owner) => place({ vis: null, ...draft, owner });
  const placeVis = (vis) => place({ owner: null, ...draft, vis });
  function handleDrop(payload, target) {
    if (!step) return;
    const end = target === "class-a" ? "a" : target === "class-b" ? "b" : null;
    if (asking === "member") {
      if (payload === "member" && end) placeOwner(end);
      if (payload.startsWith?.("vis:") && (end || target === "draft-member")) placeVis(payload.slice(4));
    }
    if (asking === "line" && target === "line") place(payload);
    if (asking === "abstract" && end === "a") place(payload);
    if (asking === "mult" && target === "mult-b") place(payload);
    if (asking === "pillar" && target === "pillar") place(payload);
  }

  const typedOf = (s, r) => {
    if (s.kind === "member") return `${r.vis} ${memberName(s.member.text)} in ${nameAt(r.owner)}`;
    if (s.kind === "line") return r.choice;
    if (s.kind === "abstract") return r.value === "abstract" ? `«abstract» ${A}` : `${A} plain`;
    return `${r.value} next to ${B}`;
  };

  async function check() {
    if (!draftReady || finished || saving) return;
    setCurrentId(id);
    setViewing(null);
    if (asking === "pillar") {
      const ok = draft === pillarOf(scenario, step);
      const next = results.map((r, i) => (i === at - 1 ? { ...r, pillar: draft, pillarOk: ok } : r));
      setResults(next);
      setDraft(null);
      setSessionLog((log) => [...log, { kind: "pillar", ok, round: roundKey }]);
      if (ok) playDropTing(next.filter(partOk).length);
      await finishIfDone(next);
      return;
    }
    const graded = oopGrade(scenario, step, draft);
    const result = { ...graded, typed: typedOf(step, graded) };
    const next = [...results, result];
    setResults(next);
    setDraft(null);
    setSessionLog((log) => [...log, { kind: step.kind, ok: result.ok, round: roundKey }]);
    if (result.ok) playDropTing(next.filter(partOk).length);
    await finishIfDone(next);
  }

  // The question is done once every part is checked and the last one needs no pillar.
  async function finishIfDone(next) {
    const nextSteps = oopSteps(scenario, next);
    if (next.length === nextSteps.length && !pillarDueIn(next)) {
      const allOk = next.every(partOk);
      if (allOk) {
        setCelebrate(true);
        setJustPassed((list) => [...list, String(id)]);
      }
      setSessionRuns((runs) => [...runs, allOk]);
      const lastPart = next.length > lineAt + 1 ? next[lineAt + 1].value : null;
      setSaving(true);
      await recordAttempt({
        activityKey: OOP_GUIDED_KEY,
        scenarioKey: id,
        correctElements: allOk ? 1 : 0,
        requiredElements: 1,
        completed: allOk,
        submittedResponse: {
          members: scenario.members.map((mem, i) => ({ id: mem.id, owner: next[i].owner, vis: next[i].vis })),
          relationship: next[lineAt].choice,
          abstract: scenario.line === "Inheritance" ? lastPart : null,
          multiplicity: scenario.line === "Inheritance" ? null : lastPart,
          pillars: next.map((r) => r.pillar ?? null),
          results: next.flatMap((r, i) => [{ kind: nextSteps[i].kind, ok: r.ok }, ...(r.pillar !== undefined ? [{ kind: "pillar", ok: r.pillarOk }] : [])]),
        },
      });
      setSaving(false);
    }
  }

  // Testing only (TestAnswerKey): undo the last checked part, with the choice put back.
  function retryLast() {
    if (!at || saving) return;
    const lastResult = results[at - 1];
    const lastKind = steps[at - 1].kind;
    setViewing(null);
    if (lastResult.pillar !== undefined) {
      const { pillar, ...rest } = lastResult;
      delete rest.pillarOk;
      setDraft(pillar);
      setResults([...results.slice(0, -1), rest]);
      setSessionLog((log) => log.slice(0, -1));
      if (finished) setSessionRuns((runs) => runs.slice(0, -1));
      return;
    }
    setDraft(lastKind === "member" ? { owner: lastResult.owner, vis: lastResult.vis } : lastResult.choice ?? lastResult.value);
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
  const notesOn = (result, s, withRules = false) => {
    const rules = (head, items) => withRules && (
      <>
        <p className="gf-rules-head">{head}</p>
        <ul className="gf-rules">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      </>
    );
    if (s.kind === "member") {
      const name = memberName(s.member.text);
      const home = nameAt(result.owner);
      if (result.ok) {
        // An overriding method: the same method in both classes.
        const twin = scenario.members.some((x) => x !== s.member && x.text === s.member.text && x.owner !== s.member.owner);
        return (
          <div className="gf-pip-line is-ok">
            <p>Yes! <code>{result.vis} {name}</code> belongs in {home}: {VIS_MEANS[result.vis]}.</p>
            {twin && s.member.owner === "b" && <p>{B} has its own {name}, so it overrides the one it gets from {A}.</p>}
          </div>
        );
      }
      return (
        <div className="gf-pip-line is-wrong">
          <p>Not quite.</p>
          <ul className="gf-problems">
            {!result.ownerOk && <li>You put <code>{name}</code> in {home}. Read the highlighted words again: whose {name} is it?</li>}
            {!result.visOk && <li>You gave it <code>{result.vis}</code> {VIS_NAME[result.vis]}: {VIS_MEANS[result.vis]}. Is that who the words say can use it?</li>}
          </ul>
          {rules("What each symbol means:", VIS.map(([sym, vname, means]) => `${sym} ${vname}: ${means}`))}
        </div>
      );
    }
    if (s.kind === "line") {
      const meaning = LINE_MEANING[result.choice] ?? "";
      if (result.ok) return <div className="gf-pip-line is-ok"><p>Yes! <code>{result.choice}</code> is right: {meaning}</p></div>;
      return (
        <div className="gf-pip-line is-wrong">
          <p>Not quite.</p>
          <ul className="gf-problems">
            <li>You picked <code>{result.choice}</code>: {meaning}</li>
            <li>Ask yourself: {lineQuestion(result.choice, B, A)}</li>
          </ul>
          {rules("What each line means:", LINES.map((line) => `${line}: ${LINE_MEANING[line]}`))}
        </div>
      );
    }
    if (s.kind === "abstract") {
      const marked = result.value === "abstract";
      if (result.ok) {
        return (
          <div className="gf-pip-line is-ok">
            <p>{marked
              ? <>Yes! No plain {A} is ever made, so <code>«abstract» {A}</code> is right: only the classes that come from it are made.</>
              : <>Yes! The program makes plain {plural(A)} too, so {A} stays a normal class.</>}</p>
          </div>
        );
      }
      return (
        <div className="gf-pip-line is-wrong">
          <p>Not quite.</p>
          <ul className="gf-problems">
            {marked
              ? <li>You marked {A} <code>«abstract»</code>: that says no plain {A} is ever made, only {plural(B)} and other kinds. Do the highlighted words say that?</li>
              : <li>You left {A} plain: that says the program makes {A} objects of its own. Do the highlighted words say that?</li>}
          </ul>
          {rules("The rule:", ["«abstract» marks a class that is only a general idea: no object of it is made, only of the classes that come from it."])}
        </div>
      );
    }
    const says = howMany(result.value, B);
    if (result.ok) return <div className="gf-pip-line is-ok"><p>Yes! <code>{result.value}</code> next to {B}: each {A} has {says}.</p></div>;
    return (
      <div className="gf-pip-line is-wrong">
        <p>Not quite.</p>
        <ul className="gf-problems">
          <li>You put <code>{result.value}</code> next to {B}: that says each {A} has {says}.</li>
          <li>How many {plural(B)} can one {A} have? Is it ever zero? Can it be more than one?</li>
        </ul>
        {rules("The rule:", ["The number next to a class says how many of that class go with one of the other."])}
      </div>
    );
  };

  // Pip's notes on the pillar a learner picked for part s.
  const pillarNote = (result, s, withRules = false) => {
    const pick = result.pillar;
    const right = pillarOf(scenario, s);
    if (result.pillarOk) {
      const name = s.kind === "member" ? memberName(s.member.text) : null;
      const why = right === "Polymorphism" ? <>{B} has its own <code>{name}</code>, so the same method does something different in {B}.</>
        : right === "Encapsulation" ? <>The visibility <code>{s.member.vis}</code> decides who may use <code>{name}</code>.</>
          : right === "Inheritance" ? <>{B} gets the members of {A}.</>
            : <>Whether {A} is only a general idea is what abstraction decides.</>;
      return <div className="gf-pip-line is-ok"><p>Yes! <strong>{pick}</strong>. {why}</p></div>;
    }
    return (
      <div className="gf-pip-line is-wrong">
        <p>Not that pillar.</p>
        <ul className="gf-problems">
          <li>You picked <strong>{pick}</strong>: that is when {PILLAR_MEANS[pick]}. Is that what this part shows?</li>
        </ul>
        {withRules && (
          <>
            <p className="gf-rules-head">The four pillars:</p>
            <ul className="gf-rules">{PILLARS.map((p) => <li key={p}>{p}: {PILLAR_MEANS[p]}</li>)}</ul>
          </>
        )}
      </div>
    );
  };

  const said = <mark className="gf-said is-kind">highlighted words</mark>;
  const last = results[at - 1];
  const lastStep = steps[at - 1];
  const feedback = last && !allRight && (last.pillar !== undefined ? pillarNote(last, lastStep) : notesOn(last, lastStep));
  const reached = allRight && unlocked;
  const askFor = (s) => {
    if (asking === "pillar") {
      const part = s.kind === "member" ? <code>{memberName(s.member.text)}</code> : s.kind === "line" ? "this line" : <>{A} being <code>«abstract»</code> or plain</>;
      return <>Which OOP pillar does {part} show? Pick one, then Check.</>;
    }
    if (s.kind === "member") {
      const first = at === 0;
      return (
        <>
          {first && <>Let&apos;s model <strong>{A}</strong> and <strong>{B}</strong>! </>}
          Read the {said}. Drag <code>{memberName(s.member.text)}</code> into its class, then pick who can use it: + - or #.
        </>
      );
    }
    if (s.kind === "line") return <>Now connect the two classes. Read the {said}. Which line fits? Drag it onto the dashed line.</>;
    if (s.kind === "abstract") return <>Last part: is <strong>{A}</strong> only a general idea? Read the {said}. Drag <code>«abstract»</code> onto {A}, or leave it plain.</>;
    return <>Last part: next to <strong>{B}</strong>, how many {plural(B)} go with one {A}? Read the {said}, then drag a number into its box.</>;
  };
  const ask = !finished
    ? askFor(step)
    : allRight
      ? (
        <span className="gf-win">
          <span className="gf-win-title">{WIN_LINES[(Number(id) || 0) % WIN_LINES.length]}</span>
          {/* One star per part, as on the box: every one earned. */}
          <span className="gf-win-stars" aria-label={`${results.filter(partOk).length} stars`}>
            {Array.from({ length: results.filter(partOk).length }, (_, i) => (
              <i key={i} className={`is-on${i === results.filter(partOk).length - 1 ? " is-new" : ""}`} style={{ "--i": i }} />
            ))}
            <span className="gf-win-count" aria-hidden="true">{results.filter(partOk).length} stars</span>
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

  // A part missed in an earlier question and again now gets its lesson. For the line, the
  // lesson of the line the learner picked.
  const needsLesson = (kind) => guidedNeedsLesson(history, kind, roundKey);
  const missedPillar = results.filter((r) => r.pillarOk === false).at(-1)?.pillar;
  const reviewKinds = (finished
    ? [...new Set([...steps.map((s) => s.kind), ...(results.some((r) => r.pillar !== undefined) ? ["pillar"] : [])])]
    : last && !last.ok ? [lastStep.kind] : last?.pillarOk === false ? ["pillar"] : []).filter(needsLesson);
  // The line's and the pillar's lessons are those of what the learner picked, never the answer.
  const lessons = reviewKinds.map((kind) => (kind === "line"
    ? { ...OOP_LESSONS.line, concept: LINE_CONCEPT[chosen], title: chosen }
    : kind === "pillar" && missedPillar
      ? { ...OOP_LESSONS.pillar, concept: PILLAR_CONCEPT[missedPillar], title: missedPillar }
      : OOP_LESSONS[kind])).filter((l) => l.concept);
  const review = lessons.length > 0 && (
    <div className="gf-review">
      <p>You missed {reviewKinds.map((k) => OOP_LESSONS[k].what).join(" and ")} in an earlier question too. Want a quick refresher?</p>
      <div className="gf-review-btns">
        {lessons.map((l) => (
          <button key={l.concept} type="button" className="gf-review-btn" onClick={() => navigate(l.path, { state: { openConcept: l.concept } })}>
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

  // ---- Pip's mood and moves (as in the other guided activities) ----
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

  // ---- The two classes ----
  // Every member sits where the learner put it: checked ones in green or red, the one being
  // asked about dashed. Each compartment keeps room for every member of its kind, so nothing
  // moves while they fill.
  const attrCount = scenario.members.filter((x) => !isMethod(x.text)).length;
  const methodCount = scenario.members.length - attrCount;
  const placedIn = (end) => scenario.members.flatMap((mem, i) => {
    const r = results[i];
    if (r) return r.owner === end ? [{ mem, i, vis: r.vis, state: r.ok ? "is-ok" : "is-wrong" }] : [];
    if (i === at && asking === "member" && draft?.owner === end) return [{ mem, i, vis: draft.vis, state: "is-draft" }];
    return [];
  });
  const abstractResult = scenario.line === "Inheritance" ? results[lineAt + 1] : null;
  const abstractShown = asking === "abstract" ? draft === "abstract" : abstractResult?.value === "abstract";
  const memberLine = ({ mem, i, vis, state }) => (
    <li
      key={mem.id}
      className={`og-member ${state}${viewing === i ? " is-viewing" : ""}`}
      data-drop-target={state === "is-draft" ? "draft-member" : undefined}
      onClick={state === "is-draft" ? undefined : (e) => { e.stopPropagation(); setViewing(viewing === i ? null : i); }}
      title={state === "is-draft" ? undefined : "See Pip's notes on this member"}
    >
      <span className="og-vis">{vis ?? "?"}</span> <span className="og-member-text">{mem.text}</span>
      {state === "is-draft" && <button type="button" className="rg-x is-inline" onClick={(e) => { e.stopPropagation(); setDraft({ ...draft, owner: null }); }} disabled={saving} aria-label="Take it out of the class" title="Take it out of the class">×</button>}
    </li>
  );
  const classBox = (end) => {
    const here = placedIn(end);
    const targetable = asking === "member" || (asking === "abstract" && end === "a");
    const abstractState = end === "a" && abstractResult ? (abstractResult.ok ? " is-ok" : " is-wrong") : "";
    return (
      <div
        className={`og-class at-${end}${targetable ? " is-target gf-spot-host" : ""}`}
        data-drop-target={targetable ? `class-${end}` : undefined}
        onClick={asking === "member" ? () => placeOwner(end) : undefined}
        style={{ "--attrs": attrCount, "--methods": methodCount }}
      >
        <div className={`og-name${abstractState}`}>
          <span className={`og-stereo${end === "a" && abstractShown ? "" : " is-off"}`}>
            «abstract»
            {end === "a" && asking === "abstract" && draft === "abstract" && <button type="button" className="rg-x is-inline" onClick={(e) => { e.stopPropagation(); setDraft(null); }} disabled={saving} aria-label="Remove «abstract»" title="Remove «abstract»">×</button>}
          </span>
          <span className={end === "a" && abstractShown ? "og-italic" : ""}>{nameAt(end)}</span>
        </div>
        <ul className="og-part og-attrs">{here.filter((x) => !isMethod(x.mem.text)).map(memberLine)}</ul>
        <ul className="og-part og-methods">{here.filter((x) => isMethod(x.mem.text)).map(memberLine)}</ul>
        {targetable && <DropSpot />}
      </div>
    );
  };

  // ---- The line between them ----
  const lineType = asking === "line" ? draft : chosen;
  const lineState = lineResult ? (lineResult.ok ? "is-ok" : "is-wrong") : "";
  const multResult = scenario.line !== "Inheritance" ? results[lineAt + 1] : null;
  const showMult = asking === "mult" || multResult;
  const multValue = multResult?.value ?? (asking === "mult" ? draft : null);

  // ---- The steps under the diagram (checked ones open Pip's notes again) and the part asked ----
  const total = scenario.members.length + 2;
  const pill = (k) => {
    const s = steps[k];
    const r = results[k];
    const label = s ? (s.kind === "member" ? memberName(s.member.text) : STEP_LABEL[s.kind]) : "";
    if (s && r && !(pillarDue && k === at - 1)) {
      const good = partOk(r);
      return (
        <button
          key={k}
          type="button"
          className={`og-step is-done ${good ? "is-ok" : "is-wrong"}${viewing === k ? " is-viewing" : ""}`}
          onClick={() => setViewing(viewing === k ? null : k)}
          aria-pressed={viewing === k}
          title="See Pip's notes on this part"
        >
          <span className="og-step-text">{label}</span><span className={`og-step-mark gf-row-star${good ? " is-on" : ""}`} role="img" aria-label={good ? "Right" : "Not right"} />
        </button>
      );
    }
    // A last part the question turned out not to need keeps its space.
    const gone = !s && lineResult;
    return <span key={k} className={`og-step${k === nowAt && !finished ? " is-now" : ""}${gone ? " is-gone" : ""}`}><span className="og-step-text">{label || "…"}</span></span>;
  };
  const value = (() => {
    if (asking === "member") {
      const name = step.member.text;
      if (!draft) return <span className="rg-placeholder">Drag it into a class, then pick + - #</span>;
      return <>{draft.vis ?? "?"} {name} {draft.owner ? `in ${nameAt(draft.owner)}` : <span className="rg-placeholder">: now into a class</span>}</>;
    }
    if (asking === "line") return draft ? draft : <span className="rg-placeholder">Drag a line onto the dashed line</span>;
    if (asking === "abstract") return draft ? (draft === "abstract" ? `«abstract» ${A}` : `${A} plain`) : <span className="rg-placeholder">«abstract» or plain?</span>;
    if (asking === "mult") return draft ? `${draft} next to ${B}` : <span className="rg-placeholder">Drag a number to its box</span>;
    if (asking === "pillar") return draft ?? <span className="rg-placeholder">Which pillar is this?</span>;
    return null;
  })();

  const markState = (part) => {
    const keyOf = (s) => (s.kind === "member" ? s.member.id : s.kind);
    if (step && !finished && part.kinds.includes(keyOf(step))) return "is-active";
    const graded = steps.map((s, i) => ({ s, r: results[i] })).filter(({ s, r }) => r && part.kinds.includes(keyOf(s)));
    if (graded.length) return graded.at(-1).r.ok ? "is-ok" : "is-wrong";
    return "is-plain";
  };

  const tray = (() => {
    if (asking === "member") {
      return {
        label: "Drag the member, pick who can use it",
        kind: "member",
        pieces: [
          { key: "member", value: "member", drag: step.member.text, icon: <code className="og-member-piece">{step.member.text}</code>, name: null, help: "Drag into a class", click: null, cls: " is-member" },
          ...VIS.map(([sym, vname]) => ({ key: sym, value: `vis:${sym}`, drag: sym, icon: <code className="rg-chip-num">{sym}</code>, name: vname, help: VIS_SHORT[sym], click: () => placeVis(sym), picked: draft?.vis === sym })),
        ],
      };
    }
    if (asking === "line") return { label: "Drag a line", pieces: LINES.map((type) => ({ key: type, value: type, drag: type, icon: <MiniLine type={type} large />, name: type, help: null, click: () => place(type), picked: draft === type, cls: " is-line" })) };
    if (asking === "abstract") {
      return {
        label: `Drag onto ${A}`,
        pieces: [
          { key: "abstract", value: "abstract", drag: "«abstract»", icon: <code className="og-stereo-piece">«abstract»</code>, name: null, help: "only a general idea", click: () => place("abstract"), picked: draft === "abstract", cls: " is-wide" },
          { key: "plain", value: "plain", drag: "plain", icon: <code className="og-stereo-piece">plain</code>, name: null, help: "objects of it are made", click: () => place("plain"), picked: draft === "plain", cls: " is-wide" },
        ],
      };
    }
    if (asking === "pillar") return { label: "Pick its pillar", pieces: PILLARS.map((p) => ({ key: p, value: p, drag: p, icon: null, name: p, help: null, click: () => place(p), picked: draft === p, cls: " is-pillar" })) };
    if (asking === "mult") return { label: "Drag a number", pieces: MULT_CHIPS.map(([v, words]) => ({ key: v, value: v, drag: v, icon: <code className="rg-chip-num">{v}</code>, name: null, help: words, click: () => place(v), picked: draft === v })) };
    return { label: "", pieces: [] };
  })();

  const viewedStep = viewing !== null ? steps[viewing] : null;

  return (
    <div className="app-shell">
      <ChallengeTopNav />
      <main className="class-diagram-formation formation-guided rel-guided oop-guided">
        <ActivityTopBar right={<StreakMeter count={doneCount} unlocked={unlocked} onOpen={() => navigate(CHALLENGE.path, { state: { learningAttempts: attempts } })} />} />
        <div className="gf-head">
          <h1 className="cdf-title">{A} and {B}</h1>
          <span className="gf-tag">Guided by Pip</span>
        </div>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <p className="cdf-description gf-scenario ch-brief">
          <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
          {oopSegments(scenario.text).map((part, i) => (typeof part === "string"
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
              {allRight && <span key={`stamp-${id}`} className="gf-stamp" aria-hidden="true">★ Modeled ★</span>}
              {pointer !== null && <span className="gf-pointer" style={{ top: pointer }} aria-hidden="true">▶</span>}
              <div ref={boxRef} className={`gf-box rg-board${allRight ? " is-complete" : ""}`} key={id}>
                {/* The tray keeps its height when it empties, so nothing below it moves. */}
                <div className={`rg-tray og-tray${tray.pieces.length ? "" : " is-empty"}`} role="group" aria-label={tray.label || "Tray"}>
                  <span className="rg-tray-label">{tray.label || "Done"}</span>
                  <div className={`rg-pieces${tray.pieces.length === 2 ? " is-two" : ""}${tray.kind === "member" ? " is-member" : ""}`}>
                    {tray.pieces.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        className={`rg-piece${p.cls ?? ""}${p.picked ? " is-picked" : ""}`}
                        onPointerDown={(e) => startDrag(e, p.value, p.drag, handleDrop)}
                        onClick={() => p.click?.()}
                        disabled={saving}
                        title={p.click ? "Drag it onto the diagram, or click it" : "Drag it into a class, or click a class"}
                      >
                        {p.icon}
                        {p.name && <span className="rg-piece-name">{p.name}</span>}
                        {p.help && <span className="rg-piece-help">{p.help}</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rg-diagram og-diagram">
                  {classBox("a")}
                  <div
                    className={`rg-gap${lineType ? " is-filled" : ""}${asking === "line" ? " is-waiting" : ""} ${lineState}`}
                    data-drop-target={asking === "line" ? "line" : undefined}
                  >
                    <span className={`rg-wire${lineType ? "" : " is-dashed"}`} aria-hidden="true" />
                    {asking === "line" && <DropSpot className="is-wire" />}
                    {lineType && (asking === "line" || !lineResult?.ok || lineType === "Association") && (
                      <span className="rg-chip" key={lineType}><MiniLine type={lineType} /> {lineType}{asking === "line" && draft && <button type="button" className="rg-x at-corner" onClick={() => setDraft(null)} disabled={saving} aria-label="Remove this line" title="Remove this line">×</button>}</span>
                    )}
                    {lineResult?.ok && lineType !== "Association" && <span className="rg-end-sym at-a"><Symbol type={lineType} at="a" size={1.2} /></span>}
                    {showMult && (
                      <span
                        className={`rg-mult at-b${asking === "mult" ? " is-active" : ""}${multResult ? (multResult.ok ? " is-ok" : " is-wrong") : ""}`}
                        data-drop-target={asking === "mult" ? "mult-b" : undefined}
                        aria-label={`Number next to ${B}`}
                      >
                        {multValue ?? "?"}
                        {asking === "mult" && <DropSpot className="is-tight" />}
                        {asking === "mult" && draft && <button type="button" className="rg-x at-corner" onClick={(e) => { e.stopPropagation(); setDraft(null); }} disabled={saving} aria-label="Remove this number" title="Remove this number">×</button>}
                      </span>
                    )}
                  </div>
                  {classBox("b")}
                </div>

                <div className="og-steps" aria-label="Parts">
                  {Array.from({ length: total }, (_, k) => pill(k))}
                </div>
                {finished ? (
                  <div className="gf-row rg-row-gone" aria-hidden="true" />
                ) : (
                  <form className={`gf-row is-active is-kind${asking === "pillar" ? "" : " is-status"}`} data-drop-target={asking === "pillar" ? "pillar" : undefined} onSubmit={(e) => { e.preventDefault(); check(); }}>
                    <span className="rg-row-label">{STEP_LABEL[asking]}</span>
                    <span className="gf-input-wrap">
                      <span className="gf-input rg-value">{value}</span>
                      {/* The pillar is dropped on this field itself, so only then does it sparkle */}
                      {asking === "pillar" && <span className="gf-glints" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>}
                    </span>
                    <button type="submit" className="cdf-btn cdf-btn-check gf-check" disabled={!draftReady || saving}>Check</button>
                  </form>
                )}
              </div>
            </div>
            <p className={`gf-box-tip${at > 0 ? "" : " is-off"}`}>Click a checked part to see Pip&apos;s notes on it.</p>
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
                    <p className="gf-pip-recall">
                      Your answer for <mark className="gf-said is-kind">{viewedStep.kind === "member" ? memberName(viewedStep.member.text) : STEP_LABEL[viewedStep.kind].toLowerCase()}</mark>:
                    </p>
                    {notesOn(viewed, viewedStep, true)}
                    {viewed.pillar !== undefined && pillarNote(viewed, viewedStep, true)}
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
          answers={oopAnswers(scenario)}
          current={finished ? -1 : nowAt}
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
