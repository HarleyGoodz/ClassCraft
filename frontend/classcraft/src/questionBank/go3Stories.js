/*
 * go3Stories.js: the animated scenarios of the Relationships and Multiplicity concepts (GO3).
 * Purpose: like go1Stories.js, each concept is shown as a short real-world scenario before its check.
 * What it does: GO3_STORIES[conceptId] = [{ scenario, steps }, …], two scenarios per concept.
 * Besides the shared scenes (pairs, tag), GO3 uses three of its own (components/go1/ConceptScenes.jsx):
 *   diagram:   classes and lines drawn one by one; select a line to read it in words.
 *   lifecycle: delete the whole and watch its parts survive (aggregation) or go with it (composition).
 * (whole-part is the Composition concept: the id is kept from when it covered both.)
 *   count:     add or remove parts and see whether a multiplicity allows that many.
 */

const t = (text, tag, tone) => ({ text, tag, tone });
const C = (name, x, y) => ({ id: name, name, x, y });
// A line: a, b, type, and options { end, ma, mb, label }.
const L = (a, b, type, more = {}) => ({ a, b, type, ...more });

export const GO3_STORIES = {
  association: [
    {
      scenario: "Enrolling",
      steps: [
        {
          say: "Two classes on their own. Nothing connects them yet.",
          scene: { type: "diagram", w: 460, h: 110, classes: [C("Student", 90, 55), C("Course", 370, 55)], links: [] },
        },
        {
          say: "A student enrolls in a course, so their objects work together. That's a plain line: association.",
          scene: { type: "diagram", w: 460, h: 110, classes: [C("Student", 90, 55), C("Course", 370, 55)], links: [L("Student", "Course", "association", { label: "enrolls in" })] },
        },
        {
          say: "A line works both ways.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "Student → Course", to: "a student takes courses" },
            { from: "Course → Student", to: "a course has students" },
          ] },
        },
        {
          say: "Neither one needs the other to exist. That's what makes it association, not a part of.",
          scene: { type: "pairs", pairs: [
            { from: "A student drops every course", to: "the student still exists" },
            { from: "A course is cancelled", to: "its students still exist" },
          ] },
        },
        {
          say: "No sentence connects them? No line. Being in the same story isn't enough.",
          scene: { type: "diagram", w: 460, h: 200, classes: [C("Student", 90, 50), C("Course", 370, 50), C("ParkingLot", 230, 155)], links: [L("Student", "Course", "association", { label: "enrolls in" })],
            note: "ParkingLot stays unconnected: the story never links it." },
        },
      ],
    },
    {
      scenario: "Food delivery",
      steps: [
        {
          say: "Find the classes, then the words that link them.",
          scene: { type: "tag", segments: [
            "A ", t("customer", "class", "class"), " ", t("places", "link", "method"), " an ", t("order", "class", "class"), ". A ",
            t("rider", "class", "class"), " ", t("delivers", "link", "method"), " it.",
          ] },
        },
        {
          say: "Each linking word becomes a line. Select one to read it.",
          scene: { type: "diagram", w: 520, h: 110, tap: true, classes: [C("Customer", 80, 55), C("Order", 260, 55), C("Rider", 440, 55)],
            links: [L("Customer", "Order", "association", { label: "places" }), L("Rider", "Order", "association", { label: "delivers" })] },
        },
        {
          say: "Customer and Rider aren't linked directly: the order connects them.",
          scene: { type: "pairs", pairs: [
            { from: "Customer — Order", to: "line", note: "places" },
            { from: "Rider — Order", to: "line", note: "delivers" },
            { from: "Customer — Rider", to: "no line", note: "only through the order" },
          ] },
        },
      ],
    },
  ],

  multiplicity: [
    {
      scenario: "Person and passport",
      steps: [
        {
          say: "Numbers sit at each end of the line.",
          scene: { type: "diagram", w: 460, h: 110, tap: true, classes: [C("Person", 90, 60), C("Passport", 370, 60)], links: [L("Person", "Passport", "association", { ma: "1", mb: "0..1" })] },
        },
        {
          say: "The number next to a class counts that class. Read one side at a time.",
          scene: { type: "pairs", pairs: [
            { from: "one Person has … Passport", to: "0..1", note: "written next to Passport" },
            { from: "one Passport has … Person", to: "1", note: "written next to Person" },
          ] },
        },
        {
          say: "Five ways to write how many.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "1", to: "exactly one" },
            { from: "0..1", to: "zero or one" },
            { from: "*", to: "any number, even zero" },
            { from: "1..*", to: "at least one" },
            { from: "2..4", to: "from 2 to 4" },
          ] },
        },
        {
          say: "Try it: how many passports can one person have?",
          try: true,
          scene: { type: "count", whole: "Person", part: "Passport", mult: "0..1", start: 0 },
        },
      ],
    },
    {
      scenario: "Orders and products",
      steps: [
        {
          say: "Same idea, bigger numbers.",
          scene: { type: "diagram", w: 520, h: 110, tap: true, classes: [C("Customer", 80, 60), C("Order", 260, 60), C("Product", 440, 60)],
            links: [L("Customer", "Order", "association", { ma: "1", mb: "*" }), L("Order", "Product", "association", { ma: "*", mb: "1..*" })] },
        },
        {
          say: "Try it: an order needs at least one product.",
          try: true,
          scene: { type: "count", whole: "Order", part: "Product", mult: "1..*", start: 0 },
        },
        {
          say: "Ranges fit rules from real life.",
          try: true,
          scene: { type: "count", whole: "Team", part: "Coach", mult: "1..3", start: 4 },
        },
      ],
    },
  ],

  inheritance: [
    {
      scenario: "Is a kind of",
      steps: [
        {
          say: "A dog is an animal. So is a cat.",
          scene: { type: "tag", segments: [
            "A ", t("Dog", "child", "class"), " ", t("is an", "is-a", "method"), " ", t("Animal", "parent", "attribute"), ".",
          ] },
        },
        {
          say: "The child gets everything the parent has, then adds its own.",
          scene: { type: "pairs", pairs: [
            { from: "Animal: - name, + eat()", to: "Dog has them too", note: "inherited" },
            { from: "Dog: + fetch()", to: "only dogs", note: "its own" },
          ] },
        },
      ],
    },
    {
      scenario: "Has-a is not is-a",
      steps: [
        {
          say: "Say it out loud. Only one of these is true.",
          scene: { type: "pairs", pairs: [
            { from: "A car is a vehicle.", to: "inheritance", note: "true" },
            { from: "A car is an engine.", to: "not inheritance", note: "false: a car has one" },
          ] },
        },
        {
          say: "Is-a gets a triangle. Has-a or works-with gets another line.",
          scene: { type: "diagram", w: 520, h: 200, tap: true, classes: [C("Vehicle", 110, 45), C("Car", 110, 155), C("Engine", 400, 155)],
            links: [L("Car", "Vehicle", "inheritance", { end: "b" }), L("Car", "Engine", "association", { label: "has" })] },
        },
        {
          say: "Inheritance lines have no numbers. A dog is always exactly one animal.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "Dog —▷ Animal", to: "no multiplicity" },
          ] },
        },
      ],
    },
  ],

  aggregation: [
    {
      scenario: "Disband the team",
      steps: [
        {
          say: "A team is made of players. Disband the team.",
          try: true,
          scene: { type: "lifecycle", kind: "aggregation", whole: "lions : Team", parts: ["Ana", "Ben", "Carlo"], partClass: "Player" },
        },
        {
          say: "The players live on, so the diamond is hollow. It sits at Team, the whole.",
          scene: { type: "diagram", w: 460, h: 200, tap: true, classes: [C("Team", 230, 45), C("Player", 230, 155)],
            links: [L("Team", "Player", "aggregation", { end: "a" })] },
        },
        {
          say: "Part of it, but not owned for life: aggregation. Only working together: a plain line.",
          scene: { type: "pairs", pairs: [
            { from: "Player in a Team", to: "◇ aggregation", note: "lives on without the team" },
            { from: "Coach trains a Team", to: "— association", note: "not a part of it" },
          ] },
        },
      ],
    },
    {
      scenario: "Where the diamond goes",
      steps: [
        {
          say: "Find the whole: the one that holds the others.",
          scene: { type: "tag", segments: [
            "A ", t("song", "part", "attribute"), " is in a ", t("playlist", "whole", "class"), ". A ",
            t("book", "part", "attribute"), " sits on a ", t("shelf", "whole", "class"), ".",
          ] },
        },
        {
          say: "Delete the playlist or take down the shelf: the songs and books are still there. Hollow diamonds, at the whole.",
          scene: { type: "diagram", w: 520, h: 200, tap: true, classes: [C("Playlist", 110, 45), C("Song", 110, 155), C("Shelf", 400, 45), C("Book", 400, 155)],
            links: [L("Playlist", "Song", "aggregation", { end: "a", ma: "*", mb: "*" }), L("Shelf", "Book", "aggregation", { end: "a", ma: "1", mb: "*" })] },
        },
        {
          say: "The diamond never sits at the part.",
          scene: { type: "pairs", pairs: [
            { from: "Playlist ◇—— Song", to: "right", note: "diamond at the whole" },
            { from: "Playlist ——◇ Song", to: "wrong", note: "that says a song holds playlists" },
          ] },
        },
      ],
    },
  ],

  "whole-part": [
    {
      scenario: "Delete the order",
      steps: [
        {
          say: "An order is made of items. Delete the order.",
          try: true,
          scene: { type: "lifecycle", kind: "composition", whole: "order1 : Order", parts: ["item1", "item2", "item3"], partClass: "OrderItem" },
        },
        {
          say: "Compare: a team is made of players. Delete the team.",
          try: true,
          scene: { type: "lifecycle", kind: "aggregation", whole: "lions : Team", parts: ["Ana", "Ben", "Carlo"], partClass: "Player" },
        },
        {
          say: "Filled diamond: parts go with the whole. Hollow: parts live on.",
          scene: { type: "diagram", w: 520, h: 200, tap: true, classes: [C("Order", 110, 45), C("OrderItem", 110, 155), C("Team", 400, 45), C("Player", 400, 155)],
            links: [L("Order", "OrderItem", "composition", { end: "a" }), L("Team", "Player", "aggregation", { end: "a" })] },
        },
      ],
    },
    {
      scenario: "Filled or hollow?",
      steps: [
        {
          say: "Both are parts. Only one goes with its whole.",
          scene: { type: "tag", segments: [
            "A ", t("room", "part", "attribute"), " is part of a ", t("house", "whole", "class"), ". A ",
            t("song", "part", "attribute"), " is part of a ", t("playlist", "whole", "class"), ".",
          ] },
        },
        {
          say: "Rooms go with the house. Songs survive the playlist.",
          scene: { type: "diagram", w: 520, h: 200, tap: true, classes: [C("House", 110, 45), C("Room", 110, 155), C("Playlist", 400, 45), C("Song", 400, 155)],
            links: [L("House", "Room", "composition", { end: "a", ma: "1", mb: "1..*" }), L("Playlist", "Song", "aggregation", { end: "a", ma: "*", mb: "*" })] },
        },
        {
          say: "Not part of? Then it's plain association.",
          scene: { type: "pairs", pairs: [
            { from: "Room in a House", to: "◆ composition", note: "deleted with it" },
            { from: "Song in a Playlist", to: "◇ aggregation", note: "lives on" },
            { from: "Tenant rents a Room", to: "— association", note: "not a part" },
          ] },
        },
      ],
    },
  ],

  "connect-classes": [
    {
      scenario: "From story to diagram",
      steps: [
        {
          say: "Mark the classes and the words between them.",
          scene: { type: "tag", segments: [
            "A ", t("customer", "class", "class"), " places orders. An ", t("order", "class", "class"), " is ",
            t("made of", "part, deleted with it", "method"), " ", t("items", "class", "class"), ". A ",
            t("digital product", "class", "class"), " ", t("is a kind of", "is-a", "method"), " ", t("product", "class", "class"), ".",
          ] },
        },
        {
          say: "Place the classes, then one line at a time.",
          scene: { type: "diagram", w: 560, h: 300, classes: [C("Customer", 80, 45), C("Order", 270, 45), C("OrderItem", 270, 165), C("Product", 470, 165), C("DigitalProduct", 470, 265)],
            links: [L("Customer", "Order", "association", { ma: "1", mb: "*" })] },
        },
        {
          say: "Items are deleted with the order: filled diamond. Each item is for one product.",
          scene: { type: "diagram", w: 560, h: 300, classes: [C("Customer", 80, 45), C("Order", 270, 45), C("OrderItem", 270, 165), C("Product", 470, 165), C("DigitalProduct", 470, 265)],
            links: [L("Customer", "Order", "association", { ma: "1", mb: "*" }), L("Order", "OrderItem", "composition", { end: "a", ma: "1", mb: "1..*" }), L("OrderItem", "Product", "association", { ma: "*", mb: "1" })] },
        },
        {
          say: "Last, the is-a line. Select any line to read it.",
          scene: { type: "diagram", w: 560, h: 300, tap: true, classes: [C("Customer", 80, 45), C("Order", 270, 45), C("OrderItem", 270, 165), C("Product", 470, 165), C("DigitalProduct", 470, 265)],
            links: [L("Customer", "Order", "association", { ma: "1", mb: "*" }), L("Order", "OrderItem", "composition", { end: "a", ma: "1", mb: "1..*" }), L("OrderItem", "Product", "association", { ma: "*", mb: "1" }), L("DigitalProduct", "Product", "inheritance", { end: "b" })] },
        },
      ],
    },
    {
      scenario: "One pair at a time",
      steps: [
        {
          say: "For every pair, ask three questions in order.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "1. Connected?", to: "no sentence: no line" },
            { from: "2. Which line?", to: "is-a ▷ · part ◆ / ◇ · works with —" },
            { from: "3. How many?", to: "one side at a time" },
          ] },
        },
        {
          say: "A school story, pair by pair.",
          scene: { type: "pairs", pairs: [
            { from: "Departments close with the school", to: "◆ at School", note: "1 / 1..*" },
            { from: "Teachers stay if it closes", to: "◇ at Department", note: "1 / 1..*" },
            { from: "A teacher is an employee", to: "▷ at Employee", note: "no numbers" },
          ] },
        },
        {
          say: "Together it's one diagram.",
          scene: { type: "diagram", w: 560, h: 210, tap: true, classes: [C("School", 80, 45), C("Department", 290, 45), C("Employee", 80, 165), C("Teacher", 290, 165), C("Course", 480, 165)],
            links: [L("School", "Department", "composition", { end: "a", ma: "1", mb: "1..*" }), L("Department", "Teacher", "aggregation", { end: "a", ma: "1", mb: "1..*" }), L("Teacher", "Course", "association", { ma: "1", mb: "1..4" }), L("Employee", "Teacher", "inheritance", { end: "a" })] },
        },
      ],
    },
  ],
};
