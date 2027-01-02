/*
 * relationshipsMultiplicityChallenge.js: the "Relationships & Multiplicity" Challenge mode
 * scenarios and their grading.
 * Purpose: the harder version of the guided activity: three or four classes in a row, and for
 * every link between neighbours the kind of line, the end its symbol touches, and the number at
 * each end, with no highlights.
 * What it does: each scenario is { id, title, story, classes, links }. links[i] joins
 * classes[i] (left) and classes[i + 1] (right):
 *   - type: Association, Inheritance, Aggregation or Composition
 *   - symbolAt: "left" | "right" | null: the class the diamond or triangle touches
 *   - left / right: the multiplicity next to the left / right class (how many of THAT class go
 *     with one of the other), null for Inheritance
 *   - clue: a question for a wrong line (it tests the learner's choice, never names the answer)
 * Points per link: 1 for the line, 1 for the end (when it has a symbol), 1 for each number (when
 * it has numbers). The end and the numbers only count once the line is right.
 */
import { normMult } from "./linkCheck.js";
import { howMany, plural } from "./relationshipsMultiplicity.js";

export const RM_CHALLENGE_KEY = "relationships-multiplicity-challenge";

export const RM_CHALLENGE_SCENARIOS = [
  {
    id: "rmc-1",
    title: "Campus records",
    story: "A University is made up of one or more Departments: if the university shuts down, its departments are dissolved with it, and each department belongs to exactly one university. Each Department lists the Professors who teach there, at least one, and a professor is in at most one department: a professor can move to another department, or be between departments for a while, and still be a professor.",
    classes: ["Professor", "Department", "University"],
    links: [
      { type: "Aggregation", symbolAt: "right", left: "1..*", right: "0..1", clue: "When a department is dissolved, does the professor stop existing?" },
      { type: "Composition", symbolAt: "right", left: "1..*", right: "1", clue: "Could a department keep going if its university shut down?" },
    ],
  },
  {
    id: "rmc-2",
    title: "Banking app",
    story: "A SavingsAccount works like any BankAccount but also earns interest. Every BankAccount belongs to exactly one Customer, and a customer can hold any number of accounts, even none yet. The two only know each other: neither is part of the other.",
    classes: ["SavingsAccount", "BankAccount", "Customer"],
    links: [
      { type: "Inheritance", symbolAt: "right", left: null, right: null, clue: "Is a SavingsAccount made of a BankAccount, or is it a BankAccount?" },
      { type: "Association", symbolAt: null, left: "0..*", right: "1", clue: "Is either one actually part of the other, or do they only know each other?" },
    ],
  },
  {
    id: "rmc-3",
    title: "Home listing",
    story: "In a real-estate app, a House is listed with one or more Rooms, and each Room is recorded as part of exactly one House: remove the listing and its rooms go too. A Person rents at most one House, and a house can be rented by any number of people, even none when it is empty. A person is not part of the house; they only rent it.",
    classes: ["Room", "House", "Person"],
    links: [
      { type: "Composition", symbolAt: "right", left: "1..*", right: "1", clue: "Is a room kept anywhere once its house listing is removed?" },
      { type: "Association", symbolAt: null, left: "0..1", right: "0..*", clue: "Is a person part of a house, or do they only rent it?" },
    ],
  },
  {
    id: "rmc-4",
    title: "Online shop",
    story: "A Customer places any number of Orders, and every Order is placed by exactly one customer; the two simply deal with each other. An Order is made of one or more OrderLines, and each OrderLine belongs to exactly one order: delete the order and its lines are deleted with it. Each OrderLine is for exactly one Product, and a product can appear on many order lines or none. The line only names the product: a product is not part of any line.",
    classes: ["Customer", "Order", "OrderLine", "Product"],
    links: [
      { type: "Association", symbolAt: null, left: "1", right: "0..*", clue: "Is an order part of the customer, or do they only deal with each other?" },
      { type: "Composition", symbolAt: "left", left: "1", right: "1..*", clue: "Does an order line still exist once its order is deleted?" },
      { type: "Association", symbolAt: null, left: "0..*", right: "1", clue: "Is the product part of the order line, or is it only named on it?" },
    ],
  },
  {
    id: "rmc-5",
    title: "Sports league",
    story: "A League is made up of one or more Teams: if the league is disbanded, its teams are disbanded with it, and each team plays in exactly one league. A Team has a squad of at least one Player, and a player is on at most one team: a player can leave a team, or be without one, and is still a player. Every Player is a specific type of Person, with a name and a birthday like any person.",
    classes: ["League", "Team", "Player", "Person"],
    links: [
      { type: "Composition", symbolAt: "left", left: "1", right: "1..*", clue: "Can a team carry on once its league is disbanded?" },
      { type: "Aggregation", symbolAt: "left", left: "0..1", right: "1..*", clue: "When a player leaves a team, does the player stop existing?" },
      { type: "Inheritance", symbolAt: "right", left: null, right: null, clue: "Is a player part of a person, or is a player a person?" },
    ],
  },
  {
    id: "rmc-6",
    title: "Clinic records",
    story: "Doctors treat Patients: a doctor sees any number of patients, and a patient sees one or more doctors, but neither is part of the other: they only meet for visits. A Patient has exactly one MedicalRecord, kept only inside that patient's file: remove the file and the record is erased with it.",
    classes: ["Doctor", "Patient", "MedicalRecord"],
    links: [
      { type: "Association", symbolAt: null, left: "1..*", right: "0..*", clue: "Is the patient a part of the doctor, or are they simply connected?" },
      { type: "Composition", symbolAt: "left", left: "1", right: "1", clue: "Could a medical record exist once the patient's file is removed?" },
    ],
  },
  {
    id: "rmc-7",
    title: "Car garage",
    story: "A Garage stores any number of Cars and may be empty; a car is parked in at most one garage, and if the garage closes, its cars are simply parked somewhere else. Every Car has exactly one Engine, and each engine is built into exactly one car: scrap the car and its engine is scrapped with it.",
    classes: ["Garage", "Car", "Engine"],
    links: [
      { type: "Aggregation", symbolAt: "left", left: "0..1", right: "0..*", clue: "When a garage closes, do its cars stop existing?" },
      { type: "Composition", symbolAt: "left", left: "1", right: "1", clue: "Is the engine kept anywhere once its car is scrapped?" },
    ],
  },
  {
    id: "rmc-8",
    title: "Library system",
    story: "A library Member can have any number of Loans, and each Loan is made by exactly one member; the two just deal with each other. Each Loan is for exactly one Book, and a book can be on many loans over time, or none. An EBook is a specific type of Book that is downloaded instead of borrowed.",
    classes: ["Member", "Loan", "Book", "EBook"],
    links: [
      { type: "Association", symbolAt: null, left: "1", right: "0..*", clue: "Is a loan part of the member, or do they only deal with each other?" },
      { type: "Association", symbolAt: null, left: "0..*", right: "1", clue: "Is the book part of the loan, or is it only named on it?" },
      { type: "Inheritance", symbolAt: "left", left: null, right: null, clue: "Is an EBook part of a book, or is an EBook a book?" },
    ],
  },
];

const sameMult = (a, b) => Boolean(a) && normMult(a) === normMult(b);

/** The points a link can give: the line, its end (if it has a symbol), its two numbers (if any). */
export const linkMax = (link) => 1 + (link.symbolAt ? 1 : 0) + (link.left ? 2 : 0);

/**
 * Grade one placed link: { points, max, typeOk, endOk, leftOk, rightOk }.
 * placed: { type, symbolAt, left, right } or null.
 */
export function gradeLink(link, placed) {
  const max = linkMax(link);
  const typeOk = Boolean(placed) && placed.type === link.type;
  const endOk = typeOk && (!link.symbolAt || placed.symbolAt === link.symbolAt);
  const leftOk = typeOk && (!link.left || sameMult(placed.left, link.left));
  const rightOk = typeOk && (!link.right || sameMult(placed.right, link.right));
  const points = !typeOk ? 0 : 1 + (link.symbolAt && endOk ? 1 : 0) + (link.left ? Number(leftOk) + Number(rightOk) : 0);
  return { points, max, typeOk, endOk, leftOk, rightOk };
}

/**
 * What is off in one link, as short lines (empty when it is right). It reads the learner's own
 * choice back and asks about it; it never names the right line, end or number.
 */
export function linkProblems(link, placed, leftName, rightName) {
  if (!placed) return ["No line placed here yet."];
  const g = gradeLink(link, placed);
  if (!g.typeOk) return [`${placed.type} isn't the line for these two. ${link.clue}`];
  const out = [];
  if (!g.endOk) {
    out.push(placed.type === "Inheritance"
      ? "Right line, wrong end: the triangle points at the parent, the more general class."
      : "Right line, wrong end: the diamond sits next to the whole, not the part.");
  }
  const number = (value, at, from) => {
    if (!String(value ?? "").trim()) return `The number next to ${at} is empty.`;
    const says = howMany(value, at);
    return says
      ? `Next to ${at} you put «${value.trim()}»: that says each ${from} has ${says}. How many ${plural(at)} go with one ${from}?`
      : `Next to ${at}, «${value.trim()}» isn't a multiplicity. Use 1, 0..1, 0..* or 1..*.`;
  };
  if (link.left && !g.leftOk) out.push(number(placed.left, leftName, rightName));
  if (link.right && !g.rightOk) out.push(number(placed.right, rightName, leftName));
  return out;
}
