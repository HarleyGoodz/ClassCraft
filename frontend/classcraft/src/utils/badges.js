import {
  getScenarioMetrics,
  getSkillScenarioBreakdown,
  PROGRESS_CHANGED_EVENT,
  TARGET_FIRST_ATTEMPT_ACCURACY,
} from "./learningAttempts";
import { LEARN_BASICS_TOPICS } from "./learnBasicsTopics";
import { GO1_ACTIVITY_KEY } from "../questionBank/go1Concepts.js";
import { GO2_ACTIVITY_KEY } from "../questionBank/go2Concepts.js";
import { GO3_ACTIVITY_KEY } from "../questionBank/go3Concepts.js";
import { GO4_ACTIVITY_KEY } from "../questionBank/go4Concepts.js";
import { GUIDED_FORMATION_KEY, GUIDED_GOAL, guidedProgress } from "../questionBank/formationGuided.js";
import { RM_GUIDED_KEY, RM_KEY } from "../questionBank/relationshipsMultiplicity.js";
import { OOP_GUIDED_KEY } from "../questionBank/oopModelingGuided.js";

export { PROGRESS_CHANGED_EVENT };

const AWARDED_PREFIX = "classcraft:badges-awarded:";
const LESSONS_PREFIX = "classcraft:lessons-opened:";
const COMPLETED_PREFIX = "classcraft:lessons-completed:";
const SEEN_PREFIX = "classcraft:badges-seen:";
/** Challenge-mode scenarios at 80%+ needed for a Challenge badge. */
const CHALLENGE_MASTERY_GOAL = 3;
const ON_TARGET_GOAL = 5;
/** Challenge questions in a row with every point right, for the On a Roll badge. */
const CHALLENGE_STREAK_GOAL = 5;
const ATTEMPTS_GOAL = 25;

// Tiers set the medal colour: bronze → silver → gold → legendary.
export const BADGE_TIERS = {
  bronze: { label: "Bronze" },
  silver: { label: "Silver" },
  gold: { label: "Gold" },
  legendary: { label: "Legendary" },
};

export const BADGE_GROUPS = [
  { key: "learn", label: "Learning" },
  { key: "practice", label: "Practice" },
  { key: "mastery", label: "Mastery" },
  { key: "challenge", label: "Challenge" },
];

// A lesson counts as completed when the learner reached the bottom of the page and finished
// every scenario in it (see TopicPager.jsx and the `complete` flag each lesson passes it).
function lessonCompleted(lessonKey) {
  return (stats) => ({ earned: stats.lessonsCompleted.includes(lessonKey) });
}

function challengeMastery(activityKey) {
  return (stats) => {
    const done = stats.masteredByActivity[`${activityKey}-challenge`] ?? 0;
    return { earned: done >= CHALLENGE_MASTERY_GOAL, progress: [done, CHALLENGE_MASTERY_GOAL] };
  };
}

// [badge id, activity, badge name, activity title]
const CHALLENGE_BADGES = [
  ["formation-challenger", "class-diagram-formation", "Formation Challenger", "Class Diagram Formation"],
  ["connection-challenger", RM_KEY, "Connection Challenger", "Relationships & Multiplicity"],
  ["oop-challenger", "oop-class-modeling", "OOP Challenger", "OOP-Based Class Modeling"],
];

export const BADGES = [
  {
    id: "curious-owlet", group: "learn", tier: "bronze", icon: "book",
    name: "Curious Owlet",
    description: "Open your first Learn the Basics lesson.",
    check: (s) => ({ earned: s.lessonsOpened >= 1 }),
  },
  {
    id: "bookworm", group: "learn", tier: "silver", icon: "books",
    name: "Bookworm",
    description: `Open all ${LEARN_BASICS_TOPICS.length} Learn the Basics topics.`,
    check: (s) => ({
      earned: s.lessonsOpened >= LEARN_BASICS_TOPICS.length,
      progress: [s.lessonsOpened, LEARN_BASICS_TOPICS.length],
    }),
  },
  {
    id: "blueprint-reader", group: "learn", tier: "bronze", icon: "blueprint",
    name: "Blueprint Reader",
    description: "Complete The Parts of a Class: pass every concept, from the class to its objects.",
    check: lessonCompleted("classes-objects"),
  },
  {
    id: "class-builder", group: "learn", tier: "bronze", icon: "hammer",
    name: "Class Builder",
    description: "Complete Writing a Class in UML: pass every concept, up to building a class from a story.",
    check: lessonCompleted("class-construction"),
  },
  {
    id: "connector", group: "learn", tier: "bronze", icon: "nodes",
    name: "Connector",
    description: "Complete Connecting Classes: pass every concept, up to connecting several classes.",
    check: lessonCompleted("relationships-multiplicity"),
  },
  {
    id: "pillar-keeper", group: "learn", tier: "bronze", icon: "temple",
    name: "Pillar Keeper",
    description: "Complete OOP Pillars in a Diagram: pass every concept, up to spotting all four pillars.",
    check: lessonCompleted("four-oop-pillars"),
  },
  {
    id: "basics-graduate", group: "learn", tier: "gold", icon: "cap",
    name: "Basics Graduate",
    description: `Complete all ${LEARN_BASICS_TOPICS.length} Learn the Basics topics.`,
    check: (s) => ({
      earned: LEARN_BASICS_TOPICS.every((topic) => s.lessonsCompleted.includes(topic.key)),
      progress: [
        LEARN_BASICS_TOPICS.filter((topic) => s.lessonsCompleted.includes(topic.key)).length,
        LEARN_BASICS_TOPICS.length,
      ],
    }),
  },
  {
    id: "first-quest", group: "practice", tier: "bronze", icon: "flag",
    name: "First Quest",
    description: "Submit your first practice answer.",
    check: (s) => ({ earned: s.totalAttempts >= 1 }),
  },
  {
    id: "bullseye", group: "practice", tier: "silver", icon: "target",
    name: "Bullseye",
    description: "Get 100% on your first try at a scenario.",
    check: (s) => ({ earned: s.perfectFirstTries >= 1 }),
  },
  {
    id: "sharpshooter", group: "practice", tier: "silver", icon: "crosshair",
    name: "Sharpshooter",
    description: `Score ${TARGET_FIRST_ATTEMPT_ACCURACY}% or more on your first try in ${ON_TARGET_GOAL} scenarios.`,
    check: (s) => ({ earned: s.firstTriesOnTarget >= ON_TARGET_GOAL, progress: [s.firstTriesOnTarget, ON_TARGET_GOAL] }),
  },
  {
    id: "comeback", group: "practice", tier: "silver", icon: "trend",
    name: "Comeback Kid",
    description: `Retry a scenario you scored under ${TARGET_FIRST_ATTEMPT_ACCURACY}% on and reach ${TARGET_FIRST_ATTEMPT_ACCURACY}%.`,
    check: (s) => ({ earned: s.comebacks >= 1 }),
  },
  {
    id: "persistent", group: "practice", tier: "bronze", icon: "flame",
    name: "Never Give Up",
    description: `Submit ${ATTEMPTS_GOAL} answers.`,
    check: (s) => ({ earned: s.totalAttempts >= ATTEMPTS_GOAL, progress: [s.totalAttempts, ATTEMPTS_GOAL] }),
  },
  {
    id: "formation-adept", group: "mastery", tier: "gold", icon: "classbox",
    name: "Formation Adept",
    description: `Get ${GUIDED_GOAL} guided Class Diagram Formation questions with Pip right in a row, every part right.`,
    check: (s) => ({ earned: s.guidedFormation >= GUIDED_GOAL, progress: [s.guidedFormation, GUIDED_GOAL] }),
  },
  {
    id: "connection-weaver", group: "mastery", tier: "gold", icon: "link",
    name: "Connection Weaver",
    description: `Get ${GUIDED_GOAL} guided Relationships & Multiplicity questions with Pip right in a row, every part right.`,
    check: (s) => ({ earned: s.guidedRelationships >= GUIDED_GOAL, progress: [s.guidedRelationships, GUIDED_GOAL] }),
  },
  {
    id: "oop-mage", group: "mastery", tier: "gold", icon: "pillars",
    name: "OOP Mage",
    description: `Get ${GUIDED_GOAL} guided OOP-Based Class Modeling questions with Pip right in a row, every part right.`,
    check: (s) => ({ earned: s.guidedOop >= GUIDED_GOAL, progress: [s.guidedOop, GUIDED_GOAL] }),
  },
  {
    id: "architect", group: "mastery", tier: "gold", icon: "diagram",
    name: "Architect",
    description: `Build a Class Diagram Construction scenario to ${TARGET_FIRST_ATTEMPT_ACCURACY}% on your own.`,
    check: (s) => ({ earned: s.constructionOnTarget >= 1 }),
  },
  {
    id: "grand-archmage", group: "mastery", tier: "legendary", icon: "crown",
    name: "Grand Archmage",
    description: "Earn every other badge.",
    // Filled in by getBadgeStatuses once the others are known.
    check: () => ({ earned: false }),
  },
];

// Challenge mode badges: one gold per challenge, and a legendary one for all four.
BADGES.push(
  ...CHALLENGE_BADGES.map(([id, activity, name, title]) => ({
    id, group: "challenge", tier: "gold", icon: "summit",
    name,
    description: `Bring ${CHALLENGE_MASTERY_GOAL} ${title} Challenge scenarios to ${TARGET_FIRST_ATTEMPT_ACCURACY}%.`,
    check: challengeMastery(activity),
  })),
  {
    id: "on-a-roll", group: "challenge", tier: "gold", icon: "bolt",
    name: "On a Roll",
    description: `Get ${CHALLENGE_STREAK_GOAL} Challenge questions in a row completely right, in any Skill Development challenge.`,
    check: (s) => ({
      earned: s.challengeStreak >= CHALLENGE_STREAK_GOAL,
      progress: [Math.min(s.challengeStreak, CHALLENGE_STREAK_GOAL), CHALLENGE_STREAK_GOAL],
    }),
  },
  {
    id: "challenge-champion", group: "challenge", tier: "legendary", icon: "trophy",
    name: "Challenge Champion",
    description: `Earn all ${CHALLENGE_BADGES.length} Challenge badges for the activities.`,
    check: (s) => {
      const done = CHALLENGE_BADGES.filter(([, activity]) => challengeMastery(activity)(s).earned).length;
      return { earned: done === CHALLENGE_BADGES.length, progress: [done, CHALLENGE_BADGES.length] };
    },
  }
);

export const BADGES_BY_ID = new Map(BADGES.map((badge) => [badge.id, badge]));

const PRACTICE_ACTIVITIES = [
  "class-diagram-formation",
  RM_KEY,
  "oop-class-modeling",
  ...CHALLENGE_BADGES.map(([, activity]) => `${activity}-challenge`),
];

const CHALLENGE_KEYS = CHALLENGE_BADGES.map(([, activity]) => `${activity}-challenge`);
/**
 * The longest run of Challenge questions answered completely right, one after another in the
 * order they were done (any of the challenges; a miss or a skipped question ends the run).
 */
function bestChallengeStreak(attempts) {
  const tries = attempts
    .map((attempt, i) => ({ attempt, i }))
    .filter(({ attempt }) => CHALLENGE_KEYS.includes(attempt.activityKey))
    .sort((a, b) => (a.attempt.createdAt && b.attempt.createdAt
      ? String(a.attempt.createdAt).localeCompare(String(b.attempt.createdAt))
      : a.i - b.i));
  let run = 0;
  let best = 0;
  for (const { attempt } of tries) {
    const perfect = attempt.requiredElements > 0 && attempt.correctElements >= attempt.requiredElements;
    run = perfect ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

function scorePct(score) {
  return score.requiredElements > 0 ? (score.correctElements / score.requiredElements) * 100 : 0;
}

/** Numbers every badge check reads from. */
export function computeBadgeStats(attempts, openedLessons = [], completedLessons = []) {
  // Practice badges are about Skill Development, so the Learn the Basics concept checks
  // (GO1, GO2, GO3, GO4) don't count here.
  // Guided Formation has no scores (only "finished all right"), so it only counts for its own badge.
  const guidedFormation = guidedProgress(attempts);
  const guidedRelationships = guidedProgress(attempts, RM_GUIDED_KEY);
  const guidedOop = guidedProgress(attempts, OOP_GUIDED_KEY);
  attempts = attempts.filter((attempt) => ![GO1_ACTIVITY_KEY, GO2_ACTIVITY_KEY, GO3_ACTIVITY_KEY, GO4_ACTIVITY_KEY, GUIDED_FORMATION_KEY, RM_GUIDED_KEY, OOP_GUIDED_KEY].includes(attempt.activityKey));
  const scenarios = getScenarioMetrics(attempts);
  const masteredByActivity = {};
  PRACTICE_ACTIVITIES.forEach((key) => {
    masteredByActivity[key] = getSkillScenarioBreakdown(attempts, key)
      .filter((scenario) => scenario.currentlyMeetsTarget).length;
  });

  return {
    lessonsOpened: openedLessons.length,
    lessonsCompleted: completedLessons,
    totalAttempts: attempts.length,
    perfectFirstTries: scenarios.filter((s) => s.accuracyValue !== null && s.accuracyValue >= 100).length,
    firstTriesOnTarget: scenarios.filter((s) => s.meetsTarget).length,
    comebacks: scenarios.filter((s) => {
      const firstBelow = s.scoreHistory[0] && scorePct(s.scoreHistory[0]) < TARGET_FIRST_ATTEMPT_ACCURACY;
      return firstBelow && s.scoreHistory.slice(1).some((score) => scorePct(score) >= TARGET_FIRST_ATTEMPT_ACCURACY);
    }).length,
    masteredByActivity,
    challengeStreak: bestChallengeStreak(attempts),
    guidedFormation,
    guidedRelationships,
    guidedOop,
    constructionOnTarget: scenarios.filter(
      (s) => s.activityKey === "class-diagram-construction" &&
        s.scoreHistory.some((score) => scorePct(score) >= TARGET_FIRST_ATTEMPT_ACCURACY)
    ).length,
  };
}

/** Every badge with { earned, progress } for this learner. */
export function getBadgeStatuses(attempts, openedLessons = [], completedLessons = []) {
  const stats = computeBadgeStats(attempts, openedLessons, completedLessons);
  const statuses = BADGES.map((badge) => {
    const { earned, progress = null } = badge.check(stats);
    return {
      ...badge,
      earned,
      progress: progress ? [Math.min(progress[0], progress[1]), progress[1]] : null,
    };
  });

  const others = statuses.filter((badge) => badge.id !== "grand-archmage");
  const othersEarned = others.filter((badge) => badge.earned).length;
  const grand = statuses.find((badge) => badge.id === "grand-archmage");
  grand.earned = othersEarned === others.length;
  grand.progress = [othersEarned, others.length];
  return statuses;
}

// ---- per-account storage (browser only, like the attempt cache) ----

function readJson(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: badges still show, they just may celebrate again */
  }
}

/** { badgeId: ISO date it was first earned } */
export function getAwardedBadges(userId) {
  if (!userId) return {};
  const value = readJson(AWARDED_PREFIX + userId, {});
  return value && typeof value === "object" ? value : {};
}

export function saveAwardedBadges(userId, awarded) {
  if (userId) writeJson(AWARDED_PREFIX + userId, awarded);
}

/**
 * Badge ids the learner has already seen on the Dashboard, or null if this account has never
 * opened the Badges section (so existing badges are not all flagged NEW at once).
 */
export function getSeenBadges(userId) {
  if (!userId) return null;
  const value = readJson(SEEN_PREFIX + userId, null);
  return Array.isArray(value) ? value : null;
}

export function saveSeenBadges(userId, badgeIds) {
  if (userId) writeJson(SEEN_PREFIX + userId, badgeIds);
}

export function getOpenedLessons(userId) {
  if (!userId) return [];
  const value = readJson(LESSONS_PREFIX + userId, []);
  return Array.isArray(value) ? value : [];
}

/** Remembers that a lesson was opened. Returns true if it was new. */
export function markLessonOpened(userId, lessonKey) {
  if (!userId || !LEARN_BASICS_TOPICS.some((topic) => topic.key === lessonKey)) return false;
  const opened = getOpenedLessons(userId);
  if (opened.includes(lessonKey)) return false;
  writeJson(LESSONS_PREFIX + userId, [...opened, lessonKey]);
  return true;
}

export function getCompletedLessons(userId) {
  if (!userId) return [];
  const value = readJson(COMPLETED_PREFIX + userId, []);
  return Array.isArray(value) ? value : [];
}

/** Remembers that a lesson was completed. Returns true if it was new. */
export function markLessonCompleted(userId, lessonKey) {
  if (!userId || !LEARN_BASICS_TOPICS.some((topic) => topic.key === lessonKey)) return false;
  const completed = getCompletedLessons(userId);
  if (completed.includes(lessonKey)) return false;
  writeJson(COMPLETED_PREFIX + userId, [...completed, lessonKey]);
  return true;
}

export function notifyProgressChanged(userId) {
  try {
    window.dispatchEvent(new CustomEvent(PROGRESS_CHANGED_EVENT, { detail: { userId } }));
  } catch {
    /* non-browser environment */
  }
}
