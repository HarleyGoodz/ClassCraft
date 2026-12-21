/*
 * go1Concepts.js: the concept breakdown for General Objective 1 (Classes and Objects).
 * Purpose: GO1 teaches each part of a class on its own, so learners actually work with every
 * term instead of only reading about it.
 * What it does: exports GO1_CONCEPTS, in a suggested order. Each concept has
 *   - requires: concept ids it builds on. Shown as a suggestion, never a lock, so learners can
 *               take the concepts in any order.
 *   - summary:  the one-line idea, shown on the card and when the check is passed.
 *   - The lesson itself is a short animated scenario, kept in go1Stories.js.
 *   - check:   the "Check yourself" activity: three standard sets, so a retry can use new words,
 *               and two harder sets (hardSets), offered after three sets in a row are right on
 *               the first check (see getGo1Progress).
 *               sort:   label each highlighted word of a paragraph (or, with layout
 *                       "list", each line in a list).
 *               rename: fix the names of class boxes by typing.
 *               No multiple-choice quizzes. Every item has a `why` (shown when right) and a
 *               `hint` (shown when wrong, without giving the answer away).
 * Every check is saved as a learning attempt (activity "learn-basics", scenario = concept id),
 * which gives the repetition (tries) and success rate (first-try accuracy) metrics.
 */

import { getConceptProgress, getConceptSummary } from "./conceptProgress.js";

export const GO1_ACTIVITY_KEY = "learn-basics";

// One word to sort in a paragraph.
// note: an optional line of context, shown next to the item in list layout.
const w = (text, bin, why, hint, note) => ({ text, bin, why, hint, note });

// Hints used by many words.
const HINT_CLASS = "Does the system need to keep many of these, each with its own details?";
const HINT_NOT_CLASS = "Is this a whole kind of thing the system keeps many of? Or is it one detail, one specific thing, or the system itself?";
const HINT_ATTR = "Is it a detail every one of them has, like a blank on a form?";
const HINT_METHOD = "Is it something the system does with the object?";

/* ---------------- What is a class? ---------------- */
const CLASS_BINS = [
  { id: "class", label: "Class", tone: "class", miss: "A class is a kind of thing the system keeps many of, each with its own details. Does the app keep many “{item}” records? Or is “{item}” one detail, one specific thing, or the system itself?" },
  { id: "not", label: "Not a class", tone: "not", miss: "“Not a class” is for a detail of something, one specific thing, or the whole system. Ask: would the app need to remember many “{item}” records, each with its own details, like a date or a name?" },
];

/* ---------------- Objects ---------------- */
const OBJECT_BINS = [
  { id: "class", label: "Class (a kind)", tone: "class", miss: "A class is a general kind, with no real values yet. Is “{item}” a kind, or can you point at exactly one, with a real name or number?" },
  { id: "object", label: "Object (one real thing)", tone: "object", miss: "An object is one specific thing with real values. Is “{item}” just one, or could there be many of it?" },
];
const HINT_KIND = "Could there be many of these? Then it's a kind. Can you point at exactly one, with real values? Then it's one thing.";
// Harder sets: some items are neither: a detail (attribute) or an action (method), not a thing.
const OBJECT_BINS_HARD = [...OBJECT_BINS, { id: "neither", label: "Neither", tone: "not", miss: "“Neither” is only for something that isn't a thing at all: a detail or an action. Is “{item}” a thing you could keep a record of?" }];
const HINT_NEITHER = "Is it a thing at all? Or is it a detail of a thing, or something a thing does?";

/* ---------------- Attributes and methods ---------------- */
const attrBins = (cls) => [
  { id: "attr", label: `Attribute of ${cls}`, tone: "attribute", miss: `An attribute is one detail that every ${cls} has, like a blank on a form. Is “{item}” a blank every ${cls} fills in? Or is it a value, an action, or a thing with details of its own?` },
  { id: "not", label: "Not an attribute", tone: "not", miss: `Picture the form for one ${cls}. Would “{item}” be one of its blanks?` },
];
const methodBins = (cls) => [
  { id: "method", label: `Method of ${cls}`, tone: "method", miss: `A method is something the app does with a ${cls}. Does the app do “{item}”, or does it only happen in real life, or is it a stored detail?` },
  { id: "not", label: "Not a method", tone: "not", miss: `Does the app itself carry out “{item}” for a ${cls}, like a button it runs?` },
];

/* ---------------- Noun or verb ---------------- */
const FOUR_BINS = [
  { id: "class", label: "Class", tone: "class", miss: "A class is something the app keeps many of, each with its own details. Does “{item}” have details of its own?" },
  { id: "attr", label: "Attribute", tone: "attribute", miss: "An attribute is one detail stored inside something else. Is “{item}” a single detail, or is it a whole thing, or an action?" },
  { id: "method", label: "Method", tone: "method", miss: "A method is an action the app performs. Is “{item}” something the app does?" },
  { id: "out", label: "Leave out", tone: "not", miss: "Leave out is for what the app never stores or does. Does the app need “{item}” at all?" },
];
const HINT_FOUR = "Ask what the system does with it: keeps many of them (class), stores one detail (attribute), does it (method), or never deals with it (leave out).";

/* ---------------- Constructors ---------------- */
const LINE_BINS = [
  { id: "attr", label: "Attribute", tone: "attribute", miss: "An attribute has a name and a type, and no parentheses. Look at “{item}” again: does it have parentheses?" },
  { id: "ctor", label: "Constructor", tone: "class", miss: "A constructor is named exactly like the class and has no return type. Does “{item}” match both?" },
  { id: "method", label: "Method", tone: "method", miss: "A regular method has parentheses and a return type after the colon. Does “{item}” have both?" },
];
const HINT_LINE = "Parentheses mean an action. Then: is the name exactly the class name, with no return type?";
// Harder sets add a distractor label: things that look like lines of this class but aren't.
const LINE_BINS_HARD = [...LINE_BINS, { id: "out", label: "Not in this class", tone: "not", miss: "“Not in this class” is for a line that carries another class's name, or a value instead of a declaration. Is “{item}” one of those?" }];
const HINT_OUT_LINE = "Is this really a line of this class? Check whose name it carries, and whether it's a value instead of a declaration.";

/* ---------------- Visibility ---------------- */
const VIS_BINS = [
  { id: "-", label: "- private", tone: "private", miss: "Private means only this class touches it. Do other classes need to use “{item}”?" },
  { id: "+", label: "+ public", tone: "public", miss: "Public means any class can use it. Should every class really reach “{item}”?" },
  { id: "#", label: "# protected", tone: "protected", miss: "Protected means this class and its subclasses only. Is “{item}” meant for subclasses?" },
  { id: "~", label: "~ package", tone: "package", miss: "Package means classes in the same package only. Does the story say “{item}” is shared that way?" },
];
const HINT_VIS = "Who uses it? Only this class (-), every class (+), subclasses too (#), or classes in the same package (~)?";
// Harder sets: some items aren't members at all, so they get no sign.
const VIS_BINS_HARD = [...VIS_BINS, { id: "none", label: "No sign", tone: "not", miss: "“No sign” is for things that aren't attributes or methods, like a class name. Is “{item}” a member of the class?" }];
const HINT_NO_SIGN = "Only attributes and methods get a visibility sign. Is this one of them?";

// The concepts with their first sets. More sets, and the harder ones, are added from MORE_SETS below.
const BASE_CONCEPTS = [
  /* ======================================================================= */
  {
    id: "class",
    title: "What is a class?",
    summary: "A blueprint for one kind of thing the system keeps track of.",
    requires: [],
    check: {
      type: "sort",
      prompt: "Which nouns are classes?",
      bins: CLASS_BINS,
      sets: [
        {
          title: "School enrollment",
          segments: [
            "The school's ", w("enrollment system", "not", "This is the whole system you are building, not something it keeps a list of.", HINT_NOT_CLASS),
            " keeps track of every ", w("student", "class", "The system keeps many students, and each one has its own name, number and year level. That makes Student a class.", HINT_CLASS),
            ". Each student has a ", w("name", "not", "A name is one detail of a student. It becomes an attribute of Student, not a class of its own.", HINT_NOT_CLASS),
            " and a ", w("student number", "not", "Also one detail of a student: an attribute.", HINT_NOT_CLASS),
            ". Students enroll in a ", w("course", "class", "There are many courses, each with its own code, title and schedule. Course is a class.", HINT_CLASS),
            ", like ", w("CS 101", "not", "CS 101 is one specific course. It is an object made from the Course class, not a class.", HINT_NOT_CLASS),
            ", which is handled by a ", w("teacher", "class", "Many teachers, each with a name and subjects. Teacher is a class.", HINT_CLASS),
            ". This morning, ", w("Maria", "not", "Maria is one specific student: an object of Student.", HINT_NOT_CLASS),
            " enrolled and paid ", w("₱500", "not", "A value. It gets written into an attribute such as amount.", HINT_NOT_CLASS),
            ".",
          ],
        },
        {
          title: "Pet clinic",
          segments: [
            "The ", w("Paws Clinic app", "not", "That is the system itself, not something it keeps many of.", HINT_NOT_CLASS),
            " records every ", w("pet", "class", "The clinic treats many pets, each with its own name, species and weight. Pet is a class.", HINT_CLASS),
            " that visits. Each pet has a ", w("species", "not", "A detail of a pet: an attribute.", HINT_NOT_CLASS),
            " and a ", w("weight", "not", "A detail of a pet: an attribute.", HINT_NOT_CLASS),
            ". A ", w("veterinarian", "class", "The clinic has several vets, each with a name and a license number. Veterinarian is a class.", HINT_CLASS),
            " checks the pet during an ", w("appointment", "class", "The clinic must remember every appointment: which pet, which vet, what date. Many of them, each with details, so Appointment is a class.", HINT_CLASS),
            ". Yesterday, ", w("Bantay", "not", "Bantay is one specific pet: an object of Pet.", HINT_NOT_CLASS),
            ", a ", w("12.5 kg", "not", "A value written into the weight attribute.", HINT_NOT_CLASS),
            " dog, saw ", w("Dr. Cruz", "not", "One specific veterinarian: an object, not a class.", HINT_NOT_CLASS),
            ".",
          ],
        },
        {
          title: "Jeepney app",
          segments: [
            "A ", w("jeepney app", "not", "The whole system you are building.", HINT_NOT_CLASS),
            " for Cebu tracks every ", w("jeepney", "class", "Thousands of jeepneys, each with a plate number and a route. Jeepney is a class.", HINT_CLASS),
            " on the road. Each jeepney has a ", w("plate number", "not", "A detail of a jeepney: an attribute.", HINT_NOT_CLASS),
            ". ", w("Drivers", "class", "Many drivers, each with a name and a license. Driver is a class (named in the singular).", HINT_CLASS),
            " log in before each ", w("trip", "class", "The app remembers every trip: which jeepney, which driver, when it left. Trip is a class.", HINT_CLASS),
            ". ", w("Kuya Ben", "not", "One specific driver: an object of Driver.", HINT_NOT_CLASS),
            " drives the jeepney ", w("GAB-123", "not", "One specific jeepney's plate number: a value.", HINT_NOT_CLASS),
            ". The ", w("fare", "not", "A detail of a trip: an attribute.", HINT_NOT_CLASS),
            " is ₱13.",
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "class-name",
    title: "Class name",
    summary: "A singular noun in PascalCase that says exactly what one of them is.",
    requires: ["class"],
    check: {
      type: "rename",
      rules: "class-name",
      prompt: "Fix the class names.",
      how: "Rename every class that breaks a rule. Leave the good ones as they are.",
      sets: [
        {
          title: "School app",
          boxes: [
            { given: "students", context: "One student enrolled in the school", accept: ["Student"], okWhy: "Singular and PascalCase: one Student, many objects.", why: "The class describes one of them, so make it singular and start with a capital." },
            { given: "Course", context: "One course, like CS 101", accept: ["Course"], okWhy: "This one was already right: singular, PascalCase and specific.", why: "This name was already right. Put it back." },
            { given: "teacher_record", context: "One teacher, with a name and a subject", accept: ["Teacher", "TeacherRecord"], okWhy: "PascalCase, no underscore.", why: "No underscores, and start with a capital. Who is it about?" },
            { given: "Data", context: "A library member's name and card number", accept: ["LibraryMember", "Member", "Borrower"], okWhy: "Now it says exactly what it is.", why: "Too vague. Whose data is it? Name that kind of person." },
            { given: "enrollStudent", context: "One sign-up of a student for a course, with its date", accept: ["Enrollment", "StudentEnrollment", "CourseEnrollment"], okWhy: "The app remembers each sign-up, so the sign-up itself is the class: Enrollment, not enroll.", why: "“Enroll” is still an action. A class names the thing the action leaves behind, the way pay → Payment and reserve → Reservation. What is one sign-up called?" },
          ],
        },
        {
          title: "Hospital app",
          boxes: [
            { given: "patients", context: "One patient in the hospital", accept: ["Patient"], okWhy: "Singular and PascalCase.", why: "The class describes one patient: singular, capital first." },
            { given: "medical record", context: "One patient's medical record", accept: ["MedicalRecord"], okWhy: "The words are joined and each one starts with a capital.", why: "No spaces in a class name. Join the words." },
            { given: "Doctor", context: "One doctor, with a name and a specialty", accept: ["Doctor"], okWhy: "This one was already right.", why: "This name was already right. Put it back." },
            { given: "Info", context: "A nurse's name and shift", accept: ["Nurse"], okWhy: "Now it says exactly who it describes.", why: "Too vague. Whose info is it?" },
            { given: "bookAppointment", context: "One visit, with its date and time", accept: ["Appointment", "Booking"], okWhy: "The app remembers each visit, so the visit itself is the class: Appointment, not bookAppointment.", why: "“book” is an action. Drop the action and keep the thing that gets booked and remembered, with its date and time. What is it?" },
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "attributes",
    title: "Attributes",
    summary: "The details every object of the class has.",
    requires: ["class"],
    check: {
      type: "sort",
      prompt: "Which words are attributes?",
      sets: [
        {
          title: "Student",
          bins: attrBins("Student"),
          segments: [
            "A school app stores each ", w("student", "not", "Student is the class itself. Its attributes are the details inside it.", HINT_ATTR),
            "'s ", w("full name", "attr", "Every student has one: - fullName : String.", HINT_ATTR),
            ", ", w("year level", "attr", "Every student has one: - yearLevel : int.", HINT_ATTR),
            " and ", w("email", "attr", "Every student has one: - email : String.", HINT_ATTR),
            ". Each student belongs to a ", w("section", "not", "A section has its own adviser and room, so it is a separate class (Section), not one detail of a student.", HINT_ATTR),
            ". Maria's year level is ", w("10", "not", "That's a value: what gets written in the yearLevel blank for one student.", HINT_ATTR),
            ". Students ", w("enroll", "not", "That's an action, so it becomes a method: + enroll().", HINT_ATTR),
            " every June.",
          ],
        },
        {
          title: "Book",
          bins: attrBins("Book"),
          segments: [
            "The ", w("library", "not", "The library is the system itself, not a detail of a book.", HINT_ATTR),
            " stores each book's ", w("title", "attr", "Every book has one: - title : String.", HINT_ATTR),
            ", ", w("author", "attr", "Every book has one: - author : String.", HINT_ATTR),
            ", ", w("number of pages", "attr", "Every book has one: - pages : int.", HINT_ATTR),
            " and whether it is ", w("borrowed", "attr", "Yes or no for every book: - isBorrowed : boolean.", HINT_ATTR),
            ". ", w("Members", "not", "Members have their own names and card numbers, so Member is a separate class.", HINT_ATTR),
            " can ", w("reserve", "not", "An action. It becomes a method (or, if the library must remember each one, a class of its own).", HINT_ATTR),
            " a book. ", w("Noli Me Tangere", "not", "That's one specific book's title: a value, not an attribute.", HINT_ATTR),
            " is the most popular.",
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "methods",
    title: "Methods",
    summary: "The actions the system can do with an object.",
    requires: ["class", "attributes"],
    check: {
      type: "sort",
      prompt: "Which words are methods?",
      sets: [
        {
          title: "BankAccount",
          bins: methodBins("BankAccount"),
          segments: [
            "Customers can ", w("deposit", "method", "The app adds money to the account: + deposit(amount : double) : void.", HINT_METHOD),
            " money, ", w("withdraw", "method", "The app takes money out of the account: + withdraw(amount : double) : boolean.", HINT_METHOD),
            " cash and ", w("check the balance", "method", "The app gives back the balance: + getBalance() : double.", HINT_METHOD),
            ". The ", w("balance", "not", "That's a detail the account stores: an attribute.", HINT_METHOD),
            " changes after every transaction. Customers ", w("walk", "not", "Happens in real life. The app never deals with it.", HINT_METHOD),
            " to the teller and ", w("wait", "not", "Also real life only. The app doesn't do it.", HINT_METHOD),
            " in line. At month end, the app ", w("sends a statement", "method", "The app does it for each account: + sendStatement() : void.", HINT_METHOD),
            ".",
          ],
        },
        {
          title: "GymMember",
          bins: methodBins("GymMember"),
          segments: [
            "The gym app lets a member ", w("renew", "method", "The app extends the membership: + renew() : void.", HINT_METHOD),
            " their membership and ", w("check in", "method", "The app records each visit: + checkIn() : void.", HINT_METHOD),
            " at the front desk. Staff can ", w("upgrade", "method", "The app changes the member's type: + upgrade(type : String) : void.", HINT_METHOD),
            " a member to Premium. Members ", w("lift weights", "not", "Real life. The app never sees it.", HINT_METHOD),
            " and ", w("chat", "not", "Real life. The app doesn't record it.", HINT_METHOD),
            " with friends. Each member has an ", w("expiry date", "not", "A detail the member has: an attribute.", HINT_METHOD),
            ".",
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "noun-vs-verb",
    title: "Noun or verb? Not so fast",
    summary: "Nouns aren't always classes, and verbs aren't always methods.",
    requires: ["class-name", "attributes", "methods"],
    check: {
      type: "sort",
      prompt: "What does each word become? Don't trust the grammar.",
      bins: FOUR_BINS,
      sets: [
        {
          title: "Hotel",
          segments: [
            "A ", w("guest", "class", "The hotel keeps many guests, each with a name and contact number. Class: Guest.", HINT_FOUR),
            " ", w("reserves", "class", "A verb, but the hotel must remember every reservation with its dates, room and guest. It becomes a class: Reservation.", "It's a verb, but does the hotel need to remember each time it happens, with details?"),
            " a ", w("room", "class", "Many rooms, each with a number and a rate. Class: Room.", HINT_FOUR),
            " in the ", w("hotel app", "out", "That's the whole system you are building.", "It's a noun, but is it something the app keeps many of?"),
            ". Each reservation has a ", w("check-in date", "attr", "One detail of a reservation: an attribute.", "It's a noun, but is it a thing on its own or a detail of something?"),
            " and a ", w("total price", "attr", "One detail of a reservation: an attribute.", "It's a noun, but is it a thing on its own or a detail of something?"),
            ". Guests can ", w("cancel", "method", "The app cancels a reservation: + cancel() on Reservation.", HINT_FOUR),
            " online. Guests ", w("walk", "out", "Real life only. The app never deals with it.", "It's a verb, but does the app ever do or record it?"),
            " to the front desk for their keys.",
          ],
        },
        {
          title: "Library",
          segments: [
            "The ", w("library", "out", "The whole system you are building.", "It's a noun, but is it something the app keeps many of?"),
            " lends ", w("books", "class", "Many books, each with a title and author. Class: Book.", HINT_FOUR),
            " to ", w("members", "class", "Many members, each with a name and card number. Class: Member.", HINT_FOUR),
            ". Each book has a ", w("title", "attr", "One detail of a book: an attribute.", HINT_FOUR),
            ". When a member ", w("borrows", "class", "A verb, but the library must remember each borrowing: which book, who, and when it's due. It becomes a class: Loan.", "It's a verb, but does the library need to remember each time, with details?"),
            " a book, the app records its ", w("due date", "attr", "One detail of a loan: an attribute.", HINT_FOUR),
            ". Members can ", w("renew", "method", "The app extends a loan: + renew().", HINT_FOUR),
            " online. Most members ", w("read", "out", "That happens at home. The app never sees it.", "It's a verb, but does the app ever do or record it?"),
            " at home.",
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "constructors",
    title: "Constructors",
    summary: "The special method that creates a new object.",
    requires: ["attributes", "methods"],
    check: {
      type: "sort",
      layout: "list",
      prompt: "Sort the lines of the class box.",
      bins: LINE_BINS,
      sets: [
        {
          title: "Book",
          segments: [
            w("- title : String", "attr", "A name with a type and no parentheses: an attribute.", HINT_LINE),
            w("+ Book(title : String, author : String)", "ctor", "Exactly the class name and no return type: the constructor.", HINT_LINE),
            w("+ getTitle() : String", "method", "Parentheses and a return type: a regular method.", HINT_LINE),
            w("- author : String", "attr", "A detail with a type: an attribute.", HINT_LINE),
            w("+ createBook() : void", "method", "It makes you think of creating, but its name isn't Book and it has a return type. A regular method.", "Is its name exactly the class name? Does it have a return type?"),
            w("+ borrow() : boolean", "method", "An action that gives back true or false: a method.", HINT_LINE),
          ],
        },
        {
          title: "Student",
          segments: [
            w("+ Student(name : String, id : String)", "ctor", "Exactly the class name and no return type: the constructor.", HINT_LINE),
            w("- id : String", "attr", "A detail with a type: an attribute.", HINT_LINE),
            w("+ promote() : void", "method", "An action the app runs later, any number of times: a method.", HINT_LINE),
            w("+ student(name : String)", "method", "Lowercase student isn't the class name Student, so this is just a badly named method.", "Is the name exactly the class name, capital letter included?"),
            w("+ Student()", "ctor", "Same name, no return type: a second constructor, with no inputs. A class can have more than one.", HINT_LINE),
            w("- yearLevel : int", "attr", "A detail with a type: an attribute.", HINT_LINE),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "visibility",
    title: "Visibility",
    summary: "Who is allowed to use each attribute and method: - + # ~",
    requires: ["attributes", "methods"],
    check: {
      type: "sort",
      layout: "list",
      board: "bins", // drag each member onto its sign (BuildBoard.jsx)
      prompt: "Give each member its visibility.",
      bins: VIS_BINS,
      sets: [
        {
          title: "BankAccount",
          segments: [
            w("balance : double", "-", "Private: it changes only through deposit() and withdraw().", HINT_VIS, "Changes only through deposit() and withdraw()"),
            w("deposit(amount : double) : void", "+", "Public: the ATM screen, another class, calls it.", HINT_VIS, "The ATM screen calls it"),
            w("pin : String", "-", "Private: no other class may read it.", HINT_VIS, "No other class may read it"),
            w("owner : String", "#", "Protected: SavingsAccount, a subclass, uses it directly.", HINT_VIS, "SavingsAccount, a subclass, uses it directly"),
            w("computeInterest() : double", "~", "Package: shared only inside the banking package.", HINT_VIS, "Used only by classes in the banking package"),
            w("getBalance() : double", "+", "Public: the mobile app, another class, reads it.", HINT_VIS, "The mobile app shows it"),
          ],
        },
        {
          title: "Vehicle",
          segments: [
            w("speed : int", "#", "Protected: the subclasses Car and Bus change it.", HINT_VIS, "Subclasses Car and Bus change it"),
            w("plateNumber : String", "-", "Private: set once, never changed from outside.", HINT_VIS, "Never changed from outside"),
            w("start() : void", "+", "Public: the driver app calls it.", HINT_VIS, "The driver app calls it"),
            w("logTrip() : void", "~", "Package: shared only inside the fleet package.", HINT_VIS, "Used only by classes in the fleet package"),
            w("getPlate() : String", "+", "Public: the parking app reads it.", HINT_VIS, "The parking app reads it"),
            w("engineTemp : double", "-", "Private: only Vehicle itself reads it.", HINT_VIS, "Only Vehicle itself reads it"),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "object",
    title: "Objects",
    summary: "One real thing made from a class, with its own values.",
    requires: ["class", "attributes"],
    check: {
      type: "sort",
      layout: "list",
      prompt: "A kind of thing, or one real thing?",
      bins: OBJECT_BINS,
      sets: [
        {
          title: "Set A",
          segments: [
            w("Student", "class", "A kind of thing: there are many students.", HINT_KIND),
            w("Maria, Grade 10, ID 2024-001", "object", "One specific student, with real values.", HINT_KIND),
            w("BankAccount", "class", "A kind of thing: a bank has many accounts.", HINT_KIND),
            w("account 0012-3456 with ₱3,000", "object", "One specific account, with real values.", HINT_KIND),
            w("Dog", "class", "A kind of thing: the clinic sees many dogs.", HINT_KIND),
            w("Choco, a 2-year-old Aspin", "object", "One specific dog.", HINT_KIND),
            w("Book", "class", "A kind of thing: the library has many books.", HINT_KIND),
            w("Florante at Laura, 232 pages", "object", "One specific book.", HINT_KIND),
          ],
        },
        {
          title: "Set B",
          segments: [
            w("the red car with plate ABC 1234", "object", "One specific car you could point at.", HINT_KIND),
            w("Car", "class", "A kind of thing: the rental shop has many cars.", HINT_KIND),
            w("Teacher", "class", "A kind of thing: a school has many teachers.", HINT_KIND),
            w("Ma'am Santos, who teaches Math", "object", "One specific teacher.", HINT_KIND),
            w("CS 101, Mon/Wed 9 AM", "object", "One specific course, with its own schedule.", HINT_KIND),
            w("Course", "class", "A kind of thing: a school offers many courses.", HINT_KIND),
            w("Jeepney", "class", "A kind of thing: thousands of jeepneys.", HINT_KIND),
            w("jeepney GAB-123 on route 04B", "object", "One specific jeepney.", HINT_KIND),
          ],
        },
      ],
    },
  },
];

/*
 * MORE_SETS[conceptId]:
 *   sets: added to the concept's standard sets (three in all).
 *   hard: the harder sets. Same kind of check, with subtler traps: verbs that are classes,
 *         camelCase names, methods that are private, a class with only a few objects. Every
 *         harder set has distractors: items that look like they belong but don't (where the
 *         check has no "not" label, the set adds one with bins).
 */
const MORE_SETS = {
  class: {
    sets: [],
    hard: [
      {
        title: "Ride-hailing app",
        segments: [
          "Every ", w("passenger", "class", "The app keeps many passengers, each with a name and phone number. Class: Passenger.", HINT_CLASS),
          " books a ", w("ride", "class", "The app remembers every ride: pickup, drop-off, driver and fare. Many of them, each with details, so Ride is a class.", HINT_CLASS),
          " through the ", w("app", "not", "The app is the system you are building.", HINT_NOT_CLASS),
          ". Each ride stores its ", w("fare", "not", "One detail of a ride: an attribute.", HINT_NOT_CLASS),
          " and ", w("distance", "not", "One detail of a ride: an attribute.", HINT_NOT_CLASS),
          ". Every ", w("vehicle", "class", "Many vehicles, each with a plate number and a model. Vehicle is a class.", HINT_CLASS),
          " is checked yearly. Afterwards the passenger leaves a ", w("review", "class", "The app keeps every review: stars, comment, date and who wrote it. That makes Review a class, even though it sounds like an action.", HINT_CLASS),
          ". ", w("Jun's ride on Monday", "not", "One specific ride: an object of Ride.", HINT_NOT_CLASS),
          " got ", w("five stars", "not", "A value written into a review's stars attribute.", HINT_NOT_CLASS),
          ".",
        ],
      },
      {
        title: "Hospital admissions",
        segments: [
          "The ", w("hospital system", "not", "The whole system you are building.", HINT_NOT_CLASS),
          " admits each ", w("patient", "class", "Many patients, each with a name and a birthdate. Class: Patient.", HINT_CLASS),
          " into a ", w("ward", "class", "Several wards, each with a name and a number of beds. Ward is a class.", HINT_CLASS),
          ". Every ", w("admission", "class", "The system remembers each admission: which patient, which ward, from when to when. Admission is a class.", HINT_CLASS),
          " has a ", w("discharge date", "not", "One detail of an admission: an attribute.", HINT_NOT_CLASS),
          ". ", w("Nurses", "class", "Many nurses, each with a name and a shift. Class: Nurse.", HINT_CLASS),
          " record the ", w("blood pressure", "not", "One reading: a detail stored in an attribute, not a kind of thing on its own.", HINT_NOT_CLASS),
          " every hour. ", w("Room 304", "not", "One specific room: an object, not a class.", HINT_NOT_CLASS),
          " is full today.",
        ],
      },
    ],
  },

  "class-name": {
    sets: [
      {
        title: "Bakery app",
        boxes: [
          { given: "cakes", context: "One cake on the menu", accept: ["Cake"], okWhy: "Singular and PascalCase.", why: "The class describes one cake: singular, capital first." },
          { given: "OrderItem", context: "One line of an order: a product and a quantity", accept: ["OrderItem"], okWhy: "This one was already right: two words, each capitalised.", why: "This name was already right. Put it back." },
          { given: "customer info", context: "One customer's name and phone number", accept: ["Customer"], okWhy: "Now it names the person, not the paperwork.", why: "No spaces, and \"info\" adds nothing. Who is it about?" },
          { given: "delivery_rider", context: "One rider who delivers the orders", accept: ["DeliveryRider", "Rider"], okWhy: "PascalCase, no underscore.", why: "No underscores, and start each word with a capital." },
          { given: "makeOrder", context: "One order: what was bought, when, by whom", accept: ["Order", "Purchase"], okWhy: "The app remembers each order, so the order itself is the class: Order, not makeOrder.", why: "“make” is an action. Drop it and keep the thing the app remembers each time: what is made?" },
        ],
      },
    ],
    hard: [
      {
        title: "Airline app",
        boxes: [
          { given: "Passengers", context: "One passenger on a flight", accept: ["Passenger"], okWhy: "Singular: the class describes one passenger.", why: "It has a capital, but look at the end of the word." },
          { given: "Boardingpass", context: "One boarding pass: seat, gate, time", accept: ["BoardingPass"], okWhy: "Every word starts with a capital, including the second one.", why: "Two words are hiding in there. How does PascalCase show where the second starts?" },
          { given: "Flight", context: "One flight, like PR 1845", accept: ["Flight"], okWhy: "This one was already right.", why: "This name was already right. Put it back." },
          { given: "Book", context: "One booking of seats on a flight, with its date and price", accept: ["Booking", "Reservation"], okWhy: "Here \"book\" was the action. The thing the app remembers is the booking.", why: "Read the context: is this about a book, or about the act of booking?" },
          { given: "BAGGAGE", context: "One checked bag, with its weight", accept: ["Bag", "Baggage", "CheckedBag", "Luggage"], okWhy: "PascalCase, not all capitals.", why: "All capitals is for constants. Class names are PascalCase." },
        ],
      },
      {
        title: "Streaming app",
        boxes: [
          { given: "Episodes", context: "One episode of a series", accept: ["Episode"], okWhy: "Singular.", why: "Capitalised, but check the end of the word." },
          { given: "userAccount", context: "One viewer's account and plan", accept: ["UserAccount", "Account", "User"], okWhy: "PascalCase: the first letter is a capital too.", why: "That's camelCase, used for attributes and methods. Class names start with a capital." },
          { given: "Movie", context: "One movie in the catalogue", accept: ["Movie"], okWhy: "This one was already right.", why: "This name was already right. Put it back." },
          { given: "Watch", context: "One record of who watched what, and when", accept: ["Viewing", "WatchRecord", "WatchHistory", "View"], okWhy: "Now it names the record the app keeps, not the action.", why: "\"Watch\" is the action. What thing does the app store each time someone watches?" },
          { given: "Series_Season", context: "One season of a series", accept: ["Season", "SeriesSeason"], okWhy: "No underscore.", why: "PascalCase joins words without underscores." },
        ],
      },
    ],
  },

  attributes: {
    sets: [
      {
        title: "Car",
        bins: attrBins("Car"),
        segments: [
          "The rental app stores each car's ", w("plate number", "attr", "Every car has one: - plateNo : String.", HINT_ATTR),
          ", ", w("model", "attr", "Every car has one: - model : String.", HINT_ATTR),
          ", ", w("daily rate", "attr", "Every car has one: - dailyRate : double.", HINT_ATTR),
          " and whether it is ", w("available", "attr", "Yes or no for every car: - isAvailable : boolean.", HINT_ATTR),
          ". A ", w("customer", "not", "A customer has their own name and license, so Customer is a separate class.", HINT_ATTR),
          " can ", w("rent", "not", "An action: it becomes a method, + rent(days : int).", HINT_ATTR),
          " a car for a week. The Vios with plate ", w("ABC 1234", "not", "One car's plate number: a value, not an attribute.", HINT_ATTR),
          " is out today.",
        ],
      },
    ],
    hard: [
      {
        title: "Order",
        bins: attrBins("Order"),
        segments: [
          "Each ", w("order", "not", "Order is the class itself. Its attributes are the details inside it.", HINT_ATTR),
          " in the food app keeps its ", w("total", "attr", "Every order has one: - total : double.", HINT_ATTR),
          ", its ", w("delivery address", "attr", "Every order has one: - deliveryAddress : String.", HINT_ATTR),
          ", the ", w("time it was placed", "attr", "Every order has one: - placedAt : DateTime.", HINT_ATTR),
          " and its ", w("status", "attr", "Every order is in one state (preparing, on the way, delivered): - status : String.", HINT_ATTR),
          ". The ", w("rider", "not", "A rider has a name, phone and vehicle of their own: a separate class, Rider.", HINT_ATTR),
          " and the ", w("restaurant", "not", "Many restaurants, each with its own menu: a separate class.", HINT_ATTR),
          " are linked to it. Customers can ", w("cancel", "not", "An action: a method, + cancel().", HINT_ATTR),
          " before it's accepted. Maria's order came to ", w("₱350", "not", "A value written into total.", HINT_ATTR),
          ".",
        ],
      },
      {
        title: "Employee",
        bins: attrBins("Employee"),
        segments: [
          "The payroll app keeps each employee's ", w("monthly salary", "attr", "Every employee has one: - salary : double.", HINT_ATTR),
          ", ", w("hire date", "attr", "Every employee has one: - hireDate : Date.", HINT_ATTR),
          ", ", w("tax ID", "attr", "Every employee has one: - taxId : String.", HINT_ATTR),
          " and whether they work ", w("full-time", "attr", "Yes or no for every employee: - isFullTime : boolean.", HINT_ATTR),
          ". Each belongs to a ", w("department", "not", "A department has its own name and head: a separate class.", HINT_ATTR),
          ". Every month the app makes a ", w("payslip", "not", "The app keeps each payslip with its own month and amounts: a class of its own, not one detail.", HINT_ATTR),
          ". HR can ", w("promote", "not", "An action: a method, + promote().", HINT_ATTR),
          " anyone. Ana earns ", w("₱25,000", "not", "A value written into salary.", HINT_ATTR),
          ".",
        ],
      },
    ],
  },

  methods: {
    sets: [
      {
        title: "Loan",
        bins: methodBins("Loan"),
        segments: [
          "Members can ", w("renew", "method", "The app extends the loan: + renew() : void.", HINT_METHOD),
          " a loan online and ", w("return", "method", "The app closes the loan: + returnBook() : void.", HINT_METHOD),
          " the book at the desk. Every night the app ", w("sends a reminder", "method", "The app does it for each loan: + sendReminder() : void.", HINT_METHOD),
          " and ", w("computes the fine", "method", "The app works it out for each late loan: + computeFine() : double.", HINT_METHOD),
          ". The ", w("due date", "not", "A detail the loan stores: an attribute.", HINT_METHOD),
          " is two weeks later. Members ", w("read", "not", "That happens at home. The app never sees it.", HINT_METHOD),
          " and ", w("recommend", "not", "Real life, between friends. The app doesn't record it.", HINT_METHOD),
          " books to friends.",
        ],
      },
    ],
    hard: [
      {
        title: "Order",
        bins: methodBins("Order"),
        segments: [
          "The customer can ", w("cancel", "method", "The app cancels the order: + cancel() : void.", HINT_METHOD),
          " an order before it's accepted. The app ", w("calculates the total", "method", "The app works it out for each order: + computeTotal() : double.", HINT_METHOD),
          ", lets the customer ", w("add a tip", "method", "The app changes the order: + addTip(amount : double) : void.", HINT_METHOD),
          " and ", w("rate the rider", "method", "The app records the rating for this order: + rateRider(stars : int) : void.", HINT_METHOD),
          ". The ", w("status", "not", "A detail the order stores: an attribute.", HINT_METHOD),
          " changes as it moves. Each ", w("payment", "not", "A noun the app remembers with its own amount and time: a class (Payment), not a method.", HINT_METHOD),
          " is saved separately. Customers ", w("eat", "not", "Real life. The app never sees it.", HINT_METHOD),
          " when it arrives, ", w("hungry", "not", "A description of a person, not something the app does.", HINT_METHOD),
          ".",
        ],
      },
      {
        title: "Thermostat",
        bins: methodBins("Thermostat"),
        segments: [
          "From the smart-home app you can ", w("set the temperature", "method", "The app changes the thermostat: + setTemperature(c : double) : void.", HINT_METHOD),
          ", ", w("switch to eco mode", "method", "The app changes the mode: + enableEco() : void.", HINT_METHOD),
          " and ", w("read the current temperature", "method", "The app gives back a reading: + getTemperature() : double.", HINT_METHOD),
          ". Every hour it ", w("logs a reading", "method", "The app does it on its own: + logReading() : void.", HINT_METHOD),
          ". The ", w("target temperature", "not", "A value the thermostat stores: an attribute.", HINT_METHOD),
          " is kept in °C. When the family ", w("feels cold", "not", "Real life. The app can't do or record it.", HINT_METHOD),
          ", someone ", w("opens a window", "not", "Real life again: nothing the thermostat object does.", HINT_METHOD),
          ". Each ", w("schedule", "not", "A noun with its own days and times: a separate class or attribute, not a method.", HINT_METHOD),
          " can be edited.",
        ],
      },
    ],
  },

  "noun-vs-verb": {
    sets: [
      {
        title: "Clinic",
        segments: [
          "A ", w("patient", "class", "Many patients, each with a name and birthdate. Class: Patient.", HINT_FOUR),
          " ", w("books", "class", "A verb, but the clinic must remember each booking: date, time, doctor. It becomes a class: Appointment.", "It's a verb, but does the clinic need to remember each time it happens, with details?"),
          " a ", w("doctor", "class", "Many doctors, each with a name and specialty. Class: Doctor.", HINT_FOUR),
          " through the ", w("clinic app", "out", "The whole system you are building.", "It's a noun, but is it something the app keeps many of?"),
          ". Each appointment has a ", w("time slot", "attr", "One detail of an appointment: an attribute.", "It's a noun, but is it a thing on its own or a detail of something?"),
          " and a ", w("fee", "attr", "One detail of an appointment: an attribute.", "It's a noun, but is it a thing on its own or a detail of something?"),
          ". Patients can ", w("reschedule", "method", "The app moves an appointment: + reschedule(slot) on Appointment.", HINT_FOUR),
          " online. Then they ", w("wait", "out", "Real life only. The app never deals with it.", "It's a verb, but does the app ever do or record it?"),
          " in the lobby.",
        ],
      },
    ],
    hard: [
      {
        title: "Online shop",
        segments: [
          "A ", w("customer", "class", "Many customers, each with a name and address. Class: Customer.", HINT_FOUR),
          " ", w("orders", "class", "Here a verb, but the shop remembers every order with its items and total. Class: Order.", "It's a verb here, but does the shop need to remember each time, with details?"),
          " shoes. Each order has a ", w("shipping address", "attr", "One detail of an order: an attribute.", HINT_FOUR),
          ". The shop then ", w("ships", "class", "A verb, but each shipment is remembered with its courier, date and tracking number. Class: Shipment.", "It's a verb, but does the shop keep a record of each one, with its own details?"),
          " the parcel with a ", w("tracking number", "attr", "One detail of a shipment: an attribute.", HINT_FOUR),
          ". Customers can ", w("track", "method", "The app looks up where a shipment is: + track() on Shipment.", HINT_FOUR),
          " it on the ", w("website", "out", "The website is the system itself.", "It's a noun, but is it something the app keeps many of?"),
          ". Most customers ", w("love", "out", "A feeling. The app never records it.", "It's a verb, but does the app ever do or record it?"),
          " their new shoes.",
        ],
      },
      {
        title: "Gym",
        segments: [
          "Each ", w("member", "class", "Many members, each with a name and plan. Class: Member.", HINT_FOUR),
          " ", w("pays", "class", "A verb, but every payment is kept with its amount, date and method. Class: Payment.", "It's a verb, but does the gym need to remember each one, with details?"),
          " a ", w("monthly fee", "attr", "One detail of a membership plan: an attribute.", HINT_FOUR),
          ". A ", w("trainer", "class", "Several trainers, each with a name and schedule. Class: Trainer.", HINT_FOUR),
          " can ", w("assign", "method", "The app links a trainer to a member: + assignTrainer(t) on Member.", HINT_FOUR),
          " a workout plan. Members ", w("check in", "method", "The app records each visit: + checkIn() on Member.", HINT_FOUR),
          " with a QR code, use their ", w("locker number", "attr", "One detail of a member: an attribute.", HINT_FOUR),
          ", and ", w("sweat", "out", "Real life only. The app never deals with it.", "It's a verb, but does the app ever do or record it?"),
          " a lot. The ", w("gym app", "out", "The whole system you are building.", "It's a noun, but is it something the app keeps many of?"),
          " sends reminders.",
        ],
      },
    ],
  },

  constructors: {
    sets: [
      {
        title: "Car",
        segments: [
          w("- plateNo : String", "attr", "A name with a type and no parentheses: an attribute.", HINT_LINE),
          w("+ Car(plateNo : String)", "ctor", "Exactly the class name and no return type: the constructor.", HINT_LINE),
          w("+ rent(days : int) : double", "method", "Parentheses and a return type: a regular method.", HINT_LINE),
          w("+ Car()", "ctor", "Same name, no return type, no inputs: a second constructor.", HINT_LINE),
          w("- model : String", "attr", "A detail with a type: an attribute.", HINT_LINE),
          w("+ newCar() : Car", "method", "It gives back a Car, but its name isn't Car and it has a return type. A regular method.", "Is its name exactly the class name? Does it have a return type?"),
        ],
      },
    ],
    hard: [
      {
        title: "Order",
        bins: LINE_BINS_HARD,
        segments: [
          w("+ Order(items : List)", "ctor", "Exactly the class name, no return type: the constructor.", HINT_LINE),
          w("+ Order(id : int) : void", "method", "Same name as the class, but it has a return type (void). Constructors never have one, so this is a method.", "Look at the very end of the line. Do constructors have that?"),
          w("+ Order(other : Order)", "ctor", "Class name, no return type: a constructor that copies another order.", HINT_LINE),
          w("- total : double", "attr", "A name with a type, no parentheses: an attribute.", HINT_LINE),
          w("+ getOrder() : Order", "method", "It gives back an Order, but it's a regular method with a return type.", "Is its name exactly the class name?"),
          w("+ order() : void", "method", "Lowercase order is not the class name Order: a method.", "Check the capital letter."),
          w("+ Customer(name : String)", "out", "A constructor, but of Customer. It belongs in Customer's box, not Order's.", HINT_OUT_LINE),
          w("- items : List", "attr", "A detail with a type: an attribute.", HINT_LINE),
          w("total = 549.75", "out", "That's one order's value (an object), not a line of the class.", HINT_OUT_LINE),
        ],
      },
      {
        title: "Account",
        bins: LINE_BINS_HARD,
        segments: [
          w("+ Account(owner : String, balance : double)", "ctor", "Class name, no return type: a constructor.", HINT_LINE),
          w("+ Account(owner : String)", "ctor", "Class name, no return type, different inputs: another constructor (overloading).", HINT_LINE),
          w("+ Account() : Account", "method", "It has a return type, so it isn't a constructor, even with the class's name.", "Constructors never declare a return type. Does this one?"),
          w("+ open() : Account", "method", "It creates and gives back an account, but its name isn't Account: a method.", HINT_LINE),
          w("owner = \"Maria Santos\"", "out", "One account's value: that's an object, not a line of the class.", HINT_OUT_LINE),
          w("- createdOn : Date", "attr", "The word \"created\" sounds like a constructor, but this is a value with a type: an attribute.", "No parentheses. Is it an action at all?"),
          w("- accountNo : String", "attr", "A detail with a type: an attribute.", HINT_LINE),
          w("+ Bank(name : String)", "out", "A constructor of Bank. It goes in Bank's box.", HINT_OUT_LINE),
        ],
      },
    ],
  },

  visibility: {
    sets: [
      {
        title: "Student",
        segments: [
          w("grade : int", "-", "Private: it changes only through addBonus().", HINT_VIS, "Changes only through addBonus()"),
          w("getGrade() : int", "+", "Public: the report card, another class, calls it.", HINT_VIS, "The report card shows it"),
          w("name : String", "#", "Protected: the subclass Scholar uses it directly.", HINT_VIS, "Scholar, a subclass, uses it directly"),
          w("section : String", "~", "Package: shared only inside the school package.", HINT_VIS, "Used only by classes in the school package"),
          w("studentNo : String", "-", "Private: no other class may change it.", HINT_VIS, "No other class may change it"),
          w("enroll() : void", "+", "Public: the enrollment page calls it.", HINT_VIS, "The enrollment page calls it"),
        ],
      },
    ],
    hard: [
      {
        title: "Employee",
        bins: VIS_BINS_HARD,
        segments: [
          w("salary : double", "-", "Private: even subclasses go through getSalary().", HINT_VIS, "Read only through getSalary(), even by subclasses"),
          w("getSalary() : double", "+", "Public: the payroll screen calls it.", HINT_VIS, "The payroll screen calls it"),
          w("computeBonus() : double", "#", "Protected: a method can be protected too. Manager, a subclass, replaces it with its own version.", HINT_VIS, "Manager, a subclass, overrides it"),
          w("validateTaxId() : boolean", "-", "Private: a helper method only Employee's own methods use. Methods can be private.", "Methods aren't always public. Who calls this one?", "A helper only Employee's own methods call"),
          w("employeeId : String", "~", "Package: the HR classes in the same package read it.", HINT_VIS, "Read by the HR classes in the same package"),
          w("Employee", "none", "That's the class name at the top of the box. Only members get a sign.", HINT_NO_SIGN, "The name at the top of the box"),
          w("promote() : void", "+", "Public: the admin app calls it.", HINT_VIS, "The admin app calls it"),
          w("salary = 52000", "none", "That's one employee's value (an object), not a member: no sign.", HINT_NO_SIGN, "Printed on one employee's payslip"),
        ],
      },
      {
        title: "GameCharacter",
        bins: VIS_BINS_HARD,
        segments: [
          w("health : int", "#", "Protected: the subclasses Warrior and Mage change it in their own attacks.", HINT_VIS, "Warrior and Mage, subclasses, change it"),
          w("takeDamage(n : int) : void", "+", "Public: the Enemy class calls it.", HINT_VIS, "The Enemy class calls it"),
          w("calculateArmor() : int", "-", "Private: used only inside takeDamage().", "Methods aren't always public. Who calls this one?", "Used only inside takeDamage()"),
          w("respawn() : void", "~", "Package: only GameEngine, in the same package, calls it.", HINT_VIS, "Only GameEngine, in the same package, calls it"),
          w("hero1 : GameCharacter", "none", "That's an object (one character), not a member of the class.", HINT_NO_SIGN, "One character the player made"),
          w("nickname : String", "+", "Public: any class may read and change it. Rare for an attribute, but possible.", "Attributes are usually private, but read the note: who may change it?", "Any class may read and change it directly"),
          w("level : int", "-", "Private: it changes only through levelUp().", HINT_VIS, "Changes only through levelUp()"),
          w("Warrior", "none", "A subclass's name, not a member of GameCharacter: no sign.", HINT_NO_SIGN, "A subclass of GameCharacter"),
        ],
      },
    ],
  },

  object: {
    sets: [
      {
        title: "Set C",
        segments: [
          w("Movie", "class", "A kind of thing: the app lists many movies.", HINT_KIND),
          w("Heneral Luna, 2015, 118 minutes", "object", "One specific movie, with real values.", HINT_KIND),
          w("Phone", "class", "A kind of thing: a shop sells many phones.", HINT_KIND),
          w("Leo's phone, serial F2LX09", "object", "One specific phone.", HINT_KIND),
          w("City", "class", "A kind of thing: the map has many cities.", HINT_KIND),
          w("Cebu City", "object", "One specific city.", HINT_KIND),
          w("Recipe", "class", "A kind of thing: the cooking app has many recipes.", HINT_KIND),
          w("Lola's chicken adobo recipe", "object", "One specific recipe.", HINT_KIND),
        ],
      },
    ],
    hard: [
      {
        title: "Few of a kind",
        bins: OBJECT_BINS_HARD,
        segments: [
          w("Planet", "class", "Still a kind, even though only eight exist: each planet is made from it.", "Few of them doesn't mean it's one thing. Is it a kind?"),
          w("Earth", "object", "One specific planet.", HINT_KIND),
          w("Day", "class", "A kind of thing: a calendar has many days.", HINT_KIND),
          w("December 25, 2026", "object", "One specific day.", HINT_KIND),
          w("orbit()", "neither", "An action a planet does: a method, not a thing.", HINT_NEITHER),
          w("Color", "class", "A kind of thing: there are many colors.", HINT_KIND),
          w("orange #FF5733", "object", "One specific color, with a real value.", HINT_KIND),
          w("Country", "class", "A kind of thing: there are many countries.", HINT_KIND),
          w("the Philippines", "object", "One specific country.", HINT_KIND),
          w("population", "neither", "A detail every country has: an attribute, not a thing.", HINT_NEITHER),
        ],
      },
      {
        title: "Look closely",
        bins: OBJECT_BINS_HARD,
        segments: [
          w("Song", "class", "A kind of thing: the app has millions of songs.", HINT_KIND),
          w("the song \"Buwan\"", "object", "One specific song.", HINT_KIND),
          w("Elevator", "class", "A kind of thing: a building may have many.", HINT_KIND),
          w("elevator B in Tower 1", "object", "One specific elevator you could point at.", HINT_KIND),
          w("duration", "neither", "Every song has one: a detail (attribute), not a thing.", HINT_NEITHER),
          w("Semester", "class", "A kind of thing: every school year has semesters.", HINT_KIND),
          w("1st semester, SY 2026–2027", "object", "One specific semester.", HINT_KIND),
          w("Pizza", "class", "A kind of thing: the shop makes many pizzas.", HINT_KIND),
          w("the large Hawaiian in order #4471", "object", "One specific pizza, in one specific order.", HINT_KIND),
          w("deliver()", "neither", "Something the shop does: a method, not a thing.", HINT_NEITHER),
        ],
      },
    ],
  },
};

export const GO1_CONCEPTS = BASE_CONCEPTS.map((concept) => ({
  ...concept,
  check: {
    ...concept.check,
    sets: [...concept.check.sets, ...(MORE_SETS[concept.id]?.sets ?? [])],
    hardSets: MORE_SETS[concept.id]?.hard ?? [],
  },
}));

// Shared helpers (also used by Class Construction), re-exported for the GO1 files.
export { checkItems, setBins, HARD_UNLOCK_STREAK } from "./conceptProgress.js";

export const getGo1Progress = (attempts) => getConceptProgress(attempts, GO1_ACTIVITY_KEY, GO1_CONCEPTS);
export const getGo1Summary = (progress) => getConceptSummary(progress, GO1_CONCEPTS);
