/*
 * OOPChallenge.jsx: OOP-Based Class Modeling "Challenge mode"
 * (/skill-development/oop-class-modeling/challenge).
 * Purpose: the harder version, for learners who got GUIDED_GOAL guided questions with Pip right
 * in a row (ChallengeGate checks that).
 * What it does: the two classes are on the board. The learner drags members from the tray into
 * them (or clicks a member, then a class), leaving out the ones that belong in neither; clicks the
 * ? in front of a placed member to set + - #; ticks «abstract» on a class that is only a general
 * idea; drags a line onto the gap; and, for every line but Inheritance, types the number next to
 * the right-hand class. ✕ sends a member back to the tray or removes the line. In the panel on
 * the right they pick which OOP pillar each kind of part shows (pillarRows in oopChallenge.js);
 * after Check the results box takes the panel's place.
 * No highlights and no hints: one Check per scenario, then the board locks and the results box
 * says what is off, never the answer (oopProblems in oopChallenge.js). Next before checking asks
 * first ("Hold on"). Scored with gradeOop and saved under OOP_CHALLENGE_KEY.
 * Look: the same stage as the other Challenge modes (amber, the scenario panel, the results box
 * on the right, the buttons along the bottom). Pip explains it once, the first time (pipTours.js).
 * Styles: formation_guided.css, relationships_guided.css, oop_guided.css.
 */
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { usePointerDragDrop } from "../hooks/usePointerDragDrop.jsx";
import { LINES } from "../questionBank/relationshipsMultiplicity.js";
import { isMethod } from "../questionBank/oopModelingGuided.js";
import { OOP_CHALLENGE_KEY, PILLAR_CHOICES, emptyBoard, gradeOop, oopChallengeAnswers, oopProblems, pillarRows } from "../questionBank/oopChallenge.js";
import { CHALLENGES } from "../utils/challenges";
import ChallengeGate from "../components/challenge/ChallengeGate";
import ChallengeTopNav from "../components/challenge/ChallengeTopNav";
import ActivityTopBar from "../components/ActivityTopBar";
import PartyPop from "../components/PartyPop";
import { useStuckPrompt } from "../components/challenge/StuckPrompt";
import TestAnswerKey from "../components/TestAnswerKey";
import { SkipPrompt } from "../components/guided/GuidedParts";
import { MiniLine, Symbol } from "../components/guided/RelationshipLine";
import { playDropTing } from "../utils/practiceSounds";
import "../css/class_diagram_formation.css";
import "../css/pip_tutor.css";
import "../css/formation_guided.css";
import "../css/relationships_guided.css";
import "../css/oop_guided.css";

const CHALLENGE = CHALLENGES["oop-class-modeling"];
const WIN_LINES = ["Perfect model!", "Well built!", "Spot on!", "Nailed it!", "Clean design!"];
const NEXT_VIS = { "?": "+", "+": "-", "-": "#", "#": "+" };

/** A feedback line: names wrapped in backticks show as code. */
const withCode = (line) => line.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));

export default function OOPChallenge() {
  return (
    <ChallengeGate challenge={CHALLENGE}>
      {(questions) => <OOPChallengeActivity questions={questions} />}
    </ChallengeGate>
  );
}

export function OOPChallengeActivity({ questions }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { startDrag, previewElement } = usePointerDragDrop();
  const { recordAttempt, trackingError } = useLearningAttemptTracking(location.state?.learningAttempts);
  const stuck = useStuckPrompt(CHALLENGE);

  const [currentIndex, setCurrentIndex] = useState(0);
  const scenario = questions[currentIndex];
  const [board, setBoard] = useState(emptyBoard);
  // A member or line picked by clicking, waiting for a class or the gap.
  const [armed, setArmed] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);

  const nameAt = (end) => (end === "a" ? scenario.classA : scenario.classB);
  const placedList = Object.values(board.placed);
  const rows = pillarRows(scenario);
  const anyPlaced = placedList.length > 0 || board.line || board.abstractA || board.abstractB || Object.keys(board.pillars).length > 0;
  const needsMult = board.line && board.line !== "Inheritance";
  const ready = placedList.length > 0 && placedList.every((x) => x.vis) && board.line && (!needsMult || board.mult.trim())
    && rows.every((row) => board.pillars[row.id]);
  const grade = gradeOop(scenario, board);
  const won = isSubmitted && grade.points === grade.max;
  const isLast = currentIndex === questions.length - 1;

  function change(update) {
    if (isSubmitted) return;
    setBoard((current) => ({ ...current, ...update(current) }));
  }
  function placePiece(id, owner) {
    if (isSubmitted) return;
    playDropTing(Object.keys(board.placed).length + 1);
    change((b) => ({ placed: { ...b.placed, [id]: { vis: null, ...b.placed[id], owner } } }));
    setArmed(null);
  }
  function removePiece(id) {
    change((b) => {
      const placed = { ...b.placed };
      delete placed[id];
      return { placed };
    });
  }
  function placeLine(type) {
    if (isSubmitted) return;
    playDropTing(2);
    change(() => ({ line: type }));
    setArmed(null);
  }
  function handleDrop(payload, target) {
    const [kind, value] = payload.split(":");
    if (kind === "piece" && (target === "class-a" || target === "class-b")) placePiece(value, target.slice(-1));
    if (kind === "piece" && target === "tray") removePiece(value);
    if (kind === "line" && target === "line") placeLine(value);
  }
  function clickClass(end) {
    if (armed?.kind === "piece") placePiece(armed.id, end);
  }

  async function save() {
    await recordAttempt({
      activityKey: OOP_CHALLENGE_KEY,
      scenarioKey: scenario.id,
      correctElements: grade.points,
      requiredElements: grade.max,
      completed: grade.points === grade.max,
      submittedResponse: board,
    });
  }
  async function handleCheck() {
    if (!ready || isSubmitted) return;
    setIsSubmitted(true);
    setArmed(null);
    if (grade.points === grade.max) setCelebrate(true);
    stuck.report(grade.points, grade.max);
    await save();
  }
  function goNext() {
    if (isLast) { navigate("/skill-development"); return; }
    setCurrentIndex(currentIndex + 1);
    setBoard(emptyBoard());
    setArmed(null);
    setIsSubmitted(false);
  }
  // Next without checking asks first; skipping saves the board as it is, unchecked.
  function handleNext() {
    if (!isSubmitted) { setConfirmSkip(true); return; }
    goNext();
  }
  async function skipScenario() {
    setConfirmSkip(false);
    if (anyPlaced) await save();
    goNext();
  }

  // Each compartment keeps room for every piece of its kind, so nothing moves while it fills.
  const attrCount = scenario.pieces.filter((x) => !isMethod(x.text)).length;
  const methodCount = scenario.pieces.length - attrCount;
  const memberRow = (piece) => {
    const put = board.placed[piece.id];
    const state = isSubmitted ? (grade.pieces[piece.id] ? " is-ok" : " is-wrong") : "";
    return (
      <li key={piece.id} className={`og-member oc-member${state}`}>
        <button
          type="button"
          className={`oc-vis${put.vis ? "" : " is-unset"}`}
          onClick={(e) => { e.stopPropagation(); change((b) => ({ placed: { ...b.placed, [piece.id]: { ...put, vis: NEXT_VIS[put.vis ?? "?"] } } })); }}
          disabled={isSubmitted}
          title="Click to change who can use it: + public, - private, # protected"
          aria-label={`Visibility of ${piece.text}: ${put.vis ?? "not set"}`}
        >
          {put.vis ?? "?"}
        </button>
        <span
          className="oc-member-text"
          onPointerDown={isSubmitted ? undefined : (e) => startDrag(e, `piece:${piece.id}`, piece.text, handleDrop)}
        >
          {piece.text}
        </span>
        {!isSubmitted && (
          <button type="button" className="rg-x is-inline" onClick={(e) => { e.stopPropagation(); removePiece(piece.id); }} aria-label={`Put ${piece.text} back`} title="Put it back">×</button>
        )}
      </li>
    );
  };
  const classBox = (end) => {
    const here = scenario.pieces.filter((piece) => board.placed[piece.id]?.owner === end);
    const marked = end === "a" ? board.abstractA : board.abstractB;
    const abstractState = isSubmitted ? (grade.abstractOk[end] ? " is-ok" : " is-wrong") : "";
    const key = end === "a" ? "abstractA" : "abstractB";
    return (
      <div
        className={`og-class at-${end}${armed?.kind === "piece" ? " is-target" : ""}`}
        data-drop-target={isSubmitted ? undefined : `class-${end}`}
        onClick={() => clickClass(end)}
        style={{ "--attrs": attrCount, "--methods": methodCount }}
      >
        <div className={`og-name${abstractState}`}>
          <button
            type="button"
            className={`oc-stereo${marked ? " is-on" : ""}`}
            onClick={(e) => { e.stopPropagation(); change((b) => ({ [key]: !b[key] })); }}
            disabled={isSubmitted}
            aria-pressed={marked}
            title={marked ? "Unmark «abstract»" : "Mark it «abstract»"}
          >
            «abstract»
          </button>
          <span className={marked ? "og-italic" : ""}>{nameAt(end)}</span>
        </div>
        <ul className="og-part og-attrs">{here.filter((x) => !isMethod(x.text)).map(memberRow)}</ul>
        <ul className="og-part og-methods">{here.filter((x) => isMethod(x.text)).map(memberRow)}</ul>
      </div>
    );
  };

  const lineState = isSubmitted ? (grade.lineOk ? " is-ok" : " is-wrong") : "";
  const multState = isSubmitted && grade.lineOk ? (grade.multOk ? " is-ok" : " is-wrong") : "";
  const problems = isSubmitted && !won ? oopProblems(scenario, board, grade) : [];

  return (
    <div className="app-shell">
      <ChallengeTopNav />
      <main className="class-diagram-formation formation-guided rel-guided oop-guided is-challenge is-wide">
        <ActivityTopBar current={currentIndex + 1} total={questions.length} challenge showProgress={false} />

        <div className="gf-head">
          <h1 className="cdf-title">{scenario.title}</h1>
          <span className="gf-tag is-challenge">Challenge mode</span>
        </div>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <p className="cdf-description gf-scenario ch-brief">
          <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
          {scenario.text}
        </p>

        <div className="gf-stage is-plain">
          <div className="gf-stage-spacer" aria-hidden="true" />
          <div className="gf-centre">
            <div className="gf-box-wrap">
              {won && <span key={`stamp-${scenario.id}`} className="gf-stamp" aria-hidden="true">★ Modeled ★</span>}
              <div className={`gf-box rg-board oc-board${won ? " is-complete" : ""}`} key={scenario.id}>
                <div className="oc-trays">
                <div className="rg-tray oc-tray" role="group" aria-label="Members" data-drop-target={isSubmitted ? undefined : "tray"}>
                  <span className="rg-tray-label">Members: drag the ones that belong into their class</span>
                  <div className="oc-pieces">
                    {scenario.pieces.map((piece) => {
                      const gone = Boolean(board.placed[piece.id]);
                      const picked = armed?.kind === "piece" && armed.id === piece.id;
                      return (
                        <button
                          key={piece.id}
                          type="button"
                          className={`oc-piece${gone ? " is-gone" : ""}${picked ? " is-picked" : ""}`}
                          onPointerDown={(e) => startDrag(e, `piece:${piece.id}`, piece.text, handleDrop)}
                          onClick={() => setArmed(picked ? null : { kind: "piece", id: piece.id })}
                          disabled={isSubmitted || gone}
                          aria-pressed={picked}
                          tabIndex={gone ? -1 : 0}
                          title="Drag it into a class, or click it and then click a class"
                        >
                          {piece.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="rg-tray" role="group" aria-label="Lines">
                  <span className="rg-tray-label">Line: drag one onto the gap</span>
                  <div className="rg-pieces oc-lines">
                    {LINES.map((type) => {
                      const picked = armed?.kind === "line" && armed.type === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          className={`rg-piece${picked ? " is-picked" : ""}`}
                          onPointerDown={(e) => startDrag(e, `line:${type}`, type, handleDrop)}
                          onClick={() => setArmed(picked ? null : { kind: "line", type })}
                          aria-pressed={picked}
                          disabled={isSubmitted}
                        >
                          <MiniLine type={type} />
                          <span className="rg-piece-name">{type}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                </div>

                <div className="rg-diagram og-diagram">
                  {classBox("a")}
                  <div
                    className={`rg-gap rx-gap${board.line ? " is-filled" : ""}${armed?.kind === "line" ? " is-waiting" : ""}${lineState}`}
                    data-drop-target={isSubmitted ? undefined : "line"}
                    onClick={() => armed?.kind === "line" && placeLine(armed.type)}
                  >
                    <span className={`rg-wire${board.line ? "" : " is-dashed"}`} aria-hidden="true" title={board.line ?? undefined} />
                    {!board.line && <span className="rg-gap-text">{armed?.kind === "line" ? "Click here" : "Drop a line"}</span>}
                    {board.line && board.line !== "Association" && (
                      <span className="rg-end-sym at-a" key={board.line}><Symbol type={board.line} at="a" size={1.2} /></span>
                    )}
                    {needsMult && (
                      <input
                        className={`rx-mult at-right${multState}`}
                        value={board.mult}
                        onChange={(e) => change(() => ({ mult: e.target.value }))}
                        onClick={(e) => e.stopPropagation()}
                        readOnly={isSubmitted}
                        placeholder="?"
                        maxLength={6}
                        spellCheck={false}
                        autoComplete="off"
                        aria-label={`Multiplicity next to ${scenario.classB}`}
                      />
                    )}
                    {board.line && !isSubmitted && (
                      <span className="rx-tools">
                        <button type="button" className="rg-x" onClick={(e) => { e.stopPropagation(); change(() => ({ line: null, mult: "" })); }} aria-label="Remove the line" title="Remove the line">×</button>
                      </span>
                    )}
                  </div>
                  {classBox("b")}
                </div>
              </div>
            </div>
          </div>

          <section className="gf-pip-panel" aria-live="polite">
            {!isSubmitted && (
              <div className="oc-pillars" role="group" aria-label="OOP pillars">
                <span className="rg-tray-label">Which pillar is each part?</span>
                {rows.map((row) => (
                  <label key={row.id} className="oc-pillar-row">
                    <span className="oc-pillar-part">{withCode(row.label.replace(/^./, (c) => c.toUpperCase()))}</span>
                    <select
                      className={`oc-pillar-pick${board.pillars[row.id] ? "" : " is-unset"}`}
                      value={board.pillars[row.id] ?? ""}
                      onChange={(e) => change((b) => ({ pillars: { ...b.pillars, [row.id]: e.target.value || undefined } }))}
                    >
                      <option value="">Pick a pillar</option>
                      {PILLAR_CHOICES.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            )}
            {isSubmitted && (
              <div className={`pip-dialog gf-dialog ${won ? "is-happy is-win" : "is-thinking"}`} key={scenario.id}>
                <div className="pip-dialog-head">
                  <span className="pip-name">RESULT</span>
                </div>
                <div className="gf-pip-bubble">
                  {won ? (
                    <span className="gf-win">
                      <span className="gf-win-title">{WIN_LINES[currentIndex % WIN_LINES.length]}</span>
                      <span className="gf-win-line">Every member, line, number and pillar, with no help. Press <strong>Next</strong> for the next scenario.</span>
                    </span>
                  ) : (
                    <div className="gf-pip-line is-wrong">
                      <p>Not quite.</p>
                      <ul className="gf-problems">
                        {problems.map((line) => <li key={line}>{withCode(line)}</li>)}
                      </ul>
                      <p className="gf-locked-note">One check per scenario: press <strong>Next</strong> to go on.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
        {previewElement}

        <TestAnswerKey
          answers={oopChallengeAnswers(scenario)}
          tools={isSubmitted && <button type="button" onClick={() => setIsSubmitted(false)} className="gf-answer-toggle">Retry (testing)</button>}
        />

        <div className="cdf-action-bar gf-actions">
          <div className="cdf-action-left">
            <button type="button" onClick={handleNext} className="cdf-btn cdf-btn-next">
              {isLast ? "Finish" : "Next →"}
            </button>
          </div>
          <div className="cdf-action-right">
            <button type="button" onClick={() => { setBoard(emptyBoard()); setArmed(null); }} className="cdf-btn cdf-btn-reset" disabled={isSubmitted || !anyPlaced}>Reset</button>
            <button type="button" className="cdf-btn cdf-btn-check" onClick={handleCheck} disabled={!ready || isSubmitted}>
              Check Answer
            </button>
          </div>
        </div>

        <PartyPop active={celebrate} message={null} onDone={() => setCelebrate(false)} />
        {stuck.prompt}
        {confirmSkip && (
          <SkipPrompt
            empty={!anyPlaced}
            last={isLast}
            emptyText="You haven't placed anything yet. It will count as not done, and you can't come back to it."
            savedText="You haven't checked it yet. Your model is saved as it is, unchecked, and you can't come back to it."
            onStay={() => setConfirmSkip(false)}
            onSkip={skipScenario}
          />
        )}
      </main>
    </div>
  );
}
