/*
 * formationGuided.js: what Pip highlights and accepts in guided Class Diagram Formation.
 * Purpose: the guided mode builds the class one typed answer at a time, so each scenario needs
 * the words Pip highlights and the answers that count as right.
 * What it does: GUIDED_FORMATION[scenario id] = { text, className, attributes, methods }.
 *   - text marks the highlighted words: [[words|class]], [[words|attr:0]], [[words|method:0]].
 *   - className: the names accepted for the class (singular, PascalCase).
 *   - attributes: [{ names, types }]: accepted names (camelCase) and types, in the order Pip asks.
 *   - methods: [{ names, returns }]: accepted names and return types.
 * Visibility is the same everywhere: attributes are - private, methods are + public.
 *   - level: 1 (unset), 2 or 3. The next question's level follows the streak (levelFor in
 *     guidedUtils.js), so the third in a row is close to a Challenge question.
 * Ids 1 to 10 match SCENARIOS in classDiagramFormation.jsx (their title comes from there); the
 * newer ones carry their own title.
 */
const ID_TYPES = ["int", "long", "String"];
const TEXT = ["String"];
const DECIMAL = ["double", "float"];
const NUMBER = ["int", "long", "double", "float"];
const BOOL = ["boolean"];
// A date or time can also be kept as text or as a number (a timestamp), so those count too.
const DATE = ["DateTime", "Date", "LocalDateTime", "LocalDate", "LocalTime", "Time", "Timestamp", "String", "int", "long"];

export const GUIDED_FORMATION = {
  1: {
    text: "A University has [[Students|class]]. Each student has a [[name|attr:0]] and an [[ID|attr:1]]. Students can [[enroll in courses|method:0]].",
    className: ["Student"],
    attributes: [
      { names: ["name", "studentName", "fullName"], types: TEXT },
      { names: ["studentId", "id", "studentID", "idNumber", "studentNumber"], types: ID_TYPES },
    ],
    methods: [{ names: ["enroll", "enrollInCourse", "enrollInCourses", "enrollCourse", "enrollCourses"], returns: ["void"] }],
  },
  2: {
    text: "A Library contains [[Books|class]]. Every book has a [[title|attr:0]] and an [[ISBN|attr:1]]. Books can be [[borrowed|method:0]] by library members.",
    className: ["Book"],
    attributes: [
      { names: ["title", "bookTitle", "name", "bookName"], types: TEXT },
      { names: ["isbn", "isbnNumber"], types: ID_TYPES },
    ],
    methods: [{ names: ["borrow", "borrowBook"], returns: ["void"] }],
  },
  3: {
    text: "A Restaurant takes [[Orders|class]]. An order has a [[total price|attr:0]] and a [[status|attr:1]]. Customers can [[place orders|method:0]].",
    className: ["Order"],
    attributes: [
      { names: ["totalPrice", "total", "price", "orderTotal"], types: DECIMAL },
      { names: ["status", "orderStatus"], types: TEXT },
    ],
    methods: [{ names: ["placeOrder", "place"], returns: ["void"] }],
  },
  4: {
    text: "A Bank manages [[Accounts|class]]. An account has an [[account number|attr:0]] and a [[balance|attr:1]]. Customers can [[deposit money|method:0]].",
    className: ["Account", "BankAccount"],
    attributes: [
      { names: ["accountNumber", "accountNo", "number"], types: ID_TYPES },
      { names: ["balance", "accountBalance"], types: DECIMAL },
    ],
    methods: [{ names: ["deposit", "depositMoney"], returns: ["void"] }],
  },
  5: {
    text: "An Online Store has [[ShoppingCarts|class]]. A cart has a [[total amount|attr:0]] and a [[list of items|attr:1]]. Users can [[checkout|method:0]] a cart.",
    className: ["ShoppingCart", "Cart"],
    attributes: [
      { names: ["totalAmount", "total", "amount", "totalPrice", "price", "cartTotal"], types: DECIMAL },
      { names: ["items", "itemList", "listOfItems", "cartItems"], types: ["List", "ArrayList", "Item[]", "String[]", "String"] },
    ],
    methods: [{ names: ["checkout", "checkOut", "checkoutCart"], returns: ["void"] }],
  },
  6: {
    text: "A Hospital has [[Doctors|class]]. Every doctor has a [[specialization|attr:0]] and a [[license number|attr:1]]. Doctors can [[treat patients|method:0]].",
    className: ["Doctor"],
    attributes: [
      { names: ["specialization", "specialty"], types: TEXT },
      { names: ["licenseNumber", "licenseNo", "license"], types: ID_TYPES },
    ],
    methods: [{ names: ["treatPatient", "treatPatients", "treat"], returns: ["void"] }],
  },
  7: {
    text: "A Social Network has [[Posts|class]]. A post has [[content|attr:0]] and a [[timestamp|attr:1]]. Users can [[like|method:0]] a post.",
    className: ["Post"],
    attributes: [
      { names: ["content", "text", "postContent"], types: TEXT },
      { names: ["timestamp", "timeStamp", "postedAt", "createdAt", "time"], types: [...DATE, "long"] },
    ],
    methods: [{ names: ["like", "likePost"], returns: ["void"] }],
  },
  8: {
    text: "A Smart Home has [[Thermostats|class]]. A thermostat has a [[current temperature|attr:0]] and a [[target temperature|attr:1]]. Users can [[adjust the temperature|method:0]].",
    className: ["Thermostat"],
    attributes: [
      { names: ["currentTemp", "currentTemperature"], types: NUMBER },
      { names: ["targetTemp", "targetTemperature"], types: NUMBER },
    ],
    methods: [{ names: ["adjustTemp", "adjustTemperature", "adjust"], returns: ["void"] }],
  },
  9: {
    text: "An Airline manages [[Flights|class]]. A flight has a [[flight number|attr:0]] and a [[departure time|attr:1]]. Passengers can [[book a flight|method:0]].",
    className: ["Flight"],
    attributes: [
      { names: ["flightNumber", "flightNo", "number"], types: ID_TYPES },
      { names: ["departureTime", "departure", "departs", "departureDateTime", "departureDate", "departsAt"], types: DATE },
    ],
    methods: [{ names: ["bookFlight", "book"], returns: ["void"] }],
  },
  10: {
    text: "A Video Game features [[Characters|class]]. A character has a [[health value|attr:0]] and a [[level|attr:1]]. Characters can [[attack enemies|method:0]].",
    className: ["Character", "GameCharacter"],
    attributes: [
      { names: ["health", "healthValue", "hp"], types: NUMBER },
      { names: ["level"], types: ["int", "long"] },
    ],
    methods: [{ names: ["attack", "attackEnemy", "attackEnemies"], returns: ["void"] }],
  },

  // ---- Level 2: three attributes and two methods, the words a little less direct, and a
  // detail that belongs to another class ----
  11: {
    level: 2, title: "Gym Membership",
    text: "A Gym signs up [[Members|class]]. Each member has a [[membership number|attr:0]], a [[full name|attr:1]] and a [[monthly fee|attr:2]]. Members can [[check in|method:0]] at the front desk and [[renew their membership|method:1]]. Trainers keep their own schedules.",
    className: ["Member", "GymMember"],
    attributes: [
      { names: ["membershipNumber", "memberNumber", "membershipNo", "memberId", "membershipId", "number"], types: ID_TYPES },
      { names: ["fullName", "name", "memberName"], types: TEXT },
      { names: ["monthlyFee", "fee", "membershipFee"], types: DECIMAL },
    ],
    methods: [
      { names: ["checkIn"], returns: ["void"] },
      { names: ["renewMembership", "renew"], returns: ["void"] },
    ],
  },
  12: {
    level: 2, title: "Movie Streaming",
    text: "A streaming app lists [[Movies|class]]. A movie has a [[title|attr:0]], a [[running time in minutes|attr:1]] and a [[rating out of five, like 4.5|attr:2]]. Viewers can [[play|method:0]] a movie and [[get its rating|method:1]]. Each viewer keeps a watch list.",
    className: ["Movie", "Film"],
    attributes: [
      { names: ["title", "movieTitle", "name"], types: TEXT },
      { names: ["runningTime", "runtime", "duration", "minutes", "lengthInMinutes", "length", "durationMinutes", "runningTimeMinutes"], types: ["int", "long"] },
      { names: ["rating", "starRating", "stars"], types: DECIMAL },
    ],
    methods: [
      { names: ["play", "playMovie"], returns: ["void"] },
      { names: ["getRating", "rating"], returns: DECIMAL },
    ],
  },
  13: {
    level: 2, title: "Pet Clinic",
    text: "A pet clinic keeps records of [[Pets|class]]. Every pet has a [[name|attr:0]], a [[species|attr:1]] and a [[weight in kilograms, like 4.2|attr:2]]. Staff can [[book a check-up|method:0]] for a pet and [[update its weight|method:1]]. The owner's phone number is kept by the Owner class.",
    className: ["Pet"],
    attributes: [
      { names: ["name", "petName"], types: TEXT },
      { names: ["species", "type", "kind", "animalType"], types: TEXT },
      { names: ["weight", "weightKg", "weightInKg", "weightInKilograms"], types: DECIMAL },
    ],
    methods: [
      { names: ["bookCheckUp", "bookCheckup", "bookCheckUpAppointment", "scheduleCheckUp", "scheduleCheckup", "bookAppointment"], returns: ["void"] },
      { names: ["updateWeight", "setWeight"], returns: ["void"] },
    ],
  },
  14: {
    level: 2, title: "Event Tickets",
    text: "A concert sells [[Tickets|class]]. A ticket has a [[seat code|attr:0]], a [[price|attr:1]] and [[whether it has been used yet|attr:2]]. Staff can [[scan|method:0]] a ticket at the door, and buyers can [[ask for a refund|method:1]]. The venue keeps its own address.",
    className: ["Ticket", "ConcertTicket"],
    attributes: [
      { names: ["seatCode", "seat", "seatNumber", "seatNo", "seatId"], types: ID_TYPES },
      { names: ["price", "ticketPrice"], types: DECIMAL },
      { names: ["isUsed", "used", "hasBeenUsed", "scanned", "isScanned"], types: BOOL },
    ],
    methods: [
      { names: ["scan", "scanTicket"], returns: ["void"] },
      { names: ["refund", "requestRefund", "askForRefund", "refundTicket"], returns: ["void"] },
    ],
  },
  15: {
    level: 2, title: "Food Delivery",
    text: "A delivery app works with [[Riders|class]]. A rider has a [[name|attr:0]], a [[phone number|attr:1]] and [[whether they are free for a new order|attr:2]]. A rider can [[accept an order|method:0]] and [[mark it as delivered|method:1]]. Restaurants set their own menus.",
    className: ["Rider", "DeliveryRider"],
    attributes: [
      { names: ["name", "riderName", "fullName"], types: TEXT },
      { names: ["phoneNumber", "phone", "contactNumber", "mobileNumber"], types: TEXT },
      { names: ["isAvailable", "available", "isFree", "free"], types: BOOL },
    ],
    methods: [
      { names: ["acceptOrder", "accept"], returns: ["void"] },
      { names: ["markDelivered", "markAsDelivered", "deliver", "completeDelivery"], returns: ["void"] },
    ],
  },

  // ---- Level 3: close to a Challenge question. The words describe each part instead of naming
  // it, so the name and the type have to be worked out, and the scenario mentions details
  // that belong to other classes ----
  16: {
    level: 3, title: "Hotel Booking",
    text: "In the hotel app, every [[Reservation|class]] stores [[the code printed on the guest's receipt|attr:0]], [[the day the guest arrives|attr:1]] and [[how many nights they stay|attr:2]]. The guest's passport details and the room's floor plan are kept by other classes. Staff can [[cancel a reservation|method:0]] and [[work out its total cost|method:1]] from the nightly rate.",
    className: ["Reservation", "Booking"],
    attributes: [
      { names: ["reservationCode", "code", "receiptCode", "bookingCode", "confirmationCode", "reservationId", "reservationNumber"], types: ID_TYPES },
      { names: ["checkInDate", "arrivalDate", "arrival", "checkIn", "arrivalDay"], types: DATE },
      { names: ["nights", "numberOfNights", "nightCount", "stayLength", "nightsStayed", "lengthOfStay"], types: ["int", "long"] },
    ],
    methods: [
      { names: ["cancel", "cancelReservation", "cancelBooking"], returns: ["void"] },
      { names: ["calculateTotal", "computeTotal", "getTotal", "totalCost", "calculateTotalCost", "computeTotalCost", "getTotalCost", "calculateCost"], returns: DECIMAL },
    ],
  },
  17: {
    level: 3, title: "Fitness Tracker",
    text: "Each [[Workout|class]] the tracker saves keeps [[when it started|attr:0]], [[how many minutes it lasted|attr:1]] and [[the calories burned, which can have decimals|attr:2]]. The user's height and the phone's battery level are not part of a workout. The app can [[pause a workout|method:0]] and [[tell whether it reached the daily goal|method:1]].",
    className: ["Workout", "WorkoutSession", "Exercise"],
    attributes: [
      { names: ["startTime", "start", "startedAt", "startDate", "startDateTime"], types: DATE },
      { names: ["duration", "durationMinutes", "minutes", "length", "durationInMinutes"], types: ["int", "long"] },
      { names: ["caloriesBurned", "calories"], types: DECIMAL },
    ],
    methods: [
      { names: ["pause", "pauseWorkout"], returns: ["void"] },
      { names: ["reachedGoal", "isGoalReached", "hasReachedGoal", "goalReached", "isGoalMet", "metGoal", "checkGoal", "reachedDailyGoal", "isDailyGoalReached"], returns: BOOL },
    ],
  },
  18: {
    level: 3, title: "Library Card",
    text: "The school gives every student a [[library card|class]]. It holds [[the number printed on its front|attr:0]], [[the day it stops working|attr:1]] and [[how much the holder owes in late fees|attr:2]]. The student's grade level and the books' titles belong to other classes. The librarian can [[block a card|method:0]] and [[add a late fee of some amount|method:1]].",
    className: ["LibraryCard", "Card"],
    attributes: [
      { names: ["cardNumber", "number", "cardNo", "cardId"], types: ID_TYPES },
      { names: ["expiryDate", "expirationDate", "expiry", "expires", "validUntil", "expiresOn"], types: DATE },
      { names: ["lateFees", "fees", "amountOwed", "owed", "balance", "fineBalance", "fines", "lateFee"], types: DECIMAL },
    ],
    methods: [
      { names: ["block", "blockCard"], returns: ["void"] },
      { names: ["addLateFee", "addFee", "chargeFee", "addFine", "chargeLateFee"], returns: ["void"] },
    ],
  },
  19: {
    level: 3, title: "Ride Sharing",
    text: "Every [[Trip|class]] in the ride app records [[where the passenger is picked up|attr:0]], [[the distance driven in kilometres, like 7.5|attr:1]] and [[whether it has been paid for|attr:2]]. The driver's car model and the passenger's rating are stored elsewhere. The app can [[start the trip|method:0]] and [[work out the fare|method:1]].",
    className: ["Trip", "Ride"],
    attributes: [
      { names: ["pickupLocation", "pickUpLocation", "pickup", "pickupPoint", "origin", "startLocation", "pickupAddress"], types: TEXT },
      { names: ["distance", "distanceKm", "kilometres", "kilometers", "distanceInKm"], types: DECIMAL },
      { names: ["isPaid", "paid", "hasBeenPaid"], types: BOOL },
    ],
    methods: [
      { names: ["start", "startTrip", "startRide"], returns: ["void"] },
      { names: ["calculateFare", "computeFare", "getFare", "fare"], returns: DECIMAL },
    ],
  },
  20: {
    level: 3, title: "Online Course",
    text: "Each [[Lesson|class]] in the course app has [[the title shown in the menu|attr:0]], [[its number in the course order, like Lesson 3|attr:1]] and [[whether it is free to preview|attr:2]]. The teacher's bio and the student's progress are kept by other classes. Students can [[mark a lesson complete|method:0]] and [[get how long it takes, in minutes|method:1]].",
    className: ["Lesson"],
    attributes: [
      { names: ["title", "heading", "name", "lessonTitle"], types: TEXT },
      { names: ["order", "position", "lessonNumber", "sequence", "orderNumber", "index", "lessonOrder", "number", "place", "placement", "orderNo", "sequenceNumber", "lessonPosition"], types: ["int", "long"] },
      { names: ["isFree", "free", "isFreePreview", "freePreview", "isPreview", "previewable", "isFreeToPreview"], types: BOOL },
    ],
    methods: [
      { names: ["markComplete", "markAsComplete", "complete", "markCompleted", "markAsCompleted"], returns: ["void"] },
      { names: ["getDuration", "getMinutes", "duration", "getLength", "getDurationInMinutes", "getMinutesTaken", "getTimeTaken", "getTime", "calculateMinutes", "calculateDuration", "minutes"], returns: ["int", "long", "double"] },
    ],
  },
};

/** Guided questions in a row, every answer right, that open Challenge mode. */
export const GUIDED_GOAL = 3;

// Testing only: shows the answers under the class box in guided and Challenge Formation.
// Set to false before release.
export const SHOW_ANSWER_KEY = true;

/*
 * Adaptive help. Every finished guided question is saved with how each part went
 * (submittedResponse.results: [{ kind, ok }]). When a learner keeps missing one kind of part,
 * Pip shows its rules before they try it again and points them to the Learn the Basics lesson
 * that teaches it.
 */
export const GUIDED_LESSONS = {
  class: { path: "/learn-basics/classes-objects", concept: "class-name", title: "Class name", topic: "The Parts of a Class", what: "class names" },
  attr: { path: "/learn-basics/class-construction", concept: "attribute-notation", title: "Attribute notation", topic: "Writing a Class in UML", what: "attribute lines" },
  method: { path: "/learn-basics/class-construction", concept: "method-notation", title: "Method notation", topic: "Writing a Class in UML", what: "method lines" },
};
// Looked at: the last STRUGGLE_WINDOW tries of a kind. Struggling: at least STRUGGLE_MISSES of
// them missed, the latest one included.
const STRUGGLE_WINDOW = 4;
const STRUGGLE_MISSES = 2;

/** Every saved guided part, oldest first: [{ kind, ok }]. */
export function guidedHistory(attempts, key = GUIDED_FORMATION_KEY) {
  return attempts
    .filter((attempt) => attempt.activityKey === key && Array.isArray(attempt.submittedResponse?.results))
    .sort((a, b) => String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")))
    .flatMap((attempt, n) => attempt.submittedResponse.results.map((r) => ({ ...r, round: `saved-${attempt.id ?? n}` })));
}

/**
 * Should Pip suggest the Learn the Basics lesson for this kind? Only when the learner missed it
 * now (in round `round`, one try of one question) and also in an earlier question: across
 * questions, not twice in the same one. history: [{ kind, ok, round }], oldest first.
 */
export function guidedNeedsLesson(history, kind, round) {
  const tries = history.filter((r) => r.kind === kind);
  const latest = tries[tries.length - 1];
  if (!latest || latest.ok || latest.round !== round) return false;
  return tries.slice(-STRUGGLE_WINDOW * 2).some((r) => !r.ok && r.round !== round);
}

/** Is the learner struggling with this kind of part? history: [{ kind, ok }], oldest first. */
export function guidedStruggling(history, kind) {
  const recent = history.filter((r) => r.kind === kind).slice(-STRUGGLE_WINDOW);
  return recent.length > 0 && !recent[recent.length - 1].ok && recent.filter((r) => !r.ok).length >= STRUGGLE_MISSES;
}

/** Saved under its own key, with no score: only that the question was finished all right. */
export const GUIDED_FORMATION_KEY = "class-diagram-formation-guided";

/** The scenario text split into plain strings and highlighted marks: { text, kind, index }. */
export function guidedSegments(text) {
  const parts = [];
  const re = /\[\[([^|\]]+)\|(class|attr|method)(?::(\d+))?\]\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push({ text: m[1], kind: m[2], index: m[3] === undefined ? 0 : Number(m[3]) });
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** The steps Pip walks through, in order: the class, each attribute, each method. */
export function guidedSteps(guide) {
  const marks = guidedSegments(guide.text).filter((part) => typeof part !== "string");
  const markOf = (kind, index) => marks.find((m) => m.kind === kind && m.index === index)?.text ?? "";
  return [
    { kind: "class", index: 0, mark: markOf("class", 0) },
    ...guide.attributes.map((_, i) => ({ kind: "attr", index: i, mark: markOf("attr", i) })),
    ...guide.methods.map((_, i) => ({ kind: "method", index: i, mark: markOf("method", i) })),
  ];
}

/**
 * Streaks: Challenge mode opens after GUIDED_GOAL guided questions all right in a row (a miss
 * starts the count over). Once a streak has reached it, it stays open.
 * runs: one boolean per finished question, oldest first (true = every part right).
 */
export function guidedRuns(attempts, key = GUIDED_FORMATION_KEY) {
  return attempts
    .filter((attempt) => attempt.activityKey === key)
    .map((attempt, i) => ({ attempt, i }))
    .sort((a, b) => (a.attempt.createdAt && b.attempt.createdAt
      ? String(a.attempt.createdAt).localeCompare(String(b.attempt.createdAt))
      : a.i - b.i))
    .map(({ attempt }) => Boolean(attempt.completed));
}
/** { streak, unlocked, progress }: the current run, whether one ever reached the goal, and what to show. */
export function guidedStreakOf(runs) {
  let streak = 0;
  let best = 0;
  for (const ok of runs) {
    streak = ok ? streak + 1 : 0;
    best = Math.max(best, streak);
  }
  const unlocked = best >= GUIDED_GOAL;
  return { streak, unlocked, progress: unlocked ? GUIDED_GOAL : Math.min(streak, GUIDED_GOAL) };
}
// key: the guided activity (Formation by default; guided Class Relationships has its own).
export const guidedProgress = (attempts, key = GUIDED_FORMATION_KEY) => guidedStreakOf(guidedRuns(attempts, key)).progress;

/** Distinct scenarios finished all right in guided mode. */
export function guidedPassed(attempts, key = GUIDED_FORMATION_KEY) {
  return new Set(
    attempts
      .filter((attempt) => attempt.activityKey === key && attempt.completed)
      .map((attempt) => String(attempt.scenarioKey))
  );
}

