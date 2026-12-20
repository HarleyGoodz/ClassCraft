/*
 * lessons.jsx: the concept-breakdown lessons of Learn the Basics.
 * Purpose: ConceptBreakdown is shared; each lesson only says what it teaches.
 * What it does: exports GO1_LESSON (Classes and Objects), GO2_LESSON (Class Construction) and
 * GO3_LESSON (Relationships and Multiplicity) and GO4_LESSON (The Four OOP Pillars):
 * the activity key their attempts are saved under, the concepts and scenarios, the heading
 * texts, and the diagram drawn on the concept map.
 */
import ClassBlueprint from "./ClassBlueprint";
import ConstructionBlueprint from "./ConstructionBlueprint";
import RelationshipBlueprint from "./RelationshipBlueprint";
import PillarBlueprint from "./PillarBlueprint";
import { GO1_ACTIVITY_KEY, GO1_CONCEPTS } from "../../questionBank/go1Concepts";
import { GO1_STORIES } from "../../questionBank/go1Stories";
import { GO2_ACTIVITY_KEY, GO2_CONCEPTS } from "../../questionBank/go2Concepts";
import { GO2_STORIES } from "../../questionBank/go2Stories";
import { GO3_ACTIVITY_KEY, GO3_CONCEPTS } from "../../questionBank/go3Concepts";
import { GO3_STORIES } from "../../questionBank/go3Stories";
import { GO4_ACTIVITY_KEY, GO4_CONCEPTS } from "../../questionBank/go4Concepts";
import { GO4_STORIES } from "../../questionBank/go4Stories";

export const GO1_LESSON = {
  activityKey: GO1_ACTIVITY_KEY,
  concepts: GO1_CONCEPTS,
  stories: GO1_STORIES,
  eyebrow: "Topic 01",
  title: "The Parts of a Class",
  intro: (
    <>
      Each concept is a short scenario followed by a check, ending with the <strong>object</strong> made
      from the class. Take them in any order.
    </>
  ),
  Blueprint: ClassBlueprint,
};

export const GO2_LESSON = {
  activityKey: GO2_ACTIVITY_KEY,
  concepts: GO2_CONCEPTS,
  stories: GO2_STORIES,
  eyebrow: "Topic 02",
  title: "Writing a Class in UML",
  intro: (
    <>
      You know the parts. Now write them in UML: attribute lines, method lines, fixing broken lines,
      then a whole class box from a <strong>story</strong>. Take them in any order.
    </>
  ),
  Blueprint: ConstructionBlueprint,
};

export const GO3_LESSON = {
  activityKey: GO3_ACTIVITY_KEY,
  concepts: GO3_CONCEPTS,
  stories: GO3_STORIES,
  eyebrow: "Topic 03",
  title: "Connecting Classes",
  intro: (
    <>
      One class is never alone. Learn each kind of line and the numbers at its ends, then
      connect <strong>several classes</strong> from a story. Take them in any order.
    </>
  ),
  Blueprint: RelationshipBlueprint,
};

export const GO4_LESSON = {
  activityKey: GO4_ACTIVITY_KEY,
  concepts: GO4_CONCEPTS,
  stories: GO4_STORIES,
  eyebrow: "Topic 04",
  title: "OOP Pillars in a Diagram",
  intro: (
    <>
      Each pillar is something you do to a class diagram: hide data, leave out what isn't needed,
      share lines through a parent, override a method. Then <strong>spot all four</strong> at work.
      Take them in any order.
    </>
  ),
  Blueprint: PillarBlueprint,
};
