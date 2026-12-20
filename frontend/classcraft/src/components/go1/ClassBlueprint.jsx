/*
 * ClassBlueprint.jsx: the concept map drawn as one UML class that builds itself.
 * Purpose: shows that the eight concepts are the parts of a single class, and makes progress
 * visible: every concept passed fills in its part of the `Student` class (or of the object
 * made from it). Parts not passed yet are dashed placeholders.
 * What it does: numbered pins open a concept; hovering a pin or a list row (focusId)
 * highlights that part. A build line underneath says which parts are still missing.
 */
import { GO1_CONCEPTS } from "../../questionBank/go1Concepts";

const indexOf = Object.fromEntries(GO1_CONCEPTS.map((c, i) => [c.id, i]));
const pad = (n) => String(n).padStart(2, "0");

export default function ClassBlueprint({ progress, focusId, nextId, onFocus, onOpen }) {
  const done = (id) => Boolean(progress[id]?.passed);

  // Classes for one part: shown or a placeholder, highlighted when focused.
  const part = (id, extra = "") =>
    [
      extra,
      done(id) ? "is-on" : "is-off",
      focusId === id ? "is-focus" : "",
    ].join(" ");

  // Shown text when passed, otherwise a placeholder bar about as wide as the text.
  const slot = (id, text, width = text.length) =>
    done(id) ? (
      <span className="go1-bp-text" style={{ "--go1-bp-delay": `${indexOf[id] * 90}ms` }}>{text}</span>
    ) : (
      <span className="go1-bp-ghost" style={{ width: `${width}ch` }} aria-hidden="true" />
    );

  const vis = (symbol) => <span className={part("visibility", `go1-bp-vis ${symbol === "-" ? "is-private" : "is-public"}`)}>{done("visibility") ? symbol : ""}</span>;

  const tag = (text) => (
    <span className={part("noun-vs-verb", "go1-bp-tag")} aria-hidden={!done("noun-vs-verb")}>
      {done("noun-vs-verb") ? text : ""}
    </span>
  );

  const pin = (id) => {
    const concept = GO1_CONCEPTS[indexOf[id]];
    const state = done(id) ? "passed" : nextId === id ? "up next" : "not passed yet";
    return (
      <button
        type="button"
        className={`go1-bp-pin ${done(id) ? "is-on" : ""} ${nextId === id ? "is-next" : ""} ${focusId === id ? "is-focus" : ""}`}
        onClick={() => onOpen(id)}
        onMouseEnter={() => onFocus(id)}
        onMouseLeave={() => onFocus(null)}
        onFocus={() => onFocus(id)}
        onBlur={() => onFocus(null)}
        aria-label={`${pad(indexOf[id] + 1)} ${concept.title}, ${state}`}
        title={concept.title}
      >
        {pad(indexOf[id] + 1)}
      </button>
    );
  };

  const missing = GO1_CONCEPTS.filter((c) => !done(c.id));
  const built = GO1_CONCEPTS.length - missing.length;

  return (
    <figure className="go1-bp" aria-label={`Class diagram, ${built} of ${GO1_CONCEPTS.length} parts built`}>
      <figcaption className="go1-bp-caption">
        <span className="go1-eyebrow">Your class</span>
        <span className="go1-bp-count">
          {built}/{GO1_CONCEPTS.length} parts
        </span>
      </figcaption>

      <div className="go1-bp-canvas">
        <div className="go1-bp-label">
          {pin("class")}
          <span className={part("class", "go1-bp-stereo")}>«class»</span>
        </div>

        <div className={part("class", "go1-bp-box")}>
          <div className="go1-bp-comp go1-bp-comp--name">
            <div className="go1-bp-lines">
              <div className="go1-bp-line go1-bp-line--name">
                <span className={part("class-name")}>{slot("class-name", "Student")}</span>
                {tag("noun")}
              </div>
            </div>
            <div className="go1-bp-pins">
              {pin("class-name")}
              {pin("noun-vs-verb")}
            </div>
          </div>

          <div className="go1-bp-comp">
            <div className="go1-bp-lines">
              <div className="go1-bp-line">
                {vis("-")}
                <span className={part("attributes")}>{slot("attributes", "name : String")}</span>
                {tag("noun")}
              </div>
              <div className="go1-bp-line">
                {vis("-")}
                <span className={part("attributes")}>{slot("attributes", "id : int")}</span>
              </div>
            </div>
            <div className="go1-bp-pins">
              {pin("attributes")}
              {pin("visibility")}
            </div>
          </div>

          <div className="go1-bp-comp">
            <div className="go1-bp-lines">
              <div className="go1-bp-line">
                {vis("+")}
                <span className={part("constructors")}>{slot("constructors", "Student(name : String)")}</span>
              </div>
              <div className="go1-bp-line">
                {vis("+")}
                <span className={part("methods")}>{slot("methods", "enroll(c : Course) : void")}</span>
                {tag("verb")}
              </div>
            </div>
            <div className="go1-bp-pins">
              {pin("methods")}
              {pin("constructors")}
            </div>
          </div>
        </div>

        <div className={part("object", "go1-bp-link")}>
          <span>«instance of»</span>
        </div>

        <div className={part("object", "go1-bp-box go1-bp-box--object")}>
          <div className="go1-bp-comp">
            <div className="go1-bp-lines">
              <div className="go1-bp-line go1-bp-line--name">
                <span className="go1-bp-underline">{slot("object", "ana : Student")}</span>
              </div>
              <div className="go1-bp-line">{slot("object", 'name = "Ana"')}</div>
              <div className="go1-bp-line">{slot("object", "id = 1024")}</div>
            </div>
            <div className="go1-bp-pins">{pin("object")}</div>
          </div>
        </div>
      </div>

      <div className={`go1-bp-build ${missing.length === 0 ? "is-done" : ""}`} aria-live="polite">
        <span className="go1-bp-prompt" aria-hidden="true">&gt;</span> build Student
        <br />
        {missing.length === 0 ? (
          <span className="go1-bp-ok">✓ Student is complete. Every part is in place.</span>
        ) : (
          <span className="go1-bp-err">
            {missing.length} {missing.length === 1 ? "part" : "parts"} missing:{" "}
            {missing.map((c) => c.title.replace(/\?.*$/, "").toLowerCase()).slice(0, 3).join(", ")}
            {missing.length > 3 ? ", …" : ""}
          </span>
        )}
      </div>
    </figure>
  );
}
