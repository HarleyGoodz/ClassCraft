/*
 * ConstructionBlueprint.jsx: the Class Construction (GO2) concept map, drawn as one class.
 * Purpose: like ClassBlueprint for GO1, it shows that the concepts are the pieces of writing a
 * class, and fills in the `Drink` class as they are passed:
 *   attribute notation → the attribute lines, method notation → the method lines,
 *   fix the UML line → the broken line gets fixed, build the class → the class name and a solid box.
 * What it does: numbered pins open a concept; hovering a pin or a list row (focusId)
 * highlights its part. A build line underneath says which parts are still missing.
 */
import { GO2_CONCEPTS } from "../../questionBank/go2Concepts";

const indexOf = Object.fromEntries(GO2_CONCEPTS.map((c, i) => [c.id, i]));
const pad = (n) => String(n).padStart(2, "0");

export default function ConstructionBlueprint({ progress, focusId, nextId, onFocus, onOpen }) {
  const done = (id) => Boolean(progress[id]?.passed);
  const part = (id, extra = "") => [extra, done(id) ? "is-on" : "is-off", focusId === id ? "is-focus" : ""].join(" ");

  // The text once its concept is passed, else a dashed placeholder about as wide.
  const slot = (id, text) => (
    <span className={part(id)}>
      {done(id) ? (
        <span className="go1-bp-text" style={{ "--go1-bp-delay": `${indexOf[id] * 90}ms` }}>{text}</span>
      ) : (
        <span className="go1-bp-ghost" style={{ width: `${text.length}ch` }} aria-hidden="true" />
      )}
    </span>
  );

  const pin = (id) => {
    const concept = GO2_CONCEPTS[indexOf[id]];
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

  const missing = GO2_CONCEPTS.filter((c) => !done(c.id));
  const built = GO2_CONCEPTS.length - missing.length;
  const fixed = done("fix-line");

  return (
    <figure className="go1-bp" aria-label={`Class diagram, ${built} of ${GO2_CONCEPTS.length} parts written`}>
      <figcaption className="go1-bp-caption">
        <span className="go1-eyebrow">Your class</span>
        <span className="go1-bp-count">{built}/{GO2_CONCEPTS.length} parts</span>
      </figcaption>

      <div className="go1-bp-canvas">
        <div className={part("build-class", "go1-bp-box")}>
          <div className="go1-bp-comp go1-bp-comp--name">
            <div className="go1-bp-lines">
              <div className="go1-bp-line go1-bp-line--name">{slot("build-class", "Drink")}</div>
            </div>
            <div className="go1-bp-pins">{pin("build-class")}</div>
          </div>

          <div className="go1-bp-comp">
            <div className="go1-bp-lines">
              <div className="go1-bp-line"><span>- {slot("attribute-notation", "name : String")}</span></div>
              <div className="go1-bp-line"><span>- {slot("attribute-notation", "price : double")}</span></div>
              <div className={`go1-bp-line go1-bp-fixable ${fixed ? "is-fixed" : ""} ${focusId === "fix-line" ? "is-focus" : ""}`}>
                {fixed ? (
                  <span className="go1-bp-text" style={{ "--go1-bp-delay": `${indexOf["fix-line"] * 90}ms` }}>- isAvailable : boolean</span>
                ) : (
                  <span className="go1-bp-broken" title="This line is broken">- isAvailable boolean</span>
                )}
              </div>
            </div>
            <div className="go1-bp-pins">
              {pin("attribute-notation")}
              {pin("fix-line")}
            </div>
          </div>

          <div className="go1-bp-comp">
            <div className="go1-bp-lines">
              {/* One span per line, so the flex gap of .go1-bp-line doesn't split the code. */}
              <div className="go1-bp-line">
                <span>+ {slot("method-notation", "changePrice(price : double) : void")}</span>
              </div>
              <div className="go1-bp-line">
                <span>+ {slot("method-notation", "getPrice() : double")}</span>
              </div>
            </div>
            <div className="go1-bp-pins">{pin("method-notation")}</div>
          </div>
        </div>
      </div>

      <div className={`go1-bp-build ${missing.length === 0 ? "is-done" : ""}`} aria-live="polite">
        <span className="go1-bp-prompt" aria-hidden="true">&gt;</span> build Drink
        <br />
        {missing.length === 0 ? (
          <span className="go1-bp-ok">✓ Drink is complete. Every line is written correctly.</span>
        ) : (
          <span className="go1-bp-err">
            {missing.length} {missing.length === 1 ? "part" : "parts"} missing:{" "}
            {missing.map((c) => c.title.toLowerCase()).slice(0, 3).join(", ")}
            {missing.length > 3 ? ", …" : ""}
          </span>
        )}
      </div>
    </figure>
  );
}
