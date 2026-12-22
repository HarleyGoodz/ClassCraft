/*
 * go2Concepts.js: the concept breakdown for General Objective 2 (Class Construction).
 * Purpose: after Classes and Objects (GO1) taught the parts of a class, GO2 teaches how to
 * write them in UML class-diagram notation: an attribute line, a method line, spotting and
 * fixing broken lines, and finally building a whole class box from a story.
 * What it does: exports GO2_CONCEPTS in a suggested order, in the same shape as GO1_CONCEPTS
 * (requires, summary, check with five standard sets and two harder ones). The checks are
 * hands-on:
 *   rename (match "code", layout "wide"): type the UML line. Spaces don't matter. An item may
 *     give `pattern` (on the line without spaces) to accept any sensible parameter name.
 *   sort (layout "list", preview): drag each candidate line of a story into the class box's
 *     compartments or onto "Doesn't belong" (BuildBoard.jsx).
 * Every check is saved as a learning attempt (activity "learn-construction", scenario = concept id).
 */

export const GO2_ACTIVITY_KEY = "learn-construction";

// One line to sort. note: the context shown next to it.
const w = (text, bin, why, hint, note) => ({ text, bin, why, hint, note });
// One line to write or fix by typing. pattern: a RegExp for the line without spaces (optional).
const fix = (given, context, accept, okWhy, why, pattern) => ({ given, context, accept, okWhy, why, pattern });

// A parameter name: starts lowercase, then letters or digits.
const P = "[a-z][A-Za-z0-9]*";
const re = (source) => new RegExp(`^${source}$`);

// The shape of a line, shown above the boxes as labelled pieces: [text, what it is].
const ATTR_SHAPE = [["-", "visibility"], ["fullName", "name"], [":", ""], ["String", "type"]];
const METHOD_SHAPE = [["+", "visibility"], ["setTemperature", "name"], ["(", ""], ["celsius", "parameter"], [":", ""], ["double", "its type"], [")", ""], [":", ""], ["void", "return type"]];

/* ---------------- Build the class ---------------- */
const BUILD_BINS = [
  { id: "name", label: "Class name", tone: "class", miss: "The top box holds the class name: one singular noun, in PascalCase. Is “{item}” that?" },
  { id: "attr", label: "Attribute", tone: "attribute", miss: "The middle box holds details: a name and a type, no parentheses. Does “{item}” look like that?" },
  { id: "method", label: "Method", tone: "method", miss: "The bottom box holds actions: they have parentheses. Does “{item}”?" },
  { id: "out", label: "Doesn't belong", tone: "not", miss: "“Doesn't belong” is for lines of another class, or things the app never needs. Is “{item}” about this class?" },
];
// The candidate lines are written in answer order (name, attributes, methods, then the ones
// that don't belong); mix() shows them in a fixed mixed order so the order gives nothing away.
const MIX_ORDER = [4, 0, 7, 2, 6, 1, 8, 3, 5];
const mix = (items) => MIX_ORDER.filter((i) => i < items.length).map((i) => items[i]);
const HINT_BUILD = "Does the story need it? Then: is it the name, a detail every object has, or something the app does? Also check the sign, the type and the spelling.";

const BASE_CONCEPTS = [
  /* ======================================================================= */
  {
    id: "attribute-notation",
    title: "Attribute notation",
    summary: "An attribute line is visibility name : type, like - balance : double.",
    requires: [],
    check: {
      type: "rename",
      match: "code",
      layout: "wide",
      fieldLabel: "Attribute line",
      lenient: true,
      prompt: "Write each attribute in UML.",
      how: "Each box tells you the visibility, the name and the type. Open Show me how to see the order they go in.",
      shapeNote: "Write the parts in this order:",
      shape: [ATTR_SHAPE],
      sets: [
        {
          title: "Student",
          boxes: [
            fix("fullName", "A private attribute fullName that holds text (String), like \"Maria Santos\".", ["- fullName : String"], "Sign, name, colon, type.", "Start with the sign for private, then name : type."),
            fix("yearLevel", "A public attribute yearLevel that holds a whole number (int), like 10.", ["+ yearLevel : int"], "A whole number is int.", "Which type holds whole numbers?"),
            fix("gpa", "A private attribute gpa that holds a decimal (double), like 1.75.", ["- gpa : double"], "Decimals are double.", "Which type holds numbers with decimals?"),
            fix("isEnrolled", "A protected attribute isEnrolled that holds true or false (boolean).", ["# isEnrolled : boolean"], "Yes/no is boolean.", "Which type holds true or false?"),
          ],
        },
        {
          title: "Product",
          boxes: [
            fix("name", "A public attribute name that holds text (String), like \"Iced coffee\".", ["+ name : String"], "Text is String.", "Sign first, then name : type."),
            fix("price", "A private attribute price that holds a decimal (double), like 125.50.", ["- price : double"], "Money has decimals: double.", "Money has centavos. Which type?"),
            fix("stock", "A protected attribute stock that holds a whole number (int), like 48.", ["# stock : int"], "Counted things are int.", "You count stock in whole pieces."),
            fix("- isOnSale : boolean", "A private attribute isOnSale that holds true or false (boolean).", ["- isOnSale : boolean"], "Already written correctly.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Flight",
          boxes: [
            fix("flightNo", "A public attribute flightNo that holds text (String), like \"PR 1845\".", ["+ flightNo : String"], "Letters and digits: String.", "It has letters in it. Which type holds text?"),
            fix("seatsLeft", "A private attribute seatsLeft that holds a whole number (int), like 12.", ["- seatsLeft : int"], "A count: int.", "Seats are counted in whole numbers."),
            fix("fare", "A private attribute fare that holds a decimal (double), like 2899.00.", ["- fare : double"], "Money: double.", "Which type holds decimals?"),
            fix("isDelayed", "A package attribute isDelayed that holds true or false (boolean).", ["~ isDelayed : boolean"], "Yes/no: boolean.", "Which type holds true or false?"),
          ],
        },
      ],
      hardSets: [
        {
          title: "Contact",
          boxes: [
            fix("mobileNo", "A private attribute mobileNo that holds digits like \"09171234567\". It keeps its leading 0 and is never added up.", ["- mobileNo : String"], "It keeps its leading 0 and is never used in math: String.", "It's digits, but would you ever add phone numbers? What happens to the leading 0 in an int?"),
            fix("zipCode", "A private attribute zipCode that holds a code like \"6000\". It is never used in math.", ["- zipCode : String"], "A code, not an amount: String.", "Is it an amount you calculate with, or a code?"),
            fix("pin", "A private attribute pin that holds four digits like \"0420\". It can start with 0 and is never used in math.", ["- pin : String"], "Can start with 0 and is never used in math: String.", "Could it start with 0? Is it ever calculated?"),
            fix("nickname", "A public attribute nickname that holds text (String).", ["+ nickname : String"], "Public attributes use +.", "Read the context: who may use it?"),
            fix("- age : int", "A private attribute age that holds a whole number (int), like 34.", ["- age : int"], "Already right: a count of years is int.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Vehicle",
          boxes: [
            fix("speed", "A protected attribute speed that holds a decimal (double).", ["# speed : double"], "Protected is #.", "Subclasses use it directly. Which sign is that?"),
            fix("plateNo", "A private attribute plateNo that holds text (String), like \"ABC 1234\".", ["- plateNo : String"], "Private text: - plateNo : String.", "Sign, name, colon, type."),
            fix("fleetCode", "A package attribute fleetCode that holds text (String).", ["~ fleetCode : String"], "Package visibility is ~.", "Only classes in the same package. Which sign?"),
            fix("- seats int", "A private attribute seats that holds a whole number (int), like 15.", ["- seats : int"], "The colon separates name and type.", "Something is missing between the name and the type."),
            fix("# fuelLevel : double", "A protected attribute fuelLevel that holds a decimal (double), like 42.5.", ["# fuelLevel : double"], "Already right: protected is #, decimals are double.", "This line was already right. Put it back."),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "method-notation",
    title: "Method notation",
    summary: "A method line (UML calls it an operation) is visibility name(param : type) : returnType.",
    requires: ["attribute-notation"],
    check: {
      type: "rename",
      match: "code",
      layout: "wide",
      fieldLabel: "Method line",
      lenient: true,
      prompt: "Write each method in UML.",
      how: "Each box tells you every part of the operation. Open Show me how to see the order they go in.",
      shapeNote: "Write the parts in this order (no parameters: empty ( ) ):",
      shape: [METHOD_SHAPE],
      sets: [
        {
          title: "BankAccount",
          boxes: [
            fix("deposit()", "A public operation deposit that takes a decimal (double) parameter named amount (e.g. 500.00), and returns nothing (void).", ["+ deposit(amount : double) : void"], "Input amount : double, returns void.", "It needs the amount (a decimal), and it gives nothing back.", re(`\\+deposit\\(${P}:double\\):void`)),
            fix("getBalance()", "A public operation getBalance that takes no parameters, and returns a decimal (double).", ["+ getBalance() : double"], "No input, returns double.", "What type comes back? Where does it go?"),
            fix("withdraw()", "A public operation withdraw that takes a decimal (double) parameter named amount (e.g. 500.00), and returns true or false (boolean).", ["+ withdraw(amount : double) : boolean"], "Amount in, true/false out.", "It needs the amount, and answers yes or no.", re(`\\+withdraw\\(${P}:double\\):boolean`)),
            fix("- getOwner() : String", "A private operation getOwner that takes no parameters, and returns text (String).", ["- getOwner() : String"], "Already written correctly.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Student",
          boxes: [
            fix("enroll()", "A public operation enroll that takes a Course object (Course) parameter named course, and returns nothing (void).", ["+ enroll(course : Course) : void"], "An input's type can be another class.", "Signs up for which course? The type can be a class.", re(`\\+enroll\\(${P}:Course\\):void`)),
            fix("addGrade()", "A public operation addGrade that takes a text (String) parameter named subject (e.g. \"Math\") and a decimal (double) parameter named grade (e.g. 1.75), and returns nothing (void).", ["+ addGrade(subject : String, grade : double) : void"], "Two inputs, separated by a comma.", "It needs two inputs, separated by a comma, and returns nothing.", re(`\\+addGrade\\(${P}:String,${P}:double\\):void`)),
            fix("countAbsences()", "A private operation countAbsences that takes no parameters, and returns a whole number (int).", ["- countAbsences() : int"], "A count comes back: int.", "What type is a count of days?"),
            fix("isPassing()", "A public operation isPassing that takes no parameters, and returns true or false (boolean).", ["+ isPassing() : boolean"], "Yes/no comes back: boolean.", "What type is a yes/no answer?"),
          ],
        },
        {
          title: "Thermostat",
          boxes: [
            fix("setTemperature()", "A public operation setTemperature that takes a decimal (double) parameter named celsius (e.g. 24.5), and returns nothing (void).", ["+ setTemperature(celsius : double) : void"], "One decimal input, nothing back.", "What must it be given, and does it give anything back?", re(`\\+setTemperature\\(${P}:double\\):void`)),
            fix("+ turnOff() : void", "A public operation turnOff that takes no parameters, and returns nothing (void).", ["+ turnOff() : void"], "Already written correctly.", "This line was already right. Put it back."),
            fix("getTemperature()", "A public operation getTemperature that takes no parameters, and returns a decimal (double).", ["+ getTemperature() : double"], "A decimal comes back.", "What type is a temperature reading?"),
            fix("schedule()", "A protected operation schedule that takes a whole-number (int) parameter named hour (e.g. 7) and a decimal (double) parameter named celsius (e.g. 24.5), and returns nothing (void).", ["# schedule(hour : int, celsius : double) : void"], "Two inputs: hour and temperature.", "When (a whole hour) and how warm (a decimal)?", re(`#schedule\\(${P}:int,${P}:double\\):void`)),
          ],
        },
      ],
      hardSets: [
        {
          title: "Library",
          boxes: [
            fix("+ borrow(Book) : boolean", "A public operation borrow that takes a Book object (Book) parameter named book, and returns true or false (boolean).", ["+ borrow(book : Book) : boolean"], "UML writes a name first, then : type.", "Only a type is written. UML wants name : type.", re(`\\+borrow\\(${P}:Book\\):boolean`)),
            fix("+ search(String title) : Book", "A public operation search that takes a text (String) parameter named title (e.g. \"Noli Me Tangere\"), and returns a Book object (Book).", ["+ search(title : String) : Book"], "That was Java order. UML is name : type.", "That's Java order. What comes first in UML?", re(`\\+search\\(${P}:String\\):Book`)),
            fix("printList()", "A public operation printList that takes no parameters, and returns nothing (void).", ["+ printList() : void"], "Printing returns nothing: void.", "Printing shows something, but does the caller receive a value?"),
            fix("- checkLimit()", "A private operation checkLimit that takes no parameters, and returns true or false (boolean).", ["- checkLimit() : boolean"], "Methods can be private too.", "The sign is right. What comes back?"),
            fix("+ countBooks() : int", "A public operation countBooks that takes no parameters, and returns a whole number (int).", ["+ countBooks() : int"], "Already right: a count comes back as int.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Ride",
          boxes: [
            fix("rate()", "A public operation rate that takes a whole-number (int) parameter named stars (e.g. 5) and a text (String) parameter named comment (e.g. \"Smooth ride\"), and returns nothing (void).", ["+ rate(stars : int, comment : String) : void"], "Two inputs, comma-separated.", "It needs the stars and the comment.", re(`\\+rate\\(${P}:int,${P}:String\\):void`)),
            fix("+ assignDriver(driver : String) : void", "A public operation assignDriver that takes a Driver object (Driver) parameter named driver, and returns nothing (void).", ["+ assignDriver(driver : Driver) : void"], "The input is a Driver object, not a name.", "It links a driver, not a driver's name. What type is a driver?", re(`\\+assignDriver\\(${P}:Driver\\):void`)),
            fix("+ getFare(distance : double) : double", "A public operation getFare that takes no parameters, and returns a decimal (double).", ["+ getFare() : double"], "The ride already knows its distance: no input.", "Does it need to be told the distance?"),
            fix("+ addStop(stop : String, ) : void", "A public operation addStop that takes a text (String) parameter named stop (e.g. \"SM City\"), and returns nothing (void).", ["+ addStop(stop : String) : void"], "No trailing comma.", "Look at the end of the inputs.", re(`\\+addStop\\(${P}:String\\):void`)),
            fix("+ cancel() : void", "A public operation cancel that takes no parameters, and returns nothing (void).", ["+ cancel() : void"], "Already right: nothing comes back, so void.", "This line was already right. Put it back."),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "fix-line",
    title: "Fix the UML line",
    summary: "Every UML line follows one pattern: sign, name, (inputs) for methods, then : type.",
    requires: ["attribute-notation", "method-notation"],
    check: {
      type: "rename",
      match: "code",
      layout: "wide",
      fieldLabel: "UML line",
      prompt: "Fix the broken lines.",
      how: "Each box says what the line should be. Fix the part that's off. Lines that are already right stay as they are.",
      shapeNote: "A correct line is built like this:",
      shape: [ATTR_SHAPE, METHOD_SHAPE],
      sets: [
        {
          title: "Student",
          boxes: [
            fix("- age int", "A private attribute age that holds a whole number (int).", ["- age : int"], "A colon goes between the name and the type.", "Something is missing between the name and the type."),
            fix("+ getName : String", "A public operation getName that takes no parameters, and returns text (String).", ["+ getName() : String"], "Methods always have parentheses.", "How can you tell a method from an attribute?"),
            fix("enroll(course : Course) : void", "A public operation enroll that takes a Course object (Course) parameter named course, and returns nothing (void).", ["+ enroll(course : Course) : void"], "Every line starts with its visibility sign.", "What is missing at the very start?", re(`\\+enroll\\(${P}:Course\\):void`)),
            fix("- fullName : String", "A private attribute fullName that holds text (String).", ["- fullName : String"], "Already right.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Order",
          boxes: [
            fix("- total double", "A private attribute total that holds a decimal (double).", ["- total : double"], "name : type.", "Something is missing between the name and the type."),
            fix("+ cancel() void", "A public operation cancel that takes no parameters, and returns nothing (void).", ["+ cancel() : void"], "A colon before the return type.", "Look between ) and the type."),
            fix("+ addItem(item : Item) : void", "A public operation addItem that takes an Item object (Item) parameter named item, and returns nothing (void).", ["+ addItem(item : Item) : void"], "Already right.", "This line was already right. Put it back."),
            fix("- status : string", "A private attribute status that holds text (String).", ["- status : String"], "String starts with a capital S.", "Check the type's spelling."),
          ],
        },
        {
          title: "Car",
          boxes: [
            fix("+ rent(days : int)", "A public operation rent that takes a whole-number (int) parameter named days (e.g. 3), and returns a decimal (double).", ["+ rent(days : int) : double"], "A method that gives something back names its type.", "It gives back a price. Where does that go?", re(`\\+rent\\(${P}:int\\):double`)),
            fix("- plateNo: String", "A private attribute plateNo that holds text (String).", ["- plateNo : String"], "Already right. Spaces around the colon don't matter.", "This one is fine: spacing doesn't change the meaning. Put it back."),
            fix("model : String", "A private attribute model that holds text (String).", ["- model : String"], "Every line starts with its sign.", "What is missing at the start?"),
            fix("+ isAvailable() :", "A public operation isAvailable that takes no parameters, and returns true or false (boolean).", ["+ isAvailable() : boolean"], "The type after the colon can't be empty.", "The colon is there. What comes after it?"),
          ],
        },
      ],
      hardSets: [
        {
          title: "Java habits",
          boxes: [
            fix("+ withdraw(double amount) : boolean", "A public operation withdraw that takes a decimal (double) parameter named amount (e.g. 500.00), and returns true or false (boolean).", ["+ withdraw(amount : double) : boolean"], "UML writes name : type, the other way round from Java.", "That's Java order. What comes first in UML?", re(`\\+withdraw\\(${P}:double\\):boolean`)),
            fix("+ void print()", "A public operation print that takes no parameters, and returns nothing (void).", ["+ print() : void"], "The return type goes at the end, after a colon.", "Where does UML put the return type?"),
            fix("- int count", "A private attribute count that holds a whole number (int).", ["- count : int"], "name : type.", "That's Java order. How does UML write it?"),
            fix("+ getTotal() : double", "A public operation getTotal that takes no parameters, and returns a decimal (double).", ["+ getTotal() : double"], "Already right.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Look closely",
          boxes: [
            fix("+ setPrice(price : double : void", "A public operation setPrice that takes a decimal (double) parameter named price (e.g. 99.50), and returns nothing (void).", ["+ setPrice(price : double) : void"], "Every ( needs a ).", "Count the brackets.", re(`\\+setPrice\\(${P}:double\\):void`)),
            fix("- is paid : boolean", "A private attribute isPaid that holds true or false (boolean).", ["- isPaid : boolean"], "Names have no spaces: camelCase.", "Can a name contain a space?"),
            fix("+ Deposit(amount : double) : void", "A public operation deposit that takes a decimal (double) parameter named amount (e.g. 500.00), and returns nothing (void).", ["+ deposit(amount : double) : void"], "Method names start with a lowercase letter.", "Check the first letter of the name.", re(`\\+deposit\\(${P}:double\\):void`)),
            fix("* balance : double", "A private attribute balance that holds a decimal (double).", ["- balance : double"], "* is not a visibility sign. Private is -.", "Which signs exist? - + # ~"),
            fix("~ log(entry : String) : void", "A package operation log that takes a text (String) parameter named entry (e.g. \"Saved\"), and returns nothing (void).", ["~ log(entry : String) : void"], "Already right: ~ is package visibility.", "This line was already right. Put it back."),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "build-class",
    title: "Build the class",
    summary: "Read the story, then build the whole class box: its name, attributes and methods.",
    requires: ["attribute-notation", "method-notation", "fix-line"],
    check: {
      type: "sort",
      layout: "list",
      preview: true,
      prompt: "Build the class from the story.",
      bins: BUILD_BINS,
      sets: [
        {
          title: "Café menu",
          story: "A café app keeps every drink on its menu. Each drink has a name, a price in pesos and centavos, and whether it is available today. Only the drink itself may change these details directly. From any screen, staff can tell a drink its new price, and the menu screen asks the drink for its price to show it. Customers chat while they wait.",
          segments: mix([
            w("Drink", "name", "The thing the app keeps many of, singular and PascalCase.", HINT_BUILD),
            w("- name : String", "attr", "Every drink has a name: text.", HINT_BUILD),
            w("- price : double", "attr", "Every drink has a price: a decimal.", HINT_BUILD),
            w("- isAvailable : boolean", "attr", "Available today or not: boolean.", HINT_BUILD),
            w("+ setPrice(price : double) : void", "method", "Staff change the price: a method with the new price as input.", HINT_BUILD),
            w("+ getPrice() : double", "method", "The screen shows the price: a method that gives it back.", HINT_BUILD),
            w("+ chat() : void", "out", "Customers chat in real life. The app never does it.", HINT_BUILD),
            w("- price : String", "out", "Price is money, so double. This line has the wrong type.", HINT_BUILD),
          ]),
        },
        {
          title: "Library loans",
          story: "A library app records every loan. A loan keeps its due date, written like \"2026-06-30\", and whether it was returned. Only the loan itself may change these details directly. Any part of the app can renew a loan for a whole number of days, and can ask a loan whether it is overdue. Members read at home.",
          segments: mix([
            w("Loan", "name", "The app records many loans.", HINT_BUILD),
            w("- dueDate : String", "attr", "Every loan has a due date.", HINT_BUILD),
            w("- isReturned : boolean", "attr", "Returned or not: boolean.", HINT_BUILD),
            w("+ renew(days : int) : void", "method", "Members renew for some days: an int input.", HINT_BUILD),
            w("+ isOverdue() : boolean", "method", "The app tells yes or no: boolean.", HINT_BUILD),
            w("+ read() : void", "out", "Reading happens at home. The app never sees it.", HINT_BUILD),
            w("Loans", "out", "A class name is singular. The right name is Loan.", HINT_BUILD),
            w("+ renew : void", "out", "Broken: a method needs parentheses and its input.", HINT_BUILD),
          ]),
        },
        {
          title: "Gym members",
          story: "A gym app keeps each member's name and how many visits they have made, counted in whole numbers. Only the member itself may change these details directly. When a member checks in, the front desk tells the member to record the visit, and it can ask the member how many visits it has. Members sweat a lot.",
          segments: mix([
            w("Member", "name", "The gym keeps many members.", HINT_BUILD),
            w("- name : String", "attr", "Every member has a name.", HINT_BUILD),
            w("- visits : int", "attr", "Visits are counted: int.", HINT_BUILD),
            w("+ checkIn() : void", "method", "Recorded each time the member checks in.", HINT_BUILD),
            w("+ getVisits() : int", "method", "The desk sees the count: a method that gives it back.", HINT_BUILD),
            w("+ sweat() : void", "out", "Real life only.", HINT_BUILD),
            w("- visits : double", "out", "You can't make half a visit: visits are int.", HINT_BUILD),
            w("gymApp", "out", "That's the system itself, and not PascalCase either.", HINT_BUILD),
          ]),
        },
      ],
      hardSets: [
        {
          title: "Parking",
          story: "A parking app tracks each parking slot: its code, like \"B2-14\", the hourly rate in pesos and centavos, and whether it is taken. Only the slot itself may change these details directly. Any driver can reserve a slot for a whole number of hours, and the slot gives back the cost. Any guard can free a slot. Drivers honk when the line is long.",
          segments: mix([
            w("ParkingSlot", "name", "The app tracks many slots. Two words, PascalCase.", HINT_BUILD),
            w("- code : String", "attr", "\"B2-14\" is a code: String.", HINT_BUILD),
            w("- hourlyRate : double", "attr", "Money: double.", HINT_BUILD),
            w("- isTaken : boolean", "attr", "Taken or not: boolean.", HINT_BUILD),
            w("+ reserve(hours : int) : double", "method", "Hours go in, the cost comes back.", HINT_BUILD),
            w("+ free() : void", "method", "Guards free a slot; nothing comes back.", HINT_BUILD),
            w("- code : int", "out", "B2-14 has letters and a dash: not an int.", HINT_BUILD),
            w("+ reserve(hours : int) : void", "out", "The story says the app gives back the cost, so void is wrong.", HINT_BUILD),
            w("+ honk() : void", "out", "Real life only.", HINT_BUILD),
          ]),
        },
        {
          title: "Clinic visits",
          story: "A clinic app records each consultation: the patient's name, the fee in pesos and centavos, and the diagnosis. Only the consultation itself may change these details directly. From their own screens, the doctor can add a note to a consultation, and the cashier can apply a discount percentage, which gives back the new fee. Patients wait in the lobby.",
          segments: mix([
            w("Consultation", "name", "The clinic records many consultations.", HINT_BUILD),
            w("- patientName : String", "attr", "Text: String.", HINT_BUILD),
            w("- fee : double", "attr", "Money: double.", HINT_BUILD),
            w("- diagnosis : String", "attr", "Text: String.", HINT_BUILD),
            w("+ addNote(note : String) : void", "method", "The note goes in; nothing comes back.", HINT_BUILD),
            w("+ applyDiscount(percent : double) : double", "method", "The percentage goes in, the new fee comes back.", HINT_BUILD),
            w("+ applyDiscount() : double", "out", "Which discount? It needs the percentage as input.", HINT_BUILD),
            w("consultation", "out", "Class names start with a capital: Consultation.", HINT_BUILD),
            w("+ waitInLobby() : void", "out", "Real life only.", HINT_BUILD),
          ]),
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
  "attribute-notation": [
    {
      title: "Book",
      boxes: [
        fix("title", "A public attribute title that holds text (String), like \"Noli Me Tangere\".", ["+ title : String"], "Text is String.", "Sign first, then name : type."),
        fix("pages", "A private attribute pages that holds a whole number (int), like 232.", ["- pages : int"], "A count: int.", "Pages are counted in whole numbers. Which type?"),
        fix("price", "A private attribute price that holds a decimal (double), like 350.75.", ["- price : double"], "Money has decimals: double.", "Money has centavos. Which type?"),
        fix("isBorrowed", "A protected attribute isBorrowed that holds true or false (boolean).", ["# isBorrowed : boolean"], "Yes/no: boolean.", "Which type holds true or false?"),
      ],
    },
    {
      title: "Employee",
      boxes: [
        fix("employeeId", "A private attribute employeeId that holds text (String), like \"EMP-0042\".", ["- employeeId : String"], "Letters, a dash and digits: String.", "It has letters and a dash in it. Which type holds text?"),
        fix("salary", "A protected attribute salary that holds a decimal (double), like 25000.00.", ["# salary : double"], "Money: double.", "Which type holds decimals?"),
        fix("jobTitle", "A public attribute jobTitle that holds text (String).", ["+ jobTitle : String"], "Public attributes use +.", "Read the context: who may use it?"),
        fix("- isFullTime : boolean", "A private attribute isFullTime that holds true or false (boolean).", ["- isFullTime : boolean"], "Already written correctly.", "This line was already right. Put it back."),
      ],
    },
  ],

  "method-notation": [
    {
      title: "ShoppingCart",
      boxes: [
        fix("addItem()", "A public operation addItem that takes an Item object (Item) parameter named item, and returns nothing (void).", ["+ addItem(item : Item) : void"], "An input's type can be another class.", "What does it add, and what type is that? Does anything come back?", re(`\\+addItem\\(${P}:Item\\):void`)),
        fix("getTotal()", "A public operation getTotal that takes no parameters, and returns a decimal (double).", ["+ getTotal() : double"], "No input, a decimal comes back.", "What type is a price? Where does the return type go?"),
        fix("isEmpty()", "A private operation isEmpty that takes no parameters, and returns true or false (boolean).", ["- isEmpty() : boolean"], "Yes/no comes back: boolean.", "What type is a yes/no answer?"),
        fix("+ clear() : void", "A public operation clear that takes no parameters, and returns nothing (void).", ["+ clear() : void"], "Already written correctly.", "This line was already right. Put it back."),
      ],
    },
    {
      title: "Pet",
      boxes: [
        fix("feed()", "A public operation feed that takes a decimal (double) parameter named grams (e.g. 150.5), and returns nothing (void).", ["+ feed(grams : double) : void"], "One decimal input, nothing back.", "What must it be given, and does it give anything back?", re(`\\+feed\\(${P}:double\\):void`)),
        fix("getAge()", "A protected operation getAge that takes no parameters, and returns a whole number (int).", ["# getAge() : int"], "A whole number comes back: int.", "What type is a number of whole years?"),
        fix("vaccinate()", "A public operation vaccinate that takes a text (String) parameter named vaccine (e.g. \"Rabies\") and a text (String) parameter named date (e.g. \"2026-03-14\"), and returns nothing (void).", ["+ vaccinate(vaccine : String, date : String) : void"], "Two inputs, separated by a comma.", "It needs two inputs, and does anything come back?", re(`\\+vaccinate\\(${P}:String,${P}:String\\):void`)),
        fix("+ getName() : String", "A public operation getName that takes no parameters, and returns text (String).", ["+ getName() : String"], "Already written correctly.", "This line was already right. Put it back."),
      ],
    },
  ],

  "fix-line": [
    {
      title: "Book",
      boxes: [
        fix("- pages int", "A private attribute pages that holds a whole number (int).", ["- pages : int"], "A colon goes between the name and the type.", "Something is missing between the name and the type."),
        fix("+ getTitle : String", "A public operation getTitle that takes no parameters, and returns text (String).", ["+ getTitle() : String"], "Methods always have parentheses.", "How can you tell a method from an attribute?"),
        fix("- author : String", "A private attribute author that holds text (String).", ["- author : String"], "Already right.", "This line was already right. Put it back."),
        fix("borrow() : boolean", "A public operation borrow that takes no parameters, and returns true or false (boolean).", ["+ borrow() : boolean"], "Every line starts with its visibility sign.", "What is missing at the very start?"),
      ],
    },
    {
      title: "Payment",
      boxes: [
        fix("- amount : Double", "A private attribute amount that holds a decimal (double).", ["- amount : double"], "Basic types like double, int and boolean are written in lowercase.", "Look at how the type is written, letter by letter."),
        fix("+ refund() boolean", "A public operation refund that takes no parameters, and returns true or false (boolean).", ["+ refund() : boolean"], "A colon before the return type.", "Look between ) and the type."),
        fix("+ getDate() : String", "A public operation getDate that takes no parameters, and returns text (String).", ["+ getDate() : String"], "Already right.", "This line was already right. Put it back."),
        fix("+ pay(amount : double)", "A public operation pay that takes a decimal (double) parameter named amount (e.g. 500.00), and returns true or false (boolean).", ["+ pay(amount : double) : boolean"], "A method that gives something back names its type.", "It answers yes or no. Is that written anywhere in the line?", re(`\\+pay\\(${P}:double\\):boolean`)),
      ],
    },
  ],

  "build-class": [
    {
      title: "Bus trips",
      story: "A bus company app records every trip. Each trip keeps its route, its departure time, written like \"6:30 AM\", and how many seats are still free. Only the trip itself may change these details directly. Any passenger can book a number of seats on a trip, and the trip answers whether it worked. Anyone can also ask the trip how many seats are left. Passengers sleep on the way.",
      segments: mix([
        w("Trip", "name", "The app records many trips, singular and PascalCase.", HINT_BUILD),
        w("- route : String", "attr", "Every trip has a route: text.", HINT_BUILD),
        w("- departureTime : String", "attr", "Every trip has a departure time.", HINT_BUILD),
        w("- freeSeats : int", "attr", "Seats are counted: int.", HINT_BUILD),
        w("+ book(seats : int) : boolean", "method", "The number of seats goes in, yes or no comes back.", HINT_BUILD),
        w("+ getFreeSeats() : int", "method", "The app shows the count: a method that gives it back.", HINT_BUILD),
        w("+ sleep() : void", "out", "Passengers sleep in real life. The app never does it.", HINT_BUILD),
        w("- freeSeats : boolean", "out", "Free seats are a count, not a yes or no.", HINT_BUILD),
      ]),
    },
    {
      title: "Pet clinic",
      story: "A pet clinic app keeps every pet: its name, its species, and its weight in kilograms, like 12.5. The name and the weight belong to the pet alone. The species is also used directly by the Dog and Cat classes made from Pet, but by no one else. From anywhere in the app, the vet can update a pet's weight, and anyone can ask whether the pet is due for a vaccine. Pets bark in the waiting room.",
      segments: mix([
        w("Pet", "name", "The clinic keeps many pets.", HINT_BUILD),
        w("- name : String", "attr", "Every pet has a name: text.", HINT_BUILD),
        w("# species : String", "attr", "Every pet has a species: text. Dog and Cat, made from Pet, use it directly, so it is protected (#).", HINT_BUILD),
        w("- weight : double", "attr", "12.5 has a decimal: double.", HINT_BUILD),
        w("+ updateWeight(kg : double) : void", "method", "The new weight goes in; nothing comes back.", HINT_BUILD),
        w("+ isDueForVaccine() : boolean", "method", "The app tells yes or no: boolean.", HINT_BUILD),
        w("+ bark() : void", "out", "Real life only.", HINT_BUILD),
        w("- weight : int", "out", "A weight like 12.5 has a decimal, so int is the wrong type.", HINT_BUILD),
      ]),
    },
  ],
};

export const GO2_CONCEPTS = BASE_CONCEPTS.map((concept) => ({
  ...concept,
  check: { ...concept.check, sets: [...concept.check.sets, ...(EXTRA_SETS[concept.id] ?? [])] },
}));
