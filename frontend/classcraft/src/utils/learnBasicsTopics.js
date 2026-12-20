/*
 * learnBasicsTopics.js: the list of Learn the Basics topics.
 * Purpose: one place for the topic order, so the pages can't disagree about it.
 * What it does: exports each topic's key, label and covers list. LearnBasics and TopicPager
 * both read from it.
 */
// The Learn the Basics topics, in the order learners should take them.
export const LEARN_BASICS_TOPICS = [
  {
    key: "classes-objects",
    label: "The Parts of a Class",
    covers: ["class : Blueprint", "name, attributes, methods", "constructors, visibility", "object : Instance"],
  },
  {
    key: "class-construction",
    label: "Writing a Class in UML",
    covers: ["- name : type", "+ name(param : type) : type", "fix the UML line", "build : from a story"],
  },
  {
    key: "relationships-multiplicity",
    label: "Connecting Classes",
    covers: ["association : ———", "multiplicity : 1, 0..1, *", "inheritance : ——▷", "aggregation ◇, composition ◆", "connect : from a story"],
  },
  {
    key: "four-oop-pillars",
    label: "OOP Pillars in a Diagram",
    covers: ["encapsulation : - data, + methods", "abstraction : only what's needed", "inheritance : shared lines up", "polymorphism : override", "spot : all four"],
  },
];
