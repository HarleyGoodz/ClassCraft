/*
 * go2Concepts.js: the concept breakdown for General Objective 2 (Class Construction).
 * Purpose: after Classes and Objects (GO1) taught the parts of a class, GO2 teaches how to
 * write them in UML class-diagram notation: an attribute line, a method line, spotting and
 * fixing broken lines, and finally building a whole class box from a story.
 * What it does: exports GO2_CONCEPTS in a suggested order, in the same shape as GO1_CONCEPTS
 * (requires, summary, check with three standard sets and two harder ones). The checks are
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

export const GO2_CONCEPTS = [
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
      prompt: "Write each attribute in UML.",
      how: "Write visibility name : type. Types: String (text), int (whole number), double (decimals), boolean (true/false).",
      sets: [
        {
          title: "Student",
          boxes: [
            fix("fullName", "Private. Holds text like \"Maria Santos\"", ["- fullName : String"], "Sign, name, colon, type.", "Start with the sign for private, then name : type."),
            fix("yearLevel", "Private. Holds a whole number like 10", ["- yearLevel : int"], "A whole number is int.", "Which type holds whole numbers?"),
            fix("gpa", "Private. Holds a decimal like 1.75", ["- gpa : double"], "Decimals are double.", "Which type holds numbers with decimals?"),
            fix("isEnrolled", "Private. Holds true or false", ["- isEnrolled : boolean"], "Yes/no is boolean.", "Which type holds true or false?"),
          ],
        },
        {
          title: "Product",
          boxes: [
            fix("name", "Private. Text like \"Iced coffee\"", ["- name : String"], "Text is String.", "Sign first, then name : type."),
            fix("price", "Private. Money like 125.50", ["- price : double"], "Money has decimals: double.", "Money has centavos. Which type?"),
            fix("stock", "Private. Counted pieces like 48", ["- stock : int"], "Counted things are int.", "You count stock in whole pieces."),
            fix("- isOnSale : boolean", "Private. true or false", ["- isOnSale : boolean"], "Already written correctly.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Flight",
          boxes: [
            fix("flightNo", "Private. A code like \"PR 1845\"", ["- flightNo : String"], "Letters and digits: String.", "It has letters in it. Which type holds text?"),
            fix("seatsLeft", "Private. A count like 12", ["- seatsLeft : int"], "A count: int.", "Seats are counted in whole numbers."),
            fix("fare", "Private. Money like 2899.00", ["- fare : double"], "Money: double.", "Which type holds decimals?"),
            fix("isDelayed", "Private. true or false", ["- isDelayed : boolean"], "Yes/no: boolean.", "Which type holds true or false?"),
          ],
        },
      ],
      hardSets: [
        {
          title: "Contact",
          boxes: [
            fix("mobileNo", "Private. Digits like \"09171234567\", never added up", ["- mobileNo : String"], "It keeps its leading 0 and is never used in math: String.", "It's digits, but would you ever add phone numbers? What happens to the leading 0 in an int?"),
            fix("zipCode", "Private. A code like \"6000\"", ["- zipCode : String"], "A code, not an amount: String.", "Is it an amount you calculate with, or a code?"),
            fix("pin", "Private. Four digits like \"0420\"", ["- pin : String"], "Can start with 0 and is never used in math: String.", "Could it start with 0? Is it ever calculated?"),
            fix("nickname", "Public: any class may read it. Text", ["+ nickname : String"], "Public attributes use +.", "Read the context: who may use it?"),
            fix("- age : int", "Private. A whole number like 34", ["- age : int"], "Already right: a count of years is int.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Vehicle",
          boxes: [
            fix("speed", "Protected: subclasses Car and Bus use it. A decimal", ["# speed : double"], "Protected is #.", "Subclasses use it directly. Which sign is that?"),
            fix("plateNo", "Private. A code like \"ABC 1234\"", ["- plateNo : String"], "Private text: - plateNo : String.", "Sign, name, colon, type."),
            fix("fleetCode", "Package: only classes in the fleet package. Text", ["~ fleetCode : String"], "Package visibility is ~.", "Only classes in the same package. Which sign?"),
            fix("- seats int", "Private. A count like 15", ["- seats : int"], "The colon separates name and type.", "Something is missing between the name and the type."),
            fix("# fuelLevel : double", "Protected: subclasses read it. A decimal like 42.5", ["# fuelLevel : double"], "Already right: protected is #, decimals are double.", "This line was already right. Put it back."),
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
      prompt: "Write each method in UML.",
      how: "Write + name(param : type) : returnType. No inputs: empty (). Gives nothing back: void.",
      sets: [
        {
          title: "BankAccount",
          boxes: [
            fix("+ deposit()", "Adds an amount of money. Gives nothing back", ["+ deposit(amount : double) : void"], "Input amount : double, returns void.", "It needs the amount (a decimal), and it gives nothing back.", re(`\\+deposit\\(${P}:double\\):void`)),
            fix("+ getBalance()", "Gives back the balance, a decimal", ["+ getBalance() : double"], "No input, returns double.", "What type comes back? Where does it go?"),
            fix("+ withdraw()", "Takes out an amount. Says whether it worked", ["+ withdraw(amount : double) : boolean"], "Amount in, true/false out.", "It needs the amount, and answers yes or no.", re(`\\+withdraw\\(${P}:double\\):boolean`)),
            fix("+ getOwner() : String", "Gives back the owner's name", ["+ getOwner() : String"], "Already written correctly.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Student",
          boxes: [
            fix("+ enroll()", "Signs up for a Course. Gives nothing back", ["+ enroll(course : Course) : void"], "An input's type can be another class.", "Signs up for which course? The type can be a class.", re(`\\+enroll\\(${P}:Course\\):void`)),
            fix("+ addGrade()", "Records a grade (decimal) for a subject (text)", ["+ addGrade(subject : String, grade : double) : void"], "Two inputs, separated by a comma.", "It needs two inputs, separated by a comma, and returns nothing.", re(`\\+addGrade\\(${P}:String,${P}:double\\):void`)),
            fix("+ countAbsences()", "Gives back how many days absent", ["+ countAbsences() : int"], "A count comes back: int.", "What type is a count of days?"),
            fix("+ isPassing()", "Says whether the student is passing", ["+ isPassing() : boolean"], "Yes/no comes back: boolean.", "What type is a yes/no answer?"),
          ],
        },
        {
          title: "Thermostat",
          boxes: [
            fix("+ setTemperature()", "Sets the target to a decimal like 24.5", ["+ setTemperature(celsius : double) : void"], "One decimal input, nothing back.", "What must it be given, and does it give anything back?", re(`\\+setTemperature\\(${P}:double\\):void`)),
            fix("+ turnOff() : void", "Turns it off", ["+ turnOff() : void"], "Already written correctly.", "This line was already right. Put it back."),
            fix("+ getTemperature()", "Gives back the current temperature", ["+ getTemperature() : double"], "A decimal comes back.", "What type is a temperature reading?"),
            fix("+ schedule()", "Starts a temperature (decimal) at an hour (whole number)", ["+ schedule(hour : int, celsius : double) : void"], "Two inputs: hour and temperature.", "When (a whole hour) and how warm (a decimal)?", re(`\\+schedule\\(${P}:int,${P}:double\\):void`)),
          ],
        },
      ],
      hardSets: [
        {
          title: "Library",
          boxes: [
            fix("+ borrow(Book) : boolean", "Lends a book. Says whether it worked", ["+ borrow(book : Book) : boolean"], "UML writes a name first, then : type.", "Only a type is written. UML wants name : type.", re(`\\+borrow\\(${P}:Book\\):boolean`)),
            fix("+ search(String title) : Book", "Finds a book by its title", ["+ search(title : String) : Book"], "That was Java order. UML is name : type.", "That's Java order. What comes first in UML?", re(`\\+search\\(${P}:String\\):Book`)),
            fix("+ printList()", "Prints the list on paper. The caller gets nothing back", ["+ printList() : void"], "Printing returns nothing: void.", "Printing shows something, but does the caller receive a value?"),
            fix("- checkLimit()", "A helper only Library itself calls. Says yes or no", ["- checkLimit() : boolean"], "Methods can be private too.", "The sign is right. What comes back?"),
            fix("+ countBooks() : int", "Says how many books there are", ["+ countBooks() : int"], "Already right: a count comes back as int.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Ride",
          boxes: [
            fix("+ rate()", "Saves stars (whole number) and a comment (text)", ["+ rate(stars : int, comment : String) : void"], "Two inputs, comma-separated.", "It needs the stars and the comment.", re(`\\+rate\\(${P}:int,${P}:String\\):void`)),
            fix("+ assignDriver(driver : String) : void", "Links one Driver object to the ride", ["+ assignDriver(driver : Driver) : void"], "The input is a Driver object, not a name.", "It links a driver, not a driver's name. What type is a driver?", re(`\\+assignDriver\\(${P}:Driver\\):void`)),
            fix("+ getFare(distance : double) : double", "Computes the fare from the ride's own distance", ["+ getFare() : double"], "The ride already knows its distance: no input.", "Does it need to be told the distance?"),
            fix("+ addStop(stop : String, ) : void", "Adds one stop to the route", ["+ addStop(stop : String) : void"], "No trailing comma.", "Look at the end of the inputs.", re(`\\+addStop\\(${P}:String\\):void`)),
            fix("+ cancel() : void", "Cancels the ride. Nothing comes back", ["+ cancel() : void"], "Already right: nothing comes back, so void.", "This line was already right. Put it back."),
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
      how: "Attribute: - name : type. Method: + name(inputs) : type. Correct lines stay as they are.",
      sets: [
        {
          title: "Student",
          boxes: [
            fix("- age int", "An attribute", ["- age : int"], "A colon goes between the name and the type.", "Something is missing between the name and the type."),
            fix("+ getName : String", "A method", ["+ getName() : String"], "Methods always have parentheses.", "How can you tell a method from an attribute?"),
            fix("enroll(course : Course) : void", "A public method", ["+ enroll(course : Course) : void"], "Every line starts with its visibility sign.", "What is missing at the very start?", re(`\\+enroll\\(${P}:Course\\):void`)),
            fix("- fullName : String", "An attribute", ["- fullName : String"], "Already right.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Order",
          boxes: [
            fix("- total double", "An attribute", ["- total : double"], "name : type.", "Something is missing between the name and the type."),
            fix("+ cancel() void", "A method", ["+ cancel() : void"], "A colon before the return type.", "Look between ) and the type."),
            fix("+ addItem(item : Item) : void", "A method", ["+ addItem(item : Item) : void"], "Already right.", "This line was already right. Put it back."),
            fix("- status : string", "An attribute", ["- status : String"], "String starts with a capital S.", "Check the type's spelling."),
          ],
        },
        {
          title: "Car",
          boxes: [
            fix("+ rent(days : int)", "A method that gives back the price", ["+ rent(days : int) : double"], "A method that gives something back names its type.", "It gives back a price. Where does that go?", re(`\\+rent\\(${P}:int\\):double`)),
            fix("- plateNo: String", "An attribute", ["- plateNo : String"], "Already right. Spaces around the colon don't matter.", "This one is fine: spacing doesn't change the meaning. Put it back."),
            fix("model : String", "A private attribute", ["- model : String"], "Every line starts with its sign.", "What is missing at the start?"),
            fix("+ isAvailable() :", "A method that says yes or no", ["+ isAvailable() : boolean"], "The type after the colon can't be empty.", "The colon is there. What comes after it?"),
          ],
        },
      ],
      hardSets: [
        {
          title: "Java habits",
          boxes: [
            fix("+ withdraw(double amount) : boolean", "A method", ["+ withdraw(amount : double) : boolean"], "UML writes name : type, the other way round from Java.", "That's Java order. What comes first in UML?", re(`\\+withdraw\\(${P}:double\\):boolean`)),
            fix("+ void print()", "A method", ["+ print() : void"], "The return type goes at the end, after a colon.", "Where does UML put the return type?"),
            fix("- int count", "An attribute", ["- count : int"], "name : type.", "That's Java order. How does UML write it?"),
            fix("+ getTotal() : double", "A method", ["+ getTotal() : double"], "Already right.", "This line was already right. Put it back."),
          ],
        },
        {
          title: "Look closely",
          boxes: [
            fix("+ setPrice(price : double : void", "A method", ["+ setPrice(price : double) : void"], "Every ( needs a ).", "Count the brackets.", re(`\\+setPrice\\(${P}:double\\):void`)),
            fix("- is paid : boolean", "An attribute", ["- isPaid : boolean"], "Names have no spaces: camelCase.", "Can a name contain a space?"),
            fix("+ Deposit(amount : double) : void", "A method (not a constructor)", ["+ deposit(amount : double) : void"], "Method names start with a lowercase letter.", "Check the first letter of the name.", re(`\\+deposit\\(${P}:double\\):void`)),
            fix("* balance : double", "A private attribute", ["- balance : double"], "* is not a visibility sign. Private is -.", "Which signs exist? - + # ~"),
            fix("~ log(entry : String) : void", "A method only classes in the same package call", ["~ log(entry : String) : void"], "Already right: ~ is package visibility.", "This line was already right. Put it back."),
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
          story: "A café app keeps every drink on its menu. Each drink has a name, a price, and whether it is available today. Staff can change a drink's price, and the screen shows it. Customers chat while they wait.",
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
          story: "A library app records every loan. A loan has a due date and whether it was returned. Members can renew a loan for some days, and the app tells whether a loan is overdue. Members read at home.",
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
          story: "A gym app keeps each member's name and the number of visits. Each visit is recorded when the member checks in, and the front desk can see how many visits a member has. Members sweat a lot.",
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
          story: "A parking app tracks each parking slot: its code, like \"B2-14\", the hourly rate, and whether it is taken. Drivers can reserve a slot for a number of hours; the app gives back the cost. Guards can free a slot. Drivers honk when the line is long.",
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
          story: "A clinic app records each consultation: the patient's name, the fee and the diagnosis. The doctor can add a note to a consultation, and the cashier can apply a discount percentage, which gives back the new fee. Patients wait in the lobby.",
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
