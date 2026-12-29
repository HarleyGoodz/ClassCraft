/*
 * go3Concepts.js: the concept breakdown for General Objective 3 (Relationships and Multiplicity).
 * Purpose: after learners can write one class (GO2), GO3 teaches how classes connect in a UML
 * class diagram: the association line, aggregation, composition, inheritance, multiplicity at
 * each end, and finally connecting several classes from a story.
 * What it does: exports GO3_CONCEPTS in a suggested order, in the same shape as GO1/GO2
 * (requires, summary, check with five standard sets and two harder ones). Every check is a
 * "link" check (see linkCheck.js and ConceptCheck.jsx): for each pair of classes the learner
 * picks the line, puts its diamond or triangle at the right end, and, when check.mult is set,
 * writes the multiplicity at both ends. A live diagram draws the answers as they go.
 *   check.types:     the line types offered.  check.fixedType: the line is given (only numbers asked).
 *   Pairs the story never links get no connection: their classes just sit there unconnected. In
 *   a drawn set (drawHard) they are listed as "none" and only count once a line is drawn on them.
 *   A set may override types and fixedType (null: the learner picks the line too).
 *   check.hint / endHint / multHint: hints for a wrong line, wrong end, wrong numbers
 *     ({A} and {B} become the pair's class names). A pair may give its own hint.
 *   check.drawHard: in the harder sets the learner draws every line from one class to another;
 *     no connection is shown first (see freeDraw).
 * Every check is saved as a learning attempt (activity "learn-relationships", scenario = concept id).
 */

export const GO3_ACTIVITY_KEY = "learn-relationships";

// A class box in a set's diagram, by centre.
const C = (name, x, y) => ({ id: name, name, x, y });
// A pair to connect. end: where the diamond (whole) or triangle (parent) goes. mult: [next to a, next to b].
const L = (a, b, type, { end = "", mult = null, note = "", why = "", hint } = {}) => ({ a, b, type, end, mult, note, why, hint });

// A set the learner draws freely (set.draw): every pair of its classes is graded. The pairs the
// set lists keep their answers; every other pair (unlisted) must stay without a line, and only
// counts in the score once a line is drawn on it.
const pairKey = (a, b) => [a, b].sort().join("|");
function freeDraw(set) {
  const listed = new Set(set.pairs.map((p) => pairKey(p.a, p.b)));
  const rest = set.classes.flatMap((c, i) => set.classes.slice(i + 1)
    .filter((d) => !listed.has(pairKey(c.name, d.name)))
    .map((d) => ({ ...L(c.name, d.name, "none"), unlisted: true })));
  return { ...set, draw: true, pairs: [...set.pairs, ...rest] };
}

const BASE_CONCEPTS = [
  /* ======================================================================= */
  {
    id: "association",
    title: "Association",
    summary: "A plain line means the objects of two classes work with each other.",
    requires: [],
    check: {
      type: "link",
      types: ["association"],
      mult: false,
      drawHard: true,
      prompt: "Draw a line where two classes work together.",
      hint: "Find the sentence with both {A} and {B}. If there isn't one, they aren't connected.",
      sets: [
        // Short stories like the lesson's: the verb sits between two classes, and one class is only mentioned.
        {
          title: "Enrollment",
          story: "A student enrolls in a course. A teacher teaches the course. The school also has a parking lot.",
          w: 520, h: 210,
          classes: [C("Student", 90, 45), C("Course", 300, 45), C("Teacher", 300, 165), C("ParkingLot", 90, 165)],
          pairs: [
            L("Student", "Course", "association", { why: "\"A student enrolls in a course\" links them." }),
            L("Teacher", "Course", "association", { why: "\"A teacher teaches the course\" links them." }),
          ],
        },
        {
          title: "Clinic",
          story: "A patient books an appointment. A doctor sees the appointment. The clinic also has a cafeteria.",
          w: 520, h: 210,
          classes: [C("Patient", 90, 45), C("Appointment", 300, 45), C("Doctor", 300, 165), C("Cafeteria", 90, 165)],
          pairs: [
            L("Patient", "Appointment", "association", { why: "\"A patient books an appointment\" links them." }),
            L("Doctor", "Appointment", "association", { why: "\"A doctor sees the appointment\" links them." }),
          ],
        },
        {
          title: "Ride app",
          story: "A rider requests a trip. A driver accepts the trip. The city also has a bus terminal.",
          w: 520, h: 210,
          classes: [C("Rider", 90, 45), C("Trip", 300, 45), C("Driver", 300, 165), C("BusTerminal", 90, 165)],
          pairs: [
            L("Driver", "Trip", "association", { why: "\"A driver accepts the trip\" links them." }),
            L("Rider", "Trip", "association", { why: "\"A rider requests a trip\" links them." }),
          ],
        },
      ],
      hardSets: [
        // The longer stories: more classes, verbs inside longer sentences, and a class mentioned next to the others but never linked.
        {
          title: "School day",
          story: "A school app keeps students, teachers and courses. Each student enrolls in the courses they want, and the app lists every course a student is in. A teacher teaches each course and posts its grades. The school also has a parking lot, but the app only shows it on the campus map and never links it to a student or a teacher.",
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
          title: "Clinic visits",
          story: "A clinic app lets patients book appointments, and each patient can see the appointments they booked. Each appointment is with a doctor, who opens it to see who is coming. The cafeteria sells meals to visitors, and the app keeps which visitor bought which meal. Doctors bring their own lunch: the app never records a doctor buying a meal.",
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
          title: "Ride booking",
          story: "In a ride app, riders request trips, and each trip remembers the rider who asked for it. A driver accepts each trip and sees its pickup point. Every driver drives a registered car, and the app keeps which car each driver uses. The app itself is listed in an app store, but a car has nothing to do with the store.",
          w: 520, h: 210,
          classes: [C("Rider", 80, 45), C("Trip", 260, 45), C("Driver", 440, 45), C("Car", 440, 165), C("AppStore", 160, 165)],
          pairs: [
            L("Rider", "Trip", "association", { why: "Riders request trips." }),
            L("Driver", "Trip", "association", { why: "A driver accepts each trip." }),
            L("Driver", "Car", "association", { why: "The driver drives a car." }),
            L("Car", "AppStore", "none", { why: "Nothing connects a car to the app store." }),
          ],
        },
        {
          title: "Restaurant kitchen",
          story: "In a restaurant app, customers place orders, and each order shows the customer who placed it. A waiter takes each order to the kitchen and later brings its bill. The chef cooks each order and marks it as ready. A janitor cleans the restroom, but never handles an order or serves a customer.",
          w: 520, h: 210,
          classes: [C("Customer", 80, 45), C("Order", 270, 45), C("Waiter", 460, 45), C("Chef", 270, 165), C("Janitor", 80, 165)],
          pairs: [
            L("Customer", "Order", "association", { why: "\"Customers place orders\" links them." }),
            L("Waiter", "Order", "association", { why: "\"A waiter takes each order\" links them." }),
            L("Chef", "Order", "association", { why: "The chef cooks each order." }),
            L("Customer", "Janitor", "none", { why: "The janitor cleans the restroom. No sentence links the janitor to customers." }),
          ],
        },
        {
          title: "Gym classes",
          story: "A gym app lets members sign up for fitness classes, and each class keeps its list of members. A trainer leads each class and checks who came. Each member is given a locker, and the app shows which member uses which locker. The gym also has a vending machine; the app only tracks its stock, and a trainer never uses it in the app.",
          w: 520, h: 210,
          classes: [C("Member", 80, 45), C("FitnessClass", 270, 45), C("Trainer", 460, 45), C("Locker", 80, 165), C("VendingMachine", 330, 165)],
          pairs: [
            L("Member", "FitnessClass", "association", { why: "Members sign up for classes." }),
            L("Trainer", "FitnessClass", "association", { why: "A trainer leads each class." }),
            L("Member", "Locker", "association", { why: "Members use lockers." }),
            L("Trainer", "VendingMachine", "none", { why: "The vending machine is mentioned, but never with a trainer." }),
          ],
        },
        {
          title: "Library",
          story: "A library app lets members take out loans, and each loan shows the member who borrowed. Each loan is for one book, and the book shows whether it is on loan. A librarian approves every loan before it starts. Every book sits on a shelf, and the app tells you which shelf to find it on. Staff bikes are parked outside, and the app never links a bike to a member.",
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
          story: "A concert app lets fans buy tickets, and each fan can see the tickets they bought. Each ticket is for one concert and shows its date and venue. A band plays at each concert, and the concert page shows the band. A guard watches the parking area; the app records the guard's shifts, but never links a guard to a ticket or a concert.",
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
    id: "aggregation",
    title: "Aggregation",
    summary: "A hollow diamond sits at the whole when it holds parts that live on without it.",
    requires: ["association"],
    check: {
      type: "link",
      types: ["association", "aggregation"],
      mult: false,
      drawHard: true,
      prompt: "A part that lives on, or just working together?",
      hint: "Is one a part of the other? Delete the whole in your head: does the part still exist? Then it's aggregation, with the diamond at the whole. If neither is part of the other, association.",
      endHint: "Right kind, wrong end. The diamond sits at the whole, not at the part.",
      sets: [
        // Short stories like the lesson's: a whole, its part that stays, and one class that only works with the whole.
        {
          title: "Club",
          story: "A club has members. Close the club and the members stay. A sponsor supports the club.",
          w: 560, h: 210,
          classes: [C("Club", 140, 45), C("Sponsor", 420, 45), C("Member", 140, 165)],
          pairs: [
            L("Sponsor", "Club", "association", { why: "A sponsor supports the club, but isn't part of it." }),
            L("Club", "Member", "aggregation", { end: "a", why: "Close the club and its members are still there. Hollow diamond at Club." }),
          ],
        },
        {
          title: "Office",
          story: "A department has employees. Close the department and the employees stay. A client calls the department.",
          w: 560, h: 210,
          classes: [C("Department", 280, 45), C("Client", 130, 165), C("Employee", 430, 165)],
          pairs: [
            L("Employee", "Department", "aggregation", { end: "b", why: "Close the department and its employees are still there. Hollow diamond at Department." }),
            L("Client", "Department", "association", { why: "A client calls the department, but isn't part of it." }),
          ],
        },
        {
          title: "Classroom",
          story: "A classroom has chairs. Close the classroom and the chairs stay. A janitor cleans the classroom.",
          w: 560, h: 210,
          classes: [C("Janitor", 140, 45), C("Classroom", 420, 45), C("Chair", 420, 165)],
          pairs: [
            L("Janitor", "Classroom", "association", { why: "A janitor cleans the classroom, but isn't part of it." }),
            L("Classroom", "Chair", "aggregation", { end: "a", why: "Close the classroom and its chairs are still there. Hollow diamond at Classroom." }),
          ],
        },
      ],
      hardSets: [
        // The longer stories: two wholes or two links, verbs inside longer sentences.
        {
          title: "Teams and clubs",
          story: "A league app keeps teams. A team has players: if a team is disbanded, its players stay in the league and can join another team. A coach trains a team. A school club has students as members, and they are still students if the club closes.",
          w: 560, h: 210,
          classes: [C("Coach", 80, 45), C("Team", 280, 45), C("Player", 280, 165), C("Club", 480, 45), C("Student", 480, 165)],
          pairs: [
            L("Team", "Player", "aggregation", { end: "a", why: "Disband a team and its players stay in the league. Hollow diamond at Team." }),
            L("Coach", "Team", "association", { why: "A coach trains a team, but a coach isn't part of it." }),
            L("Student", "Club", "aggregation", { end: "b", why: "Close the club and its members are still students. Diamond at Club." }),
          ],
        },
        {
          title: "Company offices",
          story: "A company app keeps departments. A department has employees: if a department closes, its employees move to another department. A department also has printers, which are moved to another department when it closes. Clients call employees.",
          w: 560, h: 210,
          classes: [C("Client", 80, 165), C("Department", 280, 45), C("Employee", 280, 165), C("Printer", 480, 165)],
          pairs: [
            L("Department", "Employee", "aggregation", { end: "a", why: "Close a department and its employees move to another one. Diamond at Department." }),
            L("Printer", "Department", "aggregation", { end: "b", why: "The printers are moved, not thrown away. Diamond at Department." }),
            L("Client", "Employee", "association", { why: "A client calls an employee. Neither is part of the other." }),
          ],
        },
        {
          title: "Library shelves",
          story: "A library app keeps shelves. A shelf holds books: take a shelf down and its books go on another shelf. A member borrows books. A reading list collects books, and deleting the list leaves the books on their shelves.",
          w: 560, h: 210,
          classes: [C("Shelf", 80, 45), C("Book", 280, 45), C("ReadingList", 480, 45), C("Member", 280, 165)],
          pairs: [
            L("Shelf", "Book", "aggregation", { end: "a", why: "Take the shelf down and the books go elsewhere. Diamond at Shelf." }),
            L("Member", "Book", "association", { why: "A member borrows a book. A member isn't part of it." }),
            L("Book", "ReadingList", "aggregation", { end: "b", why: "Delete the list and the books stay. Diamond at ReadingList." }),
          ],
        },
        {
          title: "Garage and cars",
          story: "A garage has mechanics, who find work at another garage if theirs closes. A car has wheels, which can be put on another car if it is scrapped. A mechanic repairs cars.",
          w: 560, h: 210,
          classes: [C("Garage", 80, 45), C("Mechanic", 80, 165), C("Car", 330, 45), C("Wheel", 330, 165)],
          pairs: [
            L("Garage", "Mechanic", "aggregation", { end: "a", why: "Close the garage and its mechanics work elsewhere. Diamond at Garage." }),
            L("Wheel", "Car", "aggregation", { end: "b", why: "The wheels can go on another car. Diamond at Car." }),
            L("Mechanic", "Car", "association", { why: "A mechanic repairs a car. A mechanic isn't part of it." }),
          ],
        },
        {
          title: "Music app",
          story: "A playlist holds songs: delete the playlist and the songs stay in the library. An album groups songs too, and the songs stay if the album is removed from the app. A listener follows playlists.",
          w: 560, h: 210,
          classes: [C("Listener", 80, 45), C("Playlist", 280, 45), C("Song", 280, 165), C("Album", 480, 165)],
          pairs: [
            L("Playlist", "Song", "aggregation", { end: "a", why: "Delete the playlist and the songs stay. Diamond at Playlist." }),
            L("Song", "Album", "aggregation", { end: "b", why: "Remove the album and the songs stay. Diamond at Album." }),
            L("Listener", "Playlist", "association", { why: "A listener follows a playlist. A listener isn't part of it." }),
          ],
        },
        {
          title: "Bus company",
          story: "A fleet has buses: when the fleet is sold off, its buses go to another company. A driver drives a bus. A tour group is made up of passengers, who still exist after the tour ends. The weather report isn't linked to any bus.",
          w: 560, h: 210,
          classes: [C("Fleet", 80, 45), C("Bus", 280, 45), C("Weather", 480, 45), C("Driver", 280, 165), C("TourGroup", 80, 165), C("Passenger", 480, 165)],
          pairs: [
            L("Fleet", "Bus", "aggregation", { end: "a", why: "Sell off the fleet and its buses go elsewhere. Diamond at Fleet." }),
            L("Driver", "Bus", "association", { why: "A driver drives a bus. A driver isn't part of it." }),
            L("Passenger", "TourGroup", "aggregation", { end: "b", why: "The passengers still exist after the tour. Diamond at TourGroup." }),
            L("Weather", "Bus", "none", { why: "The story never links the weather to a bus.", hint: "Does the story connect {A} and {B} at all?" }),
          ],
        },
        {
          title: "Hospital wards",
          story: "A ward has nurses: close a ward and its nurses work in another ward. A ward also has beds, which are moved to other wards when it closes. A nurse cares for patients. The cafeteria menu isn't part of any ward.",
          w: 560, h: 210,
          classes: [C("Ward", 280, 45), C("Nurse", 80, 165), C("Bed", 480, 45), C("Patient", 280, 165), C("Menu", 480, 165)],
          pairs: [
            L("Ward", "Nurse", "aggregation", { end: "a", why: "Close the ward and its nurses work elsewhere. Diamond at Ward." }),
            L("Bed", "Ward", "aggregation", { end: "b", why: "The beds are moved to other wards. Diamond at Ward." }),
            L("Nurse", "Patient", "association", { why: "A nurse cares for a patient. Neither is part of the other." }),
            L("Menu", "Ward", "none", { why: "The menu isn't part of any ward: no line.", hint: "Reread the last sentence of the story." }),
          ],
        },
      ],
    },
  },

  /* ======================================================================= */
  {
    // id kept from when this was "Aggregation and composition": saved progress still counts.
    id: "whole-part",
    title: "Composition",
    summary: "A filled diamond sits at the whole when its parts are deleted with it; the parts can't exist on their own.",
    requires: ["aggregation"],
    check: {
      type: "link",
      // Standard sets ask only composition or a plain line; the harder ones add aggregation.
      types: ["association", "composition"],
      hardTypes: ["association", "aggregation", "composition"],
      mult: false,
      drawHard: true,
      prompt: "Part of it, or just working together?",
      hint: "Is one a part of the other? Delete the whole in your head: do the parts survive (hollow) or go with it (filled)? If neither is part of the other, association.",
      endHint: "Right kind, wrong end. The diamond sits at the whole, not at the part.",
      sets: [
        // Short stories like the lesson's: a whole, its part that is gone with it, and one class that only works with the whole.
        {
          title: "Survey",
          story: "A survey is made of questions. Delete the survey and the questions are gone. A teacher sends the survey.",
          w: 560, h: 210,
          classes: [C("Survey", 280, 45), C("Teacher", 130, 165), C("Question", 430, 165)],
          pairs: [
            L("Teacher", "Survey", "association", { why: "A teacher sends the survey, but isn't part of it." }),
            L("Survey", "Question", "composition", { end: "a", why: "Delete the survey and its questions go with it. Filled diamond at Survey." }),
          ],
        },
        {
          title: "Recipe",
          story: "A recipe is made of steps. Delete the recipe and the steps are gone. A cook follows the recipe.",
          w: 560, h: 210,
          classes: [C("Recipe", 140, 45), C("Cook", 420, 45), C("Step", 140, 165)],
          pairs: [
            L("Step", "Recipe", "composition", { end: "b", why: "Delete the recipe and its steps go with it. Filled diamond at Recipe." }),
            L("Cook", "Recipe", "association", { why: "A cook follows the recipe, but isn't part of it." }),
          ],
        },
        {
          title: "Form",
          story: "A form is made of fields. Delete the form and the fields are gone. A user fills in the form.",
          w: 560, h: 210,
          classes: [C("Field", 100, 105), C("Form", 280, 105), C("User", 460, 105)],
          pairs: [
            L("User", "Form", "association", { why: "A user fills in the form, but isn't part of it." }),
            L("Form", "Field", "composition", { end: "a", why: "Delete the form and its fields go with it. Filled diamond at Form." }),
          ],
        },
      ],
      hardSets: [
        // The longer stories: filled and hollow in the same story, verbs inside longer sentences.
        {
          title: "Orders and playlists",
          story: "A shop app keeps orders. A customer places orders. Each order is made of order items: delete the order and its items are deleted with it. A music app keeps playlists of songs: delete a playlist and its songs stay in the music library.",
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
          story: "A property app keeps buildings. A building is made of rooms: demolish the building and its rooms are gone too. Each room holds furniture, which can be moved to another room if the room is cleared. Tenants rent rooms.",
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
          story: "A university app keeps departments. Each department is part of the university, and if the university closes, its departments close with it. A department has teachers, who move to another department if theirs closes. Teachers teach courses.",
          w: 560, h: 210,
          classes: [C("Department", 90, 45), C("University", 330, 45), C("Teacher", 90, 165), C("Course", 330, 165)],
          pairs: [
            L("Department", "University", "composition", { end: "b", why: "Close the university and its departments are gone. Diamond at University." }),
            L("Department", "Teacher", "aggregation", { end: "a", why: "Close a department and its teachers move to another one." }),
            L("Teacher", "Course", "association", { why: "A teacher teaches a course. Neither is part of the other." }),
          ],
        },
        {
          title: "Company",
          story: "Close the company and its departments are gone. Close a department and its employees move to another one. Clients hire the company.",
          w: 560, h: 210,
          classes: [C("Client", 80, 45), C("Company", 280, 45), C("Department", 280, 165), C("Employee", 480, 165)],
          pairs: [
            L("Company", "Department", "composition", { end: "a", why: "The departments are deleted with the company: filled diamond at Company." }),
            L("Employee", "Department", "aggregation", { end: "b", why: "Employees move on when a department closes. Hollow diamond at Department." }),
            L("Client", "Company", "association", { why: "A client hires the company. Neither is part of the other." }),
          ],
        },
        {
          title: "Garage",
          story: "When a car is scrapped, its wheels can go on another car. Delete an invoice and its lines go with it. A mechanic repairs cars.",
          w: 560, h: 210,
          classes: [C("Mechanic", 80, 45), C("Car", 280, 45), C("Wheel", 480, 45), C("Invoice", 80, 165), C("InvoiceLine", 280, 165)],
          pairs: [
            L("Car", "Wheel", "aggregation", { end: "a", why: "The wheels survive a scrapped car: hollow diamond at Car." }),
            L("InvoiceLine", "Invoice", "composition", { end: "b", why: "The lines are deleted with their invoice. Filled diamond at Invoice." }),
            L("Mechanic", "Car", "association", { why: "A mechanic repairs a car. A mechanic isn't part of it." }),
          ],
        },
        {
          title: "Look closely",
          story: "When a car is scrapped, its engine can go into another car. A closing library gives its books away. Pages belong to their book. Readers read books. The library has no cars.",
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
    id: "inheritance",
    title: "Inheritance",
    summary: "A hollow triangle points from the child to the parent: the child is a kind of the parent.",
    requires: ["association"],
    check: {
      type: "link",
      types: ["association", "inheritance"],
      mult: false,
      drawHard: true,
      prompt: "Is it a kind of, or do they work together?",
      hint: "Try the sentence \"a {A} is a {B}\" and \"a {B} is a {A}\". If one is true, it's inheritance. If they only work together, association.",
      endHint: "Right line, wrong end. The triangle points to the parent, the more general class.",
      sets: [
        // Short stories like the lesson's: one "is a" and one class that only works with the other.
        {
          title: "Pets",
          story: "A cat is an animal. An owner feeds the cat.",
          w: 560, h: 210,
          classes: [C("Animal", 140, 45), C("Cat", 140, 165), C("Owner", 420, 165)],
          pairs: [
            L("Owner", "Cat", "association", { why: "An owner feeds a cat, but an owner isn't a cat." }),
            L("Cat", "Animal", "inheritance", { end: "b", why: "A cat is an animal. The triangle sits at Animal." }),
          ],
        },
        {
          title: "School",
          story: "A student is a person. A student takes a course.",
          w: 560, h: 210,
          classes: [C("Person", 280, 45), C("Student", 130, 165), C("Course", 430, 165)],
          pairs: [
            L("Person", "Student", "inheritance", { end: "a", why: "A student is a person. The triangle sits at Person." }),
            L("Student", "Course", "association", { why: "A student takes a course, but a student isn't a course." }),
          ],
        },
        {
          title: "Delivery",
          story: "A truck is a vehicle. A driver drives the truck.",
          w: 560, h: 210,
          classes: [C("Driver", 100, 105), C("Truck", 280, 105), C("Vehicle", 460, 105)],
          pairs: [
            L("Truck", "Vehicle", "inheritance", { end: "b", why: "A truck is a vehicle. The triangle sits at Vehicle." }),
            L("Driver", "Truck", "association", { why: "A driver drives a truck, but a driver isn't a truck." }),
          ],
        },
      ],
      hardSets: [
        // The longer stories: two children, extras, and links inside longer sentences.
        {
          title: "Animals",
          story: "A pet app keeps animals. Every animal has a name and an age. Dogs and cats are animals too, so they have a name and an age, plus their own extras: a dog can fetch, and a cat can climb. An owner walks their dog every day. A vet treats any animal that comes in.",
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
          story: "A school app keeps people. Every person has a name and a birthday. Every student is a person, and so is every teacher: a student also has a year level, and a teacher also has a subject. Students take courses, and teachers teach them.",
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
          title: "Vehicles and cargo",
          story: "A delivery app keeps vehicles. Every vehicle has a plate number and can move. Cars and trucks are vehicles too: a car also has a number of seats, and a truck also has a load limit. A driver drives a vehicle each day, and each truck carries cargo.",
          w: 540, h: 210,
          classes: [C("Vehicle", 270, 45), C("Driver", 460, 45), C("Car", 80, 165), C("Truck", 270, 165), C("Cargo", 460, 165)],
          pairs: [
            L("Car", "Vehicle", "inheritance", { end: "b", why: "A car is a vehicle." }),
            L("Vehicle", "Truck", "inheritance", { end: "a", why: "A truck is a vehicle, so the triangle sits at Vehicle." }),
            L("Driver", "Vehicle", "association", { why: "A driver drives vehicles." }),
            L("Truck", "Cargo", "association", { why: "A truck carries cargo. Cargo isn't a kind of truck." }),
          ],
        },
        {
          title: "Payments",
          story: "A shop app keeps payments. Every payment has an amount and a date. Cash payments and card payments are payments too: a cash payment also records the change given, and a card payment also records the card number. A customer makes payments, and each card payment prints a receipt.",
          w: 540, h: 210,
          classes: [C("Payment", 270, 45), C("Customer", 460, 45), C("CashPayment", 80, 165), C("CardPayment", 270, 165), C("Receipt", 460, 165)],
          pairs: [
            L("CashPayment", "Payment", "inheritance", { end: "b", why: "A cash payment is a payment." }),
            L("Payment", "CardPayment", "inheritance", { end: "a", why: "A card payment is a payment, so the triangle sits at Payment." }),
            L("Customer", "Payment", "association", { why: "A customer makes payments. A customer isn't a payment." }),
            L("CardPayment", "Receipt", "association", { why: "A card payment prints a receipt. A receipt isn't a kind of payment." }),
          ],
        },
        {
          title: "Birds",
          story: "A zoo app keeps birds. Every bird has a name and a wingspan. Sparrows and penguins are birds too: a sparrow can also fly, and a penguin can also swim. A zookeeper feeds the birds, and each penguin eats fish.",
          w: 540, h: 210,
          classes: [C("Bird", 270, 45), C("Zookeeper", 460, 45), C("Sparrow", 80, 165), C("Penguin", 270, 165), C("Fish", 460, 165)],
          pairs: [
            L("Sparrow", "Bird", "inheritance", { end: "b", why: "A sparrow is a bird." }),
            L("Bird", "Penguin", "inheritance", { end: "a", why: "A penguin is a bird, even though it can't fly. The triangle sits at Bird." }),
            L("Zookeeper", "Bird", "association", { why: "A zookeeper feeds birds. A zookeeper isn't a bird." }),
            L("Penguin", "Fish", "association", { why: "A penguin eats fish. A fish isn't a kind of penguin." }),
          ],
        },
        {
          title: "Look closely",
          story: "An employee is a person, and a manager is an employee who runs a department. The company car has an engine.",
          w: 540, h: 290,
          classes: [C("Person", 100, 45), C("Employee", 100, 145), C("Manager", 100, 245), C("Department", 380, 245), C("Car", 380, 45), C("Engine", 380, 145)],
          pairs: [
            L("Employee", "Person", "inheritance", { end: "b", why: "An employee is a person." }),
            L("Employee", "Manager", "inheritance", { end: "a", why: "A manager is an employee, so the triangle sits at Employee." }),
            L("Manager", "Department", "association", { why: "A manager runs a department." }),
            L("Car", "Engine", "association", { why: "A car has an engine: has-a, not is-a." }),
            L("Department", "Engine", "none", { why: "A department isn't an engine and never uses one: no line.", hint: "Is either one a kind of the other? Does the story make them work together?" }),
          ],
        },
        {
          title: "Shapes",
          story: "A drawing app keeps shapes. Every shape has a colour and an area. Circles and rectangles are shapes, and a square is a special rectangle whose sides are all equal. The canvas draws circles.",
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
      multHint: "Read one side at a time: one {A} has how many of {B}? That number goes next to {B}.",
      hint: "Does the note say {A} and {B} are linked? If they are, it's a line; if not, No line.",
      sets: [
        // Short stories like the lesson's: two lines, each read one side at a time. Only 1, 0..1, *
        // and 1..*; ranges like 10..40 wait for the harder sets.
        {
          title: "Passport",
          story: "A person has at most one passport. A passport belongs to one person. A person owns any number of phones. A phone has one owner.",
          w: 560, h: 210,
          classes: [C("Person", 140, 45), C("Passport", 420, 45), C("Phone", 140, 165)],
          pairs: [
            L("Person", "Passport", "association", { mult: ["1", "0..1"], note: "A person has at most one passport. A passport belongs to one person." }),
            L("Person", "Phone", "association", { mult: ["1", "0..*"], note: "A person owns any number of phones. A phone has one owner." }),
          ],
        },
        {
          title: "Orders",
          story: "A customer places any number of orders. An order belongs to one customer. An order has at least one product. A product is in any number of orders.",
          w: 560, h: 210,
          classes: [C("Customer", 130, 165), C("Order", 280, 45), C("Product", 430, 165)],
          pairs: [
            L("Order", "Product", "association", { mult: ["0..*", "1..*"], note: "An order has at least one product. A product is in any number of orders." }),
            L("Customer", "Order", "association", { mult: ["1", "0..*"], note: "A customer places any number of orders. An order belongs to one customer." }),
          ],
        },
        {
          title: "Library",
          story: "A member has exactly one library card. A card belongs to one member. A member borrows any number of books. A book is borrowed by at most one member.",
          w: 560, h: 210,
          classes: [C("Card", 100, 105), C("Member", 280, 105), C("Book", 460, 105)],
          pairs: [
            L("Member", "Card", "association", { mult: ["1", "1"], note: "A member has exactly one library card. A card belongs to one member." }),
            L("Member", "Book", "association", { mult: ["0..1", "0..*"], note: "A member borrows any number of books. A book is borrowed by at most one member." }),
          ],
        },
      ],
      hardSets: [
        // The longer stories: three lines, ranges like 11..23, and (last two) a pair left unlinked.
        {
          title: "Person",
          story: "A government app keeps people, their passports, their phones and the countries that issue passports. A person has at most one passport. Each passport belongs to exactly one person. A person owns any number of phones, even none. Each phone has one owner. Each passport is issued by one country. A country issues any number of passports.",
          w: 520, h: 210,
          classes: [C("Person", 90, 45), C("Passport", 380, 45), C("Phone", 90, 165), C("Country", 380, 165)],
          pairs: [
            L("Person", "Passport", "association", { mult: ["1", "0..1"], note: "A person has at most one passport. Each passport belongs to exactly one person." }),
            L("Person", "Phone", "association", { mult: ["1", "0..*"], note: "A person owns any number of phones, even none. Each phone has one owner." }),
            L("Passport", "Country", "association", { mult: ["0..*", "1"], note: "Each passport is issued by one country. A country issues any number of passports." }),
          ],
        },
        {
          title: "Shop",
          story: "An online shop keeps customers, their orders, the products in them and the payments for them. A customer places any number of orders. Each order belongs to one customer. An order has at least one product. A product can be in any number of orders. An order is paid at most once (maybe not yet). Each payment is for one order.",
          w: 520, h: 210,
          classes: [C("Customer", 90, 45), C("Order", 300, 45), C("Product", 300, 165), C("Payment", 460, 165)],
          pairs: [
            L("Customer", "Order", "association", { mult: ["1", "0..*"], note: "A customer places any number of orders. Each order belongs to one customer." }),
            L("Order", "Product", "association", { mult: ["0..*", "1..*"], note: "An order has at least one product. A product can be in any number of orders." }),
            L("Order", "Payment", "association", { mult: ["1", "0..1"], note: "An order is paid at most once (maybe not yet). Each payment is for one order." }),
          ],
        },
        {
          title: "League",
          story: "A sports league app keeps leagues, teams, players and coaches. A team plays in one league. A league has any number of teams. A team has 11 to 23 players. A player is on at most one team. A team has 1 to 3 coaches. Each coach coaches exactly one team.",
          w: 520, h: 210,
          classes: [C("League", 90, 45), C("Team", 300, 45), C("Player", 300, 165), C("Coach", 470, 165)],
          pairs: [
            L("League", "Team", "association", { mult: ["1", "0..*"], note: "A team plays in one league. A league has any number of teams." }),
            L("Team", "Player", "association", { mult: ["0..1", "11..23"], note: "A team has 11 to 23 players. A player is on at most one team." }),
            L("Team", "Coach", "association", { mult: ["1", "1..3"], note: "A team has 1 to 3 coaches. Each coach coaches exactly one team." }),
          ],
        },
        {
          title: "School bus",
          story: "A school bus app keeps drivers, buses, students and the routes the buses follow. A bus has exactly one driver. A driver drives at most one bus. A bus carries 10 to 40 students. A student rides at most one bus. Each bus follows one route. A route can have any number of buses.",
          w: 520, h: 210,
          classes: [C("Driver", 90, 45), C("Bus", 300, 45), C("Student", 300, 165), C("Route", 470, 165)],
          pairs: [
            L("Driver", "Bus", "association", { mult: ["1", "0..1"], note: "A bus has exactly one driver. A driver drives at most one bus." }),
            L("Bus", "Student", "association", { mult: ["0..1", "10..40"], note: "A bus carries 10 to 40 students. A student rides at most one bus." }),
            L("Bus", "Route", "association", { mult: ["0..*", "1"], note: "Each bus follows one route. A route can have any number of buses." }),
          ],
        },
        {
          title: "Restaurant",
          story: "A restaurant booking app keeps the restaurant, its tables, the reservations and the customers who make them. A restaurant has at least one table. Each table is in exactly one restaurant. A table can have any number of reservations. Each reservation is for exactly one table. Each reservation is made by one customer. A customer can make any number of reservations.",
          w: 520, h: 210,
          classes: [C("Restaurant", 90, 45), C("Table", 280, 45), C("Reservation", 280, 165), C("Customer", 475, 165)],
          pairs: [
            L("Restaurant", "Table", "association", { mult: ["1", "1..*"], note: "A restaurant has at least one table. Each table is in exactly one restaurant." }),
            L("Table", "Reservation", "association", { mult: ["1", "0..*"], note: "A table can have any number of reservations. Each reservation is for exactly one table." }),
            L("Reservation", "Customer", "association", { mult: ["0..*", "1"], note: "Each reservation is made by one customer. A customer can make any number of reservations." }),
          ],
        },

        {
          title: "Classroom",
          story: "A school app keeps teachers, sections, students, lockers and the canteen. Each section has exactly one adviser. A teacher advises 1 to 5 sections. A section has 20 to 40 students. Every student is in exactly one section. A student may have a locker, at most one. A locker may be unassigned. Teachers sometimes eat at the canteen, but the school app never records it.",
          w: 520, h: 210,
          classes: [C("Teacher", 90, 45), C("Section", 300, 45), C("Student", 300, 165), C("Locker", 470, 165), C("Canteen", 90, 165)],
          pairs: [
            L("Teacher", "Section", "association", { mult: ["1", "1..5"], note: "Each section has exactly one adviser. A teacher advises 1 to 5 sections." }),
            L("Section", "Student", "association", { mult: ["1", "20..40"], note: "A section has 20 to 40 students. Every student is in exactly one section." }),
            L("Student", "Locker", "association", { mult: ["0..1", "0..1"], note: "A student may have a locker, at most one. A locker may be unassigned." }),
          ],
        },
        {
          title: "Hospital",
          story: "A hospital app keeps doctors, patients, wards, beds and the cafeteria. A patient sees at least one doctor. A doctor can have any number of patients. A patient is in at most one bed. A bed holds at most one patient. Every bed is in exactly one ward. A ward has at least one bed. Visitors buy food at the cafeteria. The hospital system never links it to a patient.",
          w: 520, h: 210,
          classes: [C("Doctor", 90, 45), C("Patient", 300, 45), C("Bed", 300, 165), C("Ward", 470, 165), C("Cafeteria", 90, 165)],
          pairs: [
            L("Doctor", "Patient", "association", { mult: ["1..*", "0..*"], note: "A patient sees at least one doctor. A doctor can have any number of patients." }),
            L("Patient", "Bed", "association", { mult: ["0..1", "0..1"], note: "A patient is in at most one bed. A bed holds at most one patient." }),
            L("Ward", "Bed", "association", { mult: ["1", "1..*"], note: "Every bed is in exactly one ward. A ward has at least one bed." }),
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
    requires: ["association", "inheritance", "aggregation", "whole-part", "multiplicity"],
    // Practised in Skill Development instead of a "Check yourself" here (the check below is kept, unused).
    practice: { path: "/skill-development/relationships-multiplicity", activity: "Connecting Classes", does: "connect classes from a story: pick the line, put its symbol at the right end, then add the numbers" },
    check: {
      type: "link",
      types: ["association", "aggregation", "composition", "inheritance"],
      drawHard: true,
      mult: true,
      prompt: "Connect the classes from the story.",
      hint: "Reread the sentence about {A} and {B}. Is-a: inheritance. Part of, deleted with it: composition. Part of, survives: aggregation. Works with: association. Never together: no line.",
      endHint: "Right line, wrong end. Diamonds sit at the whole; triangles point to the parent.",
      multHint: "Line is right. Now the numbers: one {A} has how many of {B}? That goes next to {B}.",
      sets: [
        // Short stories like the lesson's: three lines of different kinds, numbers only 1, 0..1,
        // 0..* and 1..*. A pair the story never links gets no connection at all.
        {
          title: "Shop",
          story: "A customer places orders. A customer can place any number of orders; each order has one customer. An order is made of items, and the items are deleted with it. An order has at least one item; each item is in one order. A rush order is a kind of order.",
          w: 560, h: 210,
          classes: [C("Customer", 90, 45), C("Order", 300, 45), C("RushOrder", 480, 45), C("Item", 300, 165)],
          pairs: [
            L("Order", "Item", "composition", { end: "a", mult: ["1", "1..*"], why: "The items are deleted with the order: filled diamond at Order." }),
            L("RushOrder", "Order", "inheritance", { end: "b", why: "A rush order is an order: triangle at Order." }),
            L("Customer", "Order", "association", { mult: ["1", "0..*"], why: "A customer places orders, but an order isn't part of a customer." }),
          ],
        },
        {
          title: "Library",
          story: "A library has books, and if the library closes, the books stay. A library has any number of books; each book is in one library. A member borrows books. A member can borrow any number; a book has at most one borrower. An ebook is a kind of book.",
          w: 560, h: 210,
          classes: [C("Library", 90, 165), C("Book", 300, 165), C("Ebook", 480, 165), C("Member", 300, 45)],
          pairs: [
            L("Member", "Book", "association", { mult: ["0..1", "0..*"], why: "A member borrows books; neither is part of the other." }),
            L("Ebook", "Book", "inheritance", { end: "b", why: "An ebook is a book: triangle at Book." }),
            L("Library", "Book", "aggregation", { end: "a", mult: ["1", "0..*"], why: "The books stay if the library closes: hollow diamond at Library." }),
          ],
        },
        {
          title: "School",
          story: "A school is made of departments, and they close with it. A school has at least one department; each department is in one school. A department has teachers, and the teachers stay if it closes. A department has any number of teachers; each teacher is in one department. A teacher is a kind of employee.",
          w: 560, h: 210,
          classes: [C("School", 90, 45), C("Department", 300, 45), C("Teacher", 300, 165), C("Employee", 490, 165)],
          pairs: [
            L("Employee", "Teacher", "inheritance", { end: "a", why: "A teacher is an employee: triangle at Employee." }),
            L("School", "Department", "composition", { end: "a", mult: ["1", "1..*"], why: "The departments close with the school: filled diamond at School." }),
            L("Department", "Teacher", "aggregation", { end: "a", mult: ["1", "0..*"], why: "The teachers stay if the department closes: hollow diamond at Department." }),
          ],
        },
      ],
      hardSets: [
        // The longer stories: ranges, more lines, and pairs the story never links. Drawn freely.
        {
          title: "Online shop",
          story: "A customer places any number of orders; each order belongs to one customer. An order is made of one or more order items, which are deleted with the order. Each order item is for one product; a product can appear in any number of order items. A digital product is a kind of product.",
          w: 560, h: 300,
          classes: [C("Customer", 70, 45), C("Order", 300, 45), C("OrderItem", 300, 165), C("Product", 490, 165), C("DigitalProduct", 490, 265)],
          pairs: [
            L("Customer", "Order", "association", { mult: ["1", "0..*"], why: "Customers place orders: 1 customer, any number of orders." }),
            L("Order", "OrderItem", "composition", { end: "a", mult: ["1", "1..*"], why: "Items are deleted with their order: filled diamond at Order." }),
            L("OrderItem", "Product", "association", { mult: ["0..*", "1"], why: "Each item is for one product; a product is in any number of items." }),
            L("DigitalProduct", "Product", "inheritance", { end: "b", why: "A digital product is a product." }),
            L("Customer", "OrderItem", "none", { why: "A customer reaches order items only through an order, never directly." }),
          ],
        },
        {
          title: "Library loans",
          story: "A library has any number of books; if the library closes, the books are given away. Each book is in at most one library. A member borrows up to 5 books at a time; a book is borrowed by at most one member. An ebook is a kind of book.",
          w: 560, h: 210,
          classes: [C("Library", 80, 45), C("Book", 290, 45), C("Ebook", 480, 45), C("Member", 290, 165)],
          pairs: [
            L("Library", "Book", "aggregation", { end: "a", mult: ["0..1", "0..*"], why: "Books survive the library: hollow diamond at Library." }),
            L("Member", "Book", "association", { mult: ["0..1", "0..5"], why: "A member borrows 0 to 5 books; a book has at most one borrower." }),
            L("Ebook", "Book", "inheritance", { end: "b", why: "An ebook is a book." }),
            L("Library", "Member", "none", { why: "The story never connects them directly." }),
          ],
        },
        {
          title: "School and courses",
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
        {
          title: "Clinic appointments",
          story: "A clinic has any number of doctors; each doctor works at one clinic and keeps working elsewhere if it closes. A doctor has any number of appointments; each appointment is with one doctor. Each appointment is for one patient; a patient has any number of appointments. A specialist is a kind of doctor.",
          w: 560, h: 210,
          classes: [C("Clinic", 80, 45), C("Doctor", 280, 45), C("Specialist", 480, 45), C("Patient", 80, 165), C("Appointment", 280, 165)],
          pairs: [
            L("Clinic", "Doctor", "aggregation", { end: "a", mult: ["1", "0..*"], why: "Doctors keep working if the clinic closes: hollow diamond at Clinic." }),
            L("Doctor", "Appointment", "association", { mult: ["1", "0..*"], why: "A doctor has any number of appointments; each has one doctor." }),
            L("Appointment", "Patient", "association", { mult: ["0..*", "1"], why: "Each appointment is for one patient; a patient has any number of them." }),
            L("Specialist", "Doctor", "inheritance", { end: "b", why: "A specialist is a doctor." }),
            L("Clinic", "Patient", "none", { why: "The story links patients to appointments, never straight to the clinic." }),
          ],
        },
        {
          title: "Cinema",
          story: "A cinema is made of 1 to 8 halls, which close with it; each hall is part of one cinema. A hall has any number of screenings; each screening is in one hall. A customer buys any number of tickets; each ticket belongs to one customer. Each ticket is for one screening; a screening sells any number of tickets. An IMAX screening is a kind of screening.",
          w: 560, h: 210,
          classes: [C("Cinema", 80, 45), C("Hall", 280, 45), C("Screening", 480, 45), C("Customer", 80, 165), C("Ticket", 280, 165), C("ImaxScreening", 480, 165)],
          pairs: [
            L("Cinema", "Hall", "composition", { end: "a", mult: ["1", "1..8"], why: "Halls close with the cinema: filled diamond at Cinema, 1 to 8 halls." }),
            L("Hall", "Screening", "association", { mult: ["1", "0..*"], why: "A hall has any number of screenings; each is in one hall." }),
            L("Customer", "Ticket", "association", { mult: ["1", "0..*"], why: "A customer buys any number of tickets; each has one buyer." }),
            L("Ticket", "Screening", "association", { mult: ["0..*", "1"], why: "Each ticket is for one screening; a screening sells any number." }),
            L("ImaxScreening", "Screening", "inheritance", { end: "b", why: "An IMAX screening is a screening." }),
          ],
        },
        {
          title: "Hospital",
          story: "A hospital is made of at least one ward, and the wards close with it; each ward belongs to one hospital. A ward has 10 to 30 beds, removed with the ward. A patient is in at most one bed, and a bed holds at most one patient. A doctor treats any number of patients; each patient has at least one doctor. A doctor is a kind of staff member.",
          w: 560, h: 210,
          classes: [C("Hospital", 80, 45), C("Ward", 280, 45), C("Bed", 480, 45), C("Staff", 80, 165), C("Doctor", 280, 165), C("Patient", 480, 165)],
          pairs: [
            L("Hospital", "Ward", "composition", { end: "a", mult: ["1", "1..*"], why: "Wards close with the hospital." }),
            L("Ward", "Bed", "composition", { end: "a", mult: ["1", "10..30"], why: "Beds are removed with the ward: 10 to 30 per ward." }),
            L("Patient", "Bed", "association", { mult: ["0..1", "0..1"], why: "At most one each way." }),
            L("Doctor", "Patient", "association", { mult: ["1..*", "0..*"], why: "Each patient has at least one doctor; a doctor has any number of patients." }),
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
            L("User", "Playlist", "association", { mult: ["1", "0..*"], why: "A user makes any number of playlists; each has one owner." }),
            L("Playlist", "Song", "aggregation", { end: "a", mult: ["0..*", "0..*"], why: "Songs survive the playlist, and can be in many playlists." }),
            L("Song", "Track", "inheritance", { end: "b", why: "A song is a track." }),
            L("Episode", "Track", "inheritance", { end: "b", why: "A podcast episode is a track too." }),
            L("Episode", "Playlist", "none", { why: "Episodes are tracks, but the story only puts songs in playlists." }),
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
  aggregation: [
    {
      title: "Garage",
      story: "A garage has mechanics. Close the garage and the mechanics stay. A customer visits the garage.",
      w: 560, h: 210,
      classes: [C("Mechanic", 100, 105), C("Garage", 280, 105), C("Customer", 460, 105)],
      pairs: [
        L("Customer", "Garage", "association", { why: "A customer visits the garage, but isn't part of it." }),
        L("Mechanic", "Garage", "aggregation", { end: "b", why: "Close the garage and its mechanics are still there. Hollow diamond at Garage." }),
      ],
    },
    {
      title: "Photo app",
      story: "An album holds photos. Delete the album and the photos stay. A user shares the album.",
      w: 560, h: 210,
      classes: [C("Album", 280, 45), C("Photo", 130, 165), C("User", 430, 165)],
      pairs: [
        L("Album", "Photo", "aggregation", { end: "a", why: "Delete the album and its photos are still there. Hollow diamond at Album." }),
        L("User", "Album", "association", { why: "A user shares the album, but isn't part of it." }),
      ],
    },
  ],
  association: [
    {
      title: "Restaurant",
      story: "A waiter takes an order. A chef cooks the order. The restaurant also has a restroom.",
      w: 520, h: 210,
      classes: [C("Waiter", 90, 45), C("Order", 300, 45), C("Chef", 300, 165), C("Restroom", 90, 165)],
      pairs: [
        L("Chef", "Order", "association", { why: "\"A chef cooks the order\" links them." }),
        L("Waiter", "Order", "association", { why: "\"A waiter takes an order\" links them." }),
      ],
    },
    {
      title: "Gym",
      story: "A member joins a fitness class. A trainer leads the class. The gym also has a vending machine.",
      w: 520, h: 210,
      classes: [C("Member", 90, 45), C("FitnessClass", 300, 45), C("Trainer", 300, 165), C("VendingMachine", 90, 165)],
      pairs: [
        L("Member", "FitnessClass", "association", { why: "\"A member joins a fitness class\" links them." }),
        L("Trainer", "FitnessClass", "association", { why: "\"A trainer leads the class\" links them." }),
      ],
    },
  ],

  multiplicity: [
    {
      title: "School",
      story: "A section has at least one student. A student is in one section. A section has one adviser. A teacher advises at most one section.",
      w: 560, h: 210,
      classes: [C("Teacher", 140, 45), C("Section", 420, 45), C("Student", 420, 165)],
      pairs: [
        L("Section", "Student", "association", { mult: ["1", "1..*"], note: "A section has at least one student. A student is in one section." }),
        L("Teacher", "Section", "association", { mult: ["1", "0..1"], note: "A section has one adviser. A teacher advises at most one section." }),
      ],
    },
    {
      title: "Parking",
      story: "A car has at most one parking spot. A spot holds at most one car. A driver owns any number of cars. A car has one owner.",
      w: 560, h: 210,
      classes: [C("Driver", 280, 45), C("Car", 130, 165), C("Spot", 430, 165)],
      pairs: [
        L("Car", "Spot", "association", { mult: ["0..1", "0..1"], note: "A car has at most one parking spot. A spot holds at most one car." }),
        L("Driver", "Car", "association", { mult: ["1", "0..*"], note: "A driver owns any number of cars. A car has one owner." }),
      ],
    },
  ],

  inheritance: [
    {
      title: "Shop",
      story: "A cashier is an employee. A cashier serves a customer.",
      w: 560, h: 210,
      classes: [C("Cashier", 280, 45), C("Employee", 130, 165), C("Customer", 430, 165)],
      pairs: [
        L("Cashier", "Customer", "association", { why: "A cashier serves a customer, but a cashier isn't a customer." }),
        L("Employee", "Cashier", "inheritance", { end: "a", why: "A cashier is an employee. The triangle sits at Employee." }),
      ],
    },
    {
      title: "Zoo",
      story: "A penguin is a bird. A penguin eats fish.",
      w: 560, h: 210,
      classes: [C("Bird", 420, 45), C("Penguin", 420, 165), C("Fish", 140, 165)],
      pairs: [
        L("Bird", "Penguin", "inheritance", { end: "a", why: "A penguin is a bird, even though it can't fly. The triangle sits at Bird." }),
        L("Fish", "Penguin", "association", { why: "A penguin eats fish, but a fish isn't a penguin." }),
      ],
    },
  ],
  "whole-part": [
    {
      title: "Calendar",
      story: "A calendar is made of events. Delete the calendar and the events are gone. A user shares the calendar.",
      w: 560, h: 210,
      classes: [C("User", 140, 45), C("Calendar", 420, 45), C("Event", 420, 165)],
      pairs: [
        L("Calendar", "Event", "composition", { end: "a", why: "Delete the calendar and its events go with it. Filled diamond at Calendar." }),
        L("User", "Calendar", "association", { why: "A user shares the calendar, but isn't part of it." }),
      ],
    },
    {
      title: "Slideshow",
      story: "A slideshow is made of slides. Delete the slideshow and the slides are gone. A presenter shows the slideshow.",
      w: 560, h: 210,
      classes: [C("Slideshow", 280, 45), C("Slide", 130, 165), C("Presenter", 430, 165)],
      pairs: [
        L("Presenter", "Slideshow", "association", { why: "A presenter shows the slideshow, but isn't part of it." }),
        L("Slide", "Slideshow", "composition", { end: "b", why: "Delete the slideshow and its slides go with it. Filled diamond at Slideshow." }),
      ],
    },
  ],

  "connect-classes": [
    {
      title: "Clinic",
      story: "A clinic has doctors, and the doctors keep working if it closes. A clinic has any number of doctors; each doctor works at one clinic. A doctor sees patients. A doctor sees any number of patients; each patient has one doctor. A surgeon is a kind of doctor.",
      w: 560, h: 210,
      classes: [C("Clinic", 280, 45), C("Patient", 80, 165), C("Doctor", 280, 165), C("Surgeon", 480, 165)],
      pairs: [
        L("Doctor", "Patient", "association", { mult: ["1", "0..*"], why: "A doctor sees patients; neither is part of the other." }),
        L("Clinic", "Doctor", "aggregation", { end: "a", mult: ["1", "0..*"], why: "The doctors keep working if the clinic closes: hollow diamond at Clinic." }),
        L("Surgeon", "Doctor", "inheritance", { end: "b", why: "A surgeon is a doctor: triangle at Doctor." }),
      ],
    },
    {
      title: "House",
      story: "A house is made of rooms, and the rooms go with it. A house has at least one room; each room is in one house. An owner owns houses. An owner can own any number of houses; each house has one owner. A kitchen is a kind of room.",
      w: 560, h: 210,
      classes: [C("Owner", 90, 45), C("House", 300, 45), C("Kitchen", 90, 165), C("Room", 300, 165)],
      pairs: [
        L("Kitchen", "Room", "inheritance", { end: "b", why: "A kitchen is a room: triangle at Room." }),
        L("Owner", "House", "association", { mult: ["1", "0..*"], why: "An owner owns houses, but a house isn't part of its owner." }),
        L("House", "Room", "composition", { end: "a", mult: ["1", "1..*"], why: "The rooms go with the house: filled diamond at House." }),
      ],
    },
  ],
};

export const GO3_CONCEPTS = BASE_CONCEPTS.map((concept) => ({
  ...concept,
  check: {
    ...concept.check,
    sets: [...concept.check.sets, ...(EXTRA_SETS[concept.id] ?? [])],
    // hardTypes: the line kinds the harder sets offer, when they offer more than the standard ones.
    hardSets: concept.check.hardSets
      .map((set) => (concept.check.hardTypes && !set.types ? { ...set, types: concept.check.hardTypes } : set))
      .map((set) => (concept.check.drawHard ? freeDraw(set) : set)),
  },
}));
