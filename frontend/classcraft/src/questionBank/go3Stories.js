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
          say: "Find the classes, then the words that link them.",
          scene: { type: "tag", segments: [
            "A ", t("student", "class", "class"), " ", t("enrolls in", "link", "method"), " a ", t("course", "class", "class"), ". The course ",
            t("meets in", "link", "method"), " a ", t("room", "class", "class"), ".",
          ] },
        },
        {
          say: "Each linking word becomes a line. Select one to read it.",
          scene: { type: "diagram", w: 520, h: 110, tap: true, classes: [C("Student", 80, 55), C("Course", 260, 55), C("Room", 440, 55)],
            links: [L("Student", "Course", "association", { label: "enrolls in" }), L("Course", "Room", "association", { label: "meets in" })] },
        },
        {
          say: "Student and Room aren't linked directly: the course connects them.",
          scene: { type: "pairs", pairs: [
            { from: "Student — Course", to: "line", note: "enrolls in" },
            { from: "Course — Room", to: "line", note: "meets in" },
            { from: "Student — Room", to: "no line", note: "only through the course" },
          ] },
        },
        {
          say: "A class that is only mentioned, with no verb linking it to another class, gets no line. Being in the story isn't enough.",
          scene: { type: "tag", segments: [
            "A ", t("student", "class", "class"), " ", t("enrolls in", "link", "method"), " a ", t("course", "class", "class"), ". The school also has a ",
            t("canteen", "no link", "not"), ".",
          ] },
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
        {
          say: "A class that is only mentioned, with no verb linking it to another class, gets no line. Being in the story isn't enough.",
          scene: { type: "tag", segments: [
            "A ", t("customer", "class", "class"), " ", t("places", "link", "method"), " an ", t("order", "class", "class"), ". The shop also has a ",
            t("parking lot", "no link", "not"), ".",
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
          scene: { type: "pairs", plain: true, pairs: [
            { from: "one Person has … Passport", to: "0..1", note: "written next to Passport" },
            { from: "one Passport has … Person", to: "1", note: "written next to Person" },
          ] },
        },
        {
          say: "Five ways to write how many.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "1", to: "exactly one" },
            { from: "0..1", to: "zero or one" },
            { from: "0..*", to: "zero or more" },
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
          say: "Same idea, bigger numbers. Each number counts the class it sits next to.",
          scene: { type: "diagram", w: 520, h: 110, tap: true, classes: [C("Customer", 80, 60), C("Order", 260, 60), C("Product", 440, 60)],
            links: [L("Customer", "Order", "association", { ma: "1", mb: "0..*" }), L("Order", "Product", "association", { ma: "0..*", mb: "1..*" })],
            cards: [
              ["1", "exactly one", { counts: [1], of: "a customer per order" }],
              ["0..*", "zero or more", { counts: [0, 1, 2, 3], more: true, of: "orders per customer" }],
              ["1..*", "at least one", { counts: [1, 2, 3], more: true, of: "products per order" }],
            ] },
        },
        {
          say: "Read the first line one side at a time.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "one Customer has … Order", to: "0..*", note: "written next to Order" },
            { from: "one Order has … Customer", to: "1", note: "written next to Customer" },
          ] },
        },
        {
          say: "Now the second line. The same class can get a different number on another line.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "one Order has … Product", to: "1..*", note: "written next to Product" },
            { from: "one Product is in … Order", to: "0..*", note: "written next to Order" },
          ] },
        },
        {
          say: "Try it: an order needs at least one product.",
          try: true,
          scene: { type: "count", whole: "Order", part: "Product", mult: "1..*", start: 0 },
        },
      ],
    },
  ],

  inheritance: [
    {
      scenario: "Is a kind of",
      steps: [
        {
          say: "Read it as a sentence: find the child, the words \"is a\", and the parent. Then what each one does.",
          scene: { type: "tag", segments: [
            "A ", t("dog", "child", "class"), " ", t("is an", "is-a", "method"), " ", t("animal", "parent", "attribute"), ". So ",
            t("is", "is-a", "method"), " a ", t("cat", "child", "class"), ". Every animal ", t("eats", "inherited", "object"),
            ". Only a dog ", t("fetches", "its own", "object"), ".",
          ] },
        },
        {
          say: "Each \"is a\" becomes a line with a hollow triangle at the parent. Dog and Cat don't repeat eat(): they get it from Animal. Select a line to read it.",
          scene: { type: "diagram", w: 520, h: 220, tap: true,
            classes: [{ ...C("Animal", 260, 50), attrs: ["- name", "+ eat()"] }, { ...C("Dog", 130, 170), attrs: ["+ fetch()"] }, { ...C("Cat", 390, 170), attrs: [] }],
            links: [L("Dog", "Animal", "inheritance", { end: "b" }), L("Cat", "Animal", "inheritance", { end: "b" })] },
        },
        {
          say: "The child gets everything the parent has, then adds its own.",
          scene: { type: "pairs", pairs: [
            { from: "Animal: - name, + eat()", to: "Dog has them too", note: "inherited" },
            { from: "Dog: + fetch()", to: "only dogs", note: "its own" },
          ] },
        },
        {
          say: "The triangle always points at the parent.",
          scene: { type: "pairs", pairs: [
            { from: "Dog ——▷ Animal", to: "right", note: "a dog is an animal" },
            { from: "Animal ——▷ Dog", to: "wrong", note: "that says every animal is a dog" },
          ] },
        },
      ],
    },
    {
      scenario: "Has-a is not is-a",
      steps: [
        {
          say: "Read it as a sentence: one link is \"is a\", the other is \"has\".",
          scene: { type: "tag", segments: [
            "A ", t("car", "child", "class"), " ", t("is a", "is-a", "method"), " ", t("vehicle", "parent", "attribute"), ". A car ",
            t("has an", "has-a", "object"), " ", t("engine", "class", "class"), ".",
          ] },
        },
        {
          say: "Only the \"is a\" gets a triangle, at Vehicle. \"Has\" gets a different line. Select one to read it.",
          scene: { type: "diagram", w: 520, h: 200, tap: true, classes: [C("Vehicle", 110, 45), C("Car", 110, 155), C("Engine", 400, 155)],
            links: [L("Car", "Vehicle", "inheritance", { end: "b" }), L("Car", "Engine", "association", { label: "has" })] },
        },
        {
          say: "Test it: say \"is a\" out loud. Only one of these is true.",
          scene: { type: "pairs", pairs: [
            { from: "A car is a vehicle.", to: "inheritance", note: "true" },
            { from: "A car is an engine.", to: "not inheritance", note: "false: a car has one" },
          ] },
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
          say: "Now read it as a sentence: find the whole, its part, and what happens to the part. Then any other link.",
          scene: { type: "tag", segments: [
            "A ", t("team", "whole", "class"), " ", t("has", "part of", "method"), " ", t("players", "part", "attribute"), ". Disband the team and the players ",
            t("stay", "lives on", "object"), ". A ", t("fan", "class", "class"), " ", t("cheers for", "link", "method"), " the team.",
          ] },
        },
        {
          say: "Each sentence becomes a line. The players live on, so the diamond is hollow, at Team, the whole. The fan only cheers: a plain line. Select one to read it.",
          scene: { type: "diagram", w: 520, h: 200, tap: true, classes: [C("Team", 260, 45), C("Player", 120, 155), C("Fan", 400, 155)],
            links: [L("Team", "Player", "aggregation", { end: "a" }), L("Fan", "Team", "association", { label: "cheers for" })] },
        },
        {
          say: "Part of it, but not owned for life: aggregation. Only working together: a plain line.",
          scene: { type: "pairs", pairs: [
            { from: "Team — Player", to: "◇ aggregation", note: "has, and the players stay" },
            { from: "Fan — Team", to: "— association", note: "cheers for: not a part of it" },
          ] },
        },
      ],
    },
    {
      scenario: "Where the diamond goes",
      steps: [
        {
          say: "A playlist holds songs. Delete the playlist.",
          try: true,
          scene: { type: "lifecycle", kind: "aggregation", whole: "roadTrip : Playlist", parts: ["Sunrise", "Lakbay", "Ulan"], partClass: "Song" },
        },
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
            links: [L("Playlist", "Song", "aggregation", { end: "a", ma: "0..*", mb: "0..*" }), L("Shelf", "Book", "aggregation", { end: "a", ma: "1", mb: "0..*" })] },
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
          say: "An order is made of items; a team is made of players. Delete each one: which parts are still there?",
          try: true,
          scene: { type: "lifecompare", sides: [
            { kind: "composition", whole: "order1 : Order", parts: ["item1", "item2", "item3"], partClass: "OrderItem" },
            { kind: "aggregation", whole: "lions : Team", parts: ["Ana", "Ben", "Carlo"], partClass: "Player" },
          ] },
        },
        {
          say: "Now read it as a sentence: find the whole, its part, and what happens to the part. Then any other link.",
          scene: { type: "tag", segments: [
            "An ", t("order", "whole", "class"), " ", t("is made of", "part of", "method"), " ", t("items", "part", "attribute"), ". Delete the order and its items are ",
            t("gone", "deleted with it", "not"), ". A ", t("courier", "class", "class"), " ", t("delivers", "link", "method"), " the order.",
          ] },
        },
        {
          say: "Each sentence becomes a line. The items are gone with the order, so the diamond is filled, at Order, the whole. The courier only delivers: a plain line. Select one to read it.",
          scene: { type: "diagram", w: 520, h: 200, tap: true, classes: [C("Order", 260, 45), C("OrderItem", 120, 155), C("Courier", 400, 155)],
            links: [L("Order", "OrderItem", "composition", { end: "a" }), L("Courier", "Order", "association", { label: "delivers" })] },
        },
        {
          say: "Gone with the whole: filled. Still there: hollow. Not a part: a plain line.",
          scene: { type: "pairs", pairs: [
            { from: "Order — OrderItem", to: "◆ composition", note: "made of, and the items are gone" },
            { from: "Team — Player", to: "◇ aggregation", note: "the players stay" },
            { from: "Courier — Order", to: "— association", note: "delivers: not a part of it" },
          ] },
        },
      ],
    },
    {
      scenario: "Filled or hollow?",
      steps: [
        {
          say: "A house is made of rooms; a playlist is made of songs. Delete each one: which parts are still there?",
          try: true,
          scene: { type: "lifecompare", sides: [
            { kind: "composition", whole: "myHouse : House", parts: ["kitchen", "bedroom", "bath"], partClass: "Room" },
            { kind: "aggregation", whole: "roadTrip : Playlist", parts: ["Sunrise", "Lakbay", "Ulan"], partClass: "Song" },
          ] },
        },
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
            links: [L("House", "Room", "composition", { end: "a", ma: "1", mb: "1..*" }), L("Playlist", "Song", "aggregation", { end: "a", ma: "0..*", mb: "0..*" })] },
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
          say: "For every pair, ask three questions in order.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "1. Connected?", to: "no sentence: no line" },
            { from: "2. Which line?", to: "is-a ▷ · part ◆ / ◇ · works with —" },
            { from: "3. How many?", to: "one side at a time" },
          ] },
        },
        {
          say: "Read the story: mark the classes and the words between them.",
          scene: { type: "tag", segments: [
            "A ", t("customer", "class", "class"), " ", t("places", "works with", "method"), " orders. An ", t("order", "class", "class"), " is ",
            t("made of", "part, deleted with it", "method"), " ", t("items", "class", "class"), ". A ",
            t("digital product", "class", "class"), " ", t("is a kind of", "is-a", "method"), " ", t("product", "class", "class"),
            ". Each item ", t("is for", "works with", "method"), " one product.",
          ] },
        },
        {
          say: "Each marked link becomes a line. Select one to read it.",
          scene: { type: "diagram", w: 560, h: 300, tap: true, classes: [C("Customer", 80, 45), C("Order", 270, 45), C("OrderItem", 270, 165), C("Product", 470, 165), C("DigitalProduct", 470, 265)],
            links: [L("Customer", "Order", "association", { ma: "1", mb: "0..*" }), L("Order", "OrderItem", "composition", { end: "a", ma: "1", mb: "1..*" }), L("OrderItem", "Product", "association", { ma: "0..*", mb: "1" }), L("DigitalProduct", "Product", "inheritance", { end: "b" })] },
        },
        {
          say: "Pair by pair: the line, where its symbol goes, then the numbers.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "A customer places orders", to: "— plain line", note: "1 / 0..*" },
            { from: "Items are deleted with the order", to: "◆ at Order", note: "1 / 1..*" },
            { from: "Each item is for one product", to: "— plain line", note: "0..* / 1" },
            { from: "A digital product is a product", to: "▷ at Product", note: "no numbers" },
          ] },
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
          say: "Read the story: mark the classes and the words between them.",
          scene: { type: "tag", segments: [
            "A ", t("school", "class", "class"), " ", t("is made of", "part, deleted with it", "method"), " ", t("departments", "class", "class"),
            ". A department ", t("has", "part, stays", "method"), " ", t("teachers", "class", "class"), " who stay if it closes. A teacher ",
            t("is an", "is-a", "method"), " ", t("employee", "class", "class"), " and ", t("teaches", "works with", "method"), " 1 to 4 ",
            t("courses", "class", "class"), ".",
          ] },
        },
        {
          say: "Each marked link becomes a line. Select one to read it.",
          scene: { type: "diagram", w: 560, h: 210, tap: true, classes: [C("School", 80, 45), C("Department", 290, 45), C("Employee", 80, 165), C("Teacher", 290, 165), C("Course", 480, 165)],
            links: [L("School", "Department", "composition", { end: "a", ma: "1", mb: "1..*" }), L("Department", "Teacher", "aggregation", { end: "a", ma: "1", mb: "1..*" }), L("Teacher", "Course", "association", { ma: "1", mb: "1..4" }), L("Employee", "Teacher", "inheritance", { end: "a" })] },
        },
        {
          say: "Pair by pair: the line, where its symbol goes, then the numbers.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "Departments close with the school", to: "◆ at School", note: "1 / 1..*" },
            { from: "Teachers stay if it closes", to: "◇ at Department", note: "1 / 1..*" },
            { from: "A teacher is an employee", to: "▷ at Employee", note: "no numbers" },
            { from: "A teacher teaches courses", to: "— plain line", note: "1 / 1..4" },
          ] },
        },
      ],
    },
  ],
};
