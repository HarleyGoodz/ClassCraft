/*
 * conceptProgress.js: shared helpers for the Learn the Basics concept breakdowns
 * (Classes and Objects = GO1, Class Construction = GO2).
 * Purpose: both topics use the same checks and the same metrics, so they are computed once.
 * What it does: the items and bins of one check set, and per-concept progress from the saved
 * learning attempts (tries, first-try accuracy, tries to pass, and the harder-sets streak).
 */

// The items graded in one set: the words to sort, or the class boxes to rename.
export function checkItems(check, set) {
  if (check.type === "rename") return set.boxes;
  if (check.type === "link") return set.pairs;
  return set.segments.filter((segment) => typeof segment !== "string");
}

// The bins one set sorts into (a set may name its own, e.g. "Attribute of Book").
export function setBins(check, set) {
  return set.bins ?? check.bins;
}

/*
 * Per concept, from the saved attempts:
 *   tries: how many checks (repetition)
 *   passed: got every item right at least once
 *   firstTryAccuracy: % right on the first check (success rate)
 *   firstTryPassed: everything right on the first check
 *   triesToPass: checks needed before the first full pass
 *   streak: standard sets in a row that were all right on their first check
 *   hardUnlocked: the streak has reached HARD_UNLOCK_STREAK once (it stays unlocked)
 * The streak reads submittedResponse.firstCheck / .level, saved by ConceptCheck.
 */
export const HARD_UNLOCK_STREAK = 3;

export function getConceptProgress(attempts, activityKey, concepts) {
  const byConcept = new Map();
  attempts
    .filter((attempt) => attempt.activityKey === activityKey)
    .slice()
    .sort((a, b) => (a.attemptNumber ?? 0) - (b.attemptNumber ?? 0) || String(a.createdAt).localeCompare(String(b.createdAt)))
    .forEach((attempt) => {
      const key = String(attempt.scenarioKey);
      if (!byConcept.has(key)) byConcept.set(key, []);
      byConcept.get(key).push(attempt);
    });

  const progress = {};
  concepts.forEach((concept) => {
    const list = byConcept.get(concept.id) ?? [];
    const firstPass = list.findIndex((attempt) => attempt.completed);
    const first = list[0];
    let streak = 0;
    let hardUnlocked = false;
    list.forEach((attempt) => {
      const response = attempt.submittedResponse;
      if (!response?.firstCheck || response.level === "hard") return;
      streak = attempt.completed ? streak + 1 : 0;
      if (streak >= HARD_UNLOCK_STREAK) hardUnlocked = true;
    });
    progress[concept.id] = {
      tries: list.length,
      passed: firstPass >= 0,
      firstTryPassed: Boolean(first?.completed),
      firstTryAccuracy: first && first.requiredElements > 0
        ? Math.round((first.correctElements / first.requiredElements) * 100)
        : null,
      triesToPass: firstPass >= 0 ? firstPass + 1 : null,
      streak,
      hardUnlocked,
    };
  });
  return progress;
}

// Totals for the whole breakdown, shown above the concept cards.
export function getConceptSummary(progress, concepts) {
  const rows = concepts.map((concept) => progress[concept.id]);
  const tried = rows.filter((row) => row.tries > 0);
  const passed = rows.filter((row) => row.passed);
  const firstTries = tried.map((row) => row.firstTryAccuracy).filter((value) => value !== null);
  return {
    total: rows.length,
    passed: passed.length,
    tries: rows.reduce((sum, row) => sum + row.tries, 0),
    firstTryRate: firstTries.length
      ? Math.round(firstTries.reduce((sum, value) => sum + value, 0) / firstTries.length)
      : null,
    averageTriesToPass: passed.length
      ? Math.round((passed.reduce((sum, row) => sum + row.triesToPass, 0) / passed.length) * 10) / 10
      : null,
  };
}
