/*
 * go4Concepts.js: the concept breakdown for General Objective 4 (The Four OOP Pillars).
 * Purpose: after learners can write and connect classes (GO2, GO3), GO4 shows each OOP pillar
 * where it appears in a UML class diagram, so the pillars are things they do to a diagram,
 * not definitions to memorize:
 *   encapsulation: hide the data (-), offer methods (+) that guard it;
 *   abstraction:   keep only the details this system needs;
 *   inheritance:   move the members subclasses share up to the parent, once;
 *   polymorphism:  each subclass overrides the parent's method with the very same line;
 *   spot the pillars: name the pillar at work in parts of real diagrams.
 * What it does: exports GO4_CONCEPTS in a suggested order, in the same shape as GO1-GO3
 * (requires, summary, check with five standard sets and two harder ones). The checks:
 *   rename (match "code", layout "wide"): fix the UML lines; lines already right stay.
 *   sort (preview): drag lines into a class box, or onto "Not needed here" (BuildBoard.jsx).
 *   sort (board "bins"): drag each member or fact onto its bin, side by side (BuildBoard.jsx).
 * Harder sets always hold distractors: lines already right, lines that belong to neither class,
 * facts that aren't a pillar at all.
 * Every check is saved as a learning attempt (activity "learn-pillars", scenario = concept id).
 */

export const GO4_ACTIVITY_KEY = "learn-pillars";

// One item to sort. note: the context shown with it.
const w = (text, bin, why, hint, note) => ({ text, bin, why, hint, note });
// One UML line to fix by typing (or leave). pattern: a RegExp for the line without spaces.
const fix = (given, context, accept, okWhy, why, pattern) => ({ given, context, accept, okWhy, why, pattern });
// Polymorphism: what running this subclass's override does, shown after a check.
// { call, has, work, out }: the call made, the object's values, how it works it out, the result.
const run = (box, call, has, work, out) => ({ ...box, run: { call, has, work, out } });

// The real object behind each subclass in the polymorphism check, drawn when the app runs the
// call on it. look: shape (a drawing), pet, or one of the GO1 thing looks (card, paper, phone).
// fields: [label, value, value after the call?]; the ones in has light up as the object works.
export const POLY_OBJECTS = {
  Circle: { look: "shape", shape: "circle", fields: [["radius", "2"]] },
  Square: { look: "shape", shape: "square", fields: [["side", "3"]] },
  Triangle: { look: "shape", shape: "triangle", fields: [["base", "4"], ["height", "3"]] },
  Rectangle: { look: "shape", shape: "rectangle", fields: [["width", "5"], ["height", "2"]] },
  Dog: { look: "pet", face: "🐶", fields: [["name", "Bantay"]] },
  Cat: { look: "pet", face: "🐱", fields: [["name", "Muning"]] },
  Cow: { look: "pet", face: "🐮", fields: [["name", "Bessie"]] },
  Duck: { look: "pet", face: "🦆", fields: [["name", "Dilaw"]] },
  CardPayment: { look: "card", tone: "blue", title: "Credit card", fields: [["card", "•••• 4821"], ["charged", "₱0", "₱500"]] },
  CashPayment: { look: "paper", title: "Cash", fields: [["cash given", "₱1,000"], ["change", "₱0", "₱500"]] },
  EWalletPayment: { look: "phone", title: "E-wallet", fields: [["balance", "₱800", "₱300"]] },
  BankTransfer: { look: "card", tone: "green", title: "Bank account", fields: [["balance", "₱5,000", "₱4,500"]] },
  EmailNotification: { look: "paper", title: "Email", fields: [["to", "ana@school.edu"], ["inbox", "0 new", "1 new"]] },
  SmsNotification: { look: "phone", title: "Messages", fields: [["to", "0917 555 0123"], ["texts", "0 new", "1 new"]] },
  PushNotification: { look: "phone", title: "Lock screen", fields: [["to", "Ana's phone"], ["alerts", "0", "1"]] },
  ChatNotification: { look: "phone", title: "Group chat", fields: [["to", "class group chat"], ["posts", "12", "13"]] },
  Manager: { look: "paper", title: "Payslip", fields: [["salary", "₱40,000"], ["bonus", "₱10,000"]] },
  Intern: { look: "paper", title: "Payslip", fields: [["allowance", "₱8,000"]] },
  Contractor: { look: "paper", title: "Payslip", fields: [["hours", "120"], ["rate", "₱300"]] },
  PartTimer: { look: "paper", title: "Payslip", fields: [["hours", "80"], ["rate", "₱150"]] },
  MotorRide: { look: "card", tone: "orange", title: "Motor ride", fields: [["base", "₱20"], ["per km", "₱10"], ["trip", "5 km"]] },
  CarRide: { look: "card", tone: "blue", title: "Car ride", fields: [["base", "₱45"], ["per km", "₱15"], ["trip", "5 km"]] },
  JeepneyRide: { look: "card", tone: "green", title: "Jeepney ride", fields: [["base", "₱13"], ["per km", "₱2"], ["trip", "5 km"]] },
  TricycleRide: { look: "card", tone: "orange", title: "Tricycle ride", fields: [["base", "₱30"], ["per km", "₱5"], ["trip", "5 km"]] },
};

// A parameter name: starts lowercase, then letters or digits.
const P = "[a-z][A-Za-z0-9]*";
const re = (source) => new RegExp(`^${source}$`);

// Lines are written in answer order; mix() shows them in a fixed mixed order.
const MIX_ORDER = [4, 0, 7, 2, 6, 1, 8, 3, 5];
const mix = (items) => MIX_ORDER.filter((i) => i < items.length).map((i) => items[i]);

/* ---------------- Encapsulation ---------------- */
const KEEP = "This line was already right. Put it back.";
const HIDE = "Can another class reach in and change it? Which sign stops that?";
const OFFER = "Other classes must call it. Can they, with this sign?";

/* ---------------- Abstraction ---------------- */
const ABS_BINS = [
  { id: "name", label: "Class name", tone: "class", miss: "The top box holds the class name. Is “{item}” the name of the class?" },
  { id: "attr", label: "Attribute", tone: "attribute", miss: "Keep an attribute only if this system uses it. Does this system need “{item}”, and is it a detail rather than an action?" },
  { id: "method", label: "Method", tone: "method", miss: "Keep a method only if this system does it. Does this system do “{item}”?" },
  { id: "out", label: "Not needed here", tone: "not", miss: "“Not needed here” is for what is true in real life but this system never uses. Does this system use “{item}”?" },
];
const HINT_ABS = "Does this system use it? A detail can be true in real life and still not belong in this class.";

/* ---------------- Inheritance ---------------- */
// Each set names its parent and its two subclasses.
const family = (parent, a, b, neither = false) => [
  { id: "parent", cls: parent, label: `${parent} (parent)`, tone: "class", miss: `Only what both ${a} and ${b} have goes up to ${parent}. Do both of them have “{item}”?` },
  { id: "a", cls: a, label: `${a} only`, tone: "attribute", miss: `“${a} only” means ${a} has it and ${b} doesn't. Is that what the story says about “{item}”?` },
  { id: "b", cls: b, label: `${b} only`, tone: "method", miss: `“${b} only” means ${b} has it and ${a} doesn't. Is that what the story says about “{item}”?` },
  ...(neither ? [{ id: "none", label: "Neither", tone: "not", miss: "“Neither” is for a line that is a member of none of these classes. Does “{item}” belong to one of them?" }] : []),
];
const HINT_UP = "Do both subclasses have it? Then it goes up to the parent, once. Only one has it? It stays in that one.";
const HINT_NEITHER = "Is it a member of either class at all? Some lines belong to something else.";

/* ---------------- Spot the pillars ---------------- */
const PILLAR_BINS = [
  { id: "enc", label: "Encapsulation", help: "- data, used only through + methods that guard it", tone: "private", miss: "Encapsulation is data hidden behind methods: - fields, + methods. Is that what this fact shows?" },
  { id: "abs", label: "Abstraction", help: "only what the system needs; the rest left out", tone: "attribute", miss: "Abstraction is keeping only what the system needs and leaving the rest out. Is that what this fact shows?" },
  { id: "inh", label: "Inheritance", help: "a subclass gets its parent's members (——▷)", tone: "class", miss: "Inheritance is a subclass getting what its parent has. Is a parent sharing something here?" },
  { id: "poly", label: "Polymorphism", help: "one call, answered its own way by each subclass", tone: "method", miss: "Polymorphism is one call answered differently by each subclass. Is the same method giving different results here?" },
];
const PILLAR_BINS_HARD = [...PILLAR_BINS, { id: "none", label: "Not a pillar", help: "a relationship line, a type, or a naming rule", tone: "not", miss: "“Not a pillar” is for plain relationships or naming rules. Does this fact really hide data, leave things out, share from a parent, or answer one call differently?" }];
const HINT_PILLAR = "Hiding data behind methods? Keeping only what's needed? Sharing from a parent? One call answered differently by each subclass?";
const HINT_NOT_PILLAR = "Is it really one of the four? Some things are just a relationship line or a naming rule.";

const BASE_CONCEPTS = [
  /* ======================================================================= */
  {
    id: "encapsulation",
    title: "Encapsulation",
    summary: "Hide the data with -, and let other classes use it only through + methods that guard it.",
    requires: [],
    check: {
      type: "rename",
      match: "code",
      layout: "wide",
      fieldLabel: "UML line",
      editor: "sign",
      prompt: "Seal the class: fix the lines that leak.",
      how: "Click a sign to flip it. - hides a member: only the class itself can use it. + lets other classes use it. Read who uses each line.",
      sets: [
        {
          title: "BankAccount",
          cls: "BankAccount",
          boxes: [
            fix("+ balance : double", "The balance. Other classes must not change it directly.", ["- balance : double"], "Private: only BankAccount's own methods change it.", HIDE),
            fix("+ deposit(amount : double) : void", "The ATM calls it to add money.", ["+ deposit(amount : double) : void"], "Already right: deposit() is how others change the balance safely.", KEEP),
            fix("+ pin : String", "The PIN. No other class may read it.", ["- pin : String"], "Private: the PIN stays inside BankAccount.", HIDE),
            fix("- getBalance() : double", "The mobile app shows the balance.", ["+ getBalance() : double"], "Public: others read the balance through this method.", OFFER),
          ],
        },
        {
          title: "Thermostat",
          cls: "Thermostat",
          boxes: [
            fix("+ temperature : double", "The set temperature. It must stay between 16 and 30, so nobody sets it directly.", ["- temperature : double"], "Private: only setTemperature() changes it, after checking the range.", HIDE),
            fix("+ setTemperature(value : double) : void", "The wall panel calls it; it rejects values outside 16 to 30.", ["+ setTemperature(value : double) : void"], "Already right: the guard others go through.", KEEP, re(`\\+setTemperature\\(${P}:double\\):void`)),
            fix("- getTemperature() : double", "The phone app shows the temperature.", ["+ getTemperature() : double"], "Public: others read it through this method.", OFFER),
            fix("+ isOn : boolean", "On or off. Changed only by turnOn() and turnOff().", ["- isOn : boolean"], "Private: only turnOn() and turnOff() change it.", HIDE),
          ],
        },
        {
          title: "Student record",
          cls: "Student",
          boxes: [
            fix("+ gwa : double", "Computed from the grades. No other class writes it.", ["- gwa : double"], "Private: only Student computes it.", HIDE),
            fix("+ addGrade(grade : double) : void", "The teacher's portal calls it.", ["+ addGrade(grade : double) : void"], "Already right: the portal adds grades through it.", KEEP, re(`\\+addGrade\\(${P}:double\\):void`)),
            fix("- getGwa() : double", "The report card shows the GWA.", ["+ getGwa() : double"], "Public: the report card reads it through this method.", OFFER),
            fix("+ studentId : String", "Set once at enrollment, never changed by other classes.", ["- studentId : String"], "Private: no other class can change the ID.", HIDE),
          ],
        },
      ],
      hardSets: [
        {
          title: "Inside helpers",
          cls: "BankAccount",
          boxes: [
            fix("+ hashPin(pin : String) : String", "Only BankAccount uses it, inside withdraw().", ["- hashPin(pin : String) : String"], "Private: a helper only the class itself calls is hidden too.", "Who calls it? If only the class itself, which sign?", re(`-hashPin\\(${P}:String\\):String`)),
            fix("+ withdraw(amount : double) : boolean", "The ATM calls it; it checks the PIN and the balance first.", ["+ withdraw(amount : double) : boolean"], "Already right: the guarded way to take money out.", KEEP, re(`\\+withdraw\\(${P}:double\\):boolean`)),
            fix("+ balance : double", "The balance. Changed only by deposit() and withdraw().", ["- balance : double"], "Private: only the guarded methods change it.", HIDE),
            fix("- getBalance() : double", "The bank's app shows the balance.", ["+ getBalance() : double"], "Public: others read it through this method.", OFFER),
            fix("- pin : String", "The PIN. No other class may read it.", ["- pin : String"], "Already right: the PIN stays hidden.", KEEP),
          ],
        },
        {
          title: "Guarded price",
          cls: "Product",
          boxes: [
            fix("+ price : double", "The price. It must never go below zero.", ["- price : double"], "Private: only setPrice() changes it, and it refuses negatives.", HIDE),
            fix("+ setPrice(price : double) : void", "The admin page calls it; it rejects negative prices.", ["+ setPrice(price : double) : void"], "Already right: the guard for the price.", KEEP, re(`\\+setPrice\\(${P}:double\\):void`)),
            fix("+ getPrice() : double", "The shop page shows the price.", ["+ getPrice() : double"], "Already right: others read the price through it.", KEEP),
            fix("+ stock : int", "Changes only when an order is placed, through reduceStock().", ["- stock : int"], "Private: only reduceStock() changes it.", HIDE),
            fix("- reduceStock(qty : int) : void", "The Order class calls it when an order is placed.", ["+ reduceStock(qty : int) : void"], "Public: Order, another class, calls it.", OFFER, re(`\\+reduceStock\\(${P}:int\\):void`)),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "abstraction",
    title: "Abstraction",
    summary: "A class keeps only the details its system needs, and leaves the rest of real life out.",
    requires: [],
    check: {
      type: "sort",
      layout: "list",
      preview: true,
      prompt: "Model only what this system needs.",
      bins: ABS_BINS,
      sets: [
        {
          title: "Student: enrollment",
          story: "An enrollment system records each student's ID number and year level. Students enroll in subjects, and the registrar checks whether a student is full-time. Every student also has a favorite color and a shoe size.",
          segments: mix([
            w("Student", "name", "The thing the system keeps many of.", HINT_ABS),
            w("- studentId : String", "attr", "Enrollment records the ID.", HINT_ABS),
            w("- yearLevel : int", "attr", "Enrollment records the year level.", HINT_ABS),
            w("+ enroll(subjectCode : String) : void", "method", "Students enroll in subjects.", HINT_ABS),
            w("+ isFullTime() : boolean", "method", "The registrar checks it: yes or no.", HINT_ABS),
            w("- favoriteColor : String", "out", "True, but enrollment never uses it.", HINT_ABS),
            w("- shoeSize : int", "out", "True, but enrollment never uses it.", HINT_ABS),
            w("+ walk() : void", "out", "Students walk in real life; the system never does it.", HINT_ABS),
          ]),
        },
        {
          title: "Student: canteen",
          story: "A school canteen app keeps each student's load balance. Students buy meals with it, and the cashier sees the balance. The canteen doesn't care about year levels or grades.",
          segments: mix([
            w("Student", "name", "The same real student, modeled for a different system.", HINT_ABS),
            w("- loadBalance : double", "attr", "The only detail the canteen needs: money, a double.", HINT_ABS),
            w("+ buy(price : double) : void", "method", "Students buy meals: the price goes in.", HINT_ABS),
            w("+ getLoadBalance() : double", "method", "The cashier sees the balance.", HINT_ABS),
            w("- yearLevel : int", "out", "Needed in enrollment, not in the canteen.", HINT_ABS),
            w("- gwa : double", "out", "Grades don't matter to the canteen.", HINT_ABS),
            w("+ enroll(subjectCode : String) : void", "out", "That's the enrollment system's job.", HINT_ABS),
            w("- shoeSize : int", "out", "No app here uses it.", HINT_ABS),
          ]),
        },
        {
          title: "Car: mall parking",
          story: "A mall parking system records each car's plate number and the time it came in. When a car leaves, the system computes the fee. It doesn't care about the car's color, its engine or its owner's birthday.",
          segments: mix([
            w("Car", "name", "The system keeps many cars.", HINT_ABS),
            w("- plateNumber : String", "attr", "Parking records the plate.", HINT_ABS),
            w("- timeIn : String", "attr", "Parking records the time it came in.", HINT_ABS),
            w("+ computeFee() : double", "method", "The fee comes back as money.", HINT_ABS),
            w("- color : String", "out", "The story says parking doesn't care.", HINT_ABS),
            w("- engineSize : double", "out", "The story says parking doesn't care.", HINT_ABS),
            w("- ownerBirthday : String", "out", "Not about parking at all.", HINT_ABS),
            w("+ honk() : void", "out", "Real life only.", HINT_ABS),
          ]),
        },
      ],
      hardSets: [
        {
          title: "Book: library loans",
          story: "A library loan system records each book's call number, like \"QA76.73 J38\", and whether it is on loan. Members borrow and return books. Unlike a bookstore, the library never sells books, so the price doesn't matter here.",
          segments: mix([
            w("Book", "name", "The library keeps many books.", HINT_ABS),
            w("- callNumber : String", "attr", "Letters and digits: String.", HINT_ABS),
            w("- isOnLoan : boolean", "attr", "On loan or not: boolean.", HINT_ABS),
            w("+ borrow() : void", "method", "Members borrow books.", HINT_ABS),
            w("+ giveBack() : void", "method", "Members return books.", HINT_ABS),
            w("- price : double", "out", "A bookstore needs it; this library never sells.", HINT_ABS),
            w("+ sell() : void", "out", "The library never sells books.", HINT_ABS),
            w("- callNumber : int", "out", "QA76.73 J38 has letters: not an int.", HINT_ABS),
            w("- coverColor : String", "out", "True, but no loan needs it.", HINT_ABS),
          ]),
        },
        {
          title: "Patient: clinic billing",
          story: "A clinic billing system records each patient's name and unpaid balance. The cashier adds a charge, and the system tells whether the patient has paid in full. Medical history is kept by a different system.",
          segments: mix([
            w("Patient", "name", "Billing keeps many patients.", HINT_ABS),
            w("- name : String", "attr", "Bills carry the patient's name.", HINT_ABS),
            w("- unpaidBalance : double", "attr", "Money: double.", HINT_ABS),
            w("+ addCharge(amount : double) : void", "method", "The cashier adds a charge: the amount goes in.", HINT_ABS),
            w("+ isPaidInFull() : boolean", "method", "Yes or no: boolean.", HINT_ABS),
            w("- medicalHistory : String", "out", "Real and important, but another system keeps it.", HINT_ABS),
            w("- bloodType : String", "out", "Medical, not billing.", HINT_ABS),
            w("+ addCharge() : void", "out", "Which charge? It needs the amount as input.", HINT_ABS),
            w("+ sleep() : void", "out", "Real life only.", HINT_ABS),
          ]),
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "inheritance-pillar",
    title: "Inheritance",
    summary: "Members every subclass shares are written once, in the parent; each subclass adds only its own.",
    requires: ["abstraction"],
    check: {
      type: "sort",
      layout: "list",
      board: "bins",
      boardLayout: "family",
      // Each placed member also gets its visibility (+ - #), as in Build the class.
      signBins: ["parent", "a", "b"],
      prompt: "Move the shared members up to the parent, and give each one its visibility.",
      sets: [
        {
          title: "Vehicles",
          bins: family("Vehicle", "Car", "Truck"),
          segments: [
            w("- plateNumber : String", "parent", "Both have one, so Vehicle holds it once.", HINT_UP, "Cars and trucks both have one"),
            w("- seats : int", "a", "Only cars carry passengers by the seat.", HINT_UP, "Only cars count seats"),
            w("- speed : int", "parent", "Both move, so it goes up.", HINT_UP, "Both have a speed"),
            w("+ loadCargo(kg : double) : void", "b", "Only trucks load cargo.", HINT_UP, "Only trucks load cargo"),
            w("+ start() : void", "parent", "Both start, so Vehicle has it once.", HINT_UP, "Both can start"),
            w("- cargoWeight : double", "b", "Only trucks carry cargo.", HINT_UP, "Only trucks carry cargo"),
            w("+ openSunroof() : void", "a", "Only cars have a sunroof.", HINT_UP, "Only cars have a sunroof"),
          ],
        },
        {
          title: "Pets",
          bins: family("Animal", "Dog", "Cat"),
          segments: [
            w("- name : String", "parent", "Every animal has a name.", HINT_UP, "Dogs and cats both have one"),
            w("+ fetch() : void", "a", "Only dogs fetch.", HINT_UP, "Only dogs fetch the ball"),
            w("- age : int", "parent", "Every animal has an age.", HINT_UP, "Both have an age"),
            w("+ purr() : void", "b", "Only cats purr.", HINT_UP, "Only cats purr"),
            w("+ eat() : void", "parent", "Both eat.", HINT_UP, "Both eat"),
            w("+ guardHouse() : void", "a", "Only dogs guard the house.", HINT_UP, "Only dogs guard the house"),
            w("- isIndoorOnly : boolean", "b", "The vet records this only for cats.", HINT_UP, "Recorded only for cats"),
          ],
        },
        {
          title: "People at school",
          bins: family("Person", "Teacher", "Student"),
          segments: [
            w("- name : String", "parent", "Everyone has a name.", HINT_UP, "Teachers and students both have one"),
            w("- employeeId : String", "a", "Only teachers are employees.", HINT_UP, "Only teachers are employed"),
            w("- birthday : String", "parent", "Everyone has a birthday.", HINT_UP, "Both have one"),
            w("+ enroll(subjectCode : String) : void", "b", "Only students enroll.", HINT_UP, "Only students enroll"),
            w("+ getAge() : int", "parent", "Works the same for everyone, from the birthday.", HINT_UP, "Both have an age, from the birthday"),
            w("+ giveGrade(grade : double) : void", "a", "Only teachers give grades.", HINT_UP, "Only teachers give grades"),
            w("- yearLevel : int", "b", "Only students have a year level.", HINT_UP, "Only students have one"),
          ],
        },
      ],
      hardSets: [
        {
          title: "Bank accounts",
          bins: family("Account", "Savings", "Checking", true),
          segments: [
            w("- accountNumber : String", "parent", "Every account has one.", HINT_UP, "Both kinds have one"),
            w("- interestRate : double", "a", "Only savings earn interest.", HINT_UP, "Only savings earn interest"),
            w("- branchManagerName : String", "none", "The branch has a manager; an account doesn't.", HINT_NEITHER, "The branch's manager"),
            w("+ deposit(amount : double) : void", "parent", "Both take deposits.", HINT_UP, "Both take deposits"),
            w("- overdraftLimit : double", "b", "Only checking can go below zero, up to a limit.", HINT_UP, "Only checking can overdraw"),
            w("- balance : double", "parent", "Every account has a balance.", HINT_UP, "Both have a balance"),
            w("+ writeCheck(amount : double) : void", "b", "Only checking accounts write checks.", HINT_UP, "Only checking writes checks"),
            w("+ printBranchHours() : void", "none", "About the branch, not an account.", HINT_NEITHER, "The branch's opening hours"),
            w("+ addInterest() : void", "a", "Only savings add interest.", HINT_UP, "Only savings add interest"),
          ],
        },
        {
          title: "Employees",
          bins: family("Employee", "FullTime", "PartTime", true),
          segments: [
            w("- employeeId : String", "parent", "Every employee has one.", HINT_UP, "Both kinds have one"),
            w("- monthlySalary : double", "a", "Full-timers get a monthly salary.", HINT_UP, "Paid by the month"),
            w("- officeWifiPassword : String", "none", "It belongs to the office, not to any employee.", HINT_NEITHER, "The office Wi-Fi password"),
            w("- name : String", "parent", "Every employee has a name.", HINT_UP, "Both have one"),
            w("- hourlyRate : double", "b", "Part-timers are paid by the hour.", HINT_UP, "Paid by the hour"),
            w("- leaveCredits : int", "a", "Only full-timers earn leave credits.", HINT_UP, "Only full-timers earn leave"),
            w("- hoursWorked : int", "b", "Needed only to pay part-timers.", HINT_UP, "Counted to pay by the hour"),
            w("+ holdCompanyParty() : void", "none", "The company holds parties; no employee class does.", HINT_NEITHER, "A company event"),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "polymorphism",
    title: "Polymorphism",
    summary: "Each subclass overrides the parent's method with the same line, so one call works differently for each.",
    requires: ["inheritance-pillar"],
    check: {
      type: "rename",
      match: "code",
      layout: "wide",
      fieldLabel: "UML line",
      editor: "override",
      prompt: "Make each subclass override the parent's method.",
      how: "Each subclass overrides the parent's method. Make its line match the parent's: the same sign, name, input types and return type (input names may differ). A method only the subclass has stays as it is.",
      sets: [
        {
          title: "Shapes",
          boxes: [
            run(fix("+ circleArea() : double", "Circle overrides Shape's + area() : double", ["+ area() : double"], "Same name as the parent's, so a call to area() reaches Circle's version.", "A new name makes a new method. Which name does the parent use?"), "area()", "radius = 2", "3.14 × 2 × 2", "12.56"),
            run(fix("# area() : int", "Square overrides + area() : double", ["+ area() : double"], "The same sign and return type as the parent's: + and double.", "Compare the sign and the return type with the parent's."), "area()", "side = 3", "3 × 3", "9"),
            run(fix("+ area() : double", "Triangle overrides + area() : double", ["+ area() : double"], "Already right: the same line as the parent's.", KEEP), "area()", "base = 4, height = 3", "4 × 3 ÷ 2", "6"),
            run(fix("~ Area() : double", "Rectangle overrides + area() : double", ["+ area() : double"], "The parent's sign and its exact name: + area, lowercase.", "Compare the sign and the name with the parent's."), "area()", "width = 5, height = 2", "5 × 2", "10"),
          ],
        },
        {
          title: "Animals",
          boxes: [
            run(fix("+ bark() : String", "Dog overrides Animal's + speak() : String", ["+ speak() : String"], "speak(), like the parent: Dog answers it with a bark.", "A new name makes a new method. Which name does the parent use?"), "speak()", "", "", "\"Woof!\""),
            run(fix("+ speak() : String", "Cat overrides + speak() : String", ["+ speak() : String"], "Already right: the same line as the parent's.", KEEP), "speak()", "", "", "\"Meow!\""),
            run(fix("# speak(times : int) : String", "Cow overrides + speak() : String", ["+ speak() : String"], "+, and no inputs, like the parent's speak().", "Compare the sign and the inputs with the parent's."), "speak()", "", "", "\"Moo!\""),
            run(fix("- speak() : String", "Duck overrides + speak() : String", ["+ speak() : String"], "An override keeps the parent's +: everyone can still call it.", "Compare the sign with the parent's."), "speak()", "", "", "\"Quack!\""),
          ],
        },
        {
          title: "Payments",
          boxes: [
            run(fix("~ payByCard(amount : double) : boolean", "CardPayment overrides Payment's + pay(amount : double) : boolean", ["+ pay(amount : double) : boolean"], "+ pay(), like the parent: the checkout calls pay() on any payment.", "Compare the sign and the name with the parent's.", re(`\\+pay\\(${P}:double\\):boolean`)), "pay(500)", "card ending 4821", "charges ₱500 to the card", "true"),
            run(fix("+ pay(amount : double) : boolean", "CashPayment overrides + pay(amount : double) : boolean", ["+ pay(amount : double) : boolean"], "Already right: the same line as the parent's.", KEEP, re(`\\+pay\\(${P}:double\\):boolean`)), "pay(500)", "cash given = ₱1,000", "₱1,000 − ₱500 = ₱500 change", "true"),
            run(fix("# pay(amount : double) : void", "EWalletPayment overrides + pay(amount : double) : boolean", ["+ pay(amount : double) : boolean"], "+, and a boolean back, like the parent's.", "Compare the sign and the return type with the parent's.", re(`\\+pay\\(${P}:double\\):boolean`)), "pay(500)", "wallet balance = ₱800", "₱800 − ₱500 = ₱300 left", "true"),
            run(fix("+ pay(value : double) : boolean", "BankTransfer overrides + pay(amount : double) : boolean", ["+ pay(value : double) : boolean"], "Already right: the input's name may differ; its type matches.", "This one was right: only the input's type has to match. Put it back.", re(`\\+pay\\(${P}:double\\):boolean`)), "pay(500)", "bank account balance = ₱5,000", "sends ₱500, ₱4,500 left", "true"),
          ],
        },
      ],
      hardSets: [
        {
          title: "Override or new?",
          boxes: [
            fix("- getRadius() : double", "A new method only Circle has. It overrides nothing.", ["- getRadius() : double"], "Already right: a subclass may add its own methods too.", "Not every method is an override. This one is Circle's own. Put it back."),
            run(fix("+ circleArea() : double", "Circle overrides Shape's + area() : double", ["+ area() : double"], "Same name as the parent's.", "A new name makes a new method. Which name does the parent use?"), "area()", "radius = 2", "3.14 × 2 × 2", "12.56"),
            run(fix("# perimeter() : double", "Circle overrides Shape's + perimeter() : double", ["+ perimeter() : double"], "An override keeps the parent's +.", "Compare the sign with the parent's."), "perimeter()", "radius = 2", "2 × 3.14 × 2", "12.56"),
            run(fix("+ area(sides : int) : double", "Square overrides Shape's + area() : double", ["+ area() : double"], "The parent's area() takes no inputs.", "Compare the inputs with the parent's."), "area()", "side = 3", "3 × 3", "9"),
            fix("~ getSide() : double", "A new method only Square has.", ["~ getSide() : double"], "Already right: Square's own method.", "Not every method is an override. This one is Square's own. Put it back."),
          ],
        },
        {
          title: "Notifications",
          boxes: [
            run(fix("+ sendEmail(message : String) : boolean", "EmailNotification overrides Notification's + send(message : String) : boolean", ["+ send(message : String) : boolean"], "send(), like the parent.", "A new name makes a new method. Which name does the parent use?", re(`\\+send\\(${P}:String\\):boolean`)), "send(\"Class is moved\")", "to ana@school.edu", "emails the message", "true"),
            run(fix("+ send(text : String) : boolean", "SmsNotification overrides + send(message : String) : boolean", ["+ send(text : String) : boolean"], "Already right: the input's name may differ.", "This one was right: only the input's type has to match. Put it back.", re(`\\+send\\(${P}:String\\):boolean`)), "send(\"Class is moved\")", "to 0917 555 0123", "texts the message", "true"),
            run(fix("# send(message : int) : boolean", "PushNotification overrides + send(message : String) : boolean", ["+ send(message : String) : boolean"], "+, and a String input, like the parent's.", "Compare the sign and the input's type with the parent's.", re(`\\+send\\(${P}:String\\):boolean`)), "send(\"Class is moved\")", "to Ana's phone", "pops up on the lock screen", "true"),
            run(fix("+ send(message : String) : void", "ChatNotification overrides + send(message : String) : boolean", ["+ send(message : String) : boolean"], "The parent gives back a boolean.", "Compare the return type with the parent's.", re(`\\+send\\(${P}:String\\):boolean`)), "send(\"Class is moved\")", "to the class group chat", "posts the message", "true"),
            fix("- setPhoneNumber(number : String) : void", "A new method only SmsNotification has.", ["- setPhoneNumber(number : String) : void"], "Already right: SmsNotification's own method.", "Not every method is an override. Put it back.", re(`-setPhoneNumber\\(${P}:String\\):void`)),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "spot-pillars",
    title: "Spot the pillars",
    summary: "In a real diagram the four pillars work together: find each one at work.",
    requires: ["encapsulation", "abstraction", "inheritance-pillar", "polymorphism"],
    check: {
      type: "sort",
      layout: "list",
      board: "bins",
      noun: "fact",
      prompt: "Which pillar is at work?",
      bins: PILLAR_BINS,
      sets: [
        {
          title: "School app",
          segments: [
            w("- gwa : double / + getGwa() : double", "enc", "Hidden data, read through a method.", HINT_PILLAR, "Others read the GWA only through a method"),
            w("Student has no shoeSize", "abs", "The app keeps only what it needs.", HINT_PILLAR, "The enrollment app leaves it out"),
            w("Student ——▷ Person", "inh", "Student gets Person's name and birthday.", HINT_PILLAR, "Name and birthday are written once, in Person"),
            w("describe() in Teacher and Student", "poly", "One call, a different answer from each.", HINT_PILLAR, "Each answers describe() its own way"),
            w("+ setGrade(grade : double) rejects 120", "enc", "The method guards the hidden grade.", HINT_PILLAR, "Others change the grade only through a checking method"),
            w("Freshman ——▷ Student", "inh", "Freshman reuses every Student member.", HINT_PILLAR, "Freshman adds only orientation()"),
          ],
        },
        {
          title: "Online shop",
          segments: [
            w("- stock : int", "enc", "Hidden; only reduceStock() changes it.", HINT_PILLAR, "Changed only through reduceStock()"),
            w("Product has no shelfColor", "abs", "The shop page doesn't need it.", HINT_PILLAR, "The warehouse shelf's color is left out"),
            w("DigitalProduct ——▷ Product", "inh", "It reuses Product's name and price.", HINT_PILLAR, "Name and price come from Product"),
            w("pay(amount) in Card and Cash", "poly", "The checkout calls pay(); each pays its own way.", HINT_PILLAR, "The checkout calls pay() on any payment"),
            w("Customer keeps name and address only", "abs", "Height and hobbies are left out.", HINT_PILLAR, "Only what deliveries need"),
            w("getShippingFee() in Book and Shirt", "poly", "Each overrides it with its own fee.", HINT_PILLAR, "Each computes its own fee"),
          ],
        },
        {
          title: "Game",
          segments: [
            w("- health : int / + takeDamage(amount : int)", "enc", "Health changes only through the method.", HINT_PILLAR, "No class sets health directly"),
            w("Warrior ——▷ GameCharacter", "inh", "Warrior gets level and health from the parent.", HINT_PILLAR, "Level and health are written once"),
            w("attack() in Warrior and Mage", "poly", "A sword for one, a spell for the other.", HINT_PILLAR, "Each attacks its own way"),
            w("GameCharacter has no playerSchool", "abs", "The game doesn't need the player's school.", HINT_PILLAR, "The player's real-life school is left out"),
            w("+ heal() stops at 100", "enc", "The method guards the hidden health.", HINT_PILLAR, "Health can't go over 100"),
            w("Archer ——▷ GameCharacter", "inh", "Archer reuses the parent's members.", HINT_PILLAR, "Archer adds only arrows"),
          ],
        },
      ],
      hardSets: [
        {
          title: "Hospital",
          bins: PILLAR_BINS_HARD,
          segments: [
            w("- diagnosis : String / + getDiagnosis()", "enc", "Hidden, read through a method.", HINT_PILLAR, "Only the doctor's method changes it"),
            w("Doctor 1 ——— * Patient", "none", "A relationship with multiplicity: GO3, not a pillar.", HINT_NOT_PILLAR, "A doctor treats many patients"),
            w("Nurse ——▷ Staff", "inh", "Nurse gets Staff's ID and shift.", HINT_PILLAR, "ID and shift are written once, in Staff"),
            w("computePay() in Nurse and Doctor", "poly", "Each overrides it with its own pay rule.", HINT_PILLAR, "Each is paid its own way"),
            w("Patient has no favoriteFood", "abs", "Billing and treatment don't need it.", HINT_PILLAR, "Left out of the hospital system"),
            w("Class names are PascalCase", "none", "A naming rule, not a pillar.", HINT_NOT_PILLAR, "Doctor, not doctor"),
            w("Surgeon ——▷ Doctor", "inh", "Surgeon reuses every Doctor member.", HINT_PILLAR, "Surgeon adds only operate()"),
          ],
        },
        {
          title: "Bank",
          bins: PILLAR_BINS_HARD,
          segments: [
            w("- pin : String / + checkPin(pin : String)", "enc", "The PIN is hidden; a method checks it.", HINT_PILLAR, "Nobody reads the PIN directly"),
            w("Account ◆—— Transaction", "none", "Composition, a relationship: not a pillar.", HINT_NOT_PILLAR, "Transactions are deleted with their account"),
            w("addInterest() in Savings and TimeDeposit", "poly", "Each overrides it with its own rate rule.", HINT_PILLAR, "Each adds interest its own way"),
            w("Account has no tellerMood", "abs", "The system has no use for it.", HINT_PILLAR, "Left out of the account"),
            w("Savings ——▷ Account", "inh", "Savings gets the number and the balance.", HINT_PILLAR, "Number and balance are written once"),
            w("+ deposit(amount : double) refuses 0", "enc", "The method guards the hidden balance.", HINT_PILLAR, "Deposits of zero are refused"),
            w("- balance : double has type double", "none", "Just the attribute's type, not a pillar.", HINT_NOT_PILLAR, "Money is a decimal"),
          ],
        },
      ],
    },
  },
];

/*
 * EXTRA_SETS[conceptId]: two more standard sets per concept. Each set gets one check, and the
 * harder sets unlock after three different sets are right on the first try, so every concept
 * needs a few spare sets. Added after the others, so saved set numbers keep pointing at the
 * same sets.
 */
const EXTRA_SETS = {
  encapsulation: [
    {
      title: "Library card",
      cls: "LibraryCard",
      boxes: [
        fix("+ fines : double", "Unpaid fines. Changed only by addFine() and payFine().", ["- fines : double"], "Private: only the card's own methods change it.", HIDE),
        fix("+ payFine(amount : double) : void", "The cashier's screen calls it; it refuses more than what is owed.", ["+ payFine(amount : double) : void"], "Already right: the guarded way to pay.", KEEP, re(`\\+payFine\\(${P}:double\\):void`)),
        fix("- getFines() : double", "The member app shows the fines.", ["+ getFines() : double"], "Public: others read the fines through this method.", OFFER),
        fix("+ cardNumber : String", "Set once when the card is made, never changed by other classes.", ["- cardNumber : String"], "Private: no other class can change the number.", HIDE),
      ],
    },
    {
      title: "Game character",
      cls: "GameCharacter",
      boxes: [
        fix("+ health : int", "Must stay between 0 and 100, so nobody sets it directly.", ["- health : int"], "Private: only takeDamage() and heal() change it, within the range.", HIDE),
        fix("+ takeDamage(amount : int) : void", "The Enemy class calls it when it hits.", ["+ takeDamage(amount : int) : void"], "Already right: the guard others go through.", KEEP, re(`\\+takeDamage\\(${P}:int\\):void`)),
        fix("- getHealth() : int", "The health bar on screen shows it.", ["+ getHealth() : int"], "Public: the health bar reads it through this method.", OFFER),
        fix("+ level : int", "Goes up only through levelUp().", ["- level : int"], "Private: only levelUp() changes it.", HIDE),
      ],
    },
  ],

  abstraction: [
    {
      title: "Phone: repair shop",
      story: "A phone repair shop records each phone's model, its serial number and the problem the customer reported. A technician marks the phone as fixed, and the system says whether it is ready for pickup. The shop doesn't care about the phone's wallpaper or which apps are installed.",
      segments: mix([
        w("Phone", "name", "The shop keeps many phones.", HINT_ABS),
        w("- model : String", "attr", "Repairs record the model.", HINT_ABS),
        w("- serialNumber : String", "attr", "Repairs record the serial number.", HINT_ABS),
        w("- problem : String", "attr", "The reported problem is what gets fixed.", HINT_ABS),
        w("+ markFixed() : void", "method", "The technician marks it fixed.", HINT_ABS),
        w("+ isReadyForPickup() : boolean", "method", "The system says yes or no.", HINT_ABS),
        w("- wallpaper : String", "out", "The story says the shop doesn't care.", HINT_ABS),
        w("- installedApps : String", "out", "The story says the shop doesn't care.", HINT_ABS),
      ]),
    },
    {
      title: "Employee: payroll",
      story: "A payroll system records each employee's ID, monthly salary and number of absences. At the end of the month it computes the net pay. It doesn't need the employee's hobbies or favorite lunch.",
      segments: mix([
        w("Employee", "name", "Payroll keeps many employees.", HINT_ABS),
        w("- employeeId : String", "attr", "Payroll records the ID.", HINT_ABS),
        w("- monthlySalary : double", "attr", "Payroll needs the salary: money, a double.", HINT_ABS),
        w("- absences : int", "attr", "Absences change the pay: a count.", HINT_ABS),
        w("+ computeNetPay() : double", "method", "The system computes it at month end.", HINT_ABS),
        w("- hobbies : String", "out", "True, but payroll never uses it.", HINT_ABS),
        w("- favoriteLunch : String", "out", "True, but payroll never uses it.", HINT_ABS),
        w("+ eatLunch() : void", "out", "Real life only.", HINT_ABS),
      ]),
    },
  ],

  "inheritance-pillar": [
    {
      title: "Devices",
      bins: family("Device", "Phone", "Laptop"),
      segments: [
        w("- serialNumber : String", "parent", "Both have one, so Device holds it once.", HINT_UP, "Phones and laptops both have one"),
        w("+ makeCall(number : String) : void", "a", "Only phones make calls.", HINT_UP, "Only phones make calls"),
        w("- batteryLevel : int", "parent", "Both run on a battery.", HINT_UP, "Both have a battery level"),
        w("- keyboardLayout : String", "b", "Only laptops have a built-in keyboard.", HINT_UP, "Only laptops have a keyboard"),
        w("+ turnOn() : void", "parent", "Both turn on, so Device has it once.", HINT_UP, "Both can be turned on"),
        w("- simNumber : String", "a", "Only phones hold a SIM.", HINT_UP, "Only phones hold a SIM"),
        w("+ openLid() : void", "b", "Only laptops have a lid.", HINT_UP, "Only laptops have a lid"),
      ],
    },
    {
      title: "Hospital staff",
      bins: family("Staff", "Doctor", "Nurse"),
      segments: [
        w("- staffId : String", "parent", "Everyone on staff has one.", HINT_UP, "Doctors and nurses both have one"),
        w("- specialty : String", "a", "Only doctors have a specialty here.", HINT_UP, "Only doctors have a specialty"),
        w("- name : String", "parent", "Everyone has a name.", HINT_UP, "Both have one"),
        w("+ checkVitals() : void", "b", "Only nurses take the vital signs here.", HINT_UP, "Only nurses take vital signs"),
        w("+ clockIn() : void", "parent", "Everyone clocks in the same way.", HINT_UP, "Both clock in"),
        w("+ prescribe(medicine : String) : void", "a", "Only doctors prescribe.", HINT_UP, "Only doctors prescribe"),
        w("- ward : String", "b", "Only nurses are assigned to a ward.", HINT_UP, "Only nurses are assigned a ward"),
      ],
    },
  ],

  polymorphism: [
    {
      title: "Pay",
      boxes: [
        run(fix("+ computeSalary() : double", "Manager overrides Employee's + computePay() : double", ["+ computePay() : double"], "Same name as the parent's, so payroll's call to computePay() reaches Manager's version.", "A new name makes a new method. Which name does the parent use?"), "computePay()", "salary = ₱40,000, bonus = ₱10,000", "₱40,000 + ₱10,000", "₱50,000"),
        run(fix("+ computePay() : double", "Intern overrides + computePay() : double", ["+ computePay() : double"], "Already right: the same line as the parent's.", KEEP), "computePay()", "allowance = ₱8,000", "the allowance only", "₱8,000"),
        run(fix("~ computePay() : int", "Contractor overrides + computePay() : double", ["+ computePay() : double"], "The same sign and return type as the parent's: + and double.", "Compare the sign and the return type with the parent's."), "computePay()", "hours = 120, rate = ₱300", "120 × ₱300", "₱36,000"),
        run(fix("+ computePay(hours : int) : double", "PartTimer overrides + computePay() : double", ["+ computePay() : double"], "The parent's computePay() takes no inputs, so the override takes none. PartTimer keeps its hours as an attribute.", "Compare the inputs with the parent's."), "computePay()", "hours = 80, rate = ₱150", "80 × ₱150", "₱12,000"),
      ],
    },
    {
      title: "Rides",
      boxes: [
        run(fix("+ getMotorFare(km : double) : double", "MotorRide overrides Ride's + getFare(km : double) : double", ["+ getFare(km : double) : double"], "getFare(), like the parent: the app calls getFare() on any ride.", "A new name makes a new method. Which name does the parent use?", re(`\\+getFare\\(${P}:double\\):double`)), "getFare(5)", "base ₱20, ₱10 a km", "₱20 + 5 × ₱10", "₱70"),
        run(fix("- getFare(km : double) : double", "CarRide overrides + getFare(km : double) : double", ["+ getFare(km : double) : double"], "An override keeps the parent's +: the app can still call it.", "Compare the sign with the parent's.", re(`\\+getFare\\(${P}:double\\):double`)), "getFare(5)", "base ₱45, ₱15 a km", "₱45 + 5 × ₱15", "₱120"),
        run(fix("+ getFare(distance : double) : double", "JeepneyRide overrides + getFare(km : double) : double", ["+ getFare(distance : double) : double"], "Already right: the input's name may differ; its type matches.", "This one was right: only the input's type has to match. Put it back.", re(`\\+getFare\\(${P}:double\\):double`)), "getFare(5)", "base ₱13, ₱2 a km", "₱13 + 5 × ₱2", "₱23"),
        run(fix("# getFare(km : int) : double", "TricycleRide overrides + getFare(km : double) : double", ["+ getFare(km : double) : double"], "+, and a double input, like the parent's.", "Compare the sign and the input's type with the parent's.", re(`\\+getFare\\(${P}:double\\):double`)), "getFare(5)", "base ₱30, ₱5 a km", "₱30 + 5 × ₱5", "₱55"),
      ],
    },
  ],

  "spot-pillars": [
    {
      title: "Library",
      segments: [
        w("- fines : double / + payFine(amount : double)", "enc", "Hidden data, changed through a method.", HINT_PILLAR, "Fines change only through payFine()"),
        w("Book has no coverColor", "abs", "Loans don't need it.", HINT_PILLAR, "The cover color is left out"),
        w("Ebook ——▷ Book", "inh", "Ebook gets Book's title and author.", HINT_PILLAR, "Title and author are written once, in Book"),
        w("getLoanDays() in Book and Magazine", "poly", "One call, a different answer from each.", HINT_PILLAR, "A book is lent for 14 days, a magazine for 3"),
        w("+ borrow() refuses a fourth book", "enc", "The method guards the hidden loan count.", HINT_PILLAR, "Members can't go over the limit"),
        w("Member keeps name and card number only", "abs", "Height and hobbies are left out.", HINT_PILLAR, "Only what loans need"),
      ],
    },
    {
      title: "Ride app",
      segments: [
        w("- rating : double / + rate(stars : int)", "enc", "The rating changes only through rate().", HINT_PILLAR, "No class sets the rating directly"),
        w("Driver has no favoriteSong", "abs", "The app doesn't need it.", HINT_PILLAR, "The driver's favorite song is left out"),
        w("MotorRide ——▷ Ride", "inh", "MotorRide gets the pickup and drop-off from Ride.", HINT_PILLAR, "Pickup and drop-off are written once"),
        w("getFare() in MotorRide and CarRide", "poly", "Each overrides it with its own rate.", HINT_PILLAR, "Each computes its own fare"),
        w("+ rate(stars : int) refuses 6 stars", "enc", "The method guards the hidden rating.", HINT_PILLAR, "Only 1 to 5 stars are accepted"),
        w("describe() in Rider and Driver", "poly", "One call, a different answer from each.", HINT_PILLAR, "Each answers describe() its own way"),
      ],
    },
  ],
};

export const GO4_CONCEPTS = BASE_CONCEPTS.map((concept) => ({
  ...concept,
  check: { ...concept.check, sets: [...concept.check.sets, ...(EXTRA_SETS[concept.id] ?? [])] },
}));
