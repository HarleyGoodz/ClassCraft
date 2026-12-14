/*
 * multiplicityPlayground.js: data for the multiplicity playground in Relationships and
 * Multiplicity (MultiplicityPlayground in components/RelationshipVisuals.jsx).
 * PLAYGROUND: the multiplicities learners can pick and the counts each allows.
 * PLAYGROUND_SCENARIOS: real-life situations; `answer` is the index in PLAYGROUND that fits.
 */
export const PLAYGROUND = [
  { notation: "1", min: 1, max: 1, meaning: "exactly one" },
  { notation: "0..1", min: 0, max: 1, meaning: "zero or one" },
  { notation: "0..*", min: 0, max: Infinity, meaning: "zero or more" },
  { notation: "1..*", min: 1, max: Infinity, meaning: "one or more" },
];

export const PLAYGROUND_SCENARIOS = [
  {
    whole: "Team", wholeIcon: "🛡️", wholeName: "Eagles",
    part: "Player", parts: "players", partIcon: "🏃",
    names: ["Leo", "Mia", "Sam", "Ivy", "Ben", "Zoe"],
    answer: 3,
    why: "A team needs at least one player, and it can have many.",
    hint: "Can a team play with zero players? Can it have more than one?",
  },
  {
    whole: "Person", wholeIcon: "🧑", wholeName: "Juan",
    part: "Passport", parts: "passports", partIcon: "📕",
    names: ["passport1", "passport2", "passport3", "passport4", "passport5", "passport6"],
    answer: 1,
    why: "Some people never get a passport, and a person holds only one valid passport at a time.",
    hint: "Does everyone have a passport? Can one person hold two valid ones?",
  },
  {
    whole: "Customer", wholeIcon: "🛒", wholeName: "Maria",
    part: "Order", parts: "orders", partIcon: "🧾",
    names: ["#1001", "#1002", "#1003", "#1004", "#1005", "#1006"],
    answer: 2,
    why: "A brand-new customer hasn't ordered anything yet, and a regular customer can have many orders.",
    hint: "Does a customer who just signed up have any orders yet? Can a customer order more than once?",
  },
  {
    whole: "Car", wholeIcon: "🚗", wholeName: "myCar",
    part: "Engine", parts: "engines", partIcon: "⚙️",
    names: ["engine1", "engine2", "engine3", "engine4", "engine5", "engine6"],
    answer: 0,
    why: "Every car has exactly one engine: not zero, and not two.",
    hint: "Can a car run with no engine? Does a normal car have two?",
  },
  {
    whole: "Playlist", wholeIcon: "🎧", wholeName: "Road Trip",
    part: "Song", parts: "songs", partIcon: "🎵",
    names: ["Song A", "Song B", "Song C", "Song D", "Song E", "Song F"],
    answer: 2,
    why: "A playlist you just made is empty, and you can keep adding as many songs as you like.",
    hint: "Is a playlist with no songs yet still a playlist? Is there a limit to how many songs it holds?",
  },
];
