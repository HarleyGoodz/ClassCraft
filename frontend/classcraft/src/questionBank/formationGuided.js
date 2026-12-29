/*
 * formationGuided.js: what Pip highlights and accepts in guided Class Diagram Formation.
 * Purpose: the guided mode builds the class one typed answer at a time, so each scenario needs
 * the words Pip highlights and the answers that count as right.
 * What it does: GUIDED_FORMATION[scenario id] = { text, className, attributes, methods }.
 *   - text marks the highlighted words: [[words|class]], [[words|attr:0]], [[words|method:0]].
 *   - className: the names accepted for the class (singular, PascalCase).
 *   - attributes: [{ names, types }]: accepted names (camelCase) and types, in the order Pip asks.
 *   - methods: [{ names, returns }]: accepted names and return types.
 * Visibility is the same everywhere: attributes are - private, methods are + public.
 * The ids match SCENARIOS in classDiagramFormation.jsx (title comes from there).
 */
const ID_TYPES = ["int", "long", "String"];
const TEXT = ["String"];
const DECIMAL = ["double", "float"];
const NUMBER = ["int", "long", "double", "float"];
// A date or time can also be kept as text or as a number (a timestamp), so those count too.
const DATE = ["DateTime", "Date", "LocalDateTime", "LocalDate", "LocalTime", "Time", "Timestamp", "String", "int", "long"];

export const GUIDED_FORMATION = {
  1: {
    text: "A University has [[Students|class]]. Each student has a [[name|attr:0]] and an [[ID|attr:1]]. Students can [[enroll in courses|method:0]].",
    className: ["Student"],
    attributes: [
      { names: ["name", "studentName", "fullName"], types: TEXT },
      { names: ["studentId", "id", "studentID", "idNumber", "studentNumber"], types: ID_TYPES },
    ],
    methods: [{ names: ["enroll", "enrollInCourse", "enrollInCourses", "enrollCourse", "enrollCourses"], returns: ["void"] }],
  },
  2: {
    text: "A Library contains [[Books|class]]. Every book has a [[title|attr:0]] and an [[ISBN|attr:1]]. Books can be [[borrowed|method:0]] by library members.",
    className: ["Book"],
    attributes: [
      { names: ["title", "bookTitle"], types: TEXT },
      { names: ["isbn", "isbnNumber"], types: ID_TYPES },
    ],
    methods: [{ names: ["borrow", "borrowBook"], returns: ["void"] }],
  },
  3: {
    text: "A Restaurant takes [[Orders|class]]. An order has a [[total price|attr:0]] and a [[status|attr:1]]. Customers can [[place orders|method:0]].",
    className: ["Order"],
    attributes: [
      { names: ["totalPrice", "total", "price", "orderTotal"], types: DECIMAL },
      { names: ["status", "orderStatus"], types: TEXT },
    ],
    methods: [{ names: ["placeOrder", "place"], returns: ["void"] }],
  },
  4: {
    text: "A Bank manages [[Accounts|class]]. An account has an [[account number|attr:0]] and a [[balance|attr:1]]. Customers can [[deposit money|method:0]].",
    className: ["Account", "BankAccount"],
    attributes: [
      { names: ["accountNumber", "accountNo", "number"], types: ID_TYPES },
      { names: ["balance", "accountBalance"], types: DECIMAL },
    ],
    methods: [{ names: ["deposit", "depositMoney"], returns: ["void"] }],
  },
  5: {
    text: "An Online Store has [[ShoppingCarts|class]]. A cart has a [[total amount|attr:0]] and a [[list of items|attr:1]]. Users can [[checkout|method:0]] a cart.",
    className: ["ShoppingCart", "Cart"],
    attributes: [
      { names: ["totalAmount", "total", "amount"], types: DECIMAL },
      { names: ["items", "itemList", "listOfItems", "cartItems"], types: ["List", "ArrayList", "Item[]", "String[]"] },
    ],
    methods: [{ names: ["checkout", "checkOut", "checkoutCart"], returns: ["void"] }],
  },
  6: {
    text: "A Hospital has [[Doctors|class]]. Every doctor has a [[specialization|attr:0]] and a [[license number|attr:1]]. Doctors can [[treat patients|method:0]].",
    className: ["Doctor"],
    attributes: [
      { names: ["specialization", "specialty"], types: TEXT },
      { names: ["licenseNumber", "licenseNo", "license"], types: ID_TYPES },
    ],
    methods: [{ names: ["treatPatient", "treatPatients", "treat"], returns: ["void"] }],
  },
  7: {
    text: "A Social Network has [[Posts|class]]. A post has [[content|attr:0]] and a [[timestamp|attr:1]]. Users can [[like|method:0]] a post.",
    className: ["Post"],
    attributes: [
      { names: ["content", "text", "postContent"], types: TEXT },
      { names: ["timestamp", "timeStamp", "postedAt", "createdAt", "time"], types: [...DATE, "long"] },
    ],
    methods: [{ names: ["like", "likePost"], returns: ["void"] }],
  },
  8: {
    text: "A Smart Home has [[Thermostats|class]]. A thermostat has a [[current temperature|attr:0]] and a [[target temperature|attr:1]]. Users can [[adjust the temperature|method:0]].",
    className: ["Thermostat"],
    attributes: [
      { names: ["currentTemp", "currentTemperature"], types: NUMBER },
      { names: ["targetTemp", "targetTemperature"], types: NUMBER },
    ],
    methods: [{ names: ["adjustTemp", "adjustTemperature", "adjust"], returns: ["void"] }],
  },
  9: {
    text: "An Airline manages [[Flights|class]]. A flight has a [[flight number|attr:0]] and a [[departure time|attr:1]]. Passengers can [[book a flight|method:0]].",
    className: ["Flight"],
    attributes: [
      { names: ["flightNumber", "flightNo", "number"], types: ID_TYPES },
      { names: ["departureTime", "departure", "departs"], types: DATE },
    ],
    methods: [{ names: ["bookFlight", "book"], returns: ["void"] }],
  },
  10: {
    text: "A Video Game features [[Characters|class]]. A character has a [[health value|attr:0]] and a [[level|attr:1]]. Characters can [[attack enemies|method:0]].",
    className: ["Character", "GameCharacter"],
    attributes: [
      { names: ["health", "healthValue", "hp"], types: NUMBER },
      { names: ["level"], types: ["int", "long"] },
    ],
    methods: [{ names: ["attack", "attackEnemy", "attackEnemies"], returns: ["void"] }],
  },
};

/** Guided questions in a row, every answer right, that open Challenge mode. */
export const GUIDED_GOAL = 3;

// Testing only: shows the answers under the class box in guided and Challenge Formation.
// Set to false before release.
export const SHOW_ANSWER_KEY = true;

/*
 * Adaptive help. Every finished guided question is saved with how each part went
 * (submittedResponse.results: [{ kind, ok }]). When a learner keeps missing one kind of part,
 * Pip shows its rules before they try it again and points them to the Learn the Basics lesson
 * that teaches it.
 */
export const GUIDED_LESSONS = {
  class: { path: "/learn-basics/classes-objects", concept: "class-name", title: "Class name", topic: "The Parts of a Class", what: "class names" },
  attr: { path: "/learn-basics/class-construction", concept: "attribute-notation", title: "Attribute notation", topic: "Writing a Class in UML", what: "attribute lines" },
  method: { path: "/learn-basics/class-construction", concept: "method-notation", title: "Method notation", topic: "Writing a Class in UML", what: "method lines" },
};
// Looked at: the last STRUGGLE_WINDOW tries of a kind. Struggling: at least STRUGGLE_MISSES of
// them missed, the latest one included.
const STRUGGLE_WINDOW = 4;
const STRUGGLE_MISSES = 2;

/** Every saved guided part, oldest first: [{ kind, ok }]. */
export function guidedHistory(attempts, key = GUIDED_FORMATION_KEY) {
  return attempts
    .filter((attempt) => attempt.activityKey === key && Array.isArray(attempt.submittedResponse?.results))
    .sort((a, b) => String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")))
    .flatMap((attempt, n) => attempt.submittedResponse.results.map((r) => ({ ...r, round: `saved-${attempt.id ?? n}` })));
}

/**
 * Should Pip suggest the Learn the Basics lesson for this kind? Only when the learner missed it
 * now (in round `round`, one try of one question) and also in an earlier question: across
 * questions, not twice in the same one. history: [{ kind, ok, round }], oldest first.
 */
export function guidedNeedsLesson(history, kind, round) {
  const tries = history.filter((r) => r.kind === kind);
  const latest = tries[tries.length - 1];
  if (!latest || latest.ok || latest.round !== round) return false;
  return tries.slice(-STRUGGLE_WINDOW * 2).some((r) => !r.ok && r.round !== round);
}

/** Is the learner struggling with this kind of part? history: [{ kind, ok }], oldest first. */
export function guidedStruggling(history, kind) {
  const recent = history.filter((r) => r.kind === kind).slice(-STRUGGLE_WINDOW);
  return recent.length > 0 && !recent[recent.length - 1].ok && recent.filter((r) => !r.ok).length >= STRUGGLE_MISSES;
}

/** Saved under its own key, with no score: only that the question was finished all right. */
export const GUIDED_FORMATION_KEY = "class-diagram-formation-guided";

/** The scenario text split into plain strings and highlighted marks: { text, kind, index }. */
export function guidedSegments(text) {
  const parts = [];
  const re = /\[\[([^|\]]+)\|(class|attr|method)(?::(\d+))?\]\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push({ text: m[1], kind: m[2], index: m[3] === undefined ? 0 : Number(m[3]) });
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** The steps Pip walks through, in order: the class, each attribute, each method. */
export function guidedSteps(guide) {
  const marks = guidedSegments(guide.text).filter((part) => typeof part !== "string");
  const markOf = (kind, index) => marks.find((m) => m.kind === kind && m.index === index)?.text ?? "";
  return [
    { kind: "class", index: 0, mark: markOf("class", 0) },
    ...guide.attributes.map((_, i) => ({ kind: "attr", index: i, mark: markOf("attr", i) })),
    ...guide.methods.map((_, i) => ({ kind: "method", index: i, mark: markOf("method", i) })),
  ];
}

/**
 * Streaks: Challenge mode opens after GUIDED_GOAL guided questions all right in a row (a miss
 * starts the count over). Once a streak has reached it, it stays open.
 * runs: one boolean per finished question, oldest first (true = every part right).
 */
export function guidedRuns(attempts, key = GUIDED_FORMATION_KEY) {
  return attempts
    .filter((attempt) => attempt.activityKey === key)
    .map((attempt, i) => ({ attempt, i }))
    .sort((a, b) => (a.attempt.createdAt && b.attempt.createdAt
      ? String(a.attempt.createdAt).localeCompare(String(b.attempt.createdAt))
      : a.i - b.i))
    .map(({ attempt }) => Boolean(attempt.completed));
}
/** { streak, unlocked, progress }: the current run, whether one ever reached the goal, and what to show. */
export function guidedStreakOf(runs) {
  let streak = 0;
  let best = 0;
  for (const ok of runs) {
    streak = ok ? streak + 1 : 0;
    best = Math.max(best, streak);
  }
  const unlocked = best >= GUIDED_GOAL;
  return { streak, unlocked, progress: unlocked ? GUIDED_GOAL : Math.min(streak, GUIDED_GOAL) };
}
// key: the guided activity (Formation by default; guided Class Relationships has its own).
export const guidedProgress = (attempts, key = GUIDED_FORMATION_KEY) => guidedStreakOf(guidedRuns(attempts, key)).progress;

/** Distinct scenarios finished all right in guided mode. */
export function guidedPassed(attempts, key = GUIDED_FORMATION_KEY) {
  return new Set(
    attempts
      .filter((attempt) => attempt.activityKey === key && attempt.completed)
      .map((attempt) => String(attempt.scenarioKey))
  );
}

