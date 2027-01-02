/*
 * ChallengeGate.jsx: wraps every Challenge mode page.
 * Purpose: a challenge only opens after its normal activity is mastered.
 * What it does: waits for the learner's saved attempts, shows a locked page with progress
 * until CHALLENGE_UNLOCK_GOAL normal scenarios are at 80%+, then loads the challenge questions
 * and renders children(questions).
 */
import { NavLink, useLocation } from "react-router-dom";
import { getSkillScenarioBreakdown, TARGET_FIRST_ATTEMPT_ACCURACY } from "../../utils/learningAttempts";
import { useLearningAttemptTracking } from "../../hooks/useLearningAttemptTracking";
import { useSkillQuestionSet } from "../../hooks/useSkillQuestionSet";
import { challengeUnlock } from "../../utils/challenges";
import ActivityLoadingSkeleton from "../ActivityLoadingSkeleton";
import ChallengeTopNav from "./ChallengeTopNav";
import ActivityTopBar from "../ActivityTopBar";
import "../../css/class_relationships.css";
import "../../css/relationship_challenge.css";

export default function ChallengeGate({ challenge, children }) {
  const location = useLocation();
  const { attempts, loaded } = useLearningAttemptTracking(location.state?.learningAttempts);
  // The attempts the page before passed, or the cached ones: no wait for the server.
  const knownAttempts = location.state?.learningAttempts?.length ? attempts : loaded ? attempts : null;
  const { questions, loading, error } = useSkillQuestionSet(
    challenge.key,
    challenge.scenarios,
    location.state?.skillQuestions,
    knownAttempts
  );

  const mastered = getSkillScenarioBreakdown(attempts, challenge.base).filter(
    (scenario) => scenario.currentlyMeetsTarget
  ).length;
  const { done, goal, unlocked } = challengeUnlock(challenge, attempts, mastered);

  if (!unlocked && !loaded) return <ActivityLoadingSkeleton />;
  if (!unlocked) {
    const shown = Math.min(done, goal);
    return (
      <div className="app-shell">
        <ChallengeTopNav />
        <main className="class-relationships rc-page">
          <section className="rc-locked">
            <span className="rc-tag">Challenge mode</span>
            <h1 className="cdf-title">{challenge.title} Challenge is locked</h1>
            <p>
              {challenge.guided
                ? <>Get {goal} guided {challenge.title} questions with Pip right in a row, every part right, to unlock it.</>
                : <>Bring {goal} {challenge.title} scenarios to {TARGET_FIRST_ATTEMPT_ACCURACY}% or higher to unlock it.</>}
            </p>
            <div className="rc-progress" aria-label={`${shown} of ${goal} ${challenge.guided ? "in a row" : "mastered"}`}>
              <span style={{ width: `${(shown / goal) * 100}%` }} />
            </div>
            <p className="rc-progress-text">
              {shown} / {goal} {challenge.guided ? "done" : "mastered"}
            </p>
            <NavLink to="/skill-development" className="lesson-btn lesson-btn--primary">
              Back to Skill Development
            </NavLink>
          </section>
        </main>
      </div>
    );
  }
  if (loading) return <ActivityLoadingSkeleton />;
  if (error) return <main className="dashboard" role="alert">{error}</main>;
  return children(questions);
}

/** Top bar (back button + scenario count) and "Challenge mode" tag shared by the challenge pages. */
export function ChallengeHeader({ current, total }) {
  return (
    <>
      <ActivityTopBar current={current} total={total} challenge />
      <span className="rc-tag">Challenge mode</span>
    </>
  );
}
