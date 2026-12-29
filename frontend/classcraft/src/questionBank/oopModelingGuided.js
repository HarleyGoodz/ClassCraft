/*
 * oopModelingGuided.js: the guided "OOP-Based Class Modeling" questions (Skill Development),
 * Pip's highlights, and the grading for them.
 * Purpose: one activity about modelling two classes with the OOP pillars, as Learn the Basics
 * GO4 teaches them: whose member is whose and who may use it (encapsulation), the line between
 * the classes (inheritance and the other links), whether a parent is only a general idea
 * (abstraction), and how many of one go with the other.
 * What it does: OOP_GUIDED_SCENARIOS[i] = { id, classA, classB, line, abstract, mult, members, text }.
 *   - classA is drawn on the left: the parent, the whole, or the first class of an association.
 *     The line's symbol (triangle or diamond) is drawn at classA. classB is on the right.
 *   - line: Association, Inheritance, Aggregation or Composition (graded only, never shown).
 *   - abstract: for Inheritance, whether classA is «abstract»; null otherwise.
 *   - mult: the number next to classB, how many classB go with one classA; null for Inheritance.
 *   - members: [{ id, text, owner: "a" | "b", vis: "+" | "-" | "#" }] in the order Pip asks.
 *   - text: the scenario with the highlighted parts marked [[words|keys]], keys being member
 *     ids, line, abstract or mult (comma separated): the words Pip lights up for that part.
 * Steps: each member (its class and its visibility, checked together), then the line; then, only
 * when the line is right, «abstract» (Inheritance) or the number (the others). A wrong line skips
 * those, so they never hint at the right line.
 * Pillars: a part that shows one of the four OOP pillars (pillarOf) is tagged with it once the
 * part itself is right: a member's visibility is encapsulation (a child's own version of its
 * parent's method is polymorphism), an inheritance line is inheritance, «abstract» or plain is
 * abstraction. The other lines and the number are not pillars, so they get no tag.
 */
import { sameMult } from "./relationshipsMultiplicity.js";
import { multAnswer } from "./linkCheck.js";

export const OOP_KEY = "oop-class-modeling";
export const OOP_GUIDED_KEY = "oop-class-modeling-guided";

const m = (id, text, owner, vis) => ({ id, text, owner, vis });

export const OOP_GUIDED_SCENARIOS = [
  { id: 1, classA: "Vehicle", classB: "Car", line: "Inheritance", abstract: true, mult: null,
    members: [m("m1", "fuelLevel: int", "a", "#"), m("m2", "start(): void", "a", "+"), m("m3", "numberOfDoors: int", "b", "-")],
    text: "[[A Vehicle is only a general idea (abstract), because nobody buys just a 'Vehicle'.|abstract]] [[Its 'fuelLevel' can only be used by the Vehicle and the classes that come from it|m1]], and [[anyone can call its 'start()'|m2]]. [[A Car is a kind of Vehicle.|line]] [[Its 'numberOfDoors' can only be used inside the Car itself.|m3]]" },
  { id: 2, classA: "House", classB: "Room", line: "Composition", abstract: null, mult: "1..*",
    members: [m("m1", "address: String", "a", "+"), m("m2", "floorArea: double", "b", "-"), m("m3", "turnOnLights(): void", "b", "+")],
    text: "[[A House has one or more Rooms.|mult]] [[If the House is demolished, its Rooms are gone too.|line]] [[Anyone can see the House's 'address'.|m1]] [[A Room's 'floorArea' can only be used inside the Room itself|m2]], and [[anyone can call its 'turnOnLights()'|m3]]." },
  { id: 3, classA: "Team", classB: "Player", line: "Aggregation", abstract: null, mult: "0..*",
    members: [m("m1", "teamName: String", "a", "+"), m("m2", "addPlayer(): void", "a", "+"), m("m3", "jerseyNumber: int", "b", "-")],
    text: "[[A Team has zero or more Players.|mult]] [[If the Team disbands, the Players still exist and can join another Team.|line]] [[Anyone can see the Team's 'teamName'|m1]], and [[anyone can call its 'addPlayer()'|m2]]. [[A Player's 'jerseyNumber' can only be used inside the Player itself.|m3]]" },
  { id: 4, classA: "Member", classB: "Book", line: "Association", abstract: null, mult: "0..*",
    members: [m("m1", "name: String", "a", "+"), m("m2", "availableCopies: int", "b", "-"), m("m3", "borrow(): void", "b", "+")],
    text: "[[A Member can borrow zero or many Books|mult]], and a Book can be borrowed by many Members. [[Neither owns the other.|line]] [[Anyone can see the Member's 'name'.|m1]] [[A Book's 'availableCopies' can only be changed inside the Book itself|m2]], and [[anyone can call its 'borrow()'|m3]]." },
  { id: 5, classA: "Home", classB: "Sensor", line: "Composition", abstract: null, mult: "1..*",
    members: [m("m1", "address: String", "a", "+"), m("m2", "serialNumber: String", "b", "-"), m("m3", "addSensor(): void", "a", "+"), m("m4", "readValue(): double", "b", "+")],
    text: "[[A Home contains one or more Sensors|mult]], and [[if the Home is removed, its Sensors are removed too|line]]. [[Anyone can see the Home's 'address'.|m1]] [[A Sensor's 'serialNumber' can only be used inside the Sensor itself.|m2]] [[Anyone can call the Home's 'addSensor()'.|m3]] [[Anyone can call the Sensor's 'readValue()'.|m4]]" },
  { id: 6, classA: "Product", classB: "Guitar", line: "Inheritance", abstract: false, mult: null,
    members: [m("m1", "name: String", "a", "+"), m("m2", "price: double", "a", "#"), m("m3", "stringCount: int", "b", "-"), m("m4", "getDescription(): String", "a", "+"), m("m5", "getDescription(): String", "b", "+")],
    text: "A Product is any item a music store sells. [[Some are plain Products, like gift cards.|abstract]] [[Every Product has a public 'name'|m1]] and [[a protected 'price' that subclasses can access|m2]]. [[A Guitar is a kind of Product.|line]] [[It adds a private 'stringCount'.|m3]] [[Anyone can call 'getDescription()' on a Product.|m4]] [[Guitar overrides it with its own public 'getDescription()'.|m5]]" },
  { id: 7, classA: "Account", classB: "SavingsAccount", line: "Inheritance", abstract: true, mult: null,
    members: [m("m1", "balance: double", "a", "#"), m("m2", "deposit(): void", "a", "+"), m("m3", "interestRate: double", "b", "-")],
    text: "[[An Account is only a general idea (abstract), because every customer opens a specific type of account.|abstract]] [[Its 'balance' can only be used by the Account and the classes that come from it|m1]], and [[anyone can call its 'deposit()'|m2]]. [[A SavingsAccount is a kind of Account.|line]] [[Its 'interestRate' can only be used inside the SavingsAccount itself.|m3]]" },
  { id: 8, classA: "Order", classB: "OrderItem", line: "Composition", abstract: null, mult: "1..*",
    members: [m("m1", "orderNumber: int", "a", "+"), m("m2", "addItem(): void", "a", "+"), m("m3", "quantity: int", "b", "-")],
    text: "[[An Order has one or more OrderItems|mult]], one for each dish ordered. [[If the Order is deleted, its OrderItems are deleted too.|line]] [[Anyone can see the Order's 'orderNumber'|m1]], and [[anyone can call its 'addItem()'|m2]]. [[An OrderItem's 'quantity' can only be used inside the OrderItem itself.|m3]]" },
  { id: 9, classA: "Company", classB: "Employee", line: "Aggregation", abstract: null, mult: "0..*",
    members: [m("m1", "companyName: String", "a", "+"), m("m2", "hire(): void", "a", "+"), m("m3", "employeeId: int", "b", "-")],
    text: "[[A Company has zero or more Employees.|mult]] [[If the Company shuts down, the Employees still exist and can work somewhere else.|line]] [[Anyone can see the Company's 'companyName'|m1]], and [[anyone can call its 'hire()'|m2]]. [[An Employee's 'employeeId' can only be used inside the Employee itself.|m3]]" },
  { id: 10, classA: "Doctor", classB: "Patient", line: "Association", abstract: null, mult: "0..*",
    members: [m("m1", "licenseNumber: String", "a", "-"), m("m2", "treatPatient(): void", "a", "+"), m("m3", "name: String", "b", "+")],
    text: "[[A Doctor can treat zero or many Patients|mult]], and a Patient can see many Doctors. [[Neither owns the other.|line]] [[A Doctor's 'licenseNumber' can only be used inside the Doctor itself|m1]], and [[anyone can call the Doctor's 'treatPatient()'|m2]]. [[Anyone can see a Patient's 'name'.|m3]]" },
  { id: 11, classA: "Bill", classB: "ElectricBill", line: "Inheritance", abstract: false, mult: null,
    members: [m("m1", "dueDate: DateTime", "a", "+"), m("m2", "amountDue: double", "a", "#"), m("m3", "kilowattHours: double", "b", "-"), m("m4", "pay(): void", "a", "+")],
    text: "A Bill is a general type of charge a utility company sends. [[Some Bills are just plain Bills with no extra details.|abstract]] [[Anyone can see a Bill's 'dueDate'|m1]], and [[its 'amountDue' can only be used by the Bill and the classes that come from it|m2]]. [[An ElectricBill is a kind of Bill.|line]] [[It adds a 'kilowattHours' that can only be used inside the ElectricBill itself.|m3]] [[Anyone can call the Bill's 'pay()'.|m4]]" },
  { id: 12, classA: "Hotel", classB: "Room", line: "Composition", abstract: null, mult: "1..*",
    members: [m("m1", "hotelName: String", "a", "+"), m("m2", "roomNumber: int", "b", "-"), m("m3", "book(): void", "b", "+")],
    text: "[[A Hotel has one or more Rooms.|mult]] [[If the Hotel building is demolished, its Rooms are gone too.|line]] [[Anyone can see the Hotel's 'hotelName'.|m1]] [[A Room's 'roomNumber' can only be used inside the Room itself|m2]], and [[anyone can call its 'book()'|m3]]." },
  { id: 13, classA: "ParkingLot", classB: "Vehicle", line: "Aggregation", abstract: null, mult: "0..*",
    members: [m("m1", "capacity: int", "a", "+"), m("m2", "parkVehicle(): void", "a", "+"), m("m3", "plateNumber: String", "b", "-")],
    text: "[[A ParkingLot holds zero or more Vehicles.|mult]] [[If the ParkingLot closes, the Vehicles still exist and can park somewhere else.|line]] [[Anyone can see the ParkingLot's 'capacity'|m1]], and [[anyone can call its 'parkVehicle()'|m2]]. [[A Vehicle's 'plateNumber' can only be used inside the Vehicle itself.|m3]]" },
  { id: 14, classA: "Trainer", classB: "Member", line: "Association", abstract: null, mult: "0..*",
    members: [m("m1", "specialty: String", "a", "+"), m("m2", "scheduleSession(): void", "a", "+"), m("m3", "memberId: int", "b", "-")],
    text: "[[A Trainer can coach zero or many Members|mult]], and a Member can work with many Trainers. [[Neither owns the other.|line]] [[Anyone can see the Trainer's 'specialty'|m1]], and [[anyone can call its 'scheduleSession()'|m2]]. [[A Member's 'memberId' can only be used inside the Member itself.|m3]]" },
  { id: 15, classA: "Employee", classB: "Manager", line: "Inheritance", abstract: false, mult: null,
    members: [m("m1", "salary: double", "a", "#"), m("m2", "clockIn(): void", "a", "+"), m("m3", "teamSize: int", "b", "-")],
    text: "An Employee is a worker at a company. [[Most Employees are just plain Employees.|abstract]] [[An Employee's 'salary' can only be used by the Employee and the classes that come from it|m1]], and [[anyone can call its 'clockIn()'|m2]]. [[A Manager is a kind of Employee.|line]] [[Its 'teamSize' can only be used inside the Manager itself.|m3]]" },
  { id: 16, classA: "Account", classB: "Transaction", line: "Composition", abstract: null, mult: "0..*",
    members: [m("m1", "accountNumber: String", "a", "+"), m("m2", "recordTransaction(): void", "a", "+"), m("m3", "amount: double", "b", "-")],
    text: "[[An Account has zero or more Transactions|mult]] that record each deposit and withdrawal. [[If the Account is deleted, its Transactions are deleted too.|line]] [[Anyone can see the Account's 'accountNumber'|m1]], and [[anyone can call its 'recordTransaction()'|m2]]. [[A Transaction's 'amount' can only be used inside the Transaction itself.|m3]]" },
  { id: 17, classA: "Pharmacy", classB: "Medicine", line: "Aggregation", abstract: null, mult: "0..*",
    members: [m("m1", "pharmacyName: String", "a", "+"), m("m2", "addMedicine(): void", "a", "+"), m("m3", "batchNumber: String", "b", "-")],
    text: "[[A Pharmacy stocks zero or more Medicines.|mult]] [[If the Pharmacy closes, the Medicines still exist and can be sold by another Pharmacy.|line]] [[Anyone can see the Pharmacy's 'pharmacyName'|m1]], and [[anyone can call its 'addMedicine()'|m2]]. [[A Medicine's 'batchNumber' can only be used inside the Medicine itself.|m3]]" },
  { id: 18, classA: "Cashier", classB: "Customer", line: "Association", abstract: null, mult: "0..*",
    members: [m("m1", "employeeCode: String", "a", "-"), m("m2", "processPayment(): void", "a", "+"), m("m3", "name: String", "b", "+")],
    text: "[[A Cashier can serve zero or many Customers|mult]], and a Customer can be served by many Cashiers. [[Neither owns the other.|line]] [[A Cashier's 'employeeCode' can only be used inside the Cashier itself|m1]], and [[anyone can call the Cashier's 'processPayment()'|m2]]. [[Anyone can see a Customer's 'name'.|m3]]" },
  { id: 19, classA: "Payment", classB: "CardPayment", line: "Inheritance", abstract: true, mult: null,
    members: [m("m1", "amount: double", "a", "#"), m("m2", "cardNumber: String", "b", "-"), m("m3", "process(): void", "a", "+"), m("m4", "process(): void", "b", "+")],
    text: "[[A Payment is only a general idea (abstract), because every customer pays in a specific way.|abstract]] [[Its 'amount' can only be used by the Payment and the classes that come from it.|m1]] [[A CardPayment is a kind of Payment.|line]] [[It adds a 'cardNumber' that can only be used inside the CardPayment itself.|m2]] [[Anyone can call 'process()' on a Payment.|m3]] [[CardPayment overrides it with its own public 'process()'.|m4]]" },
  { id: 20, classA: "ShoppingCart", classB: "Product", line: "Aggregation", abstract: null, mult: "0..*",
    members: [m("m1", "totalAmount: double", "a", "+"), m("m2", "addProduct(): void", "a", "+"), m("m3", "barcode: String", "b", "-"), m("m4", "getPrice(): double", "b", "+")],
    text: "[[A ShoppingCart holds zero or more Products.|mult]] [[If the ShoppingCart is abandoned, the Products still exist in the store.|line]] [[Anyone can see the ShoppingCart's 'totalAmount'|m1]], and [[anyone can call its 'addProduct()'|m2]]. [[A Product's 'barcode' can only be used inside the Product itself|m3]], and [[anyone can call its 'getPrice()'|m4]]." },
];

/** The four OOP pillars, as Learn the Basics GO4 teaches them, and its concept for each. */
export const PILLARS = ["Encapsulation", "Inheritance", "Abstraction", "Polymorphism"];
export const PILLAR_MEANS = {
  Encapsulation: "a class keeps its data safe and decides who may use each member",
  Inheritance: "a class gets the members of a more general class",
  Abstraction: "a class is only a general idea, with the details left to the classes that come from it",
  Polymorphism: "the same method does something different in different classes",
};
export const PILLAR_SHORT = { Encapsulation: "who may use it", Inheritance: "a kind of", Abstraction: "general idea", Polymorphism: "same method, own way" };
export const PILLAR_CONCEPT = { Encapsulation: "encapsulation", Inheritance: "inheritance-pillar", Abstraction: "abstraction", Polymorphism: "polymorphism" };

/** A method of the child (classB) that its parent (classA) has too: the child's own version. */
export const overrides = (scenario, member) => scenario.line === "Inheritance" && member.owner === "b" && isMethod(member.text)
  && scenario.members.some((x) => x !== member && x.owner === "a" && memberName(x.text) === memberName(member.text));

/** The pillar a part shows, or null when it shows none. step: as oopSteps gives it. */
export function pillarOf(scenario, step) {
  if (step.kind === "member") return overrides(scenario, step.member) ? "Polymorphism" : "Encapsulation";
  if (step.kind === "line") return scenario.line === "Inheritance" ? "Inheritance" : null;
  if (step.kind === "abstract") return "Abstraction";
  return null;
}

/** The scenario text split into plain strings and marks: { text, kinds }. */
export function oopSegments(text) {
  const parts = [];
  const re = /\[\[([^|\]]+)\|([a-zA-Z0-9,]+)\]\]/g;
  let last = 0;
  let mark;
  while ((mark = re.exec(text))) {
    if (mark.index > last) parts.push(text.slice(last, mark.index));
    parts.push({ text: mark[1], kinds: mark[2].split(",") });
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** The three visibility symbols and what each lets other classes do. */
export const VIS = [
  ["+", "public", "anyone can use it"],
  ["-", "private", "only its own class can use it"],
  ["#", "protected", "its class and the classes that come from it"],
];
export const VIS_NAME = Object.fromEntries(VIS.map(([s, name]) => [s, name]));
export const VIS_MEANS = Object.fromEntries(VIS.map(([s, , means]) => [s, means]));
/** Shorter, for the tray. */
export const VIS_SHORT = { "+": "anyone", "-": "only its own class", "#": "it and its subclasses" };

export const isMethod = (text) => /\(.*\)/.test(text);
/** A member's name without its type: "fuelLevel: int" -> "fuelLevel", "start(): void" -> "start()". */
export const memberName = (text) => (isMethod(text) ? `${text.split("(")[0]}()` : text.split(":")[0].trim());

/**
 * The parts Pip walks through, given the results so far: every member, then the line; then, if
 * the line was right, «abstract» (Inheritance) or the number next to classB (the others).
 */
export function oopSteps(scenario, results) {
  const steps = scenario.members.map((member) => ({ kind: "member", member }));
  steps.push({ kind: "line" });
  const lineResult = results[steps.length - 1];
  if (!lineResult || lineResult.choice !== scenario.line) return steps;
  steps.push(scenario.line === "Inheritance" ? { kind: "abstract" } : { kind: "mult" });
  return steps;
}

/**
 * Grade one part. draft: for a member { owner, vis }; for the line its name; for «abstract»
 * "abstract" or "plain"; for the number the multiplicity.
 */
export function oopGrade(scenario, step, draft) {
  if (step.kind === "member") {
    const ownerOk = draft.owner === step.member.owner;
    const visOk = draft.vis === step.member.vis;
    return { ok: ownerOk && visOk, ownerOk, visOk, owner: draft.owner, vis: draft.vis };
  }
  if (step.kind === "line") return { ok: draft === scenario.line, choice: draft };
  if (step.kind === "abstract") return { ok: (draft === "abstract") === scenario.abstract, value: draft };
  return { ok: sameMult(draft, scenario.mult), value: draft };
}

/** The answers in order, for the testing-only answer key. */
export function oopAnswers(scenario) {
  const name = (end) => (end === "a" ? scenario.classA : scenario.classB);
  const tag = (step) => (pillarOf(scenario, step) ? ` · pillar: ${pillarOf(scenario, step)}` : "");
  const last = scenario.line === "Inheritance" ? { kind: "abstract" } : { kind: "mult" };
  return [
    ...scenario.members.map((mem) => `${mem.vis} ${memberName(mem.text)} in ${name(mem.owner)}${tag({ kind: "member", member: mem })}`),
    `${scenario.line}${tag({ kind: "line" })}`,
    (scenario.line === "Inheritance" ? (scenario.abstract ? `«abstract» ${scenario.classA}` : `${scenario.classA} plain`) : `${multAnswer(scenario.mult)} next to ${scenario.classB}`) + tag(last),
  ];
}

/*
 * The Learn the Basics lesson Pip suggests for a part missed again (guidedNeedsLesson in
 * formationGuided.js). Members are taught by encapsulation and «abstract» by abstraction (GO4);
 * the line by the lesson of the line the learner picked and the number by multiplicity (GO3).
 */
export const OOP_LESSONS = {
  member: { path: "/learn-basics/four-oop-pillars", concept: "encapsulation", title: "Encapsulation", what: "a member's class or visibility" },
  abstract: { path: "/learn-basics/four-oop-pillars", concept: "abstraction", title: "Abstraction", what: "«abstract»" },
  mult: { path: "/learn-basics/relationships-multiplicity", concept: "multiplicity", title: "Multiplicity", what: "the number" },
  line: { path: "/learn-basics/relationships-multiplicity", what: "the kind of line" },
  pillar: { path: "/learn-basics/four-oop-pillars", what: "a pillar" },
};
