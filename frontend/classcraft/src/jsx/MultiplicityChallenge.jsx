/*
 * MultiplicityChallenge.jsx: Multiplicity "Challenge mode"
 * (/skill-development/multiplicity/challenge).
 * Purpose: a harder Multiplicity activity for learners who mastered the normal one.
 * What it does: three classes and two links, so four ends to fill. The value bank adds exact
 * numbers and ranges. No hints before "Check"; afterwards each end says whether it is right,
 * and a wrong end gets the question to ask yourself (never the answer). Scored out of 4.
 */
import { Fragment, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { usePointerDragDrop } from "../hooks/usePointerDragDrop.jsx";
import {
  MULTIPLICITY_CHALLENGE_OPTIONS,
  multiplicityChallengeEnds,
} from "../questionBank/multiplicityChallenge.js";
import { CHALLENGES } from "../utils/challenges";
import ChallengeGate, { ChallengeHeader } from "../components/challenge/ChallengeGate";
import ChallengeTopNav from "../components/challenge/ChallengeTopNav";
import LessonFeedback from "../components/LessonFeedback";
import PreviousAttemptNotice from "../components/PreviousAttemptNotice";
import PartyPop from "../components/PartyPop";
import { playDropTing } from "../utils/practiceSounds";

const CHALLENGE = CHALLENGES.multiplicity;
const endId = (link, side) => `${link}-${side}`;

export default function MultiplicityChallenge() {
  return (
    <ChallengeGate challenge={CHALLENGE}>
      {(questions) => <MultiplicityChallengeActivity questions={questions} />}
    </ChallengeGate>
  );
}

function MultiplicityChallengeActivity({ questions }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { startDrag, previewElement } = usePointerDragDrop();
  const { priorAttempts, recordAttempt, trackingError } =
    useLearningAttemptTracking(location.state?.learningAttempts);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [placed, setPlaced] = useState({}); // { "0-left": "1", ... }
  const [armed, setArmed] = useState(null); // value picked by tapping, waiting for an end
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const scenario = questions[currentIndex];
  const ends = multiplicityChallengeEnds(scenario);
  const filledCount = ends.filter((end) => placed[endId(end.link, end.side)]).length;
  const allFilled = filledCount === ends.length;
  const points = ends.filter((end) => placed[endId(end.link, end.side)] === end.value).length;
  const isLast = currentIndex === questions.length - 1;

  function placeValue(id, value) {
    playDropTing(placed[id] ? filledCount : filledCount + 1);
    setPlaced((current) => ({ ...current, [id]: value }));
    setArmed(null);
    setIsSubmitted(false);
  }

  function removeValue(id) {
    setPlaced((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    setIsSubmitted(false);
  }

  function handlePointerDrop(value, target) {
    const match = /^end-(\d-(?:left|right))$/.exec(target ?? "");
    if (match && value) placeValue(match[1], value);
  }

  function handleEndClick(id) {
    if (armed) placeValue(id, armed);
    else if (placed[id]) removeValue(id);
  }

  async function handleCheck(celebrateIfCorrect = false) {
    if (!allFilled) return;
    setIsSubmitted(true);
    const allCorrect = points === ends.length;
    if (allCorrect && celebrateIfCorrect) setCelebrate(true);
    await recordAttempt({
      activityKey: CHALLENGE.key,
      scenarioKey: scenario.id,
      correctElements: points,
      requiredElements: ends.length,
      completed: allCorrect,
      submittedResponse: { ends: placed },
    });
  }

  function goTo(index) {
    setCurrentIndex(index);
    setPlaced({});
    setArmed(null);
    setIsSubmitted(false);
  }

  async function handleNext() {
    if (!isSubmitted && allFilled) await handleCheck();
    if (isLast) navigate("/skill-development");
    else goTo(currentIndex + 1);
  }

  const renderEnd = (link, side) => {
    const id = endId(link, side);
    const end = ends.find((item) => item.link === link && item.side === side);
    const value = placed[id];
    const status = isSubmitted ? (value === end.value ? "is-right" : "is-wrong") : "";
    return (
      <button
        type="button"
        className={`mc-end mc-end--${side} ${value ? "is-filled" : ""} ${armed ? "is-waiting" : ""} ${status}`}
        data-drop-target={`end-${id}`}
        onClick={() => handleEndClick(id)}
        aria-label={
          value
            ? `${value} ${end.counted} per ${end.per}. ${armed ? "Tap to replace" : "Tap to remove"}`
            : `How many ${end.counted} per ${end.per}`
        }
      >
        {value ?? "?"}
      </button>
    );
  };

  return (
    <div className="app-shell">
      <ChallengeTopNav />

      <main className="class-relationships rc-page">
        <ChallengeHeader
          title={CHALLENGE.title}
          current={currentIndex + 1}
          total={questions.length}
          onBack={() => navigate("/skill-development")}
        />
        <h1 className="cdf-title">{scenario.title}</h1>
        <p className="cdf-description">
          Fill all four ends. The value next to a class says how many of <strong>that</strong> class
          go with one of the class at the other end. No hints until you check.
        </p>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <PreviousAttemptNotice attempts={priorAttempts} activityKey={CHALLENGE.key} scenarioKey={scenario.id} />

        <div className="relationship-builder-box rc-box">
          <p className="rc-story">{scenario.story}</p>

          <div className="mc-bank" role="group" aria-label="Multiplicity values">
            {MULTIPLICITY_CHALLENGE_OPTIONS.map((option) => (
              <button
                type="button"
                key={option}
                className={`mc-option ${armed === option ? "is-armed" : ""}`}
                onPointerDown={(e) => startDrag(e, option, option, handlePointerDrop)}
                onClick={() => setArmed((current) => (current === option ? null : option))}
                aria-pressed={armed === option}
              >
                {option}
              </button>
            ))}
          </div>
          <p className="rc-armed-hint" role="status">
            {armed ? `${armed} picked. Tap an end to place it.` : " "}
          </p>

          <div className="rc-diagram mc-diagram">
            {scenario.classes.map((className, index) => (
              <Fragment key={className}>
                <div className="uml-class-box rc-class">{className}</div>
                {index < scenario.links.length && (
                  <div className="mc-link">
                    {renderEnd(index, "left")}
                    <span className="mc-line" aria-hidden="true" />
                    {renderEnd(index, "right")}
                  </div>
                )}
              </Fragment>
            ))}
          </div>
          {previewElement}

          {isSubmitted && (
            <div className="rc-results">
              <p className={`rc-score ${points === ends.length ? "is-full" : ""}`}>
                {points} / {ends.length} points ({Math.round((points / ends.length) * 100)}%)
              </p>
              {ends.map((end) => {
                const value = placed[endId(end.link, end.side)];
                const right = value === end.value;
                return (
                  <LessonFeedback key={endId(end.link, end.side)} tone={right ? "ok" : "warn"}>
                    <strong>{end.counted} end ({end.counted} — {end.per}):</strong>{" "}
                    {right
                      ? `${value} ${end.counted} for each ${end.per}.`
                      : `Re-read the story: for one ${end.per}, how many ${end.counted} can there be, at the least and at the most?`}
                  </LessonFeedback>
                );
              })}
            </div>
          )}
        </div>

        <div className="cdf-action-bar">
          <div className="cdf-action-left">
            <button type="button" onClick={() => goTo(currentIndex - 1)} disabled={currentIndex === 0} className="cdf-btn cdf-btn-prev">
              ← Previous
            </button>
            <button type="button" onClick={handleNext} className="cdf-btn cdf-btn-next">
              {isLast ? "Finish" : "Next →"}
            </button>
          </div>
          <div className="cdf-action-right">
            {!isSubmitted && (
              <button type="button" className="cdf-btn rc-check" onClick={() => handleCheck(true)} disabled={!allFilled}>
                Check Answer
              </button>
            )}
          </div>
        </div>

        <PartyPop active={celebrate} onDone={() => setCelebrate(false)} />
      </main>
    </div>
  );
}
