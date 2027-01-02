// Small helpers for the guided Skill Development pages (see GuidedParts.jsx).
export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function shuffle(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/*
 * Adaptive practice: the level of the next guided question (1 to 3, level 3 close to a Challenge
 * question) follows the results of this visit, oldest first (runs: true = all right), so each
 * visit starts at level 1 and climbs one level at a time. Each question
 * done all right goes up one level. A miss keeps the level, so the learner tries another one as
 * hard; two misses in a row at a level go down one. Never straight back to level 1.
 */
export function levelFor(runs) {
  let level = 1;
  let misses = 0;
  for (const ok of runs) {
    if (ok) {
      level = Math.min(level + 1, 3);
      misses = 0;
    } else if (++misses >= 2) {
      level = Math.max(level - 1, 1);
      misses = 0;
    }
  }
  return level;
}

/**
 * The next question: one of the wanted level, a not yet passed one first, never `not` (the
 * question just played). queue: the shuffled ids; levelOf(id): its level (1 when unset).
 */
export function pickByLevel(queue, levelOf, level, passed, not = null) {
  const from = queue.indexOf(not);
  const order = [...queue.slice(from + 1), ...queue.slice(0, from + 1)].filter((x) => x !== not);
  const fits = order.filter((x) => levelOf(x) === level);
  return fits.find((x) => !passed.has(String(x))) ?? fits[0] ?? order.find((x) => !passed.has(String(x))) ?? order[0] ?? queue[0];
}
