/*
 * relationshipsMultiplicity.js: the guided "Relationships & Multiplicity" questions (Skill
 * Development), Pip's highlights, and the grading for them.
 * Purpose: one activity about connecting two classes, as Learn the Basics GO3 teaches it: the
 * kind of line, the end its symbol sits on, and the multiplicity at each end.
 * What it does: RM_SCENARIOS[i] = { id, level, classA, classB, line, end, multA, multB, text }.
 *   - level: 1 (unset), 2 or 3. The next question's level follows the streak (levelFor in
 *     guidedUtils.js), so the third in a row is close to a Challenge question.
 *   - line: Association, Inheritance, Aggregation or Composition (graded only, never shown).
 *   - end: "a" (classA, drawn on the left) or "b" (classB) gets the diamond or triangle; null for
 *     an Association.
 *   - multA: the number at classA's end, how many classA objects go with one classB.
 *     multB: the number at classB's end, how many classB objects go with one classA.
 *     null for Inheritance (an "is a kind of" line has no numbers).
 *   - text: the scenario with the highlighted parts marked [[words|kinds]], kinds being one or
 *     more of kind, end, multA, multB (comma separated): the words Pip lights up for that part.
 * Steps: the line; then, only when the line is right, the symbol's end (Inheritance, Aggregation,
 * Composition) and the two numbers (all but Inheritance). A wrong line ends the question, so the
 * parts that follow can never hint at the right line.
 * Multiplicities are compared in a normal form: * is 0..*, 1..1 is 1 (normMult in linkCheck.js).
 */
import { normMult } from "./linkCheck.js";

export const RM_KEY = "relationships-multiplicity";
export const RM_GUIDED_KEY = "relationships-multiplicity-guided";

export const RM_SCENARIOS = [
  // ---- Association: a plain line, numbers at both ends ----
  { id: 1, classA: "Student", classB: "Course", line: "Association", end: null, multA: "0..*", multB: "1..*",
    text: "A Student [[enrolls in one or more Courses|multB]], and [[a Course can have any number of Students, even none|multA]]. [[Neither owns the other|kind]]." },
  { id: 2, classA: "Doctor", classB: "Patient", line: "Association", end: null, multA: "1", multB: "0..*",
    text: "A Doctor [[treats many Patients, or none on a quiet day|multB]]. [[Each Patient sees exactly one Doctor|multA]]. [[Neither is part of the other|kind]]." },
  { id: 3, classA: "Driver", classB: "Vehicle", line: "Association", end: null, multA: "0..1", multB: "0..1",
    text: "A Driver [[drives at most one Vehicle at a time|multB]], and [[a Vehicle has at most one Driver at a time|multA]]. [[They only work together; neither owns the other|kind]]." },
  { id: 4, classA: "Cashier", classB: "Customer", line: "Association", end: null, multA: "1", multB: "0..*",
    text: "A Cashier [[serves many Customers, or none before the shop opens|multB]]. [[Each Customer pays at exactly one Cashier|multA]]. [[Neither is part of the other|kind]]." },
  { id: 5, classA: "Trainer", classB: "Member", line: "Association", end: null, multA: "1", multB: "1..*",
    text: "A Trainer [[coaches one or more Members|multB]], and [[each Member works with exactly one Trainer|multA]]. [[They only work together|kind]]." },

  // ---- Inheritance: a triangle at the parent, no numbers ----
  { id: 6, classA: "Dog", classB: "Animal", line: "Inheritance", end: "b", multA: null, multB: null,
    text: "A Dog [[is a specific type of|kind]] Animal. [[It inherits the traits of the Animal class|end]]." },
  { id: 7, classA: "SavingsAccount", classB: "Account", line: "Inheritance", end: "b", multA: null, multB: null,
    text: "A SavingsAccount [[is a specific type of|kind]] Account. [[It inherits the account number and balance of the Account class|end]]." },
  { id: 8, classA: "Manager", classB: "Employee", line: "Inheritance", end: "b", multA: null, multB: null,
    text: "A Manager [[is a specific type of|kind]] Employee. [[It inherits the employee ID and salary of the Employee class|end]]." },
  { id: 9, classA: "Truck", classB: "Vehicle", line: "Inheritance", end: "b", multA: null, multB: null,
    text: "A Truck [[is a specific type of|kind]] Vehicle. [[It inherits the plate number and color of the Vehicle class|end]]." },
  { id: 10, classA: "ElectricBill", classB: "Bill", line: "Inheritance", end: "b", multA: null, multB: null,
    text: "An ElectricBill [[is a specific type of|kind]] Bill. [[It inherits the amount due and due date of the Bill class|end]]." },

  // ---- Aggregation: a hollow diamond at the whole, the parts live on ----
  { id: 11, classA: "Department", classB: "Professor", line: "Aggregation", end: "a", multA: "0..1", multB: "1..*",
    text: "[[A Department has one or more Professors|end,multB]], and [[each Professor belongs to at most one Department|multA]]. [[If the Department closes, the Professors still exist|kind]]." },
  { id: 12, classA: "Playlist", classB: "Song", line: "Aggregation", end: "a", multA: "0..*", multB: "0..*",
    text: "[[A Playlist holds any number of Songs, even none|end,multB]], and [[a Song can be in many Playlists or none|multA]]. [[Deleting a Playlist leaves its Songs in the library|kind]]." },
  { id: 13, classA: "Company", classB: "Employee", line: "Aggregation", end: "a", multA: "1", multB: "1..*",
    text: "[[A Company has one or more Employees|end,multB]]. [[Each Employee works for exactly one Company|multA]]. [[If the Company shuts down, the Employees still exist|kind]] and can work somewhere else." },
  { id: 14, classA: "ShoppingCart", classB: "Product", line: "Aggregation", end: "a", multA: "0..*", multB: "0..*",
    text: "[[A ShoppingCart holds any number of Products|end,multB]], and [[a Product can sit in many carts or none|multA]]. [[Products still exist in the store if the cart is emptied|kind]]." },
  { id: 15, classA: "ParkingLot", classB: "Vehicle", line: "Aggregation", end: "a", multA: "0..1", multB: "0..*",
    text: "[[A ParkingLot holds many Vehicles, or none when it is empty|end,multB]]. [[A Vehicle is parked in at most one ParkingLot at a time|multA]]. [[If the ParkingLot closes, the Vehicles still exist|kind]]." },

  // ---- Composition: a filled diamond at the whole, the parts go with it ----
  { id: 16, classA: "Car", classB: "Engine", line: "Composition", end: "a", multA: "1", multB: "1",
    text: "[[A Car has exactly one Engine|end,multB]], and [[each Engine is in exactly one Car|multA]]. [[If the Car is destroyed, the Engine is destroyed with it|kind]]." },
  { id: 17, classA: "Hotel", classB: "Room", line: "Composition", end: "a", multA: "1", multB: "1..*",
    text: "[[A Hotel has one or more Rooms|end,multB]], and [[each Room is in exactly one Hotel|multA]]. [[If the Hotel is demolished, its Rooms are destroyed with it|kind]]." },
  { id: 18, classA: "Order", classB: "OrderItem", line: "Composition", end: "a", multA: "1", multB: "1..*",
    text: "[[An Order has one or more OrderItems|end,multB]], one for each dish. [[Each OrderItem belongs to exactly one Order|multA]]. [[If the Order is deleted, its OrderItems are deleted with it|kind]]." },
  { id: 19, classA: "Account", classB: "Transaction", line: "Composition", end: "a", multA: "1", multB: "0..*",
    text: "[[An Account has any number of Transactions, even none when it is new|end,multB]]. [[Each Transaction belongs to exactly one Account|multA]]. [[If the Account is deleted, its Transactions are deleted with it|kind]]." },
  { id: 20, classA: "School", classB: "Classroom", line: "Composition", end: "a", multA: "1", multB: "1..*",
    text: "[[A School has one or more Classrooms|end,multB]], and [[each Classroom is in exactly one School|multA]]. [[If the School is demolished, its Classrooms are destroyed with it|kind]]." },

  // ---- Level 2: the kind of line is said less directly, so it has to be worked out ----
  { id: 21, level: 2, classA: "Customer", classB: "Order", line: "Association", end: null, multA: "1", multB: "0..*",
    text: "In an online shop, [[a Customer can place any number of Orders, or none yet|multB]]. [[Every Order is placed by exactly one Customer|multA]]. [[An order only records who placed it: the customer is not one of its parts|kind]]." },
  { id: 22, level: 2, classA: "Smartphone", classB: "Device", line: "Inheritance", end: "b", multA: null, multB: null,
    text: "A Smartphone [[can do everything any Device can|kind]], like turning on and charging. [[Device is the more general class; Smartphone only adds its apps|end]]." },
  { id: 23, level: 2, classA: "Club", classB: "Student", line: "Aggregation", end: "a", multA: "0..*", multB: "1..*",
    text: "[[A school Club needs at least one Student to run|end,multB]], and [[a Student can join many clubs or none|multA]]. [[When a club stops meeting, its students are still enrolled at the school|kind]]." },
  { id: 24, level: 2, classA: "Building", classB: "Floor", line: "Composition", end: "a", multA: "1", multB: "1..*",
    text: "[[A Building is made of one or more Floors|end,multB]], and [[each Floor is in exactly one Building|multA]]. [[A floor can't be kept once its building is knocked down|kind]]." },
  { id: 25, level: 2, classA: "Pilot", classB: "Flight", line: "Association", end: null, multA: "1..*", multB: "0..*",
    text: "A Pilot [[flies any number of Flights, or none while on leave|multB]], and [[each Flight needs at least one Pilot|multA]]. [[A pilot is not part of a flight; they only work on it|kind]]." },
  { id: 26, level: 2, classA: "Invoice", classB: "InvoiceLine", line: "Composition", end: "a", multA: "1", multB: "1..*",
    text: "[[An Invoice lists one or more InvoiceLines|end,multB]], and [[each line is printed on exactly one Invoice|multA]]. [[Throw away the invoice and its lines have nothing left to belong to|kind]]." },

  // ---- Level 3: close to a Challenge question: a longer story with details that are not about
  // the link, and every cue said in the story's own words ----
  { id: 27, level: 3, classA: "Band", classB: "Musician", line: "Aggregation", end: "a", multA: "0..1", multB: "1..*",
    text: "[[A Band is formed by one or more Musicians|end,multB]], and [[a Musician plays in at most one band at a time, or none between bands|multA]]. The band also books venues and sells its own tickets. [[When a band splits up, its musicians keep playing elsewhere|kind]]." },
  { id: 28, level: 3, classA: "Workbook", classB: "Sheet", line: "Composition", end: "a", multA: "1", multB: "1..*",
    text: "[[A Workbook file holds one or more Sheets|end,multB]], and [[each Sheet is saved inside exactly one Workbook|multA]]. Users can rename sheets and change their colours freely. [[Delete the workbook file and nothing of its sheets is left|kind]]." },
  { id: 29, level: 3, classA: "Student", classB: "Locker", line: "Association", end: null, multA: "0..1", multB: "0..1",
    text: "[[A Student may rent at most one Locker for the term, or none|multB]], and [[a Locker is rented by at most one Student at a time|multA]]. The school office numbers every locker and keeps the spare keys. [[Renting a locker does not make either one a part of the other|kind]]." },
  { id: 30, level: 3, classA: "Cat", classB: "Pet", line: "Inheritance", end: "b", multA: null, multB: null,
    text: "The clinic records every Pet's name and birthday, and it also employs many Vets. [[A Cat is recorded like any other Pet|kind]], [[with a few extra notes only cats need, such as indoor or outdoor|end]]." },
  { id: 31, level: 3, classA: "Fleet", classB: "Truck", line: "Aggregation", end: "a", multA: "1", multB: "0..*",
    text: "[[A delivery Fleet can start with no trucks and grow to many|end,multB]]. [[Each Truck is assigned to exactly one Fleet|multA]]. Drivers are scheduled by the office, not by the fleet. [[If a fleet is closed, its trucks are moved to another one|kind]]." },
  { id: 32, level: 3, classA: "Survey", classB: "Question", line: "Composition", end: "a", multA: "1", multB: "1..*",
    text: "[[A Survey is built from one or more Questions|end,multB]], and [[each Question is written for exactly one Survey|multA]]. Anyone with the link can answer it, as often as the owner allows. [[Removing a survey removes its questions as well|kind]]." },
];

export const LINES = ["Association", "Inheritance", "Aggregation", "Composition"];
/** What each line means (one sentence each). */
export const LINE_MEANING = {
  Association: "a simple link where neither class is part of the other.",
  Inheritance: "an \"is a\" link where one class is a kind of the other.",
  Aggregation: "a \"has a\" link where the parts can exist on their own.",
  Composition: "a \"has a\" link where the parts cannot exist without the whole.",
};
/** The same in a few words (tray pieces). */
export const SYMBOL = { Inheritance: "triangle", Aggregation: "hollow diamond", Composition: "filled diamond" };
/** The multiplicities offered as chips in the guided mode, with what each says. */
export const MULT_CHIPS = [["1", "exactly one"], ["0..1", "zero or one"], ["0..*", "zero or more"], ["1..*", "at least one"]];

export const hasNumbers = (line) => line !== "Inheritance";
export const sameMult = (a, b) => Boolean(a) && normMult(a) === normMult(b);

const an = (name) => `${/^[AEIOU]/i.test(name) ? "an" : "a"} ${name}`;
export const plural = (name) => {
  if (/(s|x|ch|sh)$/.test(name)) return `${name}es`;
  if (/[^aeiou]y$/.test(name)) return `${name.slice(0, -1)}ies`;
  return `${name}s`;
};
export { an };

/** "How many" in words for a number the learner wrote, or null when it isn't a multiplicity. */
export function howMany(mult, name) {
  const m = normMult(mult);
  if (m === "1") return `exactly one ${name}`;
  if (m === "0..1") return `at most one ${name} (maybe none)`;
  if (m === "*") return `any number of ${plural(name)}, even none`;
  const atLeast = m.match(/^(\d+)\.\.\*$/);
  if (atLeast) return atLeast[1] === "1" ? `at least one ${name}` : `at least ${atLeast[1]} ${plural(name)}`;
  const range = m.match(/^(\d+)\.\.(\d+)$/);
  if (range) return `${range[1]} to ${range[2]} ${plural(name)}`;
  if (/^\d+$/.test(m)) return `exactly ${m} ${plural(name)}`;
  return null;
}

/**
 * A question about the learner's own (wrong) line, to test it against the scenario. It never
 * names the right line.
 */
export function lineQuestion(chosen, a, b) {
  if (chosen === "Association") return "Does the scenario say one of them is part of the other, or a kind of the other?";
  if (chosen === "Inheritance") return `Say it as a sentence: "${an(a)} is a kind of ${b}", or the other way round. Is either true here?`;
  if (chosen === "Aggregation") return "Is one of them really part of the other? And when the whole goes, do its parts live on?";
  return "Is one of them really part of the other? And when the whole goes, are its parts deleted with it?";
}

/** The scenario text split into plain strings and marks: { text, kinds }. */
export function rmSegments(text) {
  const parts = [];
  const re = /\[\[([^|\]]+)\|([a-zA-Z,]+)\]\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push({ text: m[1], kinds: m[2].split(",") });
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/**
 * The parts Pip walks through, given the results so far: the line; then, if it was right, the
 * symbol's end (when the line has one) and the numbers at classB's end and classA's end (when
 * it has numbers).
 */
export function rmSteps(scenario, results) {
  const steps = [{ kind: "kind" }];
  const lineRight = results[0] && results[0].choice === scenario.line;
  if (!lineRight) return steps;
  if (scenario.end) steps.push({ kind: "end" });
  if (hasNumbers(scenario.line)) steps.push({ kind: "multB", at: "b" }, { kind: "multA", at: "a" });
  return steps;
}

/** Grade one part. draft: the line, the end ("a" / "b") or the number. */
export function rmGrade(scenario, step, draft) {
  if (step.kind === "kind") return { ok: draft === scenario.line, choice: draft };
  if (step.kind === "end") return { ok: draft === scenario.end, end: draft };
  return { ok: sameMult(draft, step.kind === "multA" ? scenario.multA : scenario.multB), value: draft };
}

/*
 * The Learn the Basics lesson Pip suggests for a part missed again (guidedNeedsLesson in
 * formationGuided.js): for the line, the lesson of the line the learner picked (it explains
 * their own choice, never points to the right one); for the numbers, the multiplicity lesson.
 */
export const RM_LESSON_PATH = "/learn-basics/relationships-multiplicity";
export const LINE_CONCEPT = { Association: "association", Aggregation: "aggregation", Composition: "whole-part", Inheritance: "inheritance" };
export const RM_LESSON_WHAT = { kind: "the kind of line", end: "the symbol's end", mult: "the numbers" };
