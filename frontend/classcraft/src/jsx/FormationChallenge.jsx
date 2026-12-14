/*
 * FormationChallenge.jsx: Class Diagram Formation "Challenge mode"
 * (/skill-development/class-diagram-formation/challenge).
 * Opens after 5 normal Formation scenarios are at 80%+. Runs the normal Formation activity
 * with the harder FORMATION_CHALLENGE_SCENARIOS and challenge scoring.
 */
import { useLocation } from "react-router-dom";
import { CHALLENGES } from "../utils/challenges";
import ChallengeGate from "../components/challenge/ChallengeGate";
import { ClassDiagramFormationActivity } from "./ClassDiagramFormation";

const CHALLENGE = CHALLENGES["class-diagram-formation"];

export default function FormationChallenge() {
  const location = useLocation();
  return (
    <ChallengeGate challenge={CHALLENGE}>
      {(questions) => (
        <ClassDiagramFormationActivity
          scenarios={questions}
          initialAttempts={location.state?.learningAttempts}
          challenge={CHALLENGE}
        />
      )}
    </ChallengeGate>
  );
}
