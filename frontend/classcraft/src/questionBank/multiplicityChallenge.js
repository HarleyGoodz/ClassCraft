/*
 * multiplicityChallenge.js: Multiplicity "Challenge mode" scenarios.
 * Three classes in a row, two links, four ends to fill. The bank adds exact numbers and ranges
 * (2, 4, 2..*, 1..3) next to the usual four.
 *
 * Reading rule: the value at a class's end says how many objects of THAT class go with one
 * object of the class at the other end. links[i].left sits next to classes[i],
 * links[i].right sits next to classes[i + 1].
 */

export const MULTIPLICITY_CHALLENGE_OPTIONS = ["1", "0..1", "0..*", "1..*", "2", "4", "2..*", "1..3"];

export const MULTIPLICITY_CHALLENGE_SCENARIOS = [
  {
    id: "mc-1",
    title: "Football league",
    story:
      "A League schedules Matches over a season and may not have scheduled any yet. Every Match belongs to exactly one League. A Match is always played between exactly two Teams, and a Team plays in many Matches, though a newly registered team may not have played at all.",
    classes: ["League", "Match", "Team"],
    links: [
      { left: "1", right: "0..*" },
      { left: "0..*", right: "2" },
    ],
  },
  {
    id: "mc-2",
    title: "Car rental",
    story:
      "A Customer may have rented many times or never. Each Rental is made by exactly one Customer and is for exactly one Car. A Car may never have been rented, or rented many times.",
    classes: ["Customer", "Rental", "Car"],
    links: [
      { left: "1", right: "0..*" },
      { left: "0..*", right: "1" },
    ],
  },
  {
    id: "mc-3",
    title: "Group chats",
    story:
      "A GroupChat needs at least two Users to exist, and a User can be in any number of group chats, including none. Each Message is posted in exactly one GroupChat, and a new group chat may not have any messages yet.",
    classes: ["User", "GroupChat", "Message"],
    links: [
      { left: "2..*", right: "0..*" },
      { left: "1", right: "0..*" },
    ],
  },
  {
    id: "mc-4",
    title: "Car factory",
    story:
      "Every Car has exactly one Engine, but an Engine may sit in the warehouse, not fitted to any car yet. Every Car rolls out with exactly four Wheels, and each Wheel is fitted to at most one Car (spares are fitted to none).",
    classes: ["Engine", "Car", "Wheel"],
    links: [
      { left: "1", right: "0..1" },
      { left: "0..1", right: "4" },
    ],
  },
  {
    id: "mc-5",
    title: "Team teaching",
    story:
      "Each Course is taught by one to three Professors, and every Professor teaches at least one course. A Course only runs with at least one Student enrolled, and a Student can take any number of courses, or none this term.",
    classes: ["Professor", "Course", "Student"],
    links: [
      { left: "1..3", right: "1..*" },
      { left: "0..*", right: "1..*" },
    ],
  },
  {
    id: "mc-6",
    title: "Hospital ward",
    story:
      "A Bed holds at most one Patient at a time, and a Patient is either in one bed or in none (outpatients). Each Bed belongs to exactly one Ward, and every Ward has at least one bed.",
    classes: ["Patient", "Bed", "Ward"],
    links: [
      { left: "0..1", right: "0..1" },
      { left: "1..*", right: "1" },
    ],
  },
];

/** Every end of a scenario as { link, side, value, counted, per }. */
export function multiplicityChallengeEnds(scenario) {
  return scenario.links.flatMap((link, index) => [
    { link: index, side: "left", value: link.left, counted: scenario.classes[index], per: scenario.classes[index + 1] },
    { link: index, side: "right", value: link.right, counted: scenario.classes[index + 1], per: scenario.classes[index] },
  ]);
}
