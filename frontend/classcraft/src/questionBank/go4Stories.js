/*
 * go4Stories.js: the animated scenarios of The Four OOP Pillars concepts (GO4).
 * Purpose: like go1Stories.js, each pillar is shown as a short real-world scenario, in UML,
 * before its check.
 * What it does: GO4_STORIES[conceptId] = [{ scenario, steps }, …], two scenarios per concept.
 * It reuses the shared scenes (access, box, pairs, tag, diagram) and adds one of its own
 * (components/go1/ConceptScenes.jsx):
 *   dispatch: run one call on every object; each subclass answers its own way.
 */

const t = (text, tag, tone) => ({ text, tag, tone });
// A class box in a diagram scene, by centre, with the lines it shows.
const C = (name, x, y, attrs) => ({ id: name, name, x, y, attrs });
const up = (child, parent) => ({ a: child, b: parent, type: "inheritance", end: "b" });

export const GO4_STORIES = {
  encapsulation: [
    {
      scenario: "The open balance",
      steps: [
        {
          say: "Read each sentence and find the words that decide who may touch it.",
          scene: { type: "clue", rows: [
            { text: ["The balance. ", { clue: "Other classes must not change it directly." }], result: "- balance : double", tone: "private", verdict: "private", because: "other classes must not change it directly" },
            { text: ["The ATM screen ", { clue: "withdraws" }, " money from the account."], result: "+ withdraw(amount : double) : void", tone: "public", verdict: "public", because: "another class, the ATM screen, calls it" },
          ] },
        },
        {
          say: "Here the balance is + public. Any class can write anything into it. Try it.",
          try: true,
          scene: { type: "access", caller: "ATMScreen", callerLabel: "the ATM screen", object: "account", cls: "BankAccount", start: { balance: 3000 }, item: { kind: "atm", field: "balance", label: "Balance", unit: "peso" },
            members: ["+ balance : double", "+ withdraw(amount : double) : void"],
            tries: [
              { code: "account.balance -= 5000", allowed: true, field: "balance", by: -5000, why: "It took ₱5,000 straight out of balance. Nothing checked there was enough, so the balance went below zero." },
              { code: "account.withdraw(500)", allowed: true, field: "balance", by: -500, why: "withdraw() works, but nobody has to use it." },
            ] },
        },
        {
          say: "Seal it: make the data - private, and keep the method + public. Try again.",
          try: true,
          scene: { type: "access", caller: "ATMScreen", callerLabel: "the ATM screen", object: "account", cls: "BankAccount", start: { balance: 3000 }, item: { kind: "atm", field: "balance", label: "Balance", unit: "peso" },
            members: ["- balance : double", "+ withdraw(amount : double) : void", "+ getBalance() : double"],
            tries: [
              { code: "account.balance -= 5000", allowed: false, why: "balance is - private now. No other class can change it." },
              { code: "account.withdraw(500)", allowed: true, field: "balance", by: -500, floor: 0, refuse: "withdraw() checked first: there isn't enough left, so nothing was taken.", why: "withdraw() checks there's enough, then takes it out." },
              { code: "account.getBalance()", allowed: true, read: "balance", why: "Others still read it, through a method." },
            ] },
        },
        {
          say: "That's encapsulation, in two moves.",
          scene: { type: "pairs", pairs: [
            { from: "+ balance : double", to: "- balance : double", note: "hide the data" },
            { from: "(anyone writes it)", to: "+ withdraw(amount : double) : void", note: "offer a method that guards it" },
          ] },
        },
      ],
    },
    {
      scenario: "The thermostat",
      steps: [
        {
          say: "Read each sentence and find the words that decide who may touch it.",
          scene: { type: "clue", rows: [
            { text: ["The temperature must stay between 16 and 30, ", { clue: "so nobody sets it directly" }, "."], result: "- temperature : double", tone: "private", verdict: "private", because: "nobody may set it directly" },
            { text: ["Whether it's on ", { clue: "changes only through turnOn() and turnOff()" }, "."], result: "- isOn : boolean", tone: "private", verdict: "private", because: "only its own methods change it" },
            { text: ["The ", { clue: "wall panel sets" }, " the temperature."], result: "+ setTemperature(value : double) : void", tone: "public", verdict: "public", because: "another class, the wall panel, calls it" },
          ] },
        },
        {
          say: "In the class box: data -, methods +.",
          scene: { type: "box", thing: { look: "panel", title: "Thermostat", values: { temperature: 24, isOn: true }, units: { temperature: "°C" }, labels: { isOn: "On" }, actions: { setTemperature: { field: "temperature", to: 22 }, getTemperature: { read: "temperature" } } }, name: "Thermostat", attrs: ["- temperature : double", "- isOn : boolean"], methods: ["+ setTemperature(value : double) : void", "+ getTemperature() : double"], focus: "visibility" },
        },
        {
          say: "Now the wall panel has to go through the guard. Try each line.",
          try: true,
          scene: { type: "access", caller: "WallPanel", callerLabel: "the wall panel", object: "thermo", cls: "Thermostat", start: { temperature: 24 }, item: { kind: "panel", field: "temperature", label: "Room", unit: "°C" },
            members: ["- temperature : double", "+ setTemperature(value : double) : void", "+ getTemperature() : double"],
            tries: [
              { code: "thermo.temperature = 99", allowed: false, why: "temperature is - private: no 99 degrees." },
              { code: "thermo.setTemperature(22)", allowed: true, field: "temperature", to: 22, why: "22 is between 16 and 30, so setTemperature() accepts it." },
              { code: "thermo.getTemperature()", allowed: true, read: "temperature", why: "Reading goes through the method." },
            ] },
        },
        {
          say: "That's encapsulation for the thermostat.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "temperature, isOn", to: "- private", note: "nobody sets them directly" },
            { from: "setTemperature(), getTemperature()", to: "+ public", note: "the panel and the app use them" },
          ] },
        },
      ],
    },
  ],

  abstraction: [
    {
      scenario: "One student, two apps",
      steps: [
        {
          say: "A real student has endless details. Read what the enrollment system does with each.",
          scene: { type: "clue", rows: [
            { text: ["The enrollment system ", { clue: "enrolls each student by their ID" }, "."], result: "- studentId : String", tone: "attribute", verdict: "kept", because: "the system uses it to enroll" },
            { text: ["It ", { clue: "checks the year level" }, " for each subject."], result: "- yearLevel : int", tone: "attribute", verdict: "kept", because: "the system checks it" },
            { text: ["Every student also has a shoe size and a favorite song, but ", { clue: "the system never uses them" }, "."], result: "shoe size, favorite song", tone: "not", verdict: "left out", because: "the system never uses them" },
          ] },
        },
        {
          say: "The enrollment app keeps only what it uses.",
          scene: { type: "box", thing: { look: "card", tone: "orange", title: "Student ID", values: { studentId: "2024-001", yearLevel: 2 }, labels: { studentId: "Student ID" }, actions: { enroll: { say: "Enrolled in IT 101 ✓" } } }, name: "Student", attrs: ["- studentId : String", "- yearLevel : int"], methods: ["+ enroll(subjectCode : String) : void"], focus: "attrs" },
        },
        {
          say: "The canteen app models the same student differently: only the load balance matters there.",
          scene: { type: "box", thing: { look: "card", tone: "green", title: "School wallet", values: { loadBalance: 500 }, units: { loadBalance: "peso" }, labels: { loadBalance: "Load" }, actions: { buy: { field: "loadBalance", by: -50 } } }, name: "Student", attrs: ["- loadBalance : double"], methods: ["+ buy(price : double) : void"], focus: "attrs" },
        },
        {
          say: "Abstraction: same real thing, a different class for each system.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "enrollment", to: "studentId, yearLevel, enroll()" },
            { from: "canteen", to: "loadBalance, buy()" },
            { from: "neither", to: "shoe size, favorite song" },
          ] },
        },
      ],
    },
    {
      scenario: "Mall parking",
      steps: [
        {
          say: "What does a parking system need to know about a car? Read what it does with each detail.",
          scene: { type: "clue", rows: [
            { text: ["The parking system ", { clue: "records the plate number and the time in" }, "."], result: "- plateNumber : String, - timeIn : String", tone: "attribute", verdict: "kept", because: "the system records them" },
            { text: ["It ", { clue: "computes the fee" }, " when the car leaves."], result: "+ computeFee() : double", tone: "method", verdict: "kept", because: "the system does it" },
            { text: ["The car's color and engine ", { clue: "never matter for parking" }, "."], result: "color, engine", tone: "not", verdict: "left out", because: "they never matter for parking" },
          ] },
        },
        {
          say: "Three lines are enough for this system. Select one to read it.",
          scene: { type: "box", thing: { look: "paper", title: "Parking ticket", values: { plateNumber: "ABC 1234", timeIn: "8:00 AM" }, actions: { computeFee: { say: "Gives back ₱60" } } }, name: "Car", attrs: ["- plateNumber : String", "- timeIn : String"], methods: ["+ computeFee() : double"] },
        },
        {
          say: "A repair shop models the same car differently: there, the engine matters.",
          scene: { type: "box", thing: { look: "paper", title: "Repair order", values: { engineSize: "1.5 L", mileage: "42,000 km" }, labels: { engineSize: "Engine", mileage: "Mileage" }, actions: { scheduleService: { say: "Booked for Monday ✓" } } }, name: "Car", attrs: ["- engineSize : double", "- mileage : int"], methods: ["+ scheduleService() : void"], focus: "attrs" },
        },
        {
          say: "A repair shop would keep the engine instead. The system decides what the class holds.",
          scene: { type: "pairs", pairs: [
            { from: "parking", to: "- plateNumber : String", note: "kept" },
            { from: "parking", to: "- engineSize : double", note: "left out" },
            { from: "repair shop", to: "- engineSize : double", note: "kept" },
          ] },
        },
      ],
    },
  ],

  "inheritance-pillar": [
    {
      scenario: "Repeated lines",
      steps: [
        {
          say: "Car and Truck repeat two lines. Find them.",
          scene: { type: "diagram", w: 400, h: 110,
            classes: [C("Car", 85, 55, ["- plateNumber : String", "- speed : int", "- seats : int"]), C("Truck", 300, 55, ["- plateNumber : String", "- speed : int", "- cargoWeight : double"])],
            links: [], note: "plateNumber and speed are written twice." },
        },
        {
          say: "Move the shared lines up to a parent, once. The triangle points to it. Select a line to read it.",
          scene: { type: "diagram", w: 400, h: 220,
            classes: [C("Vehicle", 192, 45, ["- plateNumber : String", "- speed : int"]), C("Car", 85, 175, ["- seats : int"]), C("Truck", 300, 175, ["- cargoWeight : double"])],
            links: [up("Car", "Vehicle"), up("Truck", "Vehicle")] },
        },
        {
          say: "Each subclass still has everything: what it inherits, plus its own.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "Car", to: "plateNumber, speed + seats" },
            { from: "Truck", to: "plateNumber, speed + cargoWeight" },
          ] },
        },
      ],
    },
    {
      scenario: "People at school",
      steps: [
        {
          say: "Teachers and students: which details do both have?",
          scene: { type: "tag", segments: [
            "Both have a ", t("name", "shared", "class"), " and a ", t("birthday", "shared", "class"), ". Only teachers have an ",
            t("employee ID", "Teacher", "attribute"), "; only students have a ", t("year level", "Student", "method"), ".",
          ] },
        },
        {
          say: "Shared lines go up to Person. Select a line to read it.",
          scene: { type: "diagram", w: 400, h: 220,
            classes: [C("Person", 192, 45, ["- name : String", "- birthday : String"]), C("Teacher", 85, 175, ["- employeeId : String"]), C("Student", 300, 175, ["- yearLevel : int"])],
            links: [up("Teacher", "Person"), up("Student", "Person")] },
        },
        {
          say: "Change a shared line once, in Person, and both subclasses get it.",
          scene: { type: "pairs", pairs: [
            { from: "+ getAge() : int in Person", to: "Teacher and Student both have it", note: "written once" },
          ] },
        },
      ],
    },
  ],

  polymorphism: [
    {
      scenario: "Shapes",
      steps: [
        {
          say: "Every Shape has area(). Each subclass repeats that exact line and computes it its own way: an override.",
          scene: { type: "diagram", w: 400, h: 220,
            classes: [C("Shape", 192, 45, ["+ area() : double"]), C("Circle", 85, 175, ["- radius : double", "+ area() : double"]), C("Square", 300, 175, ["- side : double", "+ area() : double"])],
            links: [up("Circle", "Shape"), up("Square", "Shape")] },
        },
        {
          say: "Call area() on every shape. Who answers, and how?",
          try: true,
          scene: { type: "dispatch", parent: "Shape", call: "area()", objects: [
            { name: "c", cls: "Circle", answer: "3.14 × 2 × 2 = 12.56" },
            { name: "s", cls: "Square", answer: "3 × 3 = 9" },
            { name: "t", cls: "Triangle", answer: "½ × 4 × 3 = 6" },
          ] },
        },
        {
          say: "Only the very same line overrides. A new name is just a new method.",
          scene: { type: "pairs", pairs: [
            { from: "+ area() : double", to: "override", note: "same name, inputs and type" },
            { from: "+ circleArea() : double", to: "a new method", note: "area() never reaches it" },
          ] },
        },
      ],
    },
    {
      scenario: "Checkout",
      steps: [
        {
          say: "The checkout only knows Payment. Each kind of payment overrides pay().",
          scene: { type: "diagram", w: 440, h: 220,
            classes: [C("Payment", 220, 45, ["+ pay(amount : double) : boolean"]), C("CardPayment", 100, 175, ["+ pay(amount : double) : boolean"]), C("CashPayment", 340, 175, ["+ pay(amount : double) : boolean"])],
            links: [up("CardPayment", "Payment"), up("CashPayment", "Payment")] },
        },
        {
          say: "The checkout runs one line for every payment. Try it.",
          try: true,
          scene: { type: "dispatch", parent: "Payment", call: "pay(250)", objects: [
            { name: "card", cls: "CardPayment", answer: "charged to the card" },
            { name: "cash", cls: "CashPayment", answer: "change: ₱50" },
            { name: "wallet", cls: "EWalletPayment", answer: "sent from the e-wallet" },
          ] },
        },
        {
          say: "A new payment kind? Add a subclass that overrides pay(). The checkout doesn't change.",
          scene: { type: "pairs", pairs: [
            { from: "+ QrPayment", to: "+ pay(amount : double) : boolean", note: "works with the same checkout" },
          ] },
        },
      ],
    },
  ],

  "spot-pillars": [
    {
      scenario: "One diagram, four pillars",
      steps: [
        {
          say: "Read the bank's story: the words in each sentence tell you the pillar.",
          scene: { type: "clue", rows: [
            { text: ["The balance is hidden: ", { clue: "only deposit() may change it" }, "."], result: "- balance, + deposit()", tone: "private", verdict: "encapsulation", because: "the data is hidden behind a guarding method" },
            { text: ["The bank ", { clue: "never records the teller's mood" }, "."], result: "no tellerMood", tone: "attribute", verdict: "abstraction", because: "it keeps only what the bank needs" },
            { text: ["A savings account ", { clue: "is an" }, " account."], result: "Savings ——▷ Account", tone: "class", verdict: "inheritance", because: "Savings gets every Account line" },
            { text: ["Each account ", { clue: "adds interest its own way" }, "."], result: "addInterest() in each", tone: "method", verdict: "polymorphism", because: "one call is answered its own way" },
          ] },
        },
        {
          say: "Now find all four in the diagram. Select a line to read it.",
          scene: { type: "diagram", w: 400, h: 230,
            classes: [C("Account", 192, 50, ["- balance : double", "+ deposit(amount : double) : void", "+ addInterest() : void"]), C("Savings", 85, 185, ["+ addInterest() : void"]), C("TimeDeposit", 300, 185, ["+ addInterest() : void"])],
            links: [up("Savings", "Account"), up("TimeDeposit", "Account")] },
        },
      ],
    },
    {
      scenario: "Game characters",
      steps: [
        {
          say: "Read the game's story: the words in each sentence tell you the pillar.",
          scene: { type: "clue", rows: [
            { text: ["Every character's health ", { clue: "is hidden and changes only through takeDamage()" }, "."], result: "- health, + takeDamage()", tone: "private", verdict: "encapsulation", because: "the data is hidden behind a method" },
            { text: ["A Warrior ", { clue: "is a" }, " GameCharacter."], result: "Warrior ——▷ GameCharacter", tone: "class", verdict: "inheritance", because: "Warrior gets every GameCharacter line" },
            { text: ["Each one ", { clue: "attacks its own way" }, "."], result: "attack() in each", tone: "method", verdict: "polymorphism", because: "one call is answered its own way" },
            { text: ["The game ", { clue: "ignores the player's school" }, "."], result: "no school", tone: "attribute", verdict: "abstraction", because: "it keeps only what the game needs" },
          ] },
        },
        {
          say: "Polymorphism in action: one call for the whole party.",
          try: true,
          scene: { type: "dispatch", parent: "GameCharacter", call: "attack()", objects: [
            { name: "aldo", cls: "Warrior", answer: "swings a sword" },
            { name: "mira", cls: "Mage", answer: "casts a spell" },
            { name: "tala", cls: "Archer", answer: "shoots an arrow" },
          ] },
        },
      ],
    },
  ],
};
