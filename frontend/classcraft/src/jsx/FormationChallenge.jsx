/*
 * FormationChallenge.jsx: Class Diagram Formation "Challenge mode"
 * (/skill-development/class-diagram-formation/challenge).
 * Opens after the guided set with Pip is finished. Runs the typed Formation board
 * (ClassDiagramFormationActivity) with the harder FORMATION_CHALLENGE_SCENARIOS.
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
