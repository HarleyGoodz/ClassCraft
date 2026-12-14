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
import { CHALLENGE_UNLOCK_GOAL } from "../../utils/challenges";
import ActivityLoadingSkeleton from "../ActivityLoadingSkeleton";
import ChallengeTopNav from "./ChallengeTopNav";
import "../../css/class_relationships.css";
import "../../css/relationship_challenge.css";

export default function ChallengeGate({ challenge, children }) {
  const location = useLocation();
  const { attempts, loaded } = useLearningAttemptTracking(location.state?.learningAttempts);
  const { questions, loading, error } = useSkillQuestionSet(
    challenge.key,
    challenge.scenarios,
    location.state?.skillQuestions
  );

  const mastered = getSkillScenarioBreakdown(attempts, challenge.base).filter(
    (scenario) => scenario.currentlyMeetsTarget
  ).length;
  const unlocked = mastered >= CHALLENGE_UNLOCK_GOAL;

  if (!unlocked && !loaded) return <ActivityLoadingSkeleton />;
  if (!unlocked) {
    const shown = Math.min(mastered, CHALLENGE_UNLOCK_GOAL);
    return (
      <div className="app-shell">
        <ChallengeTopNav />
        <main className="class-relationships rc-page">
          <section className="rc-locked">
            <span className="rc-tag">Challenge mode</span>
            <h1 className="cdf-title">{challenge.title} Challenge is locked</h1>
            <p>
              Bring {CHALLENGE_UNLOCK_GOAL} {challenge.title} scenarios to {TARGET_FIRST_ATTEMPT_ACCURACY}% or
              higher to unlock it.
            </p>
            <div className="rc-progress" aria-label={`${shown} of ${CHALLENGE_UNLOCK_GOAL} mastered`}>
              <span style={{ width: `${(shown / CHALLENGE_UNLOCK_GOAL) * 100}%` }} />
            </div>
            <p className="rc-progress-text">
              {shown} / {CHALLENGE_UNLOCK_GOAL} mastered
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

/** Breadcrumb + "Challenge mode" tag shared by the challenge pages. */
export function ChallengeHeader({ title, current, total, onBack }) {
  return (
    <>
      <div className="cdf-top-header">
        <div className="cdf-breadcrumb">
          <span onClick={onBack} className="cdf-breadcrumb-link">Skill Development</span>
          <span className="cdf-breadcrumb-separator">&rsaquo;</span>
          <span className="cdf-breadcrumb-current">{title}</span>
          <span className="cdf-breadcrumb-separator">&rsaquo;</span>
          <span className="cdf-breadcrumb-current rc-breadcrumb-challenge">Challenge</span>
        </div>
        <div className="cdf-scenario-counter">
          Scenario {current} of {total}
        </div>
      </div>
      <span className="rc-tag">Challenge mode</span>
    </>
  );
}
