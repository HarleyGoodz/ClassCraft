/*
 * go1Stories.js: the animated lesson of each GO1 concept, told as a short real-world scenario.
 * Purpose: learners see the idea happen instead of reading a block of text.
 * What it does: GO1_STORIES[conceptId] = [{ scenario, steps }, …]: two scenarios per concept,
 * so learners can see the same idea in a different setting. Each step is one short
 * sentence (say) plus a scene, drawn by components/go1/ConceptScenes.jsx:
 *   crowd   many things of one kind appear              form    same blanks, different answers
 *   stamp   a class stamps out objects                   box     a class box, one part highlighted
 *   pairs   before → after rows                          tag     words in a sentence get labelled
 *   call    press a method, only that object changes     ctor    press "new" to create objects
 *   access  try to use an object from outside (visibility)
 * Scenes marked "try" in the step are interactive.
 */

const t = (text, tag, tone) => ({ text, tag, tone });

// First scenario of each concept.
const FIRST = {
  class: {
    scenario: "The school app",
    steps: [
      {
        say: "Your school's app has to keep track of 2,000 students.",
        scene: { type: "crowd", kind: "Student", names: ["Maria", "Leo", "Ana", "Ben", "Carla", "Mia", "Jun", "Rose"], total: "2,000 students" },
      },
      {
        say: "Every student has the same blanks. Only the answers are different.",
        scene: { type: "form", fields: ["name", "studentNo", "yearLevel"], records: [
          ["Maria", "2024-001", "10"], ["Leo", "2024-117", "9"], ["Ana", "2024-342", "11"],
        ] },
      },
      {
        say: "So you describe a student once. That description is a class.",
        scene: { type: "stamp", people: true, name: "Student", attrs: ["- name : String", "- studentNo : String", "- yearLevel : int"], objects: [
          { title: "maria : Student", values: ["\"Maria\"", "\"2024-001\"", "10"] },
          { title: "leo : Student", values: ["\"Leo\"", "\"2024-117\"", "9"] },
        ] },
      },
      {
        say: "To find classes, look for nouns. Then check: does the app keep many of them?",
        scene: { type: "tag", segments: [
          "Every ", t("student", "class", "class"), " has a ", t("name", "detail", "attribute"), ". ",
          t("Maria", "one student", "object"), " uses the ", t("enrollment system", "the system", "not"), ".",
        ] },
      },
    ],
  },

  "class-name": {
    scenario: "Naming the pet clinic's classes",
    steps: [
      {
        say: "The class name sits alone at the top of the box.",
        scene: { type: "box", thing: { look: "paper", title: "Pet record", values: { name: "Bantay", species: "Dog" }, actions: { checkUp: { say: "Check-up done ✓" } } }, name: "Pet", attrs: ["- name : String", "- species : String"], methods: ["+ checkUp() : void"], focus: "name" },
      },
      {
        say: "Make it one noun, singular, in PascalCase.",
        scene: { type: "pairs", pairs: [
          { from: "pets", to: "Pet", note: "singular" },
          { from: "bank account", to: "BankAccount", note: "PascalCase" },
          { from: "medical_record", to: "MedicalRecord", note: "no underscores" },
        ] },
      },
      {
        say: "A class name is never an action word. Ask: what does the app remember each time it happens? Name that.",
        scene: { type: "pairs", pairs: [
          { from: "Enroll", to: "Enrollment", note: "one sign-up, with its date" },
          { from: "enrollStudent", to: "Enrollment", note: "the thing, not the doing" },
          { from: "bookAppointment", to: "Appointment", note: "one visit, with its time" },
          { from: "PlaceOrder", to: "Order", note: "one order, with its items" },
        ] },
      },
      {
        say: "And be specific: say which thing it is.",
        scene: { type: "pairs", pairs: [
          { from: "Data", to: "LibraryMember", note: "specific" },
          { from: "Info", to: "Prescription", note: "specific" },
        ] },
      },
      {
        say: "Quick test: does it fit \"This is a ___\"?",
        scene: { type: "pairs", pairs: [
          { from: "This is a Pets", to: "This is a Pet", note: "reads correctly" },
          { from: "This is a HandlePet", to: "This is a Pet", note: "reads correctly" },
        ] },
      },
    ],
  },

  attributes: {
    scenario: "Paws Clinic's check-in form",
    steps: [
      {
        say: "Every pet that visits fills in the same form.",
        scene: { type: "form", fields: ["name", "species", "weight"], records: [
          ["Bantay", "Dog", "12.5"], ["Muning", "Cat", "4.2"],
        ] },
      },
      {
        say: "The blanks are the attributes. They go in the middle of the box.",
        scene: { type: "box", thing: { look: "paper", title: "Pet record", values: { name: "Bantay", species: "Dog", weight: 12.5 }, units: { weight: " kg" }, actions: { checkUp: { say: "Check-up done ✓" } } }, name: "Pet", attrs: ["- name : String", "- species : String", "- weight : double"], methods: ["+ checkUp() : void"], focus: "attrs" },
      },
      {
        say: "Each one has a type: what kind of value goes in the blank.",
        scene: { type: "pairs", pairs: [
          { from: "- name : String", to: "text", note: "\"Bantay\"" },
          { from: "- age : int", to: "whole number", note: "3" },
          { from: "- weight : double", to: "decimals", note: "12.5" },
          { from: "- isVaccinated : boolean", to: "true / false", note: "true" },
        ], plain: true },
      },
      {
        say: "Careful: not every noun is an attribute.",
        scene: { type: "tag", segments: [
          t("Bantay", "one pet", "object"), " has a ", t("weight", "attribute", "attribute"), " of ",
          t("12.5", "a value", "not"), ". His ", t("owner", "own class", "class"), " has a phone number.",
        ] },
      },
    ],
  },

  methods: {
    scenario: "The bank app",
    steps: [
      {
        say: "Methods are what the app can do with an object. They go at the bottom.",
        scene: { type: "box", thing: { look: "card", title: "Bank account", values: { owner: "Maria", balance: 3000 }, units: { balance: "peso" }, actions: { deposit: { field: "balance", by: 500 }, withdraw: { field: "balance", by: -200 }, getBalance: { read: "balance" } } }, name: "BankAccount", attrs: ["- owner : String", "- balance : double"], methods: ["+ deposit(amount : double) : void", "+ withdraw(amount : double) : boolean", "+ getBalance() : double"], focus: "methods" },
      },
      {
        say: "Try it: press a method. Only that account changes.",
        try: true,
        scene: { type: "call", people: true, thing: { look: "card", title: "Bank account", units: { balance: "peso" } }, objects: [
          { id: "maria", values: { owner: "Maria", balance: 3000 } },
          { id: "leo", values: { owner: "Leo", balance: 500 } },
        ], calls: [
          { object: "maria", call: "deposit(500)", field: "balance", by: 500 },
          { object: "leo", call: "withdraw(200)", field: "balance", by: -200 },
          { object: "maria", call: "withdraw(1000)", field: "balance", by: -1000 },
        ] },
      },
      {
        say: "Write them as + verb(inputs) : what it gives back.",
        scene: { type: "pairs", pairs: [
          { from: "put money in", to: "+ deposit(amount : double) : void", note: "gives nothing back" },
          { from: "check the balance", to: "+ getBalance() : double", note: "gives back a number" },
        ] },
      },
      {
        say: "Only verbs the app does. Real-life actions are left out.",
        scene: { type: "tag", segments: [
          "Customers ", t("deposit", "method", "method"), " money, ", t("walk", "left out", "not"),
          " to the teller and ", t("wait", "left out", "not"), " in line.",
        ] },
      },
    ],
  },

  constructors: {
    scenario: "Enrollment day",
    steps: [
      {
        say: "New students are enrolling. Press the button to create each one.",
        try: true,
        scene: { type: "ctor", people: true, thing: { look: "card", tone: "orange", title: "Student ID" }, name: "Student", noun: "student", plural: "students",
          startsWith: "Every one starts with a name and a number.", fields: ["name", "studentNo"], queue: [
          ["Maria", "2024-001"], ["Leo", "2024-117"], ["Ana", "2024-342"],
        ] },
      },
      {
        say: "That was the constructor: the class's own name, and no return type.",
        scene: { type: "box", thing: { look: "card", tone: "orange", title: "Student ID", values: { name: "Maria", studentNo: "2024-001" }, actions: { promote: { say: "Promoted to the next year ✓" } } }, name: "Student", attrs: ["- name : String", "- studentNo : String"], methods: ["+ Student(name : String, studentNo : String)", "+ promote() : void"], focus: "ctor" },
      },
      {
        say: "It runs once, when the object is made. Other methods run any time after.",
        scene: { type: "pairs", pairs: [
          { from: "new Student(\"Maria\", …)", to: "once, at creation", note: "constructor" },
          { from: "maria.promote()", to: "any time, again and again", note: "method" },
        ], plain: true },
      },
    ],
  },

  visibility: {
    scenario: "The ATM screen",
    steps: [
      {
        say: "Here is what each sign is for in this class.",
        scene: { type: "signs", cls: "BankAccount", rows: [
          { sign: "-", name: "private", example: "- balance : double", who: "Only BankAccount's own methods.",
            use: "Keeps the balance safe. The ATM screen can't write balance = 1000000. It has to call deposit() or withdraw(), which check the amount first." },
          { sign: "+", name: "public", example: "+ deposit(amount : double) : void", who: "Every class in the system.",
            use: "The account's front door. The ATM screen, the teller app and the mobile app all call deposit() to add money." },
          { sign: "#", name: "protected", example: "# owner : String", who: "BankAccount and its child classes, like SavingsAccount.",
            use: "SavingsAccount needs the owner's name for its interest report. The ATM screen still can't use it." },
          { sign: "~", name: "package", example: "~ branchCode : String", who: "Classes in the same package (folder of code), like BankTeller in the bank package.",
            use: "The bank's own classes share the branch code. A shopping app outside the bank package can't use it." },
        ] },
      },
      {
        say: "The ATM screen wants to use an account. Try each line. What is it allowed to do?",
        try: true,
        scene: { type: "access", caller: "ATMScreen", callerLabel: "the ATM screen", object: "account", cls: "BankAccount", start: { balance: 3000 }, item: { kind: "atm", field: "balance", label: "Balance", unit: "peso" },
          members: ["- balance : double", "+ deposit(amount : double) : void", "+ getBalance() : double"],
          tries: [
            { code: "account.balance = 1000000", allowed: false, why: "balance is - private. Only BankAccount itself can touch it." },
            { code: "account.deposit(500)", allowed: true, field: "balance", by: 500, why: "deposit() is + public, so anyone can call it." },
            { code: "account.getBalance()", allowed: true, read: "balance", why: "getBalance() is + public. It gives back the balance." },
          ] },
      },
      {
        say: "# and ~ let some classes in and keep others out. Pick who is calling, then try each line.",
        try: true,
        scene: { type: "access", object: "account", cls: "BankAccount", start: { balance: 3000, owner: "Maria", branchCode: "QC-01" },
          members: ["- balance : double", "# owner : String", "~ branchCode : String", "+ getBalance() : double"],
          callers: [
            { name: "SavingsAccount", note: "a subclass of BankAccount, in the savings package", tries: [
              { code: "this.owner", allowed: true, read: "owner", why: "owner is # protected, and SavingsAccount is a subclass of BankAccount, so it can use it." },
              { code: "this.branchCode", allowed: false, why: "branchCode is ~ package. SavingsAccount sits in another package, and being a subclass doesn't count for ~." },
            ] },
            { name: "BankTeller", note: "in the same bank package, not a subclass", tries: [
              { code: "account.branchCode", allowed: true, read: "branchCode", why: "branchCode is ~ package, and BankTeller is in the same bank package." },
              { code: "account.owner", allowed: false, why: "owner is # protected. BankTeller isn't a subclass of BankAccount, so it can't use it." },
            ] },
            { name: "ATMScreen", note: "in the atm package, not a subclass", tries: [
              { code: "account.owner", allowed: false, why: "owner is # protected, and ATMScreen isn't a subclass of BankAccount." },
              { code: "account.branchCode", allowed: false, why: "branchCode is ~ package, and ATMScreen is in another package." },
              { code: "account.getBalance()", allowed: true, read: "balance", why: "getBalance() is + public: every class can call it." },
            ] },
          ] },
      },
      {
        say: "The symbol at the start of each line decides who can use it.",
        scene: { type: "box", thing: { look: "card", title: "Bank account", values: { balance: 3000, owner: "Maria", branchCode: "QC-01" }, units: { balance: "peso" }, actions: { deposit: { field: "balance", by: 500 }, getBalance: { read: "balance" } } }, name: "BankAccount", attrs: ["- balance : double", "# owner : String", "~ branchCode : String"], methods: ["+ deposit(amount : double) : void", "+ getBalance() : double"], focus: "visibility" },
      },
      {
        say: "There are four kinds. Click each line in the class and see who can use it. Come back here any time.",
        scene: { type: "vismap", cls: "BankAccount", pkg: "BankTeller", pkgName: "bank", sub: "SavingsAccount", other: "ATMScreen", kinds: [
          { sign: "-", example: "- balance : double", who: "Only BankAccount", use: "Most attributes", why: "balance changes only through deposit() and withdraw()." },
          { sign: "+", example: "+ deposit(amount : double) : void", who: "Every class", use: "Methods other classes call", why: "The ATM, the teller, anyone can call deposit()." },
          { sign: "#", example: "# owner : String", who: "BankAccount and its subclasses", use: "Details subclasses build on", why: "SavingsAccount can use owner. ATMScreen can't." },
          { sign: "~", example: "~ branchCode : String", who: "Classes in the same package (folder of code)", use: "Details shared inside one package", why: "BankTeller can use branchCode. ATMScreen can't." },
        ] },
      },
    ],
  },

  "noun-vs-verb": {
    scenario: "The hotel app",
    steps: [
      {
        say: "Nouns → classes, verbs → methods. Mostly. Watch the hotel app.",
        scene: { type: "tag", segments: [
          "A ", t("guest", "class", "class"), " ", t("reserves", "class!", "class"), " a ", t("room", "class", "class"),
          " in the ", t("hotel app", "left out", "not"), ", then ", t("walks", "left out", "not"), " to the desk.",
        ] },
      },
      {
        say: "Watch the front desk. Each time a guest reserves, the app writes it down.",
        scene: { type: "skit", desk: "Front desk", staff: "Ms. Reyes", record: "Reservation", fields: ["guest", "room", "date"],
          visits: [
            { who: "Carlo", say: "Room 204 for Friday, please!", values: ["\"Carlo\"", "204", "\"Fri\""] },
            { who: "Liza", say: "Can I reserve a room for Sunday?", values: ["\"Liza\"", "310", "\"Sun\""] },
          ],
          note: "Many reservations, each with its own guest, room and date. That makes Reservation a class." },
      },
      {
        say: "A verb becomes a class when the app must remember each time it happens.",
        scene: { type: "pairs", pairs: [
          { from: "reserve", to: "Reservation", note: "date, room, guest" },
          { from: "pay", to: "Payment", note: "amount, time" },
        ] },
      },
      {
        say: "And a noun may be just a detail, or the system itself.",
        scene: { type: "pairs", pairs: [
          { from: "total price", to: "- totalPrice : double", note: "attribute" },
          { from: "hotel app", to: "left out", note: "the system" },
        ] },
      },
    ],
  },

  object: {
    scenario: "Iron Gym",
    steps: [
      {
        say: "Ana joins Iron Gym. The app now keeps her as an object: one real member, built from the Member class.",
        scene: { type: "anatomy", cls: "Member", object: "ana",
          attrs: [["name", "String"], ["expires", "String"], ["visits", "int"]],
          values: ["\"Ana\"", "\"2027-01\"", "4"],
          valuesText: "Ana's own data, written into the class's blanks. When Ben joins, his object gets the same blanks with his own values.",
          real: { kind: "person", caption: "Ana, at the gym" } },
      },
      {
        say: "Try it: call a method on one member. The other one doesn't change.",
        try: true,
        scene: { type: "call", people: true, thing: { look: "card", tone: "green", title: "Gym card" }, objects: [
          { id: "ana", values: { name: "Ana", visits: 4 } },
          { id: "ben", values: { name: "Ben", visits: 20 } },
        ], calls: [
          { object: "ana", call: "checkIn()", field: "visits", by: 1 },
          { object: "ben", call: "checkIn()", field: "visits", by: 1 },
        ] },
      },
      {
        say: "Class, object, value: three different things.",
        scene: { type: "tag", segments: [
          t("Member", "class", "class"), "  →  ", t("ana", "object", "object"), "  →  ", t("\"Ana\"", "value", "not"),
        ] },
      },
    ],
  },
};

// Second scenario of each concept: same idea, different setting.
const SECOND = {
  class: {
    scenario: "The library app",
    steps: [
      {
        say: "The town library's app has to keep track of 5,000 books.",
        scene: { type: "crowd", kind: "Book", names: ["Noli", "Dekada '70", "Ibong Adarna", "Florante", "Hobbit", "Dune", "Matilda", "Coraline"], glyph: "book",
          total: "5,000 books" },
      },
      {
        say: "Every book is described the same way. Only the details differ.",
        scene: { type: "form", fields: ["title", "author", "isbn"], records: [
          ["Noli Me Tangere", "Rizal", "978-971-1"], ["Dune", "Herbert", "978-044-1"], ["Matilda", "Dahl", "978-014-2"],
        ] },
      },
      {
        say: "Write that description once: the Book class. Each real book is made from it.",
        scene: { type: "stamp", name: "Book", attrs: ["- title : String", "- author : String", "- isbn : String"], objects: [
          { title: "noli : Book", values: ["\"Noli Me Tangere\"", "\"Rizal\"", "\"978-971-1\""] },
          { title: "dune : Book", values: ["\"Dune\"", "\"Herbert\"", "\"978-044-1\""] },
        ] },
      },
      {
        say: "Nouns are candidates. Keep the ones the app stores many of.",
        scene: { type: "tag", segments: [
          "Each ", t("book", "class", "class"), " has a ", t("title", "detail", "attribute"), ". ",
          t("Dune", "one book", "object"), " is lent through the ", t("library app", "the system", "not"), ".",
        ] },
      },
    ],
  },

  "class-name": {
    scenario: "Naming the food delivery app's classes",
    steps: [
      {
        say: "The name is the first thing anyone reads in the box.",
        scene: { type: "box", thing: { look: "paper", title: "Order slip", values: { total: 450, address: "12 Rizal St." }, units: { total: "peso" }, actions: { cancel: { say: "Order cancelled" } } }, name: "Order", attrs: ["- total : double", "- address : String"], methods: ["+ cancel() : void"], focus: "name" },
      },
      {
        say: "One noun, singular, every word capitalised, no spaces.",
        scene: { type: "pairs", pairs: [
          { from: "riders", to: "Rider", note: "singular" },
          { from: "menu item", to: "MenuItem", note: "PascalCase" },
          { from: "payment_method", to: "PaymentMethod", note: "no underscores" },
        ] },
      },
      {
        say: "Never an action word. Turn the action into the thing the app remembers each time it happens.",
        scene: { type: "pairs", pairs: [
          { from: "deliver", to: "Delivery", note: "one trip, with its rider" },
          { from: "DeliverFood", to: "Delivery", note: "the thing, not the doing" },
          { from: "pay", to: "Payment", note: "one payment, with its amount" },
          { from: "rateRider", to: "Rating", note: "one rating, with its stars" },
        ] },
      },
      {
        say: "And avoid vague names: say exactly who or what it is.",
        scene: { type: "pairs", pairs: [
          { from: "Info", to: "Customer", note: "specific" },
          { from: "Data", to: "MenuItem", note: "specific" },
        ] },
      },
      {
        say: "Say it out loud: \"This is a ___\".",
        scene: { type: "pairs", pairs: [
          { from: "This is a Riders", to: "This is a Rider", note: "reads correctly" },
          { from: "This is a ProcessOrder", to: "This is an Order", note: "reads correctly" },
        ] },
      },
    ],
  },

  attributes: {
    scenario: "The car rental counter",
    steps: [
      {
        say: "Every car in the rental lot has the same card filled in.",
        scene: { type: "form", fields: ["plateNo", "model", "dailyRate"], records: [
          ["ABC 1234", "Vios", "1500"], ["NBC 5678", "Innova", "2500"],
        ] },
      },
      {
        say: "Those blanks become the attributes, in the middle of the box.",
        scene: { type: "box", thing: { look: "paper", title: "Rental car", values: { plateNo: "ABC 1234", model: "Vios", dailyRate: 1500 }, units: { dailyRate: "peso" }, actions: { rent: { say: "rent(3) gives back ₱4,500" } } }, name: "Car", attrs: ["- plateNo : String", "- model : String", "- dailyRate : double"], methods: ["+ rent(days : int) : double"], focus: "attrs" },
      },
      {
        say: "The type says what kind of value fits in each blank.",
        scene: { type: "pairs", pairs: [
          { from: "- plateNo : String", to: "text", note: "\"ABC 1234\"" },
          { from: "- seats : int", to: "whole number", note: "7" },
          { from: "- dailyRate : double", to: "decimals", note: "1500.0" },
          { from: "- isAvailable : boolean", to: "true / false", note: "false" },
        ], plain: true },
      },
      {
        say: "Watch out: some nouns are values, objects or classes of their own.",
        scene: { type: "tag", segments: [
          "The ", t("Vios", "one car", "object"), " has a ", t("dailyRate", "attribute", "attribute"), " of ",
          t("1500", "a value", "not"), ". Its ", t("renter", "own class", "class"), " has a license number.",
        ] },
      },
    ],
  },

  methods: {
    scenario: "The music app",
    steps: [
      {
        say: "A playlist can be changed and asked about. Those actions are its methods.",
        scene: { type: "box", thing: { look: "phone", title: "Playlist", values: { name: "Workout", songCount: 12 }, units: { songCount: " songs" }, labels: { songCount: "Songs" }, actions: { addSong: { field: "songCount", by: 1 }, removeSong: { field: "songCount", by: -1 }, getDuration: { say: (v) => `Gives back ${v.songCount * 4} min` } } }, name: "Playlist", attrs: ["- name : String", "- songCount : int"], methods: ["+ addSong(song : Song) : void", "+ removeSong(song : Song) : void", "+ getDuration() : int"], focus: "methods" },
      },
      {
        say: "Try it: press a method. Only that playlist changes.",
        try: true,
        scene: { type: "call", thing: { look: "phone", title: "Playlist", units: { songCount: " songs" }, labels: { songCount: "Songs" } }, objects: [
          { id: "workout", values: { name: "Workout", songCount: 12 } },
          { id: "chill", values: { name: "Chill", songCount: 30 } },
        ], calls: [
          { object: "workout", call: "addSong(run)", field: "songCount", by: 1 },
          { object: "chill", call: "removeSong(rain)", field: "songCount", by: -1 },
          { object: "workout", call: "addSong(jump)", field: "songCount", by: 1 },
        ] },
      },
      {
        say: "Each one is + verb(inputs) : what it gives back.",
        scene: { type: "pairs", pairs: [
          { from: "add a song", to: "+ addSong(song : Song) : void", note: "gives nothing back" },
          { from: "how long is it?", to: "+ getDuration() : int", note: "gives back minutes" },
        ] },
      },
      {
        say: "Only what the app does. What people do in real life stays out.",
        scene: { type: "tag", segments: [
          "Listeners ", t("shuffle", "method", "method"), " the playlist, ", t("dance", "left out", "not"),
          " and ", t("sing", "left out", "not"), " along.",
        ] },
      },
    ],
  },

  constructors: {
    scenario: "Opening bank accounts",
    steps: [
      {
        say: "Customers are opening accounts today. Press the button to create each one.",
        try: true,
        scene: { type: "ctor", people: true, thing: { look: "card", title: "Bank account" }, name: "BankAccount", noun: "bank account", plural: "accounts",
          startsWith: "Every one starts with an owner and an account number.", fields: ["owner", "accountNo"], queue: [
            ["Maria", "0001"], ["Leo", "0002"], ["Ana", "0003"],
          ] },
      },
      {
        say: "The constructor has the class's own name and no return type.",
        scene: { type: "box", thing: { look: "card", title: "Bank account", values: { owner: "Maria", accountNo: "0001" }, actions: { deposit: { say: "₱500 deposited" } } }, name: "BankAccount", attrs: ["- owner : String", "- accountNo : String"], methods: ["+ BankAccount(owner : String, accountNo : String)", "+ deposit(amount : double) : void"], focus: "ctor" },
      },
      {
        say: "It runs once, at opening. Other methods run whenever they're needed.",
        scene: { type: "pairs", pairs: [
          { from: "new BankAccount(\"Maria\", …)", to: "once, when opened", note: "constructor" },
          { from: "maria.deposit(500)", to: "any time, again and again", note: "method" },
        ], plain: true },
      },
    ],
  },

  visibility: {
    scenario: "The report card",
    steps: [
      {
        say: "Here is what each sign is for in this class.",
        scene: { type: "signs", cls: "Student", rows: [
          { sign: "-", name: "private", example: "- grade : int", who: "Only Student's own methods.",
            use: "Keeps the grade honest. The report card can't write grade = 100. A bonus goes through addBonus(), which checks the points first." },
          { sign: "+", name: "public", example: "+ getGrade() : int", who: "Every class in the system.",
            use: "The report card and the parent app both call getGrade() to show the grade." },
          { sign: "#", name: "protected", example: "# name : String", who: "Student and its child classes, like HonorStudent.",
            use: "HonorStudent uses name to print the dean's list. The parent app still can't use it directly." },
          { sign: "~", name: "package", example: "~ section : String", who: "Classes in the same package (folder of code), like GradeBook in the school package.",
            use: "GradeBook groups students by section. An app outside the school package can't use it." },
        ] },
      },
      {
        say: "The report card reads a student's grade. Try each line. What is it allowed to do?",
        try: true,
        scene: { type: "access", caller: "ReportCard", callerLabel: "the report card", object: "ana", cls: "Student", start: { grade: 85 }, item: { kind: "card", field: "grade", label: "Grade", owner: "Ana" },
          members: ["- grade : int", "+ addBonus(points : int) : void", "+ getGrade() : int"],
          tries: [
            { code: "ana.grade = 100", allowed: false, why: "grade is - private. Only Student itself can change it." },
            { code: "ana.addBonus(5)", allowed: true, field: "grade", by: 5, why: "addBonus() is + public, and it decides how the grade changes." },
            { code: "ana.getGrade()", allowed: true, read: "grade", why: "getGrade() is + public. It gives back the grade." },
          ] },
      },
      {
        say: "# and ~ let some classes in and keep others out. Pick who is calling, then try each line.",
        try: true,
        scene: { type: "access", object: "ana", cls: "Student", start: { grade: 85, name: "Ana", section: "St. Jude" },
          members: ["- grade : int", "# name : String", "~ section : String", "+ getGrade() : int"],
          callers: [
            { name: "HonorStudent", note: "a subclass of Student, in the honors package", tries: [
              { code: "this.name", allowed: true, read: "name", why: "name is # protected, and HonorStudent is a subclass of Student, so it can use it." },
              { code: "this.section", allowed: false, why: "section is ~ package. HonorStudent sits in another package, and being a subclass doesn't count for ~." },
            ] },
            { name: "GradeBook", note: "in the same school package, not a subclass", tries: [
              { code: "ana.section", allowed: true, read: "section", why: "section is ~ package, and GradeBook is in the same school package." },
              { code: "ana.name", allowed: false, why: "name is # protected. GradeBook isn't a subclass of Student, so it can't use it." },
            ] },
            { name: "ParentApp", note: "in the parent package, not a subclass", tries: [
              { code: "ana.name", allowed: false, why: "name is # protected, and ParentApp isn't a subclass of Student." },
              { code: "ana.section", allowed: false, why: "section is ~ package, and ParentApp is in another package." },
              { code: "ana.getGrade()", allowed: true, read: "grade", why: "getGrade() is + public: every class can call it." },
            ] },
          ] },
      },
      {
        say: "Each member's first symbol says who may use it.",
        scene: { type: "box", thing: { look: "paper", title: "Report card", values: { grade: 85, name: "Ana", section: "St. Jude" }, actions: { addBonus: { field: "grade", by: 5 }, getGrade: { read: "grade" } } }, name: "Student", attrs: ["- grade : int", "# name : String", "~ section : String"], methods: ["+ addBonus(points : int) : void", "+ getGrade() : int"], focus: "visibility" },
      },
      {
        say: "Four symbols, from most closed to most open. Click each line in the class and see who can use it.",
        scene: { type: "vismap", cls: "Student", pkg: "GradeBook", pkgName: "school", sub: "HonorStudent", other: "ParentApp", kinds: [
          { sign: "-", example: "- grade : int", who: "Only Student", use: "Data to protect, like a grade", why: "grade changes only through addBonus()." },
          { sign: "~", example: "~ section : String", who: "Classes in the same package (folder of code)", use: "Details shared inside one package", why: "GradeBook can use section. ParentApp can't." },
          { sign: "#", example: "# name : String", who: "Student and its subclasses", use: "Details subclasses build on", why: "HonorStudent can use name. Outside classes can't." },
          { sign: "+", example: "+ getGrade() : int", who: "Every class", use: "Methods other classes call", why: "ParentApp can call getGrade() to read the grade." },
        ] },
      },
    ],
  },

  "noun-vs-verb": {
    scenario: "The clinic appointment app",
    steps: [
      {
        say: "Grammar is a hint, not a rule. Look at this sentence.",
        scene: { type: "tag", segments: [
          "A ", t("patient", "class", "class"), " ", t("books", "class!", "class"), " a ", t("doctor", "class", "class"),
          " in the ", t("clinic app", "left out", "not"), ", then ", t("waits", "left out", "not"), " in the lobby.",
        ] },
      },
      {
        say: "At the clinic, every booking is remembered: who, which doctor, and when.",
        scene: { type: "skit", desk: "Clinic desk", staff: "Nurse Joy", record: "Appointment", fields: ["patient", "doctor", "time"],
          visits: [
            { who: "Mang Tonyo", say: "I'd like to see Dr. Cruz tomorrow.", values: ["\"Tonyo\"", "\"Dr. Cruz\"", "\"9:00\""] },
            { who: "Bea", say: "Book me with Dr. Lim, please!", values: ["\"Bea\"", "\"Dr. Lim\"", "\"2:30\""] },
          ],
          note: "An appointment stores data: the patient, the doctor, the time. Many of them. That is why Appointment is a class." },
      },
      {
        say: "If the app must remember each time the action happens, the verb becomes a class.",
        scene: { type: "pairs", pairs: [
          { from: "book", to: "Appointment", note: "date, time, doctor" },
          { from: "prescribe", to: "Prescription", note: "medicine, dose" },
        ] },
      },
      {
        say: "And a noun can be just a detail, or the app itself.",
        scene: { type: "pairs", pairs: [
          { from: "consultation fee", to: "- fee : double", note: "attribute" },
          { from: "clinic app", to: "left out", note: "the system" },
        ] },
      },
    ],
  },

  object: {
    scenario: "The coffee shop",
    steps: [
      {
        say: "Someone orders a large latte. The app keeps that order as an object: one real order, built from the Order class.",
        scene: { type: "anatomy", cls: "Order", object: "order1",
          attrs: [["drink", "String"], ["size", "String"], ["shots", "int"]],
          values: ["\"Latte\"", "\"Large\"", "2"],
          valuesText: "This order's own data, written into the class's blanks. The next cup ordered gets its own object, with the same blanks and its own values.",
          real: { kind: "cup", caption: "the latte on the counter" } },
      },
      {
        say: "Try it: add a shot to one order. The other cup stays the same.",
        try: true,
        scene: { type: "call", thing: { look: "paper", title: "Order", units: { shots: " shots" } }, objects: [
          { id: "order1", values: { drink: "Latte", shots: 2 } },
          { id: "order2", values: { drink: "Mocha", shots: 1 } },
        ], calls: [
          { object: "order1", call: "addShot()", field: "shots", by: 1 },
          { object: "order2", call: "addShot()", field: "shots", by: 1 },
        ] },
      },
      {
        say: "Class, object, value: keep them apart.",
        scene: { type: "tag", segments: [
          t("Order", "class", "class"), "  →  ", t("order1", "object", "object"), "  →  ", t("\"Latte\"", "value", "not"),
        ] },
      },
    ],
  },
};

export const GO1_STORIES = Object.fromEntries(Object.keys(FIRST).map((id) => [id, [FIRST[id], SECOND[id]]]));
