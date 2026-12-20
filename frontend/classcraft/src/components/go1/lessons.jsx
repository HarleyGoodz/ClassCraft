/*
 * lessons.jsx: the concept-breakdown lessons of Learn the Basics.
 * Purpose: ConceptBreakdown is shared; each lesson only says what it teaches.
 * What it does: exports GO1_LESSON (Classes and Objects), GO2_LESSON (Class Construction) and
 * GO3_LESSON (Relationships and Multiplicity):
 * the activity key their attempts are saved under, the concepts and scenarios, the heading
 * texts, and the diagram drawn on the concept map.
 */
import ClassBlueprint from "./ClassBlueprint";
import ConstructionBlueprint from "./ConstructionBlueprint";
import RelationshipBlueprint from "./RelationshipBlueprint";
import { GO1_ACTIVITY_KEY, GO1_CONCEPTS } from "../../questionBank/go1Concepts";
import { GO1_STORIES } from "../../questionBank/go1Stories";
import { GO2_ACTIVITY_KEY, GO2_CONCEPTS } from "../../questionBank/go2Concepts";
import { GO2_STORIES } from "../../questionBank/go2Stories";
import { GO3_ACTIVITY_KEY, GO3_CONCEPTS } from "../../questionBank/go3Concepts";
import { GO3_STORIES } from "../../questionBank/go3Stories";

export const GO1_LESSON = {
  activityKey: GO1_ACTIVITY_KEY,
  concepts: GO1_CONCEPTS,
  stories: GO1_STORIES,
  eyebrow: "Classes and Objects",
  title: "The parts of a class",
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
  eyebrow: "Class Construction",
  title: "Writing a class",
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
  eyebrow: "Relationships and Multiplicity",
  title: "Connecting classes",
  intro: (
    <>
      One class is never alone. Learn each kind of line and the numbers at its ends, then
      connect <strong>several classes</strong> from a story. Take them in any order.
    </>
  ),
  Blueprint: RelationshipBlueprint,
};
