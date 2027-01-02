import { supabase } from "./supabase";
import { SCENARIOS as formationQuestions } from "../questionBank/classDiagramFormation.jsx";
import { CDC_SCENARIOS } from "../questionBank/classDiagramConstruction.jsx";
import { FORMATION_CHALLENGE_SCENARIOS } from "../questionBank/formationChallenge.js";
import { RM_CHALLENGE_KEY, RM_CHALLENGE_SCENARIOS } from "../questionBank/relationshipsMultiplicityChallenge.js";
import { OOP_CHALLENGE_SCENARIOS } from "../questionBank/oopChallenge.js";
import { GUIDED_FORMATION, GUIDED_FORMATION_KEY } from "../questionBank/formationGuided.js";
import { RM_GUIDED_KEY, RM_KEY, RM_SCENARIOS } from "../questionBank/relationshipsMultiplicity.js";
import { OOP_GUIDED_KEY, OOP_GUIDED_SCENARIOS, OOP_KEY } from "../questionBank/oopModelingGuided.js";
import { GO1_ACTIVITY_KEY, GO1_CONCEPTS } from "../questionBank/go1Concepts.js";
import { GO2_ACTIVITY_KEY, GO2_CONCEPTS } from "../questionBank/go2Concepts.js";
import { GO3_ACTIVITY_KEY, GO3_CONCEPTS } from "../questionBank/go3Concepts.js";
import { GO4_ACTIVITY_KEY, GO4_CONCEPTS } from "../questionBank/go4Concepts.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const ATTEMPT_CACHE_KEY_PREFIX = "classcraft:learning-attempts:v1";

export const LEARNING_ACTIVITIES = [
  { key: "class-diagram-formation", label: "Class Diagram Formation" },
  { key: RM_KEY, label: "Relationships & Multiplicity" },
  { key: "oop-class-modeling", label: "OOP-Based Class Modeling" },
  { key: "class-diagram-construction", label: "Class Diagram Construction" },
  { key: "class-diagram-formation-challenge", label: "Class Diagram Formation (Challenge)" },
  { key: RM_CHALLENGE_KEY, label: "Relationships & Multiplicity (Challenge)" },
  { key: "oop-class-modeling-challenge", label: "OOP-Based Class Modeling (Challenge)" },
  // GO1 concept checks (Learn the Basics > Classes and Objects). Kept last so the dashboard's
  // Skill Development cards (the first three) stay the same.
  { key: GO1_ACTIVITY_KEY, label: "Learn the Basics: The Parts of a Class (GO1)" },
  { key: GO2_ACTIVITY_KEY, label: "Learn the Basics: Writing a Class in UML (GO2)" },
  { key: GO3_ACTIVITY_KEY, label: "Learn the Basics: Connecting Classes (GO3)" },
  { key: GO4_ACTIVITY_KEY, label: "Learn the Basics: OOP Pillars in a Diagram (GO4)" },
];
export const TARGET_FIRST_ATTEMPT_ACCURACY = 80;

/** Fired on window whenever the cached progress changes (badges re-check on it). */
export const PROGRESS_CHANGED_EVENT = "classcraft:progress-changed";

export function hasAttemptBelowTarget(scenario, target = TARGET_FIRST_ATTEMPT_ACCURACY) {
  return scenario.scoreHistory.some(
    (score) =>
      score.requiredElements > 0 &&
      (score.correctElements / score.requiredElements) * 100 < target
  );
}

const SKILL_SCENARIOS = {
  "class-diagram-formation": formationQuestions.map((question) => [question.id, question.title]),
  // Guided by Pip: saved only as finished all right, so it is not in LEARNING_ACTIVITIES (no metrics).
  [GUIDED_FORMATION_KEY]: Object.entries(GUIDED_FORMATION).map(([id, guide]) => [
    Number(id),
    guide.title ?? formationQuestions.find((question) => question.id === Number(id))?.title,
  ]),
  [RM_GUIDED_KEY]: RM_SCENARIOS.map((question) => [question.id, `${question.classA} — ${question.classB}`]),
  [RM_KEY]: RM_SCENARIOS.map((question) => [question.id, `${question.classA} — ${question.classB}`]),
  [OOP_GUIDED_KEY]: OOP_GUIDED_SCENARIOS.map((question) => [question.id, `${question.classA} — ${question.classB}`]),
  [OOP_KEY]: OOP_GUIDED_SCENARIOS.map((question) => [question.id, `${question.classA} — ${question.classB}`]),
  "class-diagram-formation-challenge": FORMATION_CHALLENGE_SCENARIOS.map((question) => [question.id, question.title]),
  [RM_CHALLENGE_KEY]: RM_CHALLENGE_SCENARIOS.map((question) => [
    question.id,
    `${question.title}: ${question.classes.join(" — ")}`,
  ]),
  "oop-class-modeling-challenge": OOP_CHALLENGE_SCENARIOS.map((question) => [question.id, question.title]),
  [GO1_ACTIVITY_KEY]: GO1_CONCEPTS.map((concept) => [concept.id, concept.title]),
  [GO2_ACTIVITY_KEY]: GO2_CONCEPTS.map((concept) => [concept.id, concept.title]),
  [GO3_ACTIVITY_KEY]: GO3_CONCEPTS.map((concept) => [concept.id, concept.title]),
  [GO4_ACTIVITY_KEY]: GO4_CONCEPTS.map((concept) => [concept.id, concept.title]),
};
export const CONSTRUCTION_SCENARIO_COUNT = CDC_SCENARIOS.length;
const CONSTRUCTION_SCENARIO_LABELS = new Map(
  CDC_SCENARIOS.map((scenario) => [String(scenario.id), scenario.title])
);

/*
 * The dashboard's Skill Development experiences: each counts its practice with Pip, its
 * Challenge mode and the older practice() tries together (skillDashboardAttempts).
 */
export const SKILL_EXPERIENCE_SOURCES = [
  { key: "class-diagram-formation", pip: GUIDED_FORMATION_KEY, challenge: "class-diagram-formation-challenge" },
  { key: RM_KEY, pip: RM_GUIDED_KEY, challenge: RM_CHALLENGE_KEY },
  { key: OOP_KEY, pip: OOP_GUIDED_KEY, challenge: "oop-class-modeling-challenge" },
];
/**
 * The attempts of every Skill Development experience, under the experience's key. A try with Pip
 * is saved as all right or not; here it is scored by its parts (the parts right of all parts),
 * like the other tries. Scenario keys get "pip:" / "challenge:" so the modes stay apart.
 */
export function skillDashboardAttempts(attempts) {
  const out = [];
  for (const source of SKILL_EXPERIENCE_SOURCES) {
    for (const attempt of attempts) {
      if (attempt.activityKey === source.key) out.push(attempt);
      else if (attempt.activityKey === source.pip) {
        const parts = attempt.submittedResponse?.results;
        out.push({
          ...attempt,
          activityKey: source.key,
          scenarioKey: `pip:${attempt.scenarioKey}`,
          ...(parts?.length ? { correctElements: parts.filter((part) => part.ok).length, requiredElements: parts.length } : {}),
        });
      } else if (attempt.activityKey === source.challenge) {
        out.push({ ...attempt, activityKey: source.key, scenarioKey: `challenge:${attempt.scenarioKey}` });
      }
    }
  }
  return out;
}

export function getScenarioLabel(activityKey, scenarioKey) {
  // A dashboard key (skillDashboardAttempts): the scenario's name and its mode.
  const mode = String(scenarioKey).match(/^(pip|challenge):(.*)$/);
  const source = mode && SKILL_EXPERIENCE_SOURCES.find((s) => s.key === activityKey);
  if (source) return `${getScenarioLabel(source[mode[1]], mode[2])} (${mode[1] === "pip" ? "with Pip" : "Challenge"})`;
  if (activityKey === "class-diagram-construction") {
    return CONSTRUCTION_SCENARIO_LABELS.get(String(scenarioKey)) ?? `Scenario ${scenarioKey}`;
  }

  const label = SKILL_SCENARIOS[activityKey]?.find(
    ([id]) => String(id) === String(scenarioKey)
  )?.[1];
  return label ?? `Scenario ${scenarioKey}`;
}

export async function recordLearningAttempt({
  activityKey,
  scenarioKey,
  correctElements,
  requiredElements,
  completed,
  submittedResponse,
}) {
  const savedAttempt = await requestLearningAttempts("/api/learning-attempts", {
    method: "POST",
    body: JSON.stringify({
      activityKey,
      scenarioKey: String(scenarioKey),
      correctElements,
      requiredElements,
      completed,
      submittedResponse,
    }),
  });
  await cacheAttemptsForCurrentUser([savedAttempt], true);
  return savedAttempt;
}

/**
 * Testing only: deletes the signed-in user's tries in these activities (the server allows it
 * while classcraft.testing.attempt-reset-enabled is on), and drops them from this browser's
 * cached progress too. Returns how many the server deleted.
 */
export async function resetLearningAttempts(activityKeys) {
  const query = activityKeys.map((key) => `activityKey=${encodeURIComponent(key)}`).join("&");
  const result = await requestLearningAttempts(`/api/learning-attempts?${query}`, { method: "DELETE" });
  try {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;
    if (userId) {
      setCachedLearningAttempts(
        userId,
        getCachedLearningAttempts(userId).filter((attempt) => !activityKeys.includes(attempt.activityKey))
      );
      window.dispatchEvent(new CustomEvent(PROGRESS_CHANGED_EVENT, { detail: { userId } }));
    }
  } catch (error) {
    console.warn("Could not update cached learning progress:", error);
  }
  return result?.deleted ?? 0;
}

export async function loadLearningAttempts() {
  const attempts = await requestLearningAttempts("/api/learning-attempts");
  await cacheAttemptsForCurrentUser(attempts);
  return attempts;
}

async function cacheAttemptsForCurrentUser(attempts, append = false) {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error(error.message);
    const userId = data.session?.user?.id;
    if (!userId) return;

    const cachedAttempts = append ? getCachedLearningAttempts(userId) : [];
    setCachedLearningAttempts(userId, [...cachedAttempts, ...attempts]);
    window.dispatchEvent(new CustomEvent(PROGRESS_CHANGED_EVENT, { detail: { userId } }));
  } catch (error) {
    console.warn("Could not update cached learning progress:", error);
  }
}

// True when progress for this user was cached before (even an empty list), so a page can
// show it at once and refresh it from the server in the background.
export function hasCachedLearningAttempts(userId) {
  if (!userId) return false;
  try {
    return localStorage.getItem(getAttemptCacheKey(userId)) !== null;
  } catch {
    return false;
  }
}

export function getCachedLearningAttempts(userId) {
  if (!userId) return [];

  try {
    const cachedValue = localStorage.getItem(getAttemptCacheKey(userId));
    if (!cachedValue) return [];
    const attempts = JSON.parse(cachedValue);
    return Array.isArray(attempts) ? attempts : [];
  } catch (error) {
    console.warn("Could not read cached learning progress:", error);
    return [];
  }
}

function setCachedLearningAttempts(userId, attempts) {
  try {
    const cacheableAttempts = attempts.map((attempt) => ({
      id: attempt.id,
      activityKey: attempt.activityKey,
      scenarioKey: attempt.scenarioKey,
      attemptNumber: attempt.attemptNumber,
      correctElements: attempt.correctElements,
      requiredElements: attempt.requiredElements,
      completed: attempt.completed,
      createdAt: attempt.createdAt,
      // GO1 keeps its small response (set, level, firstCheck): the harder-sets streak reads it.
      // Guided Formation and Relationships keep their per-part results: Pip's adaptive help reads them.
      ...([GO1_ACTIVITY_KEY, GO2_ACTIVITY_KEY, GO3_ACTIVITY_KEY, GO4_ACTIVITY_KEY, GUIDED_FORMATION_KEY, RM_GUIDED_KEY, OOP_GUIDED_KEY].includes(attempt.activityKey) ? { submittedResponse: attempt.submittedResponse } : {}),
    }));
    localStorage.setItem(getAttemptCacheKey(userId), JSON.stringify(cacheableAttempts));
  } catch (error) {
    console.warn("Could not cache learning progress:", error);
  }
}

function getAttemptCacheKey(userId) {
  return `${ATTEMPT_CACHE_KEY_PREFIX}:${userId}`;
}

async function requestLearningAttempts(path, options = {}) {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw new Error(sessionError.message);
  }

  const accessToken = data.session?.access_token;
  if (!accessToken) {
    throw new Error("Please sign in again to access your learning progress.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Learning progress request failed (${response.status}).`;
    try {
      const body = await response.json();
      message = body.detail || body.message || body.error || message;
    } catch {
      // Keep the HTTP status message when the server did not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getFirstAttemptMetrics(attempts, activityKey, selectedScenarioKeys = null) {
  const activityAttempts = attempts.filter((attempt) => attempt.activityKey === activityKey);
  const allScenarios = getScenarioMetrics(activityAttempts);
  const selectedKeys = selectedScenarioKeys === null
    ? null
    : new Set(selectedScenarioKeys.map(String));
  const scenarios = selectedKeys === null
    ? allScenarios
    : allScenarios.filter((scenario) => selectedKeys.has(scenario.scenarioKey));
  const attemptedScenarios = scenarios.filter((scenario) => scenario.accuracy !== null);
  const scenariosMeetingTarget = attemptedScenarios.filter((scenario) => scenario.meetsTarget).length;
  const accuracyValue = averageScenarioAccuracyValue(attemptedScenarios);
  const scenariosWithLatestAttempt = scenarios.filter(
    (scenario) => scenario.latestAttemptAccuracyValue !== null
  );
  const latestAccuracyValue = averageScenarioAccuracyValue(
    scenariosWithLatestAttempt,
    "latestAttemptAccuracyValue"
  );

  return {
    accuracy: accuracyValue === null ? null : Math.round(accuracyValue),
    accuracyValue,
    latestAccuracy: latestAccuracyValue === null ? null : Math.round(latestAccuracyValue),
    latestAccuracyValue,
    attempts: activityAttempts.length,
    attemptedScenarios: attemptedScenarios.length,
    scenariosMeetingTarget,
    consistency: attemptedScenarios.length
      ? Math.round((scenariosMeetingTarget / attemptedScenarios.length) * 100)
      : null,
  };
}

export function getOverallFirstAttemptMetrics(attempts, activityKeys = null) {
  const allowedActivities = activityKeys ? new Set(activityKeys) : null;
  const scenarios = getScenarioMetrics(
    attempts.filter((attempt) => !allowedActivities || allowedActivities.has(attempt.activityKey))
  ).filter((scenario) => scenario.accuracy !== null);
  const scenariosMeetingTarget = scenarios.filter((scenario) => scenario.meetsTarget).length;
  const accuracyValue = averageScenarioAccuracyValue(scenarios);

  return {
    accuracy: accuracyValue === null ? null : Math.round(accuracyValue),
    accuracyValue,
    attemptedScenarios: scenarios.length,
    scenariosMeetingTarget,
    consistency: scenarios.length
      ? Math.round((scenariosMeetingTarget / scenarios.length) * 100)
      : null,
  };
}

function averageScenarioAccuracyValue(scenarios, accuracyKey = "accuracyValue") {
  return scenarios.length
    ? scenarios.reduce((sum, scenario) => sum + scenario[accuracyKey], 0) / scenarios.length
    : null;
}

export function getScenarioMetrics(attempts, activityKey = null) {
  const scenarios = new Map();

  attempts
    .filter(
      (attempt) =>
        activityKey === null || attempt.activityKey === activityKey
    )
    .forEach((attempt) => {
      const key = `${attempt.activityKey}:${attempt.scenarioKey}`;
      const current = scenarios.get(key) ?? {
        activityKey: attempt.activityKey,
        scenarioKey: attempt.scenarioKey,
        attempts: 0,
        firstAttemptCorrect: null,
        firstAttemptRequired: null,
        completed: false,
        scoreHistory: [],
      };

      current.attempts += 1;
      current.completed = current.completed || attempt.completed;
      current.scoreHistory.push({
        attemptNumber: attempt.attemptNumber,
        correctElements: attempt.correctElements,
        requiredElements: attempt.requiredElements,
        completed: attempt.completed,
      });
      if (attempt.attemptNumber === 1) {
        current.firstAttemptCorrect = attempt.correctElements;
        current.firstAttemptRequired = attempt.requiredElements;
      }
      scenarios.set(key, current);
    });

  return [...scenarios.values()].map((scenario) => {
    const scoreHistory = scenario.scoreHistory.sort(
      (left, right) => left.attemptNumber - right.attemptNumber
    );
    const latestAttempt = scoreHistory[scoreHistory.length - 1];
    const accuracyValue =
      scenario.firstAttemptRequired === null
        ? null
        : (scenario.firstAttemptCorrect / scenario.firstAttemptRequired) * 100;
    const latestAttemptAccuracyValue = latestAttempt
      ? (latestAttempt.correctElements / latestAttempt.requiredElements) * 100
      : null;
    return {
      ...scenario,
      accuracyValue,
      accuracy: accuracyValue === null ? null : Math.round(accuracyValue),
      meetsTarget: accuracyValue !== null && accuracyValue >= TARGET_FIRST_ATTEMPT_ACCURACY,
      latestAttemptAccuracyValue,
      latestAttemptAccuracy: latestAttemptAccuracyValue === null
        ? null
        : Math.round(latestAttemptAccuracyValue),
      currentlyMeetsTarget:
        latestAttemptAccuracyValue !== null &&
        latestAttemptAccuracyValue >= TARGET_FIRST_ATTEMPT_ACCURACY,
      needsGuidedExperience: hasTwoLowScores(scoreHistory),
      scoreHistory,
    };
  });
}

export function getScenarioImprovementMetrics(scenarios) {
  const retriedScenarios = scenarios.filter(
    (scenario) =>
      scenario.attempts > 1 &&
      scenario.accuracyValue !== null &&
      scenario.latestAttemptAccuracyValue !== null
  );
  const averageChange = retriedScenarios.length
    ? retriedScenarios.reduce(
        (sum, scenario) => sum + scenario.latestAttemptAccuracyValue - scenario.accuracyValue,
        0
      ) / retriedScenarios.length
    : null;

  return {
    averageChange,
    retriedScenarios: retriedScenarios.length,
    scenarios: retriedScenarios.map((scenario) => ({
      scenarioKey: scenario.scenarioKey,
      firstAccuracy: scenario.accuracyValue,
      latestAccuracy: scenario.latestAttemptAccuracyValue,
      change: scenario.latestAttemptAccuracyValue - scenario.accuracyValue,
    })),
  };
}

function hasTwoLowScores(scoreHistory) {
  const firstTwo = [...scoreHistory]
    .sort((left, right) => left.attemptNumber - right.attemptNumber)
    .slice(0, 2);
  return firstTwo.length === 2 && firstTwo.every(
    (score) => (score.correctElements / score.requiredElements) * 100 < TARGET_FIRST_ATTEMPT_ACCURACY
  );
}

export function getSkillScenarioBreakdown(attempts, activityKey) {
  const knownScenarios = activityKey === "class-diagram-construction"
    ? CDC_SCENARIOS.map((scenario) => [scenario.id, scenario.title])
    : SKILL_SCENARIOS[activityKey] ?? [];
  const savedScenarios = new Map(
    getScenarioMetrics(attempts, activityKey).map((scenario) => [scenario.scenarioKey, scenario])
  );

  return knownScenarios.map(([id, label]) => {
    const scenarioKey = String(id);
    return {
      scenarioKey,
      label,
      ...(savedScenarios.get(scenarioKey) ?? {
        attempts: 0,
        accuracy: null,
        firstAttemptCorrect: null,
        firstAttemptRequired: null,
        meetsTarget: false,
        latestAttemptAccuracy: null,
        currentlyMeetsTarget: false,
        scoreHistory: [],
      }),
    };
  });
}
