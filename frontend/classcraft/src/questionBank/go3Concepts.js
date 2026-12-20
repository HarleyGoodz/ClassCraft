/*
 * go3Concepts.js: the concept breakdown for General Objective 3 (Relationships and Multiplicity).
 * Purpose: after learners can write one class (GO2), GO3 teaches how classes connect in a UML
 * class diagram: the association line, multiplicity at each end, inheritance, aggregation and
 * composition, and finally connecting several classes from a story.
 * What it does: exports GO3_CONCEPTS in a suggested order, in the same shape as GO1/GO2
 * (requires, summary, check with three standard sets and two harder ones). Every check is a
 * "link" check (see linkCheck.js and ConceptCheck.jsx): for each pair of classes the learner
 * picks the line, puts its diamond or triangle at the right end, and, when check.mult is set,
 * writes the multiplicity at both ends. A live diagram draws the answers as they go.
 *   check.types:     the line types offered.  check.fixedType: the line is given (only numbers asked).
 *   Harder sets always hold distractors: pairs that look related but aren't connected. A set may
 *   override types (adding "none", No line) and fixedType (null: the learner picks the line too).
 *   check.hint / endHint / multHint: hints for a wrong line, wrong end, wrong numbers
 *     ({A} and {B} become the pair's class names). A pair may give its own hint.
 * Every check is saved as a learning attempt (activity "learn-relationships", scenario = concept id).
 */

export const GO3_ACTIVITY_KEY = "learn-relationships";

// A class box in a set's diagram, by centre.
const C = (name, x, y) => ({ id: name, name, x, y });
// A pair to connect. end: where the diamond (whole) or triangle (parent) goes. mult: [next to a, next to b].
const L = (a, b, type, { end = "", mult = null, note = "", why = "", hint } = {}) => ({ a, b, type, end, mult, note, why, hint });

const ALL_TYPES = ["association", "aggregation", "composition", "inheritance", "none"];
// Harder sets add "No line", so a distractor pair can be left unconnected.
const withNone = (types) => [...types, "none"];
const CAREFUL = "Careful: not every pair is connected.";

export const GO3_CONCEPTS = [
  /* ======================================================================= */
  {
    id: "association",
    title: "Association",
    summary: "A plain line means the objects of two classes work with each other.",
    requires: [],
    check: {
      type: "link",
      types: ["association", "none"],
      mult: false,
      prompt: "Draw a line where two classes work together.",
      how: "Association: the story says one uses, takes, places or works with the other. No line: the story never connects them.",
      hint: "Find the sentence with both {A} and {B}. If there isn't one, they aren't connected.",
      sets: [
        {
          title: "Enrollment",
          story: "Students enroll in courses. A teacher teaches each course. The school also has a parking lot.",
          w: 520, h: 210,
          classes: [C("Student", 90, 45), C("Course", 300, 45), C("Teacher", 300, 165), C("ParkingLot", 90, 165)],
          pairs: [
            L("Student", "Course", "association", { why: "\"Students enroll in courses\" links them." }),
            L("Teacher", "Course", "association", { why: "\"A teacher teaches each course\" links them." }),
            L("Student", "ParkingLot", "none", { why: "No sentence connects them. Being in the same school isn't enough." }),
            L("Teacher", "ParkingLot", "none", { why: "The parking lot is mentioned, but never with a teacher." }),
          ],
        },
        {
          title: "Clinic",
          story: "Patients book appointments. Each appointment is with a doctor. The cafeteria sells meals to visitors.",
          w: 520, h: 210,
          classes: [C("Patient", 80, 45), C("Appointment", 270, 45), C("Doctor", 450, 45), C("Visitor", 160, 165), C("Meal", 400, 165)],
          pairs: [
            L("Patient", "Appointment", "association", { why: "Patients book appointments." }),
            L("Appointment", "Doctor", "association", { why: "Each appointment is with a doctor." }),
            L("Visitor", "Meal", "association", { why: "The cafeteria sells meals to visitors." }),
            L("Doctor", "Meal", "none", { why: "Doctors and meals are never in the same sentence." }),
          ],
        },
        {
          title: "Ride app",
          story: "Riders request trips. A driver accepts each trip and drives a car. The app is listed in an app store.",
          w: 520, h: 210,
          classes: [C("Rider", 80, 45), C("Trip", 260, 45), C("Driver", 440, 45), C("Car", 440, 165), C("AppStore", 160, 165)],
          pairs: [
            L("Rider", "Trip", "association", { why: "Riders request trips." }),
            L("Driver", "Trip", "association", { why: "A driver accepts each trip." }),
            L("Driver", "Car", "association", { why: "The driver drives a car." }),
            L("Car", "AppStore", "none", { why: "Nothing connects a car to the app store." }),
          ],
        },
      ],
      hardSets: [
        {
          title: "Library",
          story: "Members take out loans. Each loan is for one book. A librarian approves every loan. Books sit on shelves. Staff bikes are parked outside.",
          w: 540, h: 210,
          classes: [C("Member", 80, 45), C("Loan", 270, 45), C("Librarian", 460, 45), C("Book", 270, 165), C("Shelf", 460, 165), C("Bike", 80, 165)],
          pairs: [
            L("Member", "Loan", "association", { why: "Members take out loans." }),
            L("Loan", "Book", "association", { why: "Each loan is for one book." }),
            L("Librarian", "Loan", "association", { why: "A librarian approves every loan." }),
            L("Book", "Shelf", "association", { why: "Books sit on shelves." }),
            L("Member", "Bike", "none", { why: "The bikes belong to staff. No sentence links them to members." }),
          ],
        },
        {
          title: "Concert",
          story: "Fans buy tickets. Each ticket is for one concert. A band plays at the concert. A guard watches the parking area.",
          w: 540, h: 210,
          classes: [C("Fan", 80, 45), C("Ticket", 270, 45), C("Concert", 460, 45), C("Band", 460, 165), C("Guard", 80, 165)],
          pairs: [
            L("Fan", "Ticket", "association", { why: "Fans buy tickets." }),
            L("Ticket", "Concert", "association", { why: "Each ticket is for one concert." }),
            L("Band", "Concert", "association", { why: "A band plays at the concert." }),
            L("Ticket", "Guard", "none", { why: "The guard watches the parking area, not tickets." }),
            L("Concert", "Guard", "none", { why: "The guard works at the parking area. The story never puts the guard at the concert." }),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "multiplicity",
    title: "Multiplicity",
    summary: "The number at each end says how many objects one object on the other side can have.",
    requires: ["association"],
    check: {
      type: "link",
      types: ["association"],
      fixedType: "association",
      mult: true,
      prompt: "Write the multiplicity at both ends.",
      how: "Next to each class, write how many of it one object on the other side can have: 1, 0..1 (at most one), * (any number), 1..* (at least one), or a range like 2..4.",
      multHint: "Read one side at a time: one {A} has how many of {B}? That number goes next to {B}.",
      hint: "Does the note say {A} and {B} are linked? If they are, it's a line; if not, No line.",
      sets: [
        {
          title: "Person",
          w: 520, h: 210,
          classes: [C("Person", 90, 45), C("Passport", 380, 45), C("Phone", 90, 165), C("Country", 380, 165)],
          pairs: [
            L("Person", "Passport", "association", { mult: ["1", "0..1"], note: "A person has at most one passport. Each passport belongs to exactly one person." }),
            L("Person", "Phone", "association", { mult: ["1", "*"], note: "A person owns any number of phones, even none. Each phone has one owner." }),
            L("Passport", "Country", "association", { mult: ["*", "1"], note: "Each passport is issued by one country. A country issues any number of passports." }),
          ],
        },
        {
          title: "Shop",
          w: 520, h: 210,
          classes: [C("Customer", 90, 45), C("Order", 300, 45), C("Product", 300, 165), C("Payment", 460, 165)],
          pairs: [
            L("Customer", "Order", "association", { mult: ["1", "*"], note: "A customer places any number of orders. Each order belongs to one customer." }),
            L("Order", "Product", "association", { mult: ["*", "1..*"], note: "An order has at least one product. A product can be in any number of orders." }),
            L("Order", "Payment", "association", { mult: ["1", "0..1"], note: "An order is paid at most once (maybe not yet). Each payment is for one order." }),
          ],
        },
        {
          title: "League",
          w: 520, h: 210,
          classes: [C("League", 90, 45), C("Team", 300, 45), C("Player", 300, 165), C("Coach", 470, 165)],
          pairs: [
            L("League", "Team", "association", { mult: ["1", "*"], note: "A team plays in one league. A league has any number of teams." }),
            L("Team", "Player", "association", { mult: ["0..1", "11..23"], note: "A team has 11 to 23 players. A player is on at most one team." }),
            L("Team", "Coach", "association", { mult: ["1", "1..3"], note: "A team has 1 to 3 coaches. Each coach coaches exactly one team." }),
          ],
        },
      ],
      hardSets: [
        {
          title: "Classroom",
          story: CAREFUL,
          types: ["association", "none"],
          fixedType: null,
          w: 520, h: 210,
          classes: [C("Teacher", 90, 45), C("Section", 300, 45), C("Student", 300, 165), C("Locker", 470, 165), C("Canteen", 90, 165)],
          pairs: [
            L("Teacher", "Section", "association", { mult: ["1", "1..5"], note: "Each section has exactly one adviser. A teacher advises 1 to 5 sections." }),
            L("Section", "Student", "association", { mult: ["1", "20..40"], note: "A section has 20 to 40 students. Every student is in exactly one section." }),
            L("Student", "Locker", "association", { mult: ["0..1", "0..1"], note: "A student may have a locker, at most one. A locker may be unassigned." }),
            L("Teacher", "Canteen", "none", { note: "Teachers sometimes eat at the canteen, but the school app never records it.", why: "The app never links them: no line, so no numbers either.", hint: "Does the app keep any link between {A} and {B}?" }),
          ],
        },
        {
          title: "Hospital",
          story: CAREFUL,
          types: ["association", "none"],
          fixedType: null,
          w: 520, h: 210,
          classes: [C("Doctor", 90, 45), C("Patient", 300, 45), C("Bed", 300, 165), C("Ward", 470, 165), C("Cafeteria", 90, 165)],
          pairs: [
            L("Doctor", "Patient", "association", { mult: ["1..*", "*"], note: "A patient sees at least one doctor. A doctor can have any number of patients." }),
            L("Patient", "Bed", "association", { mult: ["0..1", "0..1"], note: "A patient is in at most one bed. A bed holds at most one patient." }),
            L("Ward", "Bed", "association", { mult: ["1", "1..*"], note: "Every bed is in exactly one ward. A ward has at least one bed." }),
            L("Patient", "Cafeteria", "none", { note: "Visitors buy food at the cafeteria. The hospital system never links it to a patient.", why: "Never linked: no line, so no numbers.", hint: "Does the system keep any link between {A} and {B}?" }),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "inheritance",
    title: "Inheritance",
    summary: "A hollow triangle points from the child to the parent: the child is a kind of the parent.",
    requires: ["association"],
    check: {
      type: "link",
      types: ["association", "inheritance"],
      mult: false,
      prompt: "Is it a kind of, or do they work together?",
      how: "Inheritance: \"a child is a parent\" is true. The hollow triangle sits at the parent. Use Flip to move it to the other end.",
      hint: "Try the sentence \"a {A} is a {B}\" and \"a {B} is a {A}\". If one is true, it's inheritance. If they only work together, association.",
      endHint: "Right line, wrong end. The triangle points to the parent, the more general class.",
      sets: [
        {
          title: "Animals",
          w: 540, h: 210,
          classes: [C("Owner", 75, 45), C("Animal", 270, 45), C("Vet", 465, 45), C("Dog", 170, 165), C("Cat", 370, 165)],
          pairs: [
            L("Dog", "Animal", "inheritance", { end: "b", why: "A dog is an animal." }),
            L("Animal", "Cat", "inheritance", { end: "a", why: "A cat is an animal, so the triangle sits at Animal." }),
            L("Owner", "Dog", "association", { why: "An owner walks a dog, but an owner is not a dog." }),
            L("Vet", "Animal", "association", { why: "A vet treats animals. A vet isn't an animal." }),
          ],
        },
        {
          title: "School people",
          w: 540, h: 210,
          classes: [C("Person", 270, 45), C("Student", 90, 165), C("Course", 270, 165), C("Teacher", 450, 165)],
          pairs: [
            L("Student", "Person", "inheritance", { end: "b", why: "A student is a person." }),
            L("Person", "Teacher", "inheritance", { end: "a", why: "A teacher is a person, so the triangle sits at Person." }),
            L("Student", "Course", "association", { why: "A student takes courses. A student isn't a course." }),
            L("Teacher", "Course", "association", { why: "A teacher teaches courses." }),
          ],
        },
        {
          title: "Vehicles",
          w: 540, h: 210,
          classes: [C("Vehicle", 270, 45), C("Driver", 460, 45), C("Car", 80, 165), C("Truck", 270, 165), C("Cargo", 460, 165)],
          pairs: [
            L("Car", "Vehicle", "inheritance", { end: "b", why: "A car is a vehicle." }),
            L("Vehicle", "Truck", "inheritance", { end: "a", why: "A truck is a vehicle, so the triangle sits at Vehicle." }),
            L("Driver", "Vehicle", "association", { why: "A driver drives vehicles." }),
            L("Truck", "Cargo", "association", { why: "A truck carries cargo. Cargo isn't a kind of truck." }),
          ],
        },
      ],
      hardSets: [
        {
          title: "Look closely",
          story: "An employee is a person, and a manager is an employee who runs a department. The company car has an engine.",
          types: withNone(["association", "inheritance"]),
          w: 540, h: 290,
          classes: [C("Person", 100, 45), C("Employee", 100, 145), C("Manager", 100, 245), C("Department", 380, 245), C("Car", 380, 45), C("Engine", 380, 145)],
          pairs: [
            L("Employee", "Person", "inheritance", { end: "b", why: "An employee is a person." }),
            L("Employee", "Manager", "inheritance", { end: "a", why: "A manager is an employee, so the triangle sits at Employee." }),
            L("Manager", "Department", "association", { why: "A manager runs a department." }),
            L("Car", "Engine", "association", { why: "A car has an engine: has-a, not is-a. (Next concept: it's a whole-part line.)" }),
            L("Department", "Engine", "none", { why: "A department isn't an engine and never uses one: no line.", hint: "Is either one a kind of the other? Does the story make them work together?" }),
          ],
        },
        {
          title: "Shapes",
          story: "Circles and rectangles are shapes, and a square is a special rectangle. The canvas draws circles.",
          types: withNone(["association", "inheritance"]),
          w: 540, h: 290,
          classes: [C("Shape", 270, 45), C("Circle", 110, 145), C("Rectangle", 430, 145), C("Square", 430, 245), C("Canvas", 110, 245)],
          pairs: [
            L("Circle", "Shape", "inheritance", { end: "b", why: "A circle is a shape." }),
            L("Shape", "Rectangle", "inheritance", { end: "a", why: "A rectangle is a shape." }),
            L("Square", "Rectangle", "inheritance", { end: "b", why: "A square is a rectangle with equal sides. Inheritance can go more than one level." }),
            L("Canvas", "Circle", "association", { why: "A canvas draws circles. A canvas isn't a circle." }),
            L("Circle", "Rectangle", "none", { why: "Siblings, not parent and child: both are shapes, but a circle is not a rectangle. No line between them.", hint: "Is a {A} a {B}? Is a {B} a {A}? Sharing a parent doesn't connect them." }),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "whole-part",
    title: "Aggregation and composition",
    summary: "A diamond sits at the whole: hollow if the parts live on without it, filled if they're deleted with it.",
    requires: ["association"],
    check: {
      type: "link",
      types: ["association", "aggregation", "composition"],
      mult: false,
      prompt: "Whole-part or just working together?",
      how: "If one is part of the other, put the diamond at the whole. Hollow (aggregation): the part lives on without it. Filled (composition): the part is deleted with it.",
      hint: "Is one a part of the other? Delete the whole in your head: do the parts survive (hollow) or go with it (filled)? If neither is part of the other, association.",
      endHint: "Right kind, wrong end. The diamond sits at the whole, not at the part.",
      sets: [
        {
          title: "Orders and playlists",
          w: 560, h: 210,
          classes: [C("Customer", 80, 45), C("Order", 270, 45), C("OrderItem", 270, 165), C("Playlist", 470, 45), C("Song", 470, 165)],
          pairs: [
            L("Customer", "Order", "association", { why: "A customer places orders, but an order isn't part of a customer." }),
            L("Order", "OrderItem", "composition", { end: "a", why: "Delete an order and its items go with it." }),
            L("Song", "Playlist", "aggregation", { end: "b", why: "Delete a playlist and the songs stay in the library. Diamond at Playlist." }),
          ],
        },
        {
          title: "Building",
          w: 560, h: 210,
          classes: [C("Building", 270, 45), C("Tenant", 80, 165), C("Room", 270, 165), C("Furniture", 470, 165)],
          pairs: [
            L("Building", "Room", "composition", { end: "a", why: "Demolish the building and its rooms are gone." }),
            L("Room", "Furniture", "aggregation", { end: "a", why: "Remodel the room and the furniture moves elsewhere." }),
            L("Tenant", "Room", "association", { why: "A tenant rents a room. A tenant isn't part of the room." }),
          ],
        },
        {
          title: "University",
          w: 560, h: 210,
          classes: [C("Department", 90, 45), C("University", 330, 45), C("Teacher", 90, 165), C("Course", 330, 165)],
          pairs: [
            L("Department", "University", "composition", { end: "b", why: "Close the university and its departments are gone. Diamond at University." }),
            L("Department", "Teacher", "aggregation", { end: "a", why: "Close a department and its teachers move to another one." }),
            L("Teacher", "Course", "association", { why: "A teacher teaches a course. Neither is part of the other." }),
          ],
        },
      ],
      hardSets: [
        {
          title: "Look closely",
          story: "When a car is scrapped, its engine can go into another car. A closing library gives its books away. Pages belong to their book. Readers read books. The library has no cars.",
          types: withNone(["association", "aggregation", "composition"]),
          w: 560, h: 210,
          classes: [C("Car", 80, 45), C("Engine", 80, 165), C("Library", 280, 45), C("Book", 280, 165), C("Reader", 480, 45), C("Page", 480, 165)],
          pairs: [
            L("Car", "Engine", "aggregation", { end: "a", why: "A scrapped car's engine can be sold and put in another car." }),
            L("Library", "Book", "aggregation", { end: "a", why: "If the library closes, its books are given away." }),
            L("Page", "Book", "composition", { end: "b", why: "A page doesn't exist without its book. Diamond at Book." }),
            L("Reader", "Book", "association", { why: "A reader reads a book. A reader isn't part of it." }),
            L("Car", "Book", "none", { why: "Nothing connects a car and a book here.", hint: "Does the story connect {A} and {B} at all?" }),
          ],
        },
        {
          title: "Chat app",
          story: "Users join groups and keep their accounts if a group is deleted. Deleting a chat deletes its messages; deleting a message deletes its attachment. Users send messages. The wallpaper is set per phone, not per chat.",
          types: withNone(["association", "aggregation", "composition"]),
          w: 560, h: 210,
          classes: [C("Group", 80, 45), C("User", 80, 165), C("Chat", 280, 45), C("Message", 280, 165), C("Attachment", 470, 165), C("Wallpaper", 470, 45)],
          pairs: [
            L("User", "Group", "aggregation", { end: "b", why: "Delete a group and its users keep their accounts. Diamond at Group." }),
            L("Chat", "Message", "composition", { end: "a", why: "Delete a chat and its messages are gone." }),
            L("User", "Message", "association", { why: "A user sends messages. Neither is part of the other." }),
            L("Message", "Attachment", "composition", { end: "a", why: "Delete a message and its attachment goes with it." }),
            L("Wallpaper", "Chat", "none", { why: "The wallpaper belongs to the phone, not the chat: no line.", hint: "Reread the last sentence of the story." }),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    id: "connect-classes",
    title: "Connect the classes",
    summary: "Read the story one pair at a time: pick the line, put its symbol at the right end, then write the numbers.",
    requires: ["association", "multiplicity", "inheritance", "whole-part"],
    check: {
      type: "link",
      types: ALL_TYPES,
      mult: true,
      prompt: "Connect the classes from the story.",
      how: "For each pair: pick the line, put the diamond or triangle at the right end, then write how many at each end. Inheritance has no numbers.",
      hint: "Reread the sentence about {A} and {B}. Is-a: inheritance. Part of, deleted with it: composition. Part of, survives: aggregation. Works with: association. Never together: no line.",
      endHint: "Right line, wrong end. Diamonds sit at the whole; triangles point to the parent.",
      multHint: "Line is right. Now the numbers: one {A} has how many of {B}? That goes next to {B}.",
      sets: [
        {
          title: "Online shop",
          story: "A customer places any number of orders; each order belongs to one customer. An order is made of one or more order items, which are deleted with the order. Each order item is for one product; a product can appear in any number of order items. A digital product is a kind of product.",
          w: 560, h: 300,
          classes: [C("Customer", 80, 45), C("Order", 270, 45), C("OrderItem", 270, 165), C("Product", 470, 165), C("DigitalProduct", 470, 265)],
          pairs: [
            L("Customer", "Order", "association", { mult: ["1", "*"], why: "Customers place orders: 1 customer, any number of orders." }),
            L("Order", "OrderItem", "composition", { end: "a", mult: ["1", "1..*"], why: "Items are deleted with their order: filled diamond at Order." }),
            L("OrderItem", "Product", "association", { mult: ["*", "1"], why: "Each item is for one product; a product is in any number of items." }),
            L("DigitalProduct", "Product", "inheritance", { end: "b", why: "A digital product is a product." }),
            L("Customer", "OrderItem", "none", { why: "A customer reaches order items only through an order, never directly." }),
          ],
        },
        {
          title: "Library",
          story: "A library has any number of books; if the library closes, the books are given away. Each book is in at most one library. A member borrows up to 5 books at a time; a book is borrowed by at most one member. An ebook is a kind of book.",
          w: 560, h: 210,
          classes: [C("Library", 80, 45), C("Book", 290, 45), C("Ebook", 480, 45), C("Member", 290, 165)],
          pairs: [
            L("Library", "Book", "aggregation", { end: "a", mult: ["0..1", "*"], why: "Books survive the library: hollow diamond at Library." }),
            L("Member", "Book", "association", { mult: ["0..1", "0..5"], why: "A member borrows 0 to 5 books; a book has at most one borrower." }),
            L("Ebook", "Book", "inheritance", { end: "b", why: "An ebook is a book." }),
            L("Library", "Member", "none", { why: "The story never connects them directly." }),
          ],
        },
        {
          title: "School",
          story: "A school is made of one or more departments, and they close with it; each department is part of one school. A department has at least one teacher; each teacher belongs to one department but stays if it closes. A teacher teaches 1 to 4 courses; each course has exactly one teacher. A teacher is a kind of employee.",
          w: 560, h: 210,
          classes: [C("School", 80, 45), C("Department", 290, 45), C("Employee", 80, 165), C("Teacher", 290, 165), C("Course", 480, 165)],
          pairs: [
            L("School", "Department", "composition", { end: "a", mult: ["1", "1..*"], why: "Departments close with the school: filled diamond at School." }),
            L("Department", "Teacher", "aggregation", { end: "a", mult: ["1", "1..*"], why: "Teachers stay if the department closes: hollow diamond." }),
            L("Teacher", "Course", "association", { mult: ["1", "1..4"], why: "A teacher teaches 1 to 4 courses; each course has one teacher." }),
            L("Employee", "Teacher", "inheritance", { end: "a", why: "A teacher is an employee: triangle at Employee." }),
          ],
        },
      ],
      hardSets: [
        {
          title: "Hospital",
          story: "A hospital is made of at least one ward, and the wards close with it; each ward belongs to one hospital. A ward has 10 to 30 beds, removed with the ward. A patient is in at most one bed, and a bed holds at most one patient. A doctor treats any number of patients; each patient has at least one doctor. A doctor is a kind of staff member.",
          w: 560, h: 210,
          classes: [C("Hospital", 80, 45), C("Ward", 280, 45), C("Bed", 480, 45), C("Staff", 80, 165), C("Doctor", 280, 165), C("Patient", 480, 165)],
          pairs: [
            L("Hospital", "Ward", "composition", { end: "a", mult: ["1", "1..*"], why: "Wards close with the hospital." }),
            L("Ward", "Bed", "composition", { end: "a", mult: ["1", "10..30"], why: "Beds are removed with the ward: 10 to 30 per ward." }),
            L("Patient", "Bed", "association", { mult: ["0..1", "0..1"], why: "At most one each way." }),
            L("Doctor", "Patient", "association", { mult: ["1..*", "*"], why: "Each patient has at least one doctor; a doctor has any number of patients." }),
            L("Doctor", "Staff", "inheritance", { end: "b", why: "A doctor is a staff member." }),
            L("Hospital", "Patient", "none", { why: "The story links patients to beds and doctors, never straight to the hospital." }),
          ],
        },
        {
          title: "Streaming",
          story: "Each user has one profile, created and deleted with the account; each profile belongs to one user. A user makes any number of playlists, each owned by one user. A playlist holds any number of songs; deleting a playlist keeps the songs, and a song can be in any number of playlists. A song is a kind of track, and so is a podcast episode.",
          w: 560, h: 210,
          classes: [C("User", 80, 45), C("Playlist", 280, 45), C("Song", 480, 45), C("Profile", 80, 165), C("Episode", 280, 165), C("Track", 480, 165)],
          pairs: [
            L("User", "Profile", "composition", { end: "a", mult: ["1", "1"], why: "The profile is deleted with the account: one each way." }),
            L("User", "Playlist", "association", { mult: ["1", "*"], why: "A user makes any number of playlists; each has one owner." }),
            L("Playlist", "Song", "aggregation", { end: "a", mult: ["*", "*"], why: "Songs survive the playlist, and can be in many playlists." }),
            L("Song", "Track", "inheritance", { end: "b", why: "A song is a track." }),
            L("Episode", "Track", "inheritance", { end: "b", why: "A podcast episode is a track too." }),
            L("Episode", "Playlist", "none", { why: "Episodes are tracks, but the story only puts songs in playlists." }),
          ],
        },
      ],
    },
  },
];
