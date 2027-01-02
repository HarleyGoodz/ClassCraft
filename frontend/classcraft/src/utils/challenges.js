/*
 * challenges.js: the Skill Development "Challenge mode" for each activity.
 * Purpose: one place that says which challenge belongs to which activity, where it lives and
 * when it unlocks.
 * What it does: a challenge opens once CHALLENGE_UNLOCK_GOAL scenarios of its normal activity
 * are at the 80% target, or, for a guided activity (guided: true), once GUIDED_GOAL guided
 * questions are finished all right. Challenge attempts are saved under their own activity key.
 */
import { FORMATION_CHALLENGE_SCENARIOS } from "../questionBank/formationChallenge.js";
import { RM_CHALLENGE_KEY, RM_CHALLENGE_SCENARIOS } from "../questionBank/relationshipsMultiplicityChallenge.js";
import { OOP_CHALLENGE_SCENARIOS } from "../questionBank/oopChallenge.js";
import { GUIDED_FORMATION_KEY, GUIDED_GOAL, guidedProgress } from "../questionBank/formationGuided.js";
import { RM_GUIDED_KEY, RM_KEY } from "../questionBank/relationshipsMultiplicity.js";
import { OOP_GUIDED_KEY, OOP_KEY } from "../questionBank/oopModelingGuided.js";

/** Normal-mode scenarios at 80%+ needed before a Challenge mode opens. */
export const CHALLENGE_UNLOCK_GOAL = 5;
/** Challenge scenarios at 80%+ needed for that challenge's badge. */
export const CHALLENGE_MASTERY_GOAL = 3;

export const CHALLENGES = {
  "class-diagram-formation": {
    key: "class-diagram-formation-challenge",
    base: "class-diagram-formation",
    title: "Class Diagram Formation",
    path: "/skill-development/class-diagram-formation/challenge",
    scenarios: FORMATION_CHALLENGE_SCENARIOS,
    blurb: "no pieces to pick from: you type the class name and every attribute and method line yourself, signs and types included",
    // Practised with Pip, with no scores: GUIDED_GOAL guided questions right in a row open the challenge.
    guided: true,
    guidedKey: GUIDED_FORMATION_KEY,
    // Where "Finding these tricky?" (StuckPrompt.jsx) sends a learner who keeps missing.
    guidedPath: "/skill-development/class-diagram-formation",
    lesson: { path: "/learn-basics/class-construction", title: "Writing a Class in UML" },
  },
  [RM_KEY]: {
    key: RM_CHALLENGE_KEY,
    base: RM_KEY,
    title: "Relationships & Multiplicity",
    path: "/skill-development/relationships-multiplicity/challenge",
    scenarios: RM_CHALLENGE_SCENARIOS,
    blurb: "three or four classes, a line for each pair, its symbol on the right end, and a number at every end",
    // Practised with Pip (RelationshipsMultiplicityGuided.jsx).
    guided: true,
    guidedKey: RM_GUIDED_KEY,
    guidedPath: "/skill-development/relationships-multiplicity",
    lesson: { path: "/learn-basics/relationships-multiplicity", title: "Connecting Classes" },
  },
  [OOP_KEY]: {
    key: "oop-class-modeling-challenge",
    base: OOP_KEY,
    title: "OOP-Based Class Modeling",
    path: "/skill-development/oop-class-modeling/challenge",
    scenarios: OOP_CHALLENGE_SCENARIOS,
    blurb: "more members, protected (#) visibility, and abstract look-alike classes",
    // Practised with Pip (OOPModelingGuided.jsx).
    guided: true,
    guidedKey: OOP_GUIDED_KEY,
    guidedPath: "/skill-development/oop-class-modeling",
    lesson: { path: "/learn-basics/four-oop-pillars", title: "OOP Pillars in a Diagram" },
  },
};

export const CHALLENGE_LIST = Object.values(CHALLENGES);

/** How far the learner is toward opening a challenge: { done, goal, unlocked }. */
export function challengeUnlock(challenge, attempts, masteredCount) {
  // Guided: questions all right in a row (it stays open once a streak reaches the goal).
  const done = challenge.guided ? guidedProgress(attempts, challenge.guidedKey) : masteredCount;
  const goal = challenge.guided ? GUIDED_GOAL : CHALLENGE_UNLOCK_GOAL;
  return { done, goal, unlocked: done >= goal };
}
