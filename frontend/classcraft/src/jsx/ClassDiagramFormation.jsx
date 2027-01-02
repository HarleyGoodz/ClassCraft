/*
 * ClassDiagramFormation.jsx: the typed Class Diagram Formation board, used by Challenge mode
 * (FormationChallenge.jsx). The normal activity is guided by Pip, one typed part at a time
 * (FormationGuided.jsx).
 * Purpose: build a class from a written scenario with no pieces to pick from.
 * What it does: learners type the class name, add a row for every attribute and method with the
 * "+ Attribute" / "+ Method" buttons (no rows or hints are given, so the count isn't given away
 * either), type each line in UML form, then press "Check Answers". Lines that belong to no part
 * of the class cost a point. One check per scenario: after it the board locks and the only way
 * on is Next (there is no Previous, so a scenario can't be redone). No guide here: Pip explains
 * Challenge mode once, in its tour the first time (pipTours.js), and is not on the page. After
 * the check a results box says what is wrong in a line (the sign, the type, the parameters,
 * the name), never the answer. An ID typed as a whole number counts, with a note that text
 * works too. A correct class lights up, gets a "Class built" stamp and a party-pop.
 */
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
// Hidden for now: the "Previously attempted N times" line (PreviousAttemptNotice).
import { GuidedExperiencePrompt } from "../components/SkillPracticeStatus";
import "../css/pip_tutor.css";
import PartyPop from "../components/PartyPop";
import { useStuckPrompt } from "../components/challenge/StuckPrompt";
import TestAnswerKey from "../components/TestAnswerKey";
import { acceptedVariants, challengeAnswer, gradeChallengeLines } from "../utils/formationGrade";
import ActivityTopBar from "../components/ActivityTopBar";
import { SkipPrompt } from "../components/guided/GuidedParts";
import "../css/class_diagram_formation.css";
import "../css/formation_guided.css";
import { useLogoutConfirm } from "../components/LogoutConfirm";

// The headline when the whole class is right (picked per scenario, so it varies).
// What the grader knows about a scenario (see gradeChallengeLines).
const gradeContext = (scn) => ({
  className: scn.targetClass,
  // The other classes the scenario names (its class pieces): their names are not this class's words.
  otherClasses: scn.pieces.filter((p) => p.type === "class" && p.text !== scn.targetClass).map((p) => p.text),
  text: scn.text,
  aliases: scn.aliases,
});

const WIN_LINES = ["Flawless build!", "Clean class!", "Spot on!", "Nailed it!", "Perfect blueprint!"];

// Twinkling sparkles round the box being typed in (shown while it has focus).
const Glints = () => <span className="gf-glints" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>;

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", end: true },
  { to: "/learn-basics", label: "Learn the Basics" },
  { to: "/skill-development", label: "Skill Development" },
  { to: "/class-diagram-construction", label: "Class Diagram Construction" },
];

function TopNav({ username, onLogout }) {
  const initial = (username || "U").trim().charAt(0).toUpperCase();
  return (
    <header className="topnav">
      <div className="topnav-inner">
        <Link to="/dashboard" className="topnav-brand">ClassCraft</Link>

        <nav className="topnav-links" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "topnav-link active" : "topnav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="topnav-user">
          <span className="topnav-avatar" aria-hidden="true">{initial}</span>
          <span className="topnav-username">{username}</span>
          <button type="button" className="topnav-logout" onClick={onLogout}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

/**
 * The activity itself, used by Challenge mode (FormationChallenge.jsx): saves under the
 * challenge key and uses the orange accent. The learner adds the rows; lines can go in any
 * order.
 */
export function ClassDiagramFormationActivity({ scenarios: SCENARIOS, initialAttempts, challenge = null }) {
  const activityKey = challenge?.key ?? "class-diagram-formation";
  const navigate = useNavigate();
  const { attempts, recordAttempt, trackingError } =
    useLearningAttemptTracking(initialAttempts);
  // Challenge mode only: "Finding these tricky?" after misses in a row (null challenge = never).
  const stuck = useStuckPrompt(challenge);

  const [username, setUsername] = useState(storedUsername);

  useEffect(() => {
    async function loadUser() {
      const { data: { session } } = await supabase.auth.getSession();
      setUsername(session?.user?.user_metadata?.username || "User");
    }
    loadUser();
  }, []);

  const [handleLogout, logoutDialog] = useLogoutConfirm();

  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const currentScenario = SCENARIOS[currentScenarioIndex];
  // Rows are { id, text }; the learner adds them, so a new board has none.
  const blank = () => ({ className: "", attributes: [], methods: [] });
  const nextRowId = useRef(1);
  const [focusRow, setFocusRow] = useState(null);

  const [typed, setTyped] = useState(blank);
  const [graded, setGraded] = useState(null);
  const [feedback, setFeedback] = useState({ message: "", type: "" });
  const [mentorHints, setMentorHints] = useState({});
  const [celebrate, setCelebrate] = useState(false);
  // Next before the one check asks first ("Skip this scenario?").
  const [confirmSkip, setConfirmSkip] = useState(false);

  // Changing the diagram clears the results of the last check.
  const clearCheck = () => {
    setGraded(null);
    setFeedback({ message: "", type: "" });
    setMentorHints({});
  };
  const type = (section, rowId, value) => {
    setTyped((prev) => (section === "className"
      ? { ...prev, className: value }
      : { ...prev, [section]: prev[section].map((row) => (row.id === rowId ? { ...row, text: value } : row)) }));
    clearCheck();
  };
  const addRow = (section) => {
    const id = nextRowId.current++;
    setTyped((prev) => ({ ...prev, [section]: [...prev[section], { id, text: "" }] }));
    setFocusRow(id);
    clearCheck();
  };
  const removeRow = (section, rowId) => {
    setTyped((prev) => ({ ...prev, [section]: prev[section].filter((row) => row.id !== rowId) }));
    clearCheck();
  };
  const texts = (section) => typed[section].map((row) => row.text);
  // Checked once: the board is locked until Next.
  const locked = feedback.type !== "";

  const isEmpty = !typed.className.trim() && [...texts("attributes"), ...texts("methods")].every((v) => !v.trim());

  const evaluateBoard = () => {
    const name = typed.className.trim();
    const classOk = name === currentScenario.targetClass;
    const ctx = gradeContext(currentScenario);
    const attr = gradeChallengeLines(texts("attributes"), currentScenario.validAttributes, "attribute", ctx);
    const meth = gradeChallengeLines(texts("methods"), currentScenario.validMethods, "method", ctx);

    const mistakes = (result, noun) => [
      ...result.results.filter((r) => r && !r.ok).map((r) => r.mistake),
      result.missing > 0 && (result.missing === 1 ? `${noun} is missing.` : `${result.missing} ${noun.toLowerCase().replace(/^an? /, "")}s are missing.`),
    ].filter(Boolean).join(" ");
    const hints = {
      class: !name ? "The class name is missing." : classOk ? "" : `"${name}" is not the right class name.`,
      attribute: mistakes(attr, "An attribute"),
      method: mistakes(meth, "A method"),
    };

    const errors = [];
    if (hints.class) errors.push(hints.class);
    if (hints.attribute) errors.push("Some attribute lines are wrong or missing.");
    if (hints.method) errors.push("Some method lines are wrong or missing.");

    // Each line that belongs to no part of the class costs a point.
    const correctElements = Math.max(0, Number(classOk) + attr.found + meth.found - attr.extra - meth.extra);
    const requiredElements = 1 + currentScenario.validAttributes.length + currentScenario.validMethods.length;
    const isCorrect = !hints.class && !hints.attribute && !hints.method;

    setGraded({
      classOk,
      attributes: attr.results,
      methods: meth.results,
      notes: attr.results.map((r) => r?.ok && r.note).filter(Boolean),
    });
    setMentorHints(isCorrect ? {} : hints);
    setFeedback(isCorrect
      ? { message: "Correct! You have successfully formed the class diagram.", type: "success" }
      : { message: "Incorrect. Review your diagram:\n• " + errors.join("\n• "), type: "error" });
    return { isCorrect, correctElements, requiredElements };
  };

  const save = (result) => recordAttempt({
    activityKey,
    scenarioKey: currentScenario.id,
    correctElements: result.correctElements,
    requiredElements: result.requiredElements,
    completed: result.isCorrect,
    submittedResponse: {
      className: typed.className.trim() || null,
      attributes: texts("attributes").map((v) => v.trim()).filter(Boolean),
      methods: texts("methods").map((v) => v.trim()).filter(Boolean),
    },
  });

  const handleCheckAnswers = async () => {
    if (isEmpty || locked) return;
    const result = evaluateBoard();
    if (result.isCorrect) setCelebrate(true);
    stuck.report(result.correctElements, result.requiredElements);
    await save(result);
  };

  const resetBoard = () => {
    setTyped(blank());
    setGraded(null);
    setFeedback({ message: "", type: "" });
    setMentorHints({});
  };

  const handleReset = () => resetBoard();
  // Testing only (shown by TestAnswerKey while SHOW_ANSWER_KEY is on): unlock a checked board, keeping what was typed.
  const handleRetry = () => clearCheck();

  const isLast = currentScenarioIndex === SCENARIOS.length - 1;
  // Next without checking asks first; skipping saves the class as it is, unchecked.
  const handleNext = () => {
    if (feedback.type === "") { setConfirmSkip(true); return; }
    goNext();
  };
  const skipScenario = async () => {
    setConfirmSkip(false);
    if (!isEmpty) await save(evaluateBoard());
    goNext();
  };
  const goNext = () => {
    if (currentScenarioIndex < SCENARIOS.length - 1) {
      const nextIndex = currentScenarioIndex + 1;
      resetBoard();
      setCurrentScenarioIndex(nextIndex);
    } else {
      navigate("/skill-development");
    }
  };

  const tone = (result) => (!result ? "" : result.ok ? " is-ok" : " is-wrong");
  const lines = (section, label) => (
    <div className="cdf-type-lines">
      {typed[section].map((row, index) => (
        <div key={row.id} className="cdf-type-row" style={{ "--i": index + (section === "methods" ? typed.attributes.length + 1 : 1) }}>
          <span className="gf-input-wrap">
          <input
            className={`cdf-type-input${tone(graded?.[section]?.[index])}`}
            value={row.text}
            onChange={(e) => type(section, row.id, e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleCheckAnswers(); }}
            readOnly={locked}
            aria-label={`${label} ${index + 1}`}
            autoFocus={row.id === focusRow}
            spellCheck={false}
            autoComplete="off"
          />
          {!locked && <Glints />}
          </span>
          {!locked && (
            <button type="button" className="cdf-type-x" onClick={() => removeRow(section, row.id)} aria-label={`Remove ${label.toLowerCase()} ${index + 1}`} title="Remove this line">×</button>
          )}
        </div>
      ))}
      <button type="button" className="cdf-type-add" onClick={() => addRow(section)} disabled={locked}>+ {label}</button>
    </div>
  );

  // The results box (after the one check): what is wrong in each part, never the answer.
  const checked = feedback.type !== "";
  const won = feedback.type === "success";
  const wrongParts = [
    ["Class name", mentorHints.class],
    ["Attributes", mentorHints.attribute],
    ["Methods", mentorHints.method],
  ].filter(([, text]) => text);
  const notes = graded?.notes ?? [];

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />
      {logoutDialog}

      <main className={`class-diagram-formation formation-guided is-typing${challenge ? " is-challenge" : ""}`}>
        <ActivityTopBar current={currentScenarioIndex + 1} total={SCENARIOS.length} challenge={challenge} showProgress={false} />

        <div className="gf-head">
          <h1 className="cdf-title">{currentScenario.title}</h1>
          {challenge && <span className="gf-tag is-challenge">Challenge mode</span>}
        </div>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <p className="cdf-description gf-scenario ch-brief">
          <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
          {currentScenario.text}
        </p>
        <GuidedExperiencePrompt
          attempts={attempts}
          activityKey={activityKey}
          scenarioKey={currentScenario.id}
        />

        {/* The class box in the centre; the results box on the right after the one check. */}
        <div className="gf-stage is-plain">
          <div className="gf-stage-spacer" aria-hidden="true" />
          <div className="gf-centre">
            <div className="gf-box-wrap">
              {won && <span key={`stamp-${currentScenario.id}`} className="gf-stamp" aria-hidden="true">★ Class built ★</span>}
              <div className={`cdf-uml-box gf-box${won ? " is-complete" : ""}`} key={currentScenario.id}>
                <div className="cdf-uml-section cdf-uml-class gf-section">
                  <span className="cdf-section-label">Class Name</span>
                  <span className="gf-input-wrap cdf-type-row" style={{ "--i": 0 }}>
                    <input
                      key={`${currentScenario.id}-class`}
                      className={`cdf-type-input is-class${graded ? (graded.classOk ? " is-ok" : " is-wrong") : ""}`}
                      value={typed.className}
                      onChange={(e) => type("className", 0, e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleCheckAnswers(); }}
                      readOnly={locked}
                      aria-label="Class name"
                      spellCheck={false}
                      autoComplete="off"
                    />
                    {!locked && <Glints />}
                  </span>
                </div>
                <div className="cdf-uml-section cdf-uml-attributes gf-section">
                  <span className="cdf-section-label">Attributes</span>
                  {lines("attributes", "Attribute")}
                </div>
                <div className="cdf-uml-section cdf-uml-methods gf-section">
                  <span className="cdf-section-label">Methods</span>
                  {lines("methods", "Method")}
                </div>
              </div>
            </div>
          </div>

          <section className="gf-pip-panel" aria-live="polite">
            {checked && (
              <div className={`pip-dialog gf-dialog ${won ? "is-happy is-win" : "is-thinking"}`} key={`${currentScenario.id}-${feedback.message}`}>
                <div className="pip-dialog-head">
                  <span className="pip-name">RESULT</span>
                </div>
                <div className="gf-pip-bubble">
                  {won ? (
                    <span className="gf-win">
                      <span className="gf-win-title">{WIN_LINES[(Number(currentScenario.id) || 0) % WIN_LINES.length]}</span>
                      <span className="gf-win-line">The whole class, with no help. Press <strong>Next</strong> for the next scenario.</span>
                    </span>
                  ) : (
                    <div className="gf-pip-line is-wrong">
                      <p>Not quite.</p>
                      <ul className="gf-problems">
                        {wrongParts.map(([part, text]) => (
                          <li key={part}><strong>{part}:</strong> {text}</li>
                        ))}
                      </ul>
                      <p className="gf-locked-note">One check per scenario: press <strong>Next</strong> to go on.</p>
                    </div>
                  )}
                  {notes.length > 0 && (
                    <div className="gf-notes">
                      <p className="gf-rules-head">Good to know:</p>
                      <ul className="gf-rules">{notes.map((note) => <li key={note}>{note}</li>)}</ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        <TestAnswerKey
          answers={[
            { head: "Class name", options: [currentScenario.targetClass] },
            ...[["attribute", currentScenario.validAttributes], ["method", currentScenario.validMethods]].flatMap(([kind, list]) =>
              list.map((line, i) => {
                const more = acceptedVariants(line, list, kind, gradeContext(currentScenario));
                return {
                  head: `${kind === "method" ? "Method" : "Attribute"} ${i + 1}`,
                  options: challengeAnswer(line),
                  also: [{ label: "also as names", items: more.names }, { label: "other types", items: more.types }],
                };
              })),
          ]}
          tools={locked && <button type="button" onClick={handleRetry} className="gf-answer-toggle">Retry (testing)</button>}
        />

        {/* BOTTOM ACTIONS */}
        <div className="cdf-action-bar gf-actions">
          <div className="cdf-action-left">
            <button onClick={handleNext} className="cdf-btn cdf-btn-next">
              {isLast ? "Finish" : "Next →"}
            </button>
          </div>

          <div className="cdf-action-right">
            <button onClick={handleReset} className="cdf-btn cdf-btn-reset" disabled={locked}>Reset</button>
            <button onClick={handleCheckAnswers} className="cdf-btn cdf-btn-check" disabled={isEmpty || locked}>Check Answers</button>
          </div>
        </div>
        <PartyPop active={celebrate} message={null} onDone={() => setCelebrate(false)} />
        {stuck.prompt}
        {confirmSkip && (
          <SkipPrompt
            empty={isEmpty}
            last={isLast}
            onStay={() => setConfirmSkip(false)}
            onSkip={skipScenario}
          />
        )}
      </main>
    </div>
  );
}
