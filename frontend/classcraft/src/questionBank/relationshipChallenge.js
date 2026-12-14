/*
 * relationshipChallenge.js: the Class Relationships "Challenge mode" scenarios.
 * Purpose: harder relationship questions, unlocked after mastering the normal activity.
 * What it does: each scenario has three classes in a row and two links to fill in. A link is
 * only right when both the connector type and the end its symbol sits on are right
 * (the diamond touches the whole, the triangle touches the parent). Association has no symbol.
 *
 * symbolAt: "left" | "right" | null  (which class in the pair gets the diamond / triangle)
 */

export const CHALLENGE_CONNECTORS = ["Association", "Inheritance", "Aggregation", "Composition"];

export const CHALLENGE_SCENARIOS = [
  {
    id: "rc-1",
    title: "Campus records",
    story:
      "A University is set up as a group of Departments. If the university shuts down, its departments are dissolved with it. Each Department lists the Professors who teach there, but a professor can transfer to another department, or be between departments, and still be a professor.",
    classes: ["Professor", "Department", "University"],
    links: [
      {
        type: "Aggregation",
        symbolAt: "right",
        clue: "When a department is dissolved, does the professor stop existing?",
        readsAs: "A Department has Professors, who can live on without it.",
      },
      {
        type: "Composition",
        symbolAt: "right",
        clue: "Could a department keep going if its university shut down?",
        readsAs: "A University owns its Departments; they go when it goes.",
      },
    ],
  },
  {
    id: "rc-2",
    title: "Banking app",
    story:
      "A SavingsAccount works like any BankAccount but also earns interest. Every BankAccount knows the Customer it belongs to, and a customer can hold several accounts. Closing an account does not remove the customer, and the customer was never built out of the account.",
    classes: ["SavingsAccount", "BankAccount", "Customer"],
    links: [
      {
        type: "Inheritance",
        symbolAt: "right",
        clue: "Is a SavingsAccount made of a BankAccount, or is it a BankAccount?",
        readsAs: "SavingsAccount is a kind of BankAccount.",
      },
      {
        type: "Association",
        symbolAt: null,
        clue: "Is either one actually part of the other, or do they only know each other?",
        readsAs: "A BankAccount is linked to a Customer; neither is part of the other.",
      },
    ],
  },
  {
    id: "rc-3",
    title: "Home listing",
    story:
      "In a real-estate app, each Room is recorded only as part of one House. Remove the house listing and its rooms are removed too. A Person can live in a House, but moving out leaves both the person and the house as they were.",
    classes: ["Room", "House", "Person"],
    links: [
      {
        type: "Composition",
        symbolAt: "right",
        clue: "Can a room in this app exist without the house listing it belongs to?",
        readsAs: "A House owns its Rooms; deleting the house deletes them.",
      },
      {
        type: "Association",
        symbolAt: null,
        clue: "Is the person a part of the house, or just connected to it?",
        readsAs: "A Person lives in a House; neither is part of the other.",
      },
    ],
  },
  {
    id: "rc-4",
    title: "Library shelves",
    story:
      "A Library keeps a collection of Books. A book can be donated to another library and it is still the same book. An EBook is a special type of Book: it has everything a book has, plus a file size.",
    classes: ["Library", "Book", "EBook"],
    links: [
      {
        type: "Aggregation",
        symbolAt: "left",
        clue: "If this library closed, would the books on its shelves be destroyed?",
        readsAs: "A Library has Books, which can move to another library.",
      },
      {
        type: "Inheritance",
        symbolAt: "left",
        clue: "Does an EBook belong to a Book, or is it one?",
        readsAs: "EBook is a kind of Book.",
      },
    ],
  },
  {
    id: "rc-5",
    title: "Online store",
    story:
      "A Customer places Orders. The shop keeps past orders for its records even after a customer closes their account. Each Order is made up of OrderLines (one per product). An order line means nothing on its own: cancel and delete the order and its lines go too.",
    classes: ["Customer", "Order", "OrderLine"],
    links: [
      {
        type: "Association",
        symbolAt: null,
        clue: "Is an order a piece of the customer, or something the customer is connected to?",
        readsAs: "A Customer places Orders; neither is part of the other.",
      },
      {
        type: "Composition",
        symbolAt: "left",
        clue: "Could an order line still exist once its order is deleted?",
        readsAs: "An Order owns its OrderLines; they go when it goes.",
      },
    ],
  },
  {
    id: "rc-6",
    title: "Music streaming",
    story:
      "A Playlist groups Songs, but deleting a playlist never deletes a song from the catalog, and the same song can sit in many playlists. Each Playlist belongs to one User: when the user deletes their account, every playlist they made is deleted with it.",
    classes: ["Song", "Playlist", "User"],
    links: [
      {
        type: "Aggregation",
        symbolAt: "right",
        clue: "What happens to the songs when a playlist is deleted?",
        readsAs: "A Playlist has Songs, which stay in the catalog without it.",
      },
      {
        type: "Composition",
        symbolAt: "right",
        clue: "Can a playlist outlive the account that made it?",
        readsAs: "A User owns their Playlists; they go when the account goes.",
      },
    ],
  },
  {
    id: "rc-7",
    title: "Garage system",
    story:
      "Every Engine in this system is built into exactly one Car and is scrapped together with it; it is never tracked on its own. A Car is one type of Vehicle, sharing everything a vehicle has, like a plate number and a move() method.",
    classes: ["Engine", "Car", "Vehicle"],
    links: [
      {
        type: "Composition",
        symbolAt: "right",
        clue: "Is the engine tracked anywhere once its car is scrapped?",
        readsAs: "A Car owns its Engine; it is scrapped with the car.",
      },
      {
        type: "Inheritance",
        symbolAt: "right",
        clue: "Does a car contain a vehicle, or is a car a vehicle?",
        readsAs: "Car is a kind of Vehicle.",
      },
    ],
  },
  {
    id: "rc-8",
    title: "Clinic records",
    story:
      "Doctors treat Patients, and a doctor and a patient each exist whether or not they have met. A Patient's MedicalRecord exists only inside that patient's file: when the patient's file is removed, the record is erased with it.",
    classes: ["Doctor", "Patient", "MedicalRecord"],
    links: [
      {
        type: "Association",
        symbolAt: null,
        clue: "Is the patient a part of the doctor, or are they simply connected?",
        readsAs: "A Doctor treats Patients; neither is part of the other.",
      },
      {
        type: "Composition",
        symbolAt: "left",
        clue: "Could a medical record exist once the patient's file is removed?",
        readsAs: "A Patient owns their MedicalRecord; it is erased with the file.",
      },
    ],
  },
];

/** Points for one placed link (out of 2): type right = 1, end right = 1 more. */
export function scoreChallengeLink(link, placed) {
  if (!placed || placed.type !== link.type) return 0;
  if (link.symbolAt === null) return 2;
  return placed.symbolAt === link.symbolAt ? 2 : 1;
}

/**
 * Feedback for one link after Check. Never names the right connector or end:
 * a wrong type gets the scenario's clue question, a wrong end gets the general rule.
 */
export function getChallengeLinkFeedback(link, placed) {
  const points = scoreChallengeLink(link, placed);
  if (!placed) return { tone: "warn", text: "No connector placed here yet." };
  if (points === 2) return { tone: "ok", text: link.readsAs };
  if (points === 1) {
    return {
      tone: "warn",
      text:
        placed.type === "Inheritance"
          ? "Right connector, wrong end. The triangle points at the parent (the more general class)."
          : "Right connector, wrong end. The diamond sits next to the whole, not the part.",
    };
  }
  return { tone: "warn", text: link.clue };
}
