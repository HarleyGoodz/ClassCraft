/*
 * definitions.js: what each Learn the Basics concept means, shown as the first step of its
 * scenarios (ConceptBreakdown.jsx puts it there), so the definition can't be skipped the way the
 * line under the title can.
 * Purpose: every lesson starts by explaining the idea in plain words before the scenario
 * shows it.
 * What it does: DEFINITIONS[conceptId] = {
 *   text:     the definition, in a few plain sentences; **words** are shown in bold;
 *   points:   [[label, text], …] the key points (optional);
 *   badge:    a short label for the kind of relationship ("Weak HAS-A relationship");
 *   compare:  [[relationship, can it exist independently?]], with compareAt the row of this one;
 *   rule:     where the symbol goes (relationships) or what to look for (pillars), shown on its
 *             own page with the example; seeSay: that page's heading; tip: a beginner trick;
 *   examples: [scene for scenario 1, scene for scenario 2]: that scenario's own example, drawn;
 *   place:    relationships only: [quiz for scenario 1, quiz for scenario 2], a "your turn"
 *             step where the learner clicks the class that gets the symbol (ConceptScenes Place).
 * }
 */

const C = (name, x, y) => ({ id: name, name, x, y });
const L = (a, b, type, more = {}) => ({ a, b, type, ...more });
const box = (name, attrs, methods, focus) => ({ type: "box", name, attrs, methods, focus });
const pairs = (list, plain = false) => ({ type: "pairs", plain, pairs: list.map(([from, to, note]) => ({ from, to, note })) });
const diagram = (w, h, classes, links) => ({ type: "diagram", w, h, tap: true, classes, links });

// The quick comparison the course teaches, shown once all three are taught (Composition):
// [relationship, can it exist independently?].
const COMPARE = [
  ["Association", "Yes, both"],
  ["Aggregation", "Yes, both"],
  ["Composition", "No, the dependent part"],
];


export const DEFINITIONS = {
  /* ---------------- GO1: classes and objects ---------------- */
  class: {
    term: "Class",
    badge: { text: "Blueprint", tone: "ok" },
    text: "A **blueprint** for one kind of thing the app keeps track of, like Student or Book.",
    rule: "A class box: the name on top, attributes in the middle, methods at the bottom.",
    tip: "Ask: will the app keep many of these, each with its own details?",
    seeSay: "See it in this scenario.",
    examples: [
      box("Student", ["- name : String", "- studentId : String"], ["+ enroll(courseCode : String) : void"]),
      box("Book", ["- title : String", "- isbn : String"], ["+ borrow() : void"]),
    ],
  },
  attributes: {
    badge: { text: "What it has", tone: "ok" },
    text: "A **detail every object of the class has**. Each object fills in its own value.",
    rule: "Attributes go in the middle part of the box.",
    tip: "Ask: is it a blank every one of them fills in, like a field on a form?",
    seeSay: "See it in this scenario.",
    examples: [
      box("Pet", ["- name : String", "- species : String", "- age : int"], [], "attrs"),
      box("Car", ["- plateNumber : String", "- model : String", "- dailyRate : double"], [], "attrs"),
    ],
  },
  methods: {
    badge: { text: "What it does", tone: "info" },
    text: "An **action** the app can do with an object. It has ( ) after its name.",
    rule: "Methods go in the bottom part of the box.",
    tip: "Ask: is it something done with one of these objects?",
    seeSay: "See it in this scenario.",
    examples: [
      box("BankAccount", ["- balance : double"], ["+ deposit(amount : double) : void", "+ getBalance() : double"], "methods"),
      box("Song", ["- title : String"], ["+ play() : void", "+ getTitle() : String"], "methods"),
    ],
  },
  visibility: {
    badge: { text: "Who can use it", tone: "info" },
    text: "The **sign at the start of a line** says which classes may use it.",
    rule: "The four signs, and who may use a line marked with each.",
    seeSay: "The four signs.",
    examples: [
      { type: "signs", key: true, rows: [
        { sign: "+", name: "public", meaning: "Usable from anywhere" },
        { sign: "-", name: "private", meaning: "Usable only inside the same class" },
        { sign: "#", name: "protected", meaning: "Usable inside the class and its subclasses" },
        { sign: "~", name: "package", meaning: "Usable inside the same package" },
      ] },
      { type: "signs", key: true, rows: [
        { sign: "+", name: "public", meaning: "Usable from anywhere" },
        { sign: "-", name: "private", meaning: "Usable only inside the same class" },
        { sign: "#", name: "protected", meaning: "Usable inside the class and its subclasses" },
        { sign: "~", name: "package", meaning: "Usable inside the same package" },
      ] },
    ],
  },
  constructors: {
    badge: { text: "Makes objects", tone: "ok" },
    text: "The special method that **creates a new object**. Same name as the class, no return type.",
    rule: "The constructor has the class's name and no : returnType at the end.",
    seeSay: "See it in this scenario.",
    examples: [
      box("Student", ["- name : String", "- studentId : String"], ["+ Student(name : String, studentId : String)", "+ enroll(courseCode : String) : void"], "methods"),
      box("BankAccount", ["- owner : String", "- balance : double"], ["+ BankAccount(owner : String)", "+ deposit(amount : double) : void"], "methods"),
    ],
  },
  object: {
    badge: { text: "One real thing", tone: "info" },
    text: "**One real thing** made from a class, with its own values.",
    rule: "An object is written name : Class, underlined, like ana : Member.",
    seeSay: "See it in this scenario.",
    examples: [
      pairs([["Member", "the class", "the blueprint"], ["ana : Member", "one object", "name = \"Ana\""], ["ben : Member", "another object", "name = \"Ben\""]], true),
      pairs([["Order", "the class", "the blueprint"], ["order1 : Order", "one object", "drink = \"Latte\""], ["order2 : Order", "another object", "drink = \"Mocha\""]], true),
    ],
  },

  /* ---------------- GO3: relationships ---------------- */
  association: {
    badge: { text: "Independent relationship", tone: "ok" },
    text: "Two classes are connected, but **both can exist independently**. One does not depend on the other's existence.",
    rule: "No symbol: just a plain line.",
    tip: "Can you say one sentence that links them? If not, no line.",
    examples: [
      diagram(460, 110, [C("Student", 90, 55), C("Course", 370, 55)], [L("Student", "Course", "association", { label: "enrolls in" })]),
      diagram(460, 110, [C("Customer", 90, 55), C("Order", 370, 55)], [L("Customer", "Order", "association", { label: "places" })]),
    ],
  },
  multiplicity: {
    text: "The numbers at each end of a line: how many objects take part.",
    points: [["1","exactly one"],["0..1","zero or one"],["*","any number"],["1..*","at least one"]],
    rule: "The number next to a class counts that class.",
    tip: "Ask: \"one of these has how many of the other?\"",
    examples: [
      diagram(460, 110, [C("Person", 90, 60), C("Passport", 370, 60)], [L("Person", "Passport", "association", { ma: "1", mb: "0..1" })]),
      diagram(460, 110, [C("Customer", 90, 60), C("Order", 370, 60)], [L("Customer", "Order", "association", { ma: "1", mb: "*" })]),
    ],
  },
  inheritance: {
    text: "One class is a kind of another: a dog is an animal. The child gets everything the parent has.",
    rule: "The hollow triangle touches the parent.",
    tip: "Say \"a ___ is a ___\". The second one is the parent.",
    examples: [
      diagram(460, 200, [C("Animal", 230, 45), C("Dog", 110, 155), C("Cat", 350, 155)], [L("Dog", "Animal", "inheritance", { end: "b" }), L("Cat", "Animal", "inheritance", { end: "b" })]),
      diagram(460, 200, [C("Vehicle", 230, 45), C("Car", 110, 155), C("Truck", 350, 155)], [L("Car", "Vehicle", "inheritance", { end: "b" }), L("Truck", "Vehicle", "inheritance", { end: "b" })]),
    ],
    place: [
      { a: "Dog", b: "Animal", kind: "inheritance", answer: "b",
        why: "A dog is an animal, so Animal is the parent. The triangle touches Animal.",
        miss: "Read it as a sentence: \"a ___ is an ___.\" Is this class the more general one?" },
      { a: "Vehicle", b: "Car", kind: "inheritance", answer: "a",
        why: "A car is a vehicle, so Vehicle is the parent. The triangle touches Vehicle.",
        miss: "Read it as a sentence: \"a ___ is a ___.\" Is this class the more general one?" },
    ],
  },
  aggregation: {
    badge: { text: "Weak HAS-A relationship", tone: "info" },
    text: "One class contains or manages another, but the contained object can still exist independently.",
    rule: "The hollow diamond sits at the whole.",
    tip: "Ask: \"which one holds the other?\"",
    examples: [
      diagram(460, 200, [C("Team", 230, 45), C("Player", 230, 155)], [L("Team", "Player", "aggregation", { end: "a" })]),
      diagram(520, 200, [C("Playlist", 110, 45), C("Song", 110, 155), C("Shelf", 400, 45), C("Book", 400, 155)], [L("Playlist", "Song", "aggregation", { end: "a" }), L("Shelf", "Book", "aggregation", { end: "a" })]),
    ],
    place: [
      { a: "Player", b: "Team", kind: "aggregation", answer: "b",
        why: "A team is made of players, so Team is the whole. The hollow diamond sits beside Team.",
        miss: "Ask which one holds the other. Is this class the whole, or one of its parts?" },
      { a: "Playlist", b: "Song", kind: "aggregation", answer: "a",
        why: "A playlist holds songs, so Playlist is the whole. The hollow diamond sits beside Playlist.",
        miss: "Ask which one holds the other. Is this class the whole, or one of its parts?" },
    ],
  },
  "whole-part": {
    badge: { text: "Strong HAS-A relationship", tone: "err" },
    text: "One class owns another, and the owned object's lifecycle depends on the owner.",
    compare: COMPARE, compareAt: 2,
    rule: "The filled diamond sits at the whole.",
    tip: "Ask: \"if I delete the whole, do the parts go too?\"",
    examples: [
      diagram(520, 200, [C("Order", 110, 45), C("OrderItem", 110, 155), C("Team", 400, 45), C("Player", 400, 155)], [L("Order", "OrderItem", "composition", { end: "a" }), L("Team", "Player", "aggregation", { end: "a" })]),
      diagram(520, 200, [C("House", 110, 45), C("Room", 110, 155), C("Playlist", 400, 45), C("Song", 400, 155)], [L("House", "Room", "composition", { end: "a" }), L("Playlist", "Song", "aggregation", { end: "a" })]),
    ],
    place: [
      { a: "OrderItem", b: "Order", kind: "composition", answer: "b",
        why: "An order is made of order items, so Order is the whole. The filled diamond sits beside Order.",
        miss: "Ask which one is made of the other. Is this class the whole, or one of its parts?" },
      { a: "House", b: "Room", kind: "composition", answer: "a",
        why: "A house is made of rooms, so House is the whole. The filled diamond sits beside House.",
        miss: "Ask which one is made of the other. Is this class the whole, or one of its parts?" },
    ],
  },
  "connect-classes": {
    text: "Read the story one pair at a time, pick the line, then write the numbers.",
    points: [
      ["▷ Inheritance:", "the triangle goes beside the parent."],
      ["◆ Composition:", "the filled diamond goes beside the owner (the whole)."],
      ["◇ Aggregation:", "the hollow diamond goes beside the whole."],
      ["— Association:", "no symbol, just the line."],
    ],
    rule: "Every symbol sits at the parent or the whole. The plain end touches the child or the part.",
    examples: [
      diagram(560, 300, [C("Customer", 80, 45), C("Order", 270, 45), C("OrderItem", 270, 165), C("Product", 470, 165), C("DigitalProduct", 470, 265)],
        [L("Customer", "Order", "association", { ma: "1", mb: "*" }), L("Order", "OrderItem", "composition", { end: "a", ma: "1", mb: "1..*" }), L("OrderItem", "Product", "association", { ma: "*", mb: "1" }), L("DigitalProduct", "Product", "inheritance", { end: "b" })]),
      diagram(560, 200, [C("Library", 110, 45), C("Book", 110, 155), C("Member", 450, 155)],
        [L("Library", "Book", "aggregation", { end: "a", ma: "1", mb: "*" }), L("Member", "Book", "association", { label: "borrows", ma: "1", mb: "*" })]),
    ],
    place: [
      { a: "DigitalProduct", b: "Product", kind: "inheritance", answer: "b",
        why: "A digital product is a kind of product, so Product is the parent. The triangle touches Product.",
        miss: "Read it as \"a ___ is a ___.\" Is this class the more general one?" },
      { a: "Library", b: "Book", kind: "aggregation", answer: "a",
        why: "A library holds books, and the books still exist if the library closes. Library is the whole, so the hollow diamond sits beside it.",
        miss: "Ask which one holds the other. Is this class the whole, or one of its parts?" },
    ],
  },

  /* ---------------- GO4: the four pillars ---------------- */
  encapsulation: {
    badge: { text: "Data hiding", tone: "ok" },
    text: "**Hide the data** with -, and let other classes change it only through + methods that check it.",
    rule: "The data is marked - private. The methods that guard it are + public.",
    seeSay: "See it in this scenario.",
    examples: [
      box("BankAccount", ["- balance : double"], ["+ deposit(amount : double) : void", "+ withdraw(amount : double) : void"]),
      box("Thermostat", ["- temperature : double"], ["+ setTemperature(celsius : double) : void", "+ getTemperature() : double"]),
    ],
  },
  abstraction: {
    badge: { text: "Only what's needed", tone: "info" },
    text: "Keep **only the details the app needs**. Leave the rest of real life out.",
    rule: "Each app keeps a different set of details about the same thing.",
    seeSay: "See it in this scenario.",
    examples: [
      pairs([["enrollment app", "name, studentId, yearLevel"], ["canteen app", "name, loadBalance"], ["neither app", "shoeSize, favoriteColor", "left out"]], true),
      pairs([["parking keeps", "plateNumber, timeIn"], ["left out", "color, engine, owner's birthday", "parking doesn't need them"]], true),
    ],
  },
  "inheritance-pillar": {
    badge: { text: "Write it once", tone: "ok" },
    text: "Shared members are **written once, in the parent**. Each subclass adds only its own.",
    rule: "What every subclass shares goes up to the parent. What only one has stays down in it.",
    seeSay: "See it in this scenario.",
    examples: [
      pairs([["Car and Truck both have plateNumber", "Vehicle", "written once, in the parent"], ["only Car has openSunroof()", "Car", "stays in the subclass"]], true),
      pairs([["Teacher and Student both have name", "Person", "written once, in the parent"], ["only Student has enroll()", "Student", "stays in the subclass"]], true),
    ],
  },
  polymorphism: {
    badge: { text: "Many forms", tone: "info" },
    text: "**One method call**, a different result for each subclass.",
    rule: "The same call, answered its own way by each object.",
    seeSay: "See it in this scenario.",
    examples: [
      pairs([["circle.area()", "π × r × r"], ["square.area()", "side × side"]], true),
      pairs([["card.pay(500)", "charges the card"], ["cash.pay(500)", "takes the cash and gives change"]], true),
    ],
  },
  "spot-pillars": {
    badge: { text: "All four together", tone: "ok" },
    text: "In a real diagram, **all four pillars work together**. Find each one.",
    rule: "Each pillar leaves its own mark on the diagram.",
    seeSay: "See it in this scenario.",
    examples: [
      pairs([["- balance + deposit()", "encapsulation"], ["no shoeSize", "abstraction"], ["Dog ——▷ Animal", "inheritance"], ["area() in Circle and Square", "polymorphism"]], true),
      pairs([["- health + takeDamage()", "encapsulation"], ["no playerSchool", "abstraction"], ["Warrior ——▷ GameCharacter", "inheritance"], ["attack() in Warrior and Mage", "polymorphism"]], true),
    ],
  },
};

/** A concept's scenarios with its definition as their first step (and, for relationships, a
 *  "your turn" step that places the symbol right after it). */
export function withDefinition(concept, stories = []) {
  const def = DEFINITIONS[concept.id];
  if (!def) return stories;
  return stories.map((story, k) => {
    const term = def.term ?? concept.title;
    // Relationships (they have a rule) get two pages: what it means, then how to draw it on its own
    // page (the rule on this scenario's diagram). Other concepts show their example with the meaning.
    const draw = def.rule && { say: def.seeSay ?? "How to draw it.", scene: { type: "define", term, rule: def.rule, tip: def.tip, example: def.examples?.[k] } };
    const first = {
      say: "Start here: what it means.",
      scene: { type: "define", term, badge: def.badge, text: def.text, points: def.points, compare: def.compare, compareAt: def.compareAt,
        ...(draw ? {} : { tip: def.tip, example: def.examples?.[k], exampleLabel: def.exampleLabel }) },
    };
    const place = def.place?.[k];
    const turn = place && { say: "Your turn: where does the symbol go?", try: true, scene: { type: "place", ...place } };
    return { ...story, steps: [first, ...(draw ? [draw] : []), ...(turn ? [turn] : []), ...story.steps] };
  });
}
