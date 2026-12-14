/*
 * RelationshipChallenge.jsx: Class Relationships "Challenge mode"
 * (/skill-development/class-relationships/challenge).
 * Purpose: a harder version of Class Relationships for learners who mastered the normal one.
 * What it does: opens only after CHALLENGE_UNLOCK_GOAL normal scenarios are at 80%+. Each
 * scenario has three classes and two links. For each link the learner places a connector
 * and turns its symbol to the correct end. There are no hints before "Check"; after it,
 * each link says what is wrong without naming the answer. Scored out of 4 (type + end for
 * each link) and saved under its own activity key.
 */
import { Fragment, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { usePointerDragDrop } from "../hooks/usePointerDragDrop.jsx";
import {
  CHALLENGE_CONNECTORS,
  getChallengeLinkFeedback,
  scoreChallengeLink,
} from "../questionBank/relationshipChallenge.js";
import { CHALLENGES } from "../utils/challenges";
import ChallengeGate, { ChallengeHeader } from "../components/challenge/ChallengeGate";
import ChallengeTopNav from "../components/challenge/ChallengeTopNav";
import ConnectorVisual from "../components/ConnectorVisual";
import LessonFeedback from "../components/LessonFeedback";
import PreviousAttemptNotice from "../components/PreviousAttemptNotice";
import PartyPop from "../components/PartyPop";
import { playDropTing } from "../utils/practiceSounds";

const CHALLENGE = CHALLENGES["class-relationships"];
const CHALLENGE_ACTIVITY_KEY = CHALLENGE.key;
const EMPTY_LINKS = [null, null];
const POINTS_PER_LINK = 2;

export default function RelationshipChallenge() {
  return (
    <ChallengeGate challenge={CHALLENGE}>
      {(questions) => <RelationshipChallengeActivity questions={questions} />}
    </ChallengeGate>
  );
}

function RelationshipChallengeActivity({ questions }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { startDrag, previewElement } = usePointerDragDrop();
  const { priorAttempts, recordAttempt, trackingError } =
    useLearningAttemptTracking(location.state?.learningAttempts);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [placed, setPlaced] = useState(EMPTY_LINKS);
  const [armed, setArmed] = useState(null); // connector picked by tapping, waiting for a gap
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const scenario = questions[currentIndex];
  const bothPlaced = placed.every(Boolean);
  const points = placed.reduce((sum, link, index) => sum + scoreChallengeLink(scenario.links[index], link), 0);
  const maxPoints = scenario.links.length * POINTS_PER_LINK;
  const isLast = currentIndex === questions.length - 1;

  function updateLink(index, value) {
    setPlaced((current) => current.map((link, i) => (i === index ? value : link)));
    setIsSubmitted(false);
  }

  function placeConnector(index, type) {
    // The ting rises with each filled gap.
    playDropTing(placed.filter((link, i) => link && i !== index).length + 1);
    // The symbol starts on the right end; the learner flips it if needed.
    updateLink(index, { type, symbolAt: type === "Association" ? null : "right" });
    setArmed(null);
  }

  function handlePointerDrop(type, target) {
    const match = /^link-(\d)$/.exec(target ?? "");
    if (match && type) placeConnector(Number(match[1]), type);
  }

  function flipLink(index) {
    const link = placed[index];
    if (!link || link.symbolAt === null) return;
    updateLink(index, { ...link, symbolAt: link.symbolAt === "right" ? "left" : "right" });
  }

  async function handleCheck(celebrateIfCorrect = false) {
    if (!bothPlaced) return;
    setIsSubmitted(true);
    const allCorrect = points === maxPoints;
    if (allCorrect && celebrateIfCorrect) setCelebrate(true);
    await recordAttempt({
      activityKey: CHALLENGE_ACTIVITY_KEY,
      scenarioKey: scenario.id,
      correctElements: points,
      requiredElements: maxPoints,
      completed: allCorrect,
      submittedResponse: { links: placed },
    });
  }

  function goTo(index) {
    setCurrentIndex(index);
    setPlaced(EMPTY_LINKS);
    setArmed(null);
    setIsSubmitted(false);
  }

  async function handleNext() {
    if (!isSubmitted && bothPlaced) await handleCheck();
    if (isLast) navigate("/skill-development");
    else goTo(currentIndex + 1);
  }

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
          Three classes, two links. Place a connector in each gap, then use <strong>Flip</strong> so
          the diamond or triangle touches the right class. No hints until you check.
        </p>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <PreviousAttemptNotice attempts={priorAttempts} activityKey={CHALLENGE_ACTIVITY_KEY} scenarioKey={scenario.id} />

        <div className="relationship-builder-box rc-box">
          <p className="rc-story">{scenario.story}</p>

          <div className="connector-bank" role="group" aria-label="Connectors">
            {CHALLENGE_CONNECTORS.map((option) => (
              <button
                type="button"
                key={option}
                className={`connector-option rc-connector ${armed === option ? "is-armed" : ""}`}
                onPointerDown={(e) => startDrag(e, option, option, handlePointerDrop)}
                onClick={() => setArmed((current) => (current === option ? null : option))}
                aria-pressed={armed === option}
              >
                <span className="svg-container"><ConnectorVisual type={option} /></span>
                <span>{option}</span>
              </button>
            ))}
          </div>
          {armed && (
            <p className="rc-armed-hint" role="status">
              {armed} picked. Tap a gap to place it.
            </p>
          )}

          <div className="rc-diagram">
            {scenario.classes.map((className, index) => (
              <Fragment key={className}>
                <div className="uml-class-box rc-class">{className}</div>
                {index < scenario.links.length && (
                  <LinkGap
                    index={index}
                    link={placed[index]}
                    status={
                      isSubmitted
                        ? ["is-wrong", "is-partial", "is-right"][scoreChallengeLink(scenario.links[index], placed[index])]
                        : ""
                    }
                    armed={armed}
                    onPlace={placeConnector}
                    onFlip={flipLink}
                    onRemove={() => updateLink(index, null)}
                  />
                )}
              </Fragment>
            ))}
          </div>
          {previewElement}

          {isSubmitted && (
            <div className="rc-results">
              <p className={`rc-score ${points === maxPoints ? "is-full" : ""}`}>
                {points} / {maxPoints} points ({Math.round((points / maxPoints) * 100)}%)
              </p>
              {scenario.links.map((link, index) => {
                const feedback = getChallengeLinkFeedback(link, placed[index]);
                return (
                  <LessonFeedback key={index} tone={feedback.tone}>
                    <strong>
                      {scenario.classes[index]} — {scenario.classes[index + 1]}:
                    </strong>{" "}
                    {feedback.text}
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
              <button
                type="button"
                className="cdf-btn rc-check"
                onClick={() => handleCheck(true)}
                disabled={!bothPlaced}
              >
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

/** One gap between two classes: empty drop target, or the placed connector with Flip / Remove. */
function LinkGap({ index, link, status, armed, onPlace, onFlip, onRemove }) {
  const canFlip = link && link.symbolAt !== null;
  return (
    <div
      className={`rc-gap ${link ? "is-filled" : ""} ${armed ? "is-waiting" : ""} ${status}`}
      data-drop-target={`link-${index}`}
      onClick={() => armed && onPlace(index, armed)}
    >
      {link ? (
        <>
          <div className="rc-gap-line">
            <ConnectorVisual type={link.type} symbolAt={link.symbolAt ?? "right"} />
          </div>
          <div className="rc-gap-tools">
            <span className="rc-gap-name">{link.type}</span>
            {canFlip && (
              <button
                type="button"
                className="rc-tool"
                onClick={(event) => {
                  event.stopPropagation();
                  onFlip(index);
                }}
                aria-label={`Flip the ${link.type} symbol to the other end`}
              >
                ⇄ Flip
              </button>
            )}
            <button
              type="button"
              className="rc-tool"
              onClick={(event) => {
                event.stopPropagation();
                onRemove();
              }}
              aria-label="Remove connector"
            >
              ✕
            </button>
          </div>
        </>
      ) : (
        <span className="drop-text">{armed ? "Tap to place" : "Drop a connector"}</span>
      )}
    </div>
  );
}
