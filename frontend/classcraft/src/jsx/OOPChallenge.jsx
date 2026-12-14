/*
 * OOPChallenge.jsx: OOP-Based Class Modeling "Challenge mode"
 * (/skill-development/oop-class-modeling/challenge).
 * Opens after 5 normal OOP Modeling scenarios are at 80%+. Runs the normal OOP Modeling
 * activity with the harder OOP_CHALLENGE_SCENARIOS and challenge scoring.
 */
import { useLocation } from "react-router-dom";
import { CHALLENGES } from "../utils/challenges";
import ChallengeGate from "../components/challenge/ChallengeGate";
import { OOPClassModelingActivity } from "./OOPClassModeling";

const CHALLENGE = CHALLENGES["oop-class-modeling"];

export default function OOPChallenge() {
  const location = useLocation();
  return (
    <ChallengeGate challenge={CHALLENGE}>
      {(questions) => (
        <OOPClassModelingActivity
          scenarios={questions}
          initialAttempts={location.state?.learningAttempts}
          challenge={CHALLENGE}
        />
      )}
    </ChallengeGate>
  );
}
