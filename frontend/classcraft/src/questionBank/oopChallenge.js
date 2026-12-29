/*
 * oopChallenge.js: OOP-Based Class Modeling "Challenge mode" scenarios, grading and feedback.
 * Purpose: the harder version of the guided questions (oopModelingGuided.js), with no highlights:
 * more members, protected (#) members, decoy members that belong to neither class, and an
 * «abstract» choice on both classes.
 * What it does: OOP_CHALLENGE_SCENARIOS[i] = { id, title, classA, classB, abstractA, abstractB,
 *   line, mult, pieces, text }.
 *   - classA is on the left (the parent, the whole, or the first class of an association); the
 *     line's triangle or diamond is drawn at classA. classB is on the right.
 *   - abstractA / abstractB: whether each class is «abstract».
 *   - mult: the number next to classB; null for Inheritance (no numbers on an "is a kind of" line).
 *   - pieces: [{ id, text, owner?: "a" | "b", vis?: "+" | "-" | "#" }] in tray order; a piece
 *     with no owner is a decoy that belongs in neither class.
 * Board (what the learner built): { placed: { [pieceId]: { owner, vis } }, abstractA, abstractB,
 *   line, mult }.
 * Pillars (pillarRows): the learner also says which OOP pillar each kind of part shows: the + - #
 * on the members (encapsulation), the line (inheritance, or not a pillar for the others; every
 * line offers the same choices so it never hints at the line), «abstract» or plain (abstraction),
 * and, where the story has one, a child's own version of its parent's method (polymorphism).
 * Board pillars: { [rowId]: pillar }.
 * Points: one per member in the right class with the right visibility, one per decoy left out,
 * one for «abstract» on both classes, one for the line, one for the number (not for
 * Inheritance; it counts only when the line is right), and one per pillar row. Feedback never
 * names the answer.
 */
import { howMany, sameMult } from "./relationshipsMultiplicity.js";
import { PILLARS, isMethod, memberName } from "./oopModelingGuided.js";
import { multAnswer } from "./linkCheck.js";

export const OOP_CHALLENGE_KEY = "oop-class-modeling-challenge";

const p = (id, text, owner, vis) => (owner ? { id, text, owner, vis } : { id, text });

export const OOP_CHALLENGE_SCENARIOS = [
  {
    id: "oc-1",
    title: "Drawing app: Shape and Circle",
    classA: "Shape", classB: "Circle", abstractA: true, abstractB: false, line: "Inheritance", mult: null,
    text: "The app never creates a plain Shape: Shape is only a general idea that real shapes come from. A Circle is one kind of Shape, and real Circles are drawn all the time. Every Shape keeps a color that Shape and its subclasses can use, and anyone can ask a shape for its area(). A Circle's radius is used only inside the Circle, and anyone can call its getDiameter().",
    pieces: [
      p("p1", "radius: double", "b", "-"),
      p("p2", "canvasWidth: int"),
      p("p3", "color: String", "a", "#"),
      p("p4", "getDiameter(): double", "b", "+"),
      p("p5", "area(): double", "a", "+"),
      p("p6", "clearCanvas(): void"),
    ],
  },
  {
    id: "oc-2",
    title: "Online shop: Order and OrderItem",
    classA: "Order", classB: "OrderItem", abstractA: false, abstractB: false, line: "Composition", mult: "1..*",
    text: "An Order is made of one or more OrderItems. Deleting an Order deletes its items, and an item is never shared between orders. Everyone can see an Order's orderDate, but its total is private and is worked out by calculateTotal(), which anyone can call. Each OrderItem keeps a quantity that only it can use, and anyone can call its getSubtotal().",
    pieces: [
      p("p1", "quantity: int", "b", "-"),
      p("p2", "orderDate: Date", "a", "+"),
      p("p3", "customerEmail: String"),
      p("p4", "calculateTotal(): double", "a", "+"),
      p("p5", "total: double", "a", "-"),
      p("p6", "applyVoucher(): void"),
      p("p7", "getSubtotal(): double", "b", "+"),
    ],
  },
  {
    id: "oc-3",
    title: "Orchestra: Orchestra and Musician",
    classA: "Orchestra", classB: "Musician", abstractA: false, abstractB: false, line: "Aggregation", mult: "0..*",
    text: "An Orchestra brings Musicians together. While it is still forming it may have no musicians at all, or later many. When an orchestra breaks up, its musicians keep playing elsewhere. Anyone can see the orchestra's name and call its addMusician(). A Musician's salary is private to the Musician, while the instrument they play can be used by Musician and any class that extends it.",
    pieces: [
      p("p1", "instrument: String", "b", "#"),
      p("p2", "ticketPrice: double"),
      p("p3", "name: String", "a", "+"),
      p("p4", "salary: double", "b", "-"),
      p("p5", "sellTickets(): void"),
      p("p6", "addMusician(): void", "a", "+"),
    ],
  },
  {
    id: "oc-4",
    title: "Clinic: Doctor and Patient",
    classA: "Doctor", classB: "Patient", abstractA: false, abstractB: false, line: "Association", mult: "0..*",
    text: "A Doctor may have no Patients yet (a new doctor) or many. Neither one is part of the other, and neither is a kind of the other. Anyone can read a Doctor's licenseNumber, but only the Doctor can change its schedule. A Patient's birthDate is private, and anyone can call bookAppointment() on a Patient.",
    pieces: [
      p("p1", "schedule: String", "a", "-"),
      p("p2", "bookAppointment(): void", "b", "+"),
      p("p3", "wardNumber: int"),
      p("p4", "licenseNumber: String", "a", "+"),
      p("p5", "admitPatient(): void"),
      p("p6", "birthDate: Date", "b", "-"),
    ],
  },
  {
    id: "oc-5",
    title: "Phones: Phone and Battery",
    classA: "Phone", classB: "Battery", abstractA: false, abstractB: false, line: "Composition", mult: "1",
    text: "A Phone has exactly one Battery built into it. Recycling the phone recycles its battery too, and a battery is never tracked on its own. The battery is a real part you can hold, not a general idea. A Phone's imei is private, and anyone can call its call(). A Battery's chargeLevel can be used by Battery and its subclasses, and anyone can call charge().",
    pieces: [
      p("p1", "charge(): void", "b", "+"),
      p("p2", "imei: String", "a", "-"),
      p("p3", "cableLength: double"),
      p("p4", "chargeLevel: int", "b", "#"),
      p("p5", "call(): void", "a", "+"),
    ],
  },
  {
    id: "oc-6",
    title: "Payroll: Employee and Manager",
    classA: "Employee", classB: "Manager", abstractA: true, abstractB: false, line: "Inheritance", mult: null,
    text: "In the payroll system nobody is just an Employee: Employee is only a general idea. A Manager is a kind of Employee, and the system has many real Managers. Every Employee has an employeeId anyone can read and a baseSalary that only Employee and its subclasses can use, and anyone can call computePay(). A Manager's teamSize is private, and anyone can call approveLeave().",
    pieces: [
      p("p1", "approveLeave(): void", "b", "+"),
      p("p2", "baseSalary: double", "a", "#"),
      p("p3", "budget: double"),
      p("p4", "employeeId: String", "a", "+"),
      p("p5", "teamSize: int", "b", "-"),
      p("p6", "computePay(): double", "a", "+"),
    ],
  },
  {
    id: "oc-7",
    title: "Zoo app: Animal and Bird",
    classA: "Animal", classB: "Bird", abstractA: true, abstractB: false, line: "Inheritance", mult: null,
    text: "The zoo app never makes a plain Animal; Animal is only a general idea. A Bird is a kind of Animal, and every Bird in the app is a real one. Every Animal has a name anyone can read and an age that only Animal and its subclasses can use. Anyone can call makeSound() on an Animal, and Bird overrides makeSound() with its own public one. A Bird's wingSpan is private.",
    pieces: [
      p("p1", "makeSound(): void", "a", "+"),
      p("p2", "wingSpan: double", "b", "-"),
      p("p3", "keeperName: String"),
      p("p4", "age: int", "a", "#"),
      p("p5", "makeSound(): void", "b", "+"),
      p("p6", "name: String", "a", "+"),
      p("p7", "sellTicket(): void"),
    ],
  },
  {
    id: "oc-8",
    title: "School: Teacher and Course",
    classA: "Teacher", classB: "Course", abstractA: false, abstractB: false, line: "Association", mult: "1..*",
    text: "A Teacher teaches one or more Courses, and over the years a Course is taught by different Teachers. Neither is part of the other, and neither is a kind of the other. A Teacher's employeeNumber is private, and anyone can call its gradeWork(). Anyone can read a Course's title, while its maxSeats can be used by Course and any class that extends it.",
    pieces: [
      p("p1", "maxSeats: int", "b", "#"),
      p("p2", "roomNumber: int"),
      p("p3", "gradeWork(): void", "a", "+"),
      p("p4", "title: String", "b", "+"),
      p("p5", "printTimetable(): void"),
      p("p6", "employeeNumber: String", "a", "-"),
    ],
  },
];

export const emptyBoard = () => ({ placed: {}, abstractA: false, abstractB: false, line: null, mult: "", pillars: {} });

/** The choices on every pillar row. */
export const PILLAR_NONE = "Not a pillar";
export const PILLAR_CHOICES = [...PILLARS, PILLAR_NONE];

/** The parts whose pillar the learner names: { id, label (backticks: code), answer }. */
export function pillarRows(scenario) {
  const overriding = scenario.line === "Inheritance"
    ? scenario.pieces.filter((piece) => piece.owner === "b" && isMethod(piece.text)
      && scenario.pieces.some((x) => x.owner === "a" && memberName(x.text) === memberName(piece.text)))
    : [];
  return [
    { id: "vis", label: "the + - # on the members", answer: "Encapsulation" },
    { id: "line", label: "the line", answer: scenario.line === "Inheritance" ? "Inheritance" : PILLAR_NONE },
    { id: "abstract", label: "«abstract» or plain", answer: "Abstraction" },
    ...overriding.map((piece) => ({ id: `own-${piece.id}`, label: `\`${memberName(piece.text)}\` in ${scenario.classB}`, answer: "Polymorphism" })),
  ];
}
const numbered = (line) => line !== "Inheritance";

/** Grade a board: { points, max, pieces: { [id]: ok }, abstractOk: { a, b }, lineOk, multOk }. */
export function gradeOop(scenario, board) {
  const pieces = Object.fromEntries(scenario.pieces.map((piece) => {
    const put = board.placed[piece.id];
    return [piece.id, piece.owner ? Boolean(put && put.owner === piece.owner && put.vis === piece.vis) : !put];
  }));
  const abstractOk = { a: board.abstractA === scenario.abstractA, b: board.abstractB === scenario.abstractB };
  const lineOk = board.line === scenario.line;
  const hasMult = numbered(scenario.line);
  const multOk = hasMult && lineOk && sameMult(board.mult, scenario.mult);
  const rows = pillarRows(scenario);
  const pillarsOk = Object.fromEntries(rows.map((row) => [row.id, board.pillars?.[row.id] === row.answer]));
  const points = Object.values(pieces).filter(Boolean).length + (abstractOk.a && abstractOk.b ? 1 : 0) + (lineOk ? 1 : 0) + (multOk ? 1 : 0)
    + Object.values(pillarsOk).filter(Boolean).length;
  const max = scenario.pieces.length + 2 + (hasMult ? 1 : 0) + rows.length;
  return { points, max, pieces, abstractOk, lineOk, multOk, pillarsOk };
}

/**
 * What is off, as short lines that point at the learner's own mistakes and never give the
 * answer: a member in a class it doesn't belong in (a decoy reads the same as a member in the
 * wrong class), a visibility to look at again, how many needed members are still in the tray,
 * an «abstract» choice read back as a question, the line, and the number. Names to show as code
 * are wrapped in backticks.
 */
export function oopProblems(scenario, board, grade) {
  const name = (end) => (end === "a" ? scenario.classA : scenario.classB);
  const lines = [];
  for (const piece of scenario.pieces) {
    const put = board.placed[piece.id];
    if (!put || grade.pieces[piece.id]) continue;
    const label = `\`${memberName(piece.text)}\``;
    if (put.owner !== piece.owner) lines.push(`${label} doesn't belong in ${name(put.owner)}.`);
    else lines.push(`${label}: look again at who can use it.`);
  }
  const left = scenario.pieces.filter((piece) => piece.owner && !board.placed[piece.id]).length;
  if (left) lines.push(`${left === 1 ? "A member it needs is" : `${left} members it needs are`} still in the tray.`);
  for (const end of ["a", "b"]) {
    if (grade.abstractOk[end]) continue;
    const marked = end === "a" ? board.abstractA : board.abstractB;
    lines.push(marked
      ? `Is ${name(end)} really \`«abstract»\`?`
      : `Is ${name(end)} really a plain class?`);
  }
  if (!grade.lineOk) lines.push("The line is not the right kind.");
  else if (numbered(scenario.line) && !grade.multOk) {
    lines.push(howMany(board.mult, scenario.classB)
      ? `The number next to ${scenario.classB} doesn't match the scenario.`
      : `\`${board.mult.trim() || "(blank)"}\` next to ${scenario.classB} is not a multiplicity.`);
  }
  for (const row of pillarRows(scenario)) {
    if (grade.pillarsOk[row.id]) continue;
    const pick = board.pillars?.[row.id];
    // The same words whatever was picked: saying "it is a pillar" would hint at the line.
    lines.push(pick ? `Look again at the pillar for ${row.label}.` : `No pillar picked for ${row.label}.`);
  }
  return lines;
}

/** The answers, for the testing-only answer key. */
export function oopChallengeAnswers(scenario) {
  const name = (end) => (end === "a" ? scenario.classA : scenario.classB);
  return [
    ...scenario.pieces.filter((piece) => piece.owner).map((piece) => `${piece.vis} ${memberName(piece.text)} in ${name(piece.owner)}`),
    `decoys: ${scenario.pieces.filter((piece) => !piece.owner).map((piece) => memberName(piece.text)).join(", ")}`,
    `«abstract»: ${[scenario.abstractA && scenario.classA, scenario.abstractB && scenario.classB].filter(Boolean).join(", ") || "none"}`,
    scenario.line,
    ...(scenario.mult ? [`${multAnswer(scenario.mult)} next to ${scenario.classB}`] : []),
    `pillars: ${pillarRows(scenario).map((row) => `${row.label.replaceAll("`", "")}: ${row.answer}`).join("; ")}`,
  ];
}
