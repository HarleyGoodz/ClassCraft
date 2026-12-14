/*
 * challenges.js: the Skill Development "Challenge mode" for each activity.
 * Purpose: one place that says which challenge belongs to which activity, where it lives and
 * when it unlocks.
 * What it does: a challenge opens once CHALLENGE_UNLOCK_GOAL scenarios of its normal activity
 * are at the 80% target. Challenge attempts are saved under their own activity key.
 */
import { CHALLENGE_SCENARIOS as RELATIONSHIP_CHALLENGE_SCENARIOS } from "../questionBank/relationshipChallenge.js";
import { FORMATION_CHALLENGE_SCENARIOS } from "../questionBank/formationChallenge.js";
import { MULTIPLICITY_CHALLENGE_SCENARIOS } from "../questionBank/multiplicityChallenge.js";
import { OOP_CHALLENGE_SCENARIOS } from "../questionBank/oopChallenge.js";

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
    blurb: "three attributes and two methods, look-alike pieces with the wrong sign or type, and wrong extras cost points",
  },
  "class-relationships": {
    key: "class-relationships-challenge",
    base: "class-relationships",
    title: "Class Relationships",
    path: "/skill-development/class-relationships/challenge",
    scenarios: RELATIONSHIP_CHALLENGE_SCENARIOS,
    blurb: "three classes, two links, and each symbol has to sit on the right end",
  },
  multiplicity: {
    key: "multiplicity-challenge",
    base: "multiplicity",
    title: "Multiplicity",
    path: "/skill-development/multiplicity/challenge",
    scenarios: MULTIPLICITY_CHALLENGE_SCENARIOS,
    blurb: "three classes, four ends to fill, and exact numbers like 2 or 1..3",
  },
  "oop-class-modeling": {
    key: "oop-class-modeling-challenge",
    base: "oop-class-modeling",
    title: "OOP-Based Class Modeling",
    path: "/skill-development/oop-class-modeling/challenge",
    scenarios: OOP_CHALLENGE_SCENARIOS,
    blurb: "more members, protected (#) visibility, and abstract look-alike classes",
  },
};

export const CHALLENGE_LIST = Object.values(CHALLENGES);
