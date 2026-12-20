/*
 * PillarBlueprint.jsx: The Four OOP Pillars (GO4) concept map, drawn as a small Shape diagram.
 * Purpose: like the maps of GO1-GO3, it shows that the concepts change one diagram, and makes
 * each change once its concept is passed:
 *   encapsulation → + color becomes - color, abstraction → the unneeded paperColor line goes,
 *   inheritance → the triangles from Circle and Square to Shape are drawn,
 *   polymorphism → each subclass gets its own area() line,
 *   spot the pillars → the build line confirms all four are in place.
 * What it does: UmlDiagram draws the boxes; numbered pins sit over the drawing (positions in
 * the diagram's units, as %). Selecting a pin or the inheritance line opens its concept;
 * hovering highlights the matching row in the list (focusId).
 */
import UmlDiagram from "./UmlDiagram";
import { GO4_CONCEPTS } from "../../questionBank/go4Concepts";

const W = 365;
const H = 290;
// Where each pin sits, in diagram units.
const PINS = {
  encapsulation: [284, 50],
  abstraction: [82, 50],
  polymorphism: [182, 222],
  "spot-pillars": [182, 160],
};

const indexOf = Object.fromEntries(GO4_CONCEPTS.map((c, i) => [c.id, i]));
const pad = (n) => String(n).padStart(2, "0");

export default function PillarBlueprint({ progress, focusId, nextId, onFocus, onOpen }) {
  const done = (id) => Boolean(progress[id]?.passed);
  const status = (id) => (done(id) ? "passed" : nextId === id ? "up next" : "not passed yet");
  const label = (id) => `${pad(indexOf[id] + 1)} ${GO4_CONCEPTS[indexOf[id]].title}, ${status(id)}`;
  const area = done("polymorphism") ? ["+ area() : double"] : [];

  const classes = [
    {
      id: "Shape", name: "Shape", x: 182, y: 55,
      attrs: [
        done("encapsulation") ? "- color : String" : "+ color : String",
        ...(done("abstraction") ? [] : ["- paperColor : String"]),
        "+ area() : double",
      ],
    },
    { id: "Circle", name: "Circle", x: 90, y: 222, attrs: ["- radius : double", ...area] },
    { id: "Square", name: "Square", x: 275, y: 222, attrs: ["- side : double", ...area] },
  ];
  const inherited = done("inheritance-pillar");
  const links = [
    {
      a: "Circle", b: "Shape", type: "inheritance", end: "b", state: inherited ? undefined : "ghost",
      focus: focusId === "inheritance-pillar", badge: pad(indexOf["inheritance-pillar"] + 1),
      badgeState: inherited ? "right" : nextId === "inheritance-pillar" ? "next" : undefined,
      ariaLabel: `${label("inheritance-pillar")}. Open it.`,
    },
    { a: "Square", b: "Shape", type: "inheritance", end: "b", state: inherited ? undefined : "ghost", focus: focusId === "inheritance-pillar" },
  ];

  const missing = GO4_CONCEPTS.filter((c) => !done(c.id));
  const built = GO4_CONCEPTS.length - missing.length;

  return (
    <figure className="go1-bp go3-bp go4-bp" aria-label={`Shape class diagram, ${built} of ${GO4_CONCEPTS.length} pillars applied`}>
      <figcaption className="go1-bp-caption">
        <span className="go1-eyebrow">Your diagram</span>
        <span className="go1-bp-count">{built}/{GO4_CONCEPTS.length} applied</span>
      </figcaption>

      <div className="go3-bp-canvas go4-bp-canvas">
        <UmlDiagram
          w={W}
          h={H}
          classes={classes}
          links={links}
          title="Shape class diagram"
          onPick={() => onOpen("inheritance-pillar")}
          onHover={(i) => onFocus(i === null ? null : "inheritance-pillar")}
        />
        {Object.entries(PINS).map(([id, [x, y]]) => (
          <button
            key={id}
            type="button"
            className={`go1-bp-pin go4-bp-pin ${done(id) ? "is-on" : ""} ${nextId === id ? "is-next" : ""} ${focusId === id ? "is-focus" : ""}`}
            style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
            onClick={() => onOpen(id)}
            onMouseEnter={() => onFocus(id)}
            onMouseLeave={() => onFocus(null)}
            onFocus={() => onFocus(id)}
            onBlur={() => onFocus(null)}
            aria-label={label(id)}
            title={GO4_CONCEPTS[indexOf[id]].title}
          >
            {pad(indexOf[id] + 1)}
          </button>
        ))}
      </div>

      <div className={`go1-bp-build ${missing.length === 0 ? "is-done" : ""}`} aria-live="polite">
        <span className="go1-bp-prompt" aria-hidden="true">&gt;</span> review Shape
        <br />
        {missing.length === 0 ? (
          <span className="go1-bp-ok">✓ Hidden data, only what's needed, shared lines once, and each area() its own.</span>
        ) : (
          <span className="go1-bp-err">
            {missing.length === GO4_CONCEPTS.length
              ? "+ color is open, paperColor isn't needed, and nothing is shared yet. Start with 01."
              : `${missing.length} still to apply: ${missing.map((c) => c.title.toLowerCase()).join(", ")}`}
          </span>
        )}
      </div>
    </figure>
  );
}
