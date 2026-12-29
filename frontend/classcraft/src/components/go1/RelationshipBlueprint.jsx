/*
 * RelationshipBlueprint.jsx: the Relationships and Multiplicity (GO3) concept map, drawn as a
 * small school class diagram.
 * Purpose: like ClassBlueprint (GO1) and ConstructionBlueprint (GO2), it shows that the
 * concepts are the pieces of one diagram, and draws each line once its concept is passed:
 *   association → Student — Course, multiplicity → the numbers on the lines,
 *   inheritance → Student ▷ Person, aggregation and composition → the two diamonds at School,
 *   connect the classes → the last line, Course — Department.
 * What it does: lay out on a grid so no lines cross. Each concept's number sits on its line;
 * selecting the line (or the number) opens the concept, hovering it highlights the matching
 * row in the list (focusId). Undrawn lines are dashed; a build line says which are still missing.
 */
import UmlDiagram from "./UmlDiagram";
import { GO3_CONCEPTS } from "../../questionBank/go3Concepts";

const W = 365;
const H = 365;
const CLASSES = [
  { id: "Person", name: "Person", x: 75, y: 38, attrs: ["- name : String"] },
  { id: "Student", name: "Student", x: 75, y: 165, attrs: ["- id : int"] },
  { id: "School", name: "School", x: 290, y: 165, attrs: ["- name : String"] },
  { id: "Course", name: "Course", x: 75, y: 325, attrs: ["- code : String"] },
  { id: "Department", name: "Department", x: 290, y: 325, attrs: ["- name : String"] },
];

const indexOf = Object.fromEntries(GO3_CONCEPTS.map((c, i) => [c.id, i]));
const pad = (n) => String(n).padStart(2, "0");

export default function RelationshipBlueprint({ progress, focusId, nextId, onFocus, onOpen }) {
  const done = (id) => Boolean(progress[id]?.passed);
  const counted = done("multiplicity");
  const num = (id) => (counted ? id : "");

  // One drawn line per concept (aggregation and composition each draw one), plus a badge-only entry for
  // multiplicity, which adds numbers instead of a line.
  const line = (concept, link, badge = true) => ({
    ...link,
    state: done(concept) ? undefined : "ghost",
    focus: focusId === concept,
    badge: badge ? pad(indexOf[concept] + 1) : undefined,
    badgeState: done(concept) ? "right" : nextId === concept ? "next" : undefined,
    ariaLabel: `${pad(indexOf[concept] + 1)} ${GO3_CONCEPTS[indexOf[concept]].title}, ${done(concept) ? "passed" : nextId === concept ? "up next" : "not passed yet"}. Open it.`,
    concept,
  });
  const links = [
    line("inheritance", { a: "Student", b: "Person", type: "inheritance", end: "b" }),
    line("association", { a: "Student", b: "Course", type: "association", ma: num("0..*"), mb: num("1..*"), badgeAt: 0.36 }),
    line("multiplicity", { a: "Student", b: "Course", type: "association", badgeOnly: true, badgeAt: 0.64 }),
    line("aggregation", { a: "School", b: "Student", type: "aggregation", end: "a", ma: num("1"), mb: num("0..*") }),
    line("whole-part", { a: "School", b: "Department", type: "composition", end: "a", ma: num("1"), mb: num("1..*") }),
    line("connect-classes", { a: "Course", b: "Department", type: "association", ma: num("0..*"), mb: num("1") }),
  ];
  // The multiplicity badge highlights the numbers' line too.
  if (focusId === "multiplicity") links[1].focus = true;

  const missing = GO3_CONCEPTS.filter((c) => !done(c.id));
  const built = GO3_CONCEPTS.length - missing.length;

  return (
    <figure className="go1-bp go3-bp" aria-label={`School class diagram, ${built} of ${GO3_CONCEPTS.length} kinds of line drawn`}>
      <figcaption className="go1-bp-caption">
        <span className="go1-eyebrow">Your diagram</span>
        <span className="go1-bp-count">{built}/{GO3_CONCEPTS.length} drawn</span>
      </figcaption>

      <div className="go3-bp-canvas">
        <UmlDiagram
          w={W}
          h={H}
          classes={CLASSES}
          links={links}
          title="School class diagram"
          onPick={(i) => onOpen(links[i].concept)}
          onHover={(i) => onFocus(i === null ? null : links[i].concept)}
        />
      </div>

      <div className={`go1-bp-build ${missing.length === 0 ? "is-done" : ""}`} aria-live="polite">
        <span className="go1-bp-prompt" aria-hidden="true">&gt;</span> connect School
        <br />
        {missing.length === 0 ? (
          <span className="go1-bp-ok">✓ Every class is connected with the right line and numbers.</span>
        ) : (
          <span className="go1-bp-err">
            {missing.length === GO3_CONCEPTS.length
              ? "No lines yet. Start with 01, association."
              : `${missing.length} still dashed: ${missing.map((c) => c.title.toLowerCase()).join(", ")}`}
          </span>
        )}
      </div>
    </figure>
  );
}
