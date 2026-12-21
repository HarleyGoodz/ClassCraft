/*
 * scenarioSeen.js: which story scenarios of a concept the learner has watched to the end.
 * Purpose: the concept list marks a concept green once every scenario in it has been finished.
 * What it does: keeps, per topic (activityKey) and concept, the scenario numbers that reached
 * their last step (or were opened in the simple view). Saved on this device (localStorage).
 */
const key = (activityKey, conceptId) => `go-seen:${activityKey}:${conceptId}`;

export function readSeen(activityKey, conceptId) {
  try {
    const list = JSON.parse(localStorage.getItem(key(activityKey, conceptId)) ?? "[]");
    return new Set(Array.isArray(list) ? list : []);
  } catch {
    return new Set();
  }
}

export function markSeen(activityKey, conceptId, index) {
  const seen = readSeen(activityKey, conceptId);
  if (seen.has(index)) return;
  seen.add(index);
  try {
    localStorage.setItem(key(activityKey, conceptId), JSON.stringify([...seen]));
  } catch {
    // Not saved (private mode): the concept just won't turn green.
  }
}

// Every scenario of the concept finished?
export const allSeen = (activityKey, conceptId, total) => total > 0 && readSeen(activityKey, conceptId).size >= total;
