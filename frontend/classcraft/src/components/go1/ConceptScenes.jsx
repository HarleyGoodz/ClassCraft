/*
 * ConceptScenes.jsx: the animated scenes of the GO1 lessons (see questionBank/go1Stories.js).
 * Purpose: shows each idea as a small moving scenario instead of a paragraph.
 * What it does: <Scene scene={...} /> draws one scene. The parent remounts it (key) to replay
 * the animation. call, ctor and access are interactive: the learner presses buttons and
 * watches the objects change. diagram, lifecycle and count are the GO3 (relationships) scenes;
 * dispatch is GO4 (polymorphism): one call, answered differently by each subclass.
 * access can show the real thing the caller drives (scene.item: an ATM, a report card, a wall
 * thermostat). It shows the object's value and reacts to each line: blocked, changed or read.
 * box, call and ctor can show the real thing a class is about (scene.thing, see Thing below):
 * a card, a paper slip, a phone app or a device, which reacts to what the learner selects or runs.
 * Scenes about people draw cartoon characters (Person.jsx): set people: true on stamp, call and
 * ctor. skit is a short cartoon: visitors come to a desk, and each visit becomes a record.
 */
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import UmlDiagram from "./UmlDiagram";
import Person from "./Person";
import { describeLink, readLink } from "../../questionBank/linkCheck";

const VIS = { "-": "private", "+": "public", "#": "protected", "~": "package" };

// What a type holds, in a few plain words.
const TYPE_WORDS = {
  String: "text",
  double: "a number with decimals",
  float: "a number with decimals",
  int: "a whole number",
  long: "a big whole number",
  boolean: "true or false",
  char: "one letter or symbol",
};
const typeWords = (type) => TYPE_WORDS[type] ?? (/^List|\[\]$/.test(type) ? "a list of values" : `a ${type} object`);
// Who may use a member, by its sign.
const WHO_MAY = {
  "-": (cls) => `only ${cls}`,
  "+": () => "any class",
  "#": (cls) => `${cls} and its subclasses`,
  "~": () => "classes in the same package",
};

// What one line of a class box is, as a short card: the kind of line, its name, then a few
// labelled rows (who may use it, what it needs, what it gives back or holds right now).
function describeLine(line, className, thing = null, values = {}) {
  if (line === className) return { kind: "Class", title: className, rows: [["Is", `the blueprint every ${className} is made from`]] };
  const method = line.match(/^([-+#~]) (\w+)\((.*)\)(?: : (.+))?$/);
  if (method) {
    const [, sign, name, params, returns] = method;
    const who = [`${sign} ${VIS[sign]}`, WHO_MAY[sign](className), sign];
    const inputs = params.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
      const [pName, pType] = p.split(":").map((x) => x.trim());
      return pType ? `${pName}, ${typeWords(pType)}` : pName;
    });
    const needs = ["Needs", inputs.length ? inputs.join("; ") : "nothing"];
    if (name === className) return { kind: "Constructor", title: `${name}()`, rows: [["Does", `makes a new ${className}`], who, needs] };
    const gives = ["Gives back", !returns || returns === "void" ? "nothing (void)" : `${returns}, ${typeWords(returns)}`];
    return { kind: "Method", title: `${name}()`, rows: [who, needs, gives] };
  }
  const attr = line.match(/^([-+#~]) (\w+) : (.+)$/);
  if (attr) {
    const [, sign, name, type] = attr;
    const rows = [[`${sign} ${VIS[sign]}`, WHO_MAY[sign](className), sign], [type, typeWords(type)]];
    if (thing && values[name] !== undefined) rows.push(["Now", thingValue(thing, name, values[name])]);
    return { kind: "Attribute", title: name, rows };
  }
  return { kind: "", title: line, rows: [] };
}

const WORD_LABELS = new Set(["Is", "Does", "Needs", "Gives back", "Now"]);
function LineCard({ line }) {
  return (
    <div className="sc-line-card sc-note">
      <p className="sc-line-head">{line.kind && <span className="sc-line-kind">«{line.kind.toLowerCase()}»</span>}<code>{line.title}</code></p>
      {line.rows.length > 0 && (
        <dl>
          {line.rows.map(([label, text, sign]) => (
            <div key={label} className={sign ? `is-${VIS[sign]}` : ""}><dt>{sign ? label : WORD_LABELS.has(label) ? `${label.toLowerCase()}:` : `${label}:`}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      )}
    </div>
  );
}

const delayStyle = (seconds) => ({ animationDelay: `${seconds}s` });

/* ---------- thing: the real thing a class is about ---------- */
// thing: { look: "card" | "paper" | "phone" | "panel", title, tone (card colour), values (box
// only), units: { field: "peso" | "°C" | " kg" | … }, labels: { field: "Shown as" }, actions (box
// only): { method: { by } | { to } | { read: field } | { say: text or (values) => text } } }.
const fieldLabel = (thing, field) => thing.labels?.[field]
  ?? field.replace(/No$/, " no.").replace(/([A-Z])/g, " $1").toLowerCase().replace(/^./, (c) => c.toUpperCase());
function thingValue(thing, field, v) {
  if (typeof v === "boolean") return v ? "Yes" : "No";
  const unit = thing.units?.[field];
  if (unit === "peso") return `${v < 0 ? "-" : ""}₱${Math.abs(v).toLocaleString()}`;
  // " songs" → " song" for one.
  const word = unit && v === 1 && / \w+s$/.test(unit) ? unit.slice(0, -1) : unit;
  return `${typeof v === "number" ? v.toLocaleString() : v}${word ?? ""}`;
}
// A change, for a toast: "Balance +₱500", "Songs +1" (a word unit like " songs" is left out).
function changeText(thing, field, by) {
  const wordUnit = / \w+$/.test(thing.units?.[field] ?? "");
  const amount = wordUnit ? Math.abs(by).toLocaleString() : thingValue(thing, field, Math.abs(by));
  return `${fieldLabel(thing, field)} ${by > 0 ? "+" : "-"}${amount}`;
}
// Who may use a member, by its sign, for the visibility scenes.
const WHO = { "-": (c) => `🔒 Only ${c}`, "#": (c) => `👪 ${c} and its subclasses`, "~": () => "🏢 Classes in its package", "+": () => "🌐 Any class" };
// "+ deposit(amount : double) : void" → { kind: "method", name: "deposit", sign: "+" }.
function readLine(line, className) {
  if (line === className) return { kind: "name" };
  const method = line.match(/^([-+#~]) (\w+)\(/);
  if (method) return { kind: method[2] === className ? "ctor" : "method", name: method[2], sign: method[1] };
  const attr = line.match(/^([-+#~]) (\w+) :/);
  return attr ? { kind: "attr", name: attr[2], sign: attr[1] } : { kind: "other" };
}
// A method name as a button on the thing: "addSong" → "Add song".
const buttonText = (name) => name.replace(/([A-Z])/g, " $1").toLowerCase().replace(/^./, (c) => c.toUpperCase());

// The real thing. values: what it shows. pick: the field to light up (and who: its visibility
// note). event: { kind: "change" | "read" | "say" | "made" | "name", field, text, key } replays its
// animation. buttons: [{ name, onPress, active }] drawn as the thing's own buttons.
function Thing({ thing, values, title, pick, who, event, buttons = [], compact = false }) {
  const changed = event?.kind === "change" || event?.kind === "read" ? event.field : null;
  return (
    <div
      key={event?.kind === "made" || event?.kind === "name" ? event.key : "thing"}
      className={`sc-thing is-${thing.look ?? "card"} tone-${thing.tone ?? "blue"} ${compact ? "is-compact" : ""} ${event ? `is-${event.kind}` : ""}`}
      aria-label={`${title ?? thing.title}: ${Object.entries(values).map(([k, v]) => `${fieldLabel(thing, k)} ${thingValue(thing, k, v)}`).join(", ")}`}
    >
      <div className="sc-thing-top">
        {thing.look === "card" && <span className="sc-thing-chip" aria-hidden="true" />}
        <span className="sc-thing-title">{title ?? thing.title}</span>
      </div>
      <div className="sc-thing-rows">
        {Object.entries(values).map(([field, v]) => (
          <div
            key={field}
            className={`sc-thing-row ${pick === field ? "is-picked" : ""} ${changed === field ? `is-${event.kind}` : ""}`}
          >
            <span className="sc-thing-label">{fieldLabel(thing, field)}</span>
            <b key={changed === field ? event.key : "v"} className="sc-thing-value">{thingValue(thing, field, v)}</b>
            {pick === field && who && <span className="sc-thing-who">{who}</span>}
          </div>
        ))}
      </div>
      {buttons.length > 0 && (
        <div className="sc-thing-buttons">
          {buttons.map((b) => (
            <button key={b.name} type="button" className={`sc-thing-btn ${b.active ? "is-active" : ""}`} onClick={b.onPress}>
              {buttonText(b.name)}
            </button>
          ))}
        </div>
      )}
      {event?.text && <span key={event.key} className="sc-thing-toast">{event.text}</span>}
    </div>
  );
}

/* ---------- crowd: many of one kind ---------- */
// A few named ones, then a field of many more, while the counter climbs to the total.
const CROWD_TINTS = 5;
const PARADE = 16; // little people walking in under the cards
// "Ibong Adarna" → "IA", "Maria" → "MA", "Dekada '70" → "D7".
const initials = (name) => {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, "").split(" ").filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
};
// still: show the end state at once (simple view, or reduced motion).
const prefersStill = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Crowd({ scene, still }) {
  const [num, ...rest] = scene.total.split(" ");
  const target = Number(num.replace(/,/g, "")) || scene.names.length;
  const unit = rest.join(" ");
  const instant = still || prefersStill();
  const [count, setCount] = useState(instant ? target : scene.names.length);

  useEffect(() => {
    if (instant) return undefined;
    const from = scene.names.length;
    const delay = 900;
    const duration = 1600;
    let frame;
    const began = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - began - delay) / duration));
      const eased = 1 - (1 - t) ** 3;
      setCount(Math.round(from + (target - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [instant, target, scene.names.length]);

  const book = scene.glyph === "book";
  const more = target - scene.names.length;
  return (
    <div className="sc-crowd">
      <ul className="sc-crowd-cards">
        {scene.names.map((name, i) => (
          <li key={name} className={`sc-card sc-pop tint-${i % CROWD_TINTS}`} style={delayStyle(0.1 + i * 0.08)}>
            {book
              ? <span className="sc-card-face is-book" aria-hidden="true">{initials(name)}</span>
              : <Person name={name} size={30} pose="wave" className="sc-card-person" style={delayStyle(0.4 + i * 0.15)} />}
            <span className="sc-card-name">{name}</span>
            <span className="sc-card-kind">{scene.kind}</span>
          </li>
        ))}
        <li className="sc-card sc-card--more sc-pop" style={delayStyle(0.2 + scene.names.length * 0.08)}>
          <span className="sc-card-more">+{more.toLocaleString()}</span>
          <span className="sc-card-kind">more</span>
        </li>
      </ul>
      {!book && (
        <div className={`sc-parade ${instant ? "is-still" : ""}`} aria-hidden="true">
          {Array.from({ length: PARADE }, (_, k) => (
            <Person key={k} name={`${scene.kind}-${k * 7}`} size={22} pose="walk" className="sc-parade-person" style={delayStyle(0.6 + k * 0.12)} />
          ))}
        </div>
      )}
      <p className="sc-count">
        <span className="sc-count-num">{count.toLocaleString()}</span>
        <span className="sc-count-unit">{unit}</span>
      </p>
      <p className="sc-count-note sc-fade" style={delayStyle(2.6)}>
        All the same kind of thing. That is what a class describes.
      </p>
    </div>
  );
}

/* ---------- form: same blanks, different answers ---------- */
function Form({ scene }) {
  return (
    <div className="sc-forms">
      {scene.records.map((record, r) => (
        <div key={r} className="sc-form sc-pop" style={delayStyle(0.1 + r * 0.3)}>
          <span className="sc-form-title">Record {r + 1}</span>
          {scene.fields.map((field, f) => (
            <div key={field} className="sc-form-row">
              <span className="sc-form-label">{field}</span>
              <span className="sc-form-value sc-type" style={delayStyle(0.9 + r * 0.3 + f * 0.25)}>{record[f]}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- box: one class, a part highlighted, every line tappable ---------- */
function Box({ scene }) {
  const [picked, setPicked] = useState("");
  const { name, attrs = [], methods = [], focus, thing } = scene;
  const [values, setValues] = useState(() => ({ ...(thing?.values ?? {}) }));
  const [event, setEvent] = useState(null); // what the thing does for the line just selected

  // Selecting a line: the thing lights up that part, or does the method.
  function pick(text) {
    setPicked(text);
    if (!thing) return;
    const part = readLine(text, name);
    const key = (event?.key ?? 0) + 1;
    if (part.kind === "name") { setEvent({ kind: "name", key, text: `One ${name}, like this one` }); return; }
    if (part.kind === "ctor") { setValues({ ...thing.values }); setEvent({ kind: "made", key, text: `new ${name}(…) made this` }); return; }
    if (part.kind === "attr") { setEvent({ kind: "pick", key, field: part.name }); return; }
    const act = thing.actions?.[part.name];
    if (!act) { setEvent({ kind: "say", key, text: `${buttonText(part.name)} ✓` }); return; }
    if (act.by !== undefined || act.to !== undefined) {
      const field = act.field;
      const next = act.to !== undefined ? act.to : values[field] + act.by;
      setValues((v) => ({ ...v, [field]: next }));
      const text = act.say ? (typeof act.say === "function" ? act.say({ ...values, [field]: next }) : act.say)
        : act.by !== undefined ? changeText(thing, field, act.by)
          : `${fieldLabel(thing, field)} → ${thingValue(thing, field, next)}`;
      setEvent({ kind: "change", key, field, text });
      return;
    }
    if (act.read) { setEvent({ kind: "read", key, field: act.read, text: `Gives back ${thingValue(thing, act.read, values[act.read])}` }); return; }
    setEvent({ kind: "say", key, text: typeof act.say === "function" ? act.say(values) : act.say });
  }
  const pickedPart = picked ? readLine(picked, name) : null;
  const methodLines = methods.filter((m) => readLine(m, name).kind === "method");
  const isFocus = (part, line) => {
    if (focus === "ctor") return part === "methods" && line.startsWith(`+ ${name}(`);
    return focus === part || focus === "visibility";
  };
  const line = (text, part, order) => (
    <button
      key={text}
      type="button"
      className={`sc-line sc-rise ${isFocus(part, text) ? "is-focus" : ""} ${picked === text ? "is-picked" : ""}`}
      style={delayStyle(0.2 + order * 0.2)}
      onClick={() => pick(text)}
    >
      <code>
        {focus === "visibility" && /^[-+#~] /.test(text)
          ? <><span className="sc-sign">{text[0]}</span>{text.slice(1)}</>
          : text}
      </code>
    </button>
  );
  return (
    <div className="sc-box-row">
      <div className="sc-uml">
        <div className={`sc-uml-part sc-uml-name ${focus === "name" ? "is-focus" : ""}`}>{line(name, "name", 0)}</div>
        <div className={`sc-uml-part ${focus === "attrs" ? "is-focus" : ""}`}>{attrs.map((a, i) => line(a, "attrs", 1 + i))}</div>
        <div className={`sc-uml-part ${focus === "methods" ? "is-focus" : ""}`}>{methods.map((m, i) => line(m, "methods", 1 + attrs.length + i))}</div>
      </div>
      {thing && (
        <Thing
          thing={thing}
          values={values}
          pick={pickedPart?.kind === "attr" ? pickedPart.name : null}
          who={focus === "visibility" && pickedPart?.sign ? WHO[pickedPart.sign](name) : null}
          event={event?.kind === "pick" ? null : event}
          buttons={methodLines.map((m) => ({ name: readLine(m, name).name, active: picked === m, onPress: () => pick(m) }))}
        />
      )}
      {/* Every line's card sits in the same cell, so the row keeps the biggest card's size. */}
      <div className={`sc-box-tip sc-tip-stack ${picked ? "has-card" : ""}`} aria-live="polite">
        <p className={`sc-tip-empty ${picked ? "is-ghost" : ""}`} aria-hidden={picked ? true : undefined}>Select a line to identify it.</p>
        {[name, ...attrs, ...methods].map((text) => (
          <div key={text} className={picked === text ? "is-on" : "is-ghost"} aria-hidden={picked === text ? undefined : true}>
            <LineCard line={describeLine(text, name, thing, values)} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- stamp: a class makes objects ---------- */
function Stamp({ scene }) {
  return (
    <div className="sc-stamp">
      <div className="sc-uml sc-rise">
        <div className="sc-uml-part sc-uml-name"><code>{scene.name}</code></div>
        <div className="sc-uml-part">{scene.attrs.map((a) => <code key={a} className="sc-plain">{a}</code>)}</div>
      </div>
      <span className="sc-arrow sc-fade" style={delayStyle(0.5)} aria-hidden="true">new →</span>
      <div className="sc-objects">
        {scene.objects.map((object, i) => (
          <div key={object.title} className={`sc-object sc-stamp-in ${scene.people ? "has-person" : ""}`} style={delayStyle(0.8 + i * 0.5)}>
            {scene.people && <Person name={object.title.split(" ")[0]} size={34} pose="wave" className="sc-object-person" />}
            <div className="sc-uml-part sc-uml-name"><code><u>{object.title}</u></code></div>
            <div className="sc-uml-part">
              {scene.attrs.map((a, k) => (
                <code key={a} className="sc-plain">{a.replace(/^[-+#~] /, "").split(" : ")[0]} = {object.values[k]}</code>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- signs: a plain key, one row per visibility sign ---------- */
// Each row: the sign and its name, a member of the class that uses it, which classes may use
// it, and what it is for in this story. With key, a plain key instead: each sign, its name and
// what it means, with no class (the lesson's first step).
function Signs({ scene }) {
  if (scene.key) {
    return (
      <div className="sc-signs-wrap">
        <table className="sc-signs is-key">
          <thead>
            <tr>
              <th scope="col">Symbol</th>
              <th scope="col">Visibility</th>
              <th scope="col">Meaning</th>
            </tr>
          </thead>
          <tbody>
            {scene.rows.map((row, i) => (
              <tr key={row.sign} className="sc-rise" style={delayStyle(0.15 + i * 0.35)}>
                <td><span className={`sc-signs-sign is-${row.name}`}>{row.sign}</span></td>
                <td className="sc-signs-name">{row.name[0].toUpperCase() + row.name.slice(1)}</td>
                <td>{row.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <div className="sc-signs-wrap">
      <table className="sc-signs">
        <thead>
          <tr>
            <th scope="col">Sign</th>
            <th scope="col">Who can use it</th>
            <th scope="col">What it's for in {scene.cls}</th>
          </tr>
        </thead>
        <tbody>
          {scene.rows.map((row, i) => (
            <tr key={row.sign} className="sc-rise" style={delayStyle(0.15 + i * 0.35)}>
              <td>
                <span className="sc-signs-head">
                  <span className={`sc-signs-sign is-${row.name}`}>{row.sign}</span>
                  <span className="sc-signs-name">{row.name}</span>
                </span>
                <code className="sc-signs-example">{row.example}</code>
              </td>
              <td data-label="Who can use it">{row.who}</td>
              <td data-label="What it's for">{row.use}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {scene.note && <p className="sc-signs-note">{scene.note}</p>}
    </div>
  );
}

/* ---------- pairs: before → after ---------- */
function Pairs({ scene }) {
  return (
    <ul className={`sc-pairs ${scene.plain ? "is-plain" : ""}`}>
      {scene.pairs.map((pair, i) => (
        <li key={pair.from} className="sc-rise" style={delayStyle(0.15 + i * 0.4)}>
          <code className="sc-from">{pair.from}</code>
          <span className="sc-pair-arrow sc-grow" style={delayStyle(0.35 + i * 0.4)} aria-label="becomes">→</span>
          <code className="sc-to sc-fade" style={delayStyle(0.55 + i * 0.4)}>{pair.to}</code>
          {pair.note && <span className="sc-note sc-fade" style={delayStyle(0.7 + i * 0.4)}>{pair.note}</span>}
        </li>
      ))}
    </ul>
  );
}

/* ---------- tag: words in a sentence get labels one by one ---------- */
function Tag({ scene }) {
  // The order of each tagged word, so the labels appear one after another.
  const order = [];
  scene.segments.reduce((n, segment) => {
    order.push(n);
    return typeof segment === "string" ? n : n + 1;
  }, 0);
  return (
    <p className="sc-tag-line">
      {scene.segments.map((segment, i) => {
        if (typeof segment === "string") return <span key={i}>{segment}</span>;
        return (
          <span key={i} className={`sc-tagged tone-${segment.tone}`} style={{ "--d": `${0.5 + order[i] * 0.7}s` }}>
            {segment.text}
            <span className="sc-tag-label">{segment.tag}</span>
          </span>
        );
      })}
    </p>
  );
}

/* ---------- read: a sentence read part by part into a UML line ---------- */
// What each part of a line is, and its colour. A key may end in a number (param1, ptype2) when a
// line has the same part twice. "name" takes the colour of the line's kind.
const READ_PARTS = {
  vis: ["Visibility", "not"],
  name: ["Name", null],
  type: ["Data type", "class"],
  ptype: ["Data type", "class"],
  param: ["Parameter name", "attribute"],
  params: ["Parameters", "attribute"],
  ret: ["Return type", "package"],
};
// Labels that would overlap the one before them on the same row move to a second row
// (class is-low): below the phrase in the sentence, a row lower under the line.
function useLabelRows(ref) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const fit = () => {
      for (const group of root.querySelectorAll("[data-labels]")) {
        const rows = [null, null]; // the right edge of the last label on each row, per line of text
        for (const label of group.querySelectorAll(group.dataset.labels)) {
          label.classList.remove("is-low");
          const box = label.getBoundingClientRect();
          const clear = (row) => !rows[row] || Math.abs(rows[row].top - box.top) > 4 || box.left > rows[row].right + 6;
          const row = clear(0) ? 0 : 1;
          if (row === 1) label.classList.add("is-low");
          const placed = label.getBoundingClientRect();
          rows[row] = { top: row === 1 ? box.top : placed.top, right: placed.right };
        }
      }
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [ref]);
}

const READ_START = 0.6; // seconds before the first part
const READ_STEP = 1.1; // seconds between parts

// scene: { sentence: [text | { text, key }], line: [text | { text, key, fix }], kind, given }.
// The pieces of the line fill in, in the line's order; as each one does, the phrase of the
// sentence it comes from lights up with the same colour and its label. The line's punctuation
// is there from the start, as the blanks to fill. given (Fix the line): the broken line, shown
// first; fix on a piece says what was wrong with it there.
function Read({ scene }) {
  const nameTone = scene.kind === "attribute" ? "attribute" : "method";
  const part = (key) => {
    const [label, tone] = READ_PARTS[key.replace(/\d+$/, "")] ?? ["", "not"];
    return { label, tone: tone ?? nameTone };
  };
  const order = {};
  scene.line.forEach((piece) => {
    if (typeof piece !== "string") order[piece.key] = Object.keys(order).length;
  });
  const at = (key) => `${READ_START + (order[key] ?? 0) * READ_STEP}s`;
  const done = `${READ_START + Object.keys(order).length * READ_STEP}s`;
  const line = scene.line.map((piece) => (typeof piece === "string" ? piece : piece.text)).join("");
  const ref = useRef(null);
  useLabelRows(ref);
  return (
    <div ref={ref} className={`sc-read ${scene.given ? "is-fix" : ""}`} style={{ "--done": done }}>
      <p className="sc-read-sentence" data-labels=".sc-read-tag">
        {scene.sentence.map((s, i) => {
          if (typeof s === "string") return <span key={i}>{s}</span>;
          const { label, tone } = part(s.key);
          return (
            <span key={i} className={`sc-read-phrase tone-${tone}`} style={{ "--d": at(s.key) }}>
              <span className="sc-read-tag" aria-hidden="true">{label}</span>
              {s.text}
            </span>
          );
        })}
      </p>
      {scene.given && (
        <p className="sc-read-given">
          <span>Given</span> <code>{scene.given}</code>
        </p>
      )}
      <span className="sc-read-arrow" aria-hidden="true">↓</span>
      <p className="sc-read-line" aria-label={`The UML line: ${line}`} data-labels=".sc-read-label">
        <code aria-hidden="true">
          {scene.line.map((piece, i) => {
            if (typeof piece === "string") return <span key={i} className="sc-read-punct">{piece}</span>;
            const { label, tone } = part(piece.key);
            return (
              <span key={i} className={`sc-read-piece tone-${tone} ${piece.fix ? "is-fixed" : ""}`} style={{ "--d": at(piece.key) }}>
                <span className="sc-read-text">{piece.text}</span>
                <span className="sc-read-label">
                  {label}
                  {piece.fix && <span className="sc-read-fix">{piece.fix}</span>}
                </span>
              </span>
            );
          })}
        </code>
        <span className="sc-read-done" aria-hidden="true">{scene.given ? "✓ Fixed" : "✓"}</span>
      </p>
    </div>
  );
}

/* ---------- clue: read the sentence, find the words that decide, then the answer ---------- */
// scene: { rows: [{ text: [string | { clue }], result, tone, verdict, because }] }. Row by row, the
// sentence shows, its clue words light up, then what they lead to (result: a UML line or a
// pillar, verdict: a short tag in the tone) and the reason, read back from the clue (because).
const CLUE_STEP = 2.2; // seconds between rows
function Clue({ scene, still }) {
  return (
    <ol className={`sc-clue ${still ? "is-still" : ""}`}>
      {scene.rows.map((row, k) => (
        <li key={k} className={`sc-clue-row tone-${row.tone}`} style={{ "--d": `${0.3 + k * CLUE_STEP}s` }}>
          <p className="sc-clue-sentence">
            {row.text.map((part, i) => (typeof part === "string"
              ? <span key={i}>{part}</span>
              : <mark key={i} className="sc-clue-mark">{part.clue}</mark>))}
          </p>
          <p className="sc-clue-result">
            <span className="sc-clue-arrow" aria-hidden="true">→</span>
            {row.result && <code className="sc-clue-line">{row.result}</code>}
            {row.verdict && <span className="sc-clue-verdict">{row.verdict}</span>}
            {row.because && <span className="sc-clue-because">because {row.because}</span>}
          </p>
        </li>
      ))}
    </ol>
  );
}

/* ---------- call: press a method, only that object changes ---------- */
function Call({ scene }) {
  const [objects, setObjects] = useState(() => scene.objects.map((o) => ({ ...o, values: { ...o.values } })));
  // The last call: which object got it, what changed, and a counter so the same call replays its animation.
  const [hit, setHit] = useState(null);

  function run(c) {
    const target = objects.find((o) => o.id === c.object);
    const before = target.values[c.field];
    setObjects((list) => list.map((o) => (o.id === c.object
      ? { ...o, values: { ...o.values, [c.field]: o.values[c.field] + c.by } }
      : o)));
    setHit((last) => ({ ...c, before, after: before + c.by, n: (last?.n ?? 0) + 1 }));
  }

  const show = (v) => (typeof v === "number" ? v.toLocaleString() : v);
  const others = hit ? objects.filter((o) => o.id !== hit.object).map((o) => o.id) : [];

  return (
    <div className="sc-call">
      <div className="sc-call-buttons">
        {scene.calls.map((c) => (
          <button key={`${c.object}.${c.call}`} type="button" className="sc-run" onClick={() => run(c)}>
            <code>{c.object}.{c.call}</code>
          </button>
        ))}
      </div>
      <div className="sc-call-objects">
        {objects.map((o) => {
          const isHit = hit?.object === o.id;
          const runKey = isHit ? hit.n : "rest";
          return (
            <div key={o.id} className={`sc-call-obj ${isHit ? "is-hit" : hit ? "is-skipped" : ""}`}>
              {/* The message arrives from above, like an arrow in a sequence diagram. */}
              <div className="sc-call-inbox">
                {isHit && (
                  <span key={hit.n} className="sc-call-msg">
                    <code>{hit.call}</code>
                  </span>
                )}
                {!isHit && hit && <span key={`q${hit.n}`} className="sc-call-quiet">not called</span>}
              </div>
              <div className="sc-call-row">
                {scene.people && (
                  <Person key={`p-${runKey}`} name={o.id} size={44} pose={isHit ? "jump" : "idle"} className="sc-call-person" />
                )}
                {scene.thing && (
                  <Thing
                    thing={scene.thing}
                    values={o.values}
                    compact
                    event={isHit ? { kind: "change", field: hit.field, key: hit.n, text: changeText(scene.thing, hit.field, hit.by) } : null}
                  />
                )}
                <div key={`box-${runKey}`} className={`sc-object ${isHit ? "is-hit" : ""}`}>
                  <div className="sc-uml-part sc-uml-name"><code><u>{o.id}</u></code></div>
                  <div className="sc-uml-part">
                    {Object.entries(o.values).map(([k, v]) => {
                      const changed = isHit && hit.field === k;
                      return (
                        <code key={k} className={`sc-plain sc-call-val ${changed ? "sc-changed" : ""}`}>
                          {k} = {show(v)}
                          {changed && (
                            <span className={`sc-call-delta ${hit.by < 0 ? "is-down" : ""}`}>
                              {hit.by > 0 ? "+" : "−"}{show(Math.abs(hit.by))}
                            </span>
                          )}
                        </code>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="sc-log" aria-live="polite">
        {hit ? (
          <>
            <code>{hit.object}.{hit.call}</code> changed only <strong>{hit.object}</strong>: {hit.field} {show(hit.before)} → {show(hit.after)}.
            {" "}{others.join(" and ")} kept {others.length > 1 ? "their" : "its"} own values.
          </>
        ) : "Press a method. Watch which object it lands on."}
      </p>
    </div>
  );
}

/* ---------- ctor: press "new" to create objects ---------- */
function Ctor({ scene }) {
  const [made, setMade] = useState(0);
  const next = scene.queue[made];
  const code = next ? `new ${scene.name}(${next.map((v) => `"${v}"`).join(", ")})` : "";
  return (
    <div className="sc-ctor">
      <div className="sc-call-buttons">
        {next ? (
          <button type="button" className="sc-run" onClick={() => setMade((m) => m + 1)}><code>{code}</code></button>
        ) : (
          <button type="button" className="sc-run" onClick={() => setMade(0)}>Start over</button>
        )}
      </div>
      <div className="sc-objects">
        {scene.queue.slice(0, made).map((values) => (
          <div key={values[0]} className={scene.thing ? "sc-ctor-made" : undefined}>
          <div className={`sc-object sc-stamp-in ${scene.people ? "has-person" : ""}`}>
            {scene.people && <Person name={values[0].toLowerCase()} size={34} pose="wave" className="sc-object-person" />}
            <div className="sc-uml-part sc-uml-name"><code><u>{values[0].toLowerCase()} : {scene.name}</u></code></div>
            <div className="sc-uml-part">
              {scene.fields.map((field, i) => <code key={field} className="sc-plain">{field} = "{values[i]}"</code>)}
            </div>
          </div>
          {scene.thing && (
            <Thing
              thing={scene.thing}
              values={Object.fromEntries(scene.fields.map((field, i) => [field, values[i]]))}
              compact
              event={{ kind: "made", key: values[0] }}
            />
          )}
          </div>
        ))}
        {made === 0 && <p className="sc-empty">No {scene.plural ?? "objects"} yet</p>}
      </div>
      <p className="sc-log" aria-live="polite">
        {made === 0
          ? `Run the constructor to create ${scene.article ?? "a"} ${scene.noun ?? scene.name.toLowerCase()}.`
          : `${made} object${made === 1 ? "" : "s"} created. ${scene.startsWith ?? "Every one starts with its own values."}`}
      </p>
    </div>
  );
}

/* ---------- access: what can another class use? ---------- */
// "- balance : double" shows its live value ("balance = 3,000") when the object tracks it.
function memberText(member, values) {
  const name = member.slice(2).split(" : ")[0];
  if (!member.includes("(") && name in values) {
    const v = values[name];
    return ` ${name} = ${typeof v === "number" ? v.toLocaleString() : v}`;
  }
  return member.slice(1);
}

// The member a line uses: "account.balance = 5" → "balance", "account.deposit(500)" → "deposit".
const usedName = (code) => code.split(".")[1]?.match(/^\w+/)?.[0];
const memberName = (member) => member.slice(2).split(/[ (]/)[0];
const SIGN_NAME = { "-": "private", "+": "public", "#": "protected", "~": "package" };

// The value as the real thing shows it: pesos, °C, or a plain number.
function itemValue(item, v) {
  const n = typeof v === "number" ? v.toLocaleString() : v;
  if (item.unit === "peso") return `${v < 0 ? "-" : ""}₱${typeof v === "number" ? Math.abs(v).toLocaleString() : v}`;
  return `${n}${item.unit ?? ""}`;
}
// What a line tried to write: "account.balance = 1000000" → 1000000.
const triedValue = (code) => {
  // Only a plain "= value" puts a new value in; "-= 5000" takes some out.
  const m = code.match(/(?<![-+*/])=\s*(-?[\d.]+)/);
  return m ? Number(m[1]) : null;
};

// The real thing the caller drives (scene.item: { kind: "atm" | "card" | "panel", field, label,
// unit, owner }). result.effect: "blocked" (the line never got through), "change" (the value
// moved by delta) or "read" (the value was given back and shown).
function AccessItem({ item, value, result }) {
  const effect = result?.effect;
  const bad = typeof value === "number" && value < 0;
  const shown = itemValue(item, value);
  const delta = result?.delta;
  const deltaText = delta ? `${delta > 0 ? "+" : "-"}${itemValue(item, Math.abs(delta))}` : "";
  const tried = result?.tried !== null && result?.tried !== undefined ? itemValue(item, result.tried) : "";
  const msg = effect === "blocked" ? `Denied: ${tried || "that"} never got in`
    : effect === "change" ? (bad ? "⚠ Wrong value got in!" : item.kind === "panel" ? `Set to ${shown}` : `Updated: ${deltaText}`)
      : effect === "read" ? `Showing ${shown}` : "Waiting…";
  const cls = `sc-item is-${item.kind} ${effect ? `is-${effect}` : ""} ${bad ? "is-bad" : ""}`;

  if (item.kind === "card") {
    return (
      <div className={cls} key={result?.key} aria-label={`Report card: ${item.label} ${shown}. ${msg}`}>
        <div className="sc-item-top">Report card</div>
        <div className="sc-item-row"><span>Student</span><b>{item.owner}</b></div>
        <div className="sc-item-row is-main">
          <span>{item.label}</span>
          <b className="sc-item-value">{shown}</b>
        </div>
        {effect === "change" && <span className="sc-item-sticker">{deltaText}</span>}
        {effect === "blocked" && <span className="sc-item-stamp">Denied</span>}
        {/* Its row is always kept, so the card never grows when a value is crossed out. */}
        <span className={`sc-item-tried ${effect === "blocked" && tried ? "" : "is-off"}`} aria-hidden={effect === "blocked" && tried ? undefined : true}><s>{effect === "blocked" && tried ? tried : " "}</s></span>
        <p className="sc-item-msg">{msg}</p>
      </div>
    );
  }

  if (item.kind === "panel") {
    return (
      <div className={cls} key={result?.key} aria-label={`Wall panel: ${item.label} ${shown}. ${msg}`}>
        <div className="sc-item-top">Wall panel</div>
        <div className="sc-item-dial">
          <span className="sc-item-value">{effect === "blocked" && tried ? <s>{tried}</s> : shown}</span>
          <span className="sc-item-label">{effect === "blocked" ? "Locked" : item.label}</span>
        </div>
        <p className="sc-item-msg">{msg}</p>
      </div>
    );
  }

  // The ATM: a screen over a keypad and a cash slot.
  return (
    <div className={cls} key={result?.key} aria-label={`ATM: ${item.label} ${shown}. ${msg}`}>
      <div className="sc-item-top">ATM</div>
      <div className="sc-item-screen">
        {effect === "blocked"
          ? <><span className="sc-item-label">Access denied</span><span className="sc-item-value"><s>{tried}</s></span></>
          : <><span className="sc-item-label">{item.label}</span><span className="sc-item-value">{shown}</span></>}
      </div>
      <div className="sc-item-keys" aria-hidden="true">{Array.from({ length: 9 }, (_, k) => <i key={k} />)}</div>
      <div className="sc-item-slot" aria-hidden="true">
        {effect === "change" && delta > 0 && <span className="sc-item-bill">{deltaText.slice(1)}</span>}
      </div>
      <p className="sc-item-msg">{msg}</p>
    </div>
  );
}

// What a run showed, as a note beside the scene: the line, who ran it, the member it used, why.
function accessNote(scene, callerName, code, ok, text) {
  const k = scene.members.findIndex((m) => memberName(m) === usedName(code));
  const m = scene.members[k];
  const rows = [["from", callerName]];
  if (m) rows.push(["uses", `${memberName(m)}, which is ${m[0]} ${SIGN_NAME[m[0]]}`]);
  rows.push([ok ? "why" : "why not", text]);
  return { kind: ok ? "allowed" : "blocked", title: code, rows };
}

const ACCESS_NOTE_W = 250;

// callers (optional): several classes to run the lines from, each { name, note, tries }; the
// learner picks one. Without it, one caller (scene.caller) and its tries (scene.tries).
function Access({ scene }) {
  const [values, setValues] = useState(scene.start);
  const [result, setResult] = useState(null); // { ok, text, key, code, member }; key replays the animation
  const callers = scene.callers ?? [{ name: scene.caller, label: scene.callerLabel, tries: scene.tries }];
  const [callerAt, setCallerAt] = useState(0);
  const caller = callers[callerAt];

  // The note goes beside the scene when it fits there, else under it (in a space kept for it).
  const rowRef = useRef(null);
  const [below, setBelow] = useState(false);
  // Under it, the parts start in the middle of the space and slide up when a line runs.
  const [drop, setDrop] = useState(0);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    const fit = () => {
      const parts = [...row.children].filter((el) => !el.classList.contains("sc-access-side"));
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const need = parts.reduce((sum, el) => sum + el.offsetWidth, 0) + gap * parts.length + ACCESS_NOTE_W;
      // The room is the scene's, not the row's: the row is only as wide as what is in it.
      const box = row.closest(".go1-story-scene") ?? row.parentElement.parentElement;
      const pad = getComputedStyle(box);
      const room = box.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
      setBelow(need > room);
      const side = row.querySelector(".sc-access-side");
      const hint = row.querySelector(".sc-access-hint");
      setDrop(Math.max(0, ((side?.offsetHeight ?? 0) - (hint?.offsetHeight ?? 0)) / 2));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(row.closest(".go1-story-scene") ?? row.parentElement.parentElement);
    [...row.children].forEach((el) => watch.observe(el));
    let live = true;
    document.fonts?.ready.then(() => { if (live) fit(); });
    return () => { live = false; watch.disconnect(); };
  }, [callerAt]);

  // Every note a run could show, from every caller, kept hidden to hold the note's size.
  const ghosts = callers.flatMap((c) => c.tries.flatMap((t) => {
    const read = t.read ? ` → ${values[t.read]}` : "";
    const texts = t.allowed ? [`${t.why}${read}`, ...(t.refuse ? [t.refuse] : [])] : [t.why];
    return texts.map((text, j) => ({ key: `${c.name}|${t.code}|${j}`, line: accessNote(scene, c.name, t.code, t.allowed, text) }));
  }));

  function attempt(tryItem) {
    const member = scene.members.findIndex((m) => memberName(m) === usedName(tryItem.code));
    const base = { code: tryItem.code, member };
    if (!tryItem.allowed) {
      setResult((last) => ({ ...base, ok: false, text: tryItem.why, key: (last?.key ?? 0) + 1, effect: "blocked", tried: triedValue(tryItem.code) }));
      return;
    }
    // `to` sets the field (an = or a setter), `by` adds to it (deposit).
    const next = tryItem.field ? (tryItem.to !== undefined ? tryItem.to : values[tryItem.field] + tryItem.by) : undefined;
    // A guarding method (floor) refuses a change that would take the value below it.
    if (tryItem.floor !== undefined && next < tryItem.floor) {
      setResult((last) => ({ ...base, ok: true, text: tryItem.refuse, key: (last?.key ?? 0) + 1, effect: "read" }));
      return;
    }
    if (tryItem.field) setValues((v) => ({ ...v, [tryItem.field]: next }));
    const read = tryItem.read ? ` → ${typeof values[tryItem.read] === "number" ? values[tryItem.read].toLocaleString() : `"${values[tryItem.read]}"`}` : "";
    setResult((last) => ({
      ...base, ok: true, text: `${tryItem.why}${read}`, key: (last?.key ?? 0) + 1,
      effect: tryItem.field ? "change" : "read", delta: tryItem.field ? next - values[tryItem.field] : undefined,
    }));
  }

  return (
    <div className={`sc-access ${scene.item ? "has-item" : ""} ${result ? "is-run" : ""} ${below ? "is-below" : ""}`} style={{ "--drop": `${drop}px` }}>
      <div className="sc-access-row" ref={rowRef}>
      <div className="sc-access-caller">
        {callers.length > 1 ? (
          <>
            <span className="sc-access-who">Called from</span>
            <div className="sc-access-pick" role="radiogroup" aria-label="Who is calling">
              {callers.map((c, k) => (
                <button
                  key={c.name}
                  type="button"
                  role="radio"
                  aria-checked={k === callerAt}
                  className={`sc-access-pick-btn ${k === callerAt ? "is-on" : ""}`}
                  onClick={() => { setCallerAt(k); setResult(null); }}
                >
                  <code>{c.name}</code>
                </button>
              ))}
            </div>
            {caller.note && <span className="sc-access-note">{caller.name}: {caller.note}</span>}
          </>
        ) : (
          <span className="sc-access-who">Called from <code>{caller.name}</code></span>
        )}
        {caller.tries.map((tryItem) => (
          <button
            key={tryItem.code}
            type="button"
            className={`sc-run ${result?.code === tryItem.code ? `is-pressed ${result.ok ? "is-ok" : "is-blocked"}` : ""}`}
            onClick={() => attempt(tryItem)}
          >
            <code>{tryItem.code}</code>
          </button>
        ))}
      </div>
      {/* The object, with a slot under it that always takes its line: the "used" tag goes there,
          so picking a line never changes the object's size or moves the row. */}
      <div className="sc-access-obj">
      <div className={`sc-object is-live ${result ? (result.ok ? "is-ok" : "is-blocked") : ""}`} key={result?.key}>
        <div className="sc-uml-part sc-uml-name"><code><u>{scene.object} : {scene.cls}</u></code></div>
        <div className="sc-uml-part">
          {scene.members.map((m, k) => {
            const hit = result?.member === k;
            return (
              <code key={m} className={`sc-plain sc-access-member ${hit ? `is-target ${result.ok ? "is-ok" : "is-blocked"}` : ""}`}>
                <span className={`sc-vis is-${SIGN_NAME[m[0]]}`}>{m[0]}</span>
                {memberText(m, values)}
              </code>
            );
          })}
        </div>
      </div>
      <p className={`sc-access-slot ${result ? (result.ok ? "is-ok" : "is-blocked") : ""}`} key={`slot-${result?.key}`} aria-hidden={result ? undefined : true}>
        {result && result.member >= 0
          ? <span className="sc-access-pin">{result.ok ? "✓ used" : "🔒 blocked"} · <code>{memberName(scene.members[result.member])}</code> is {scene.members[result.member][0]} {SIGN_NAME[scene.members[result.member][0]]}</span>
          : "\u00a0"}
      </p>
      </div>
      {scene.item && <div className="sc-access-thing"><AccessItem item={scene.item} value={values[scene.item.field]} result={result} /></div>}
      {/* What the run showed slides in from the right and the scene glides left to make room. Every
          line's note sits in the same cell (the others hidden), so running another never resizes it. */}
      <div className="sc-access-side sc-diagram-notes" aria-live="polite" aria-hidden={result ? undefined : true}>
        <div className="sc-tip-stack">
          {ghosts.map((g) => (
            <div key={g.key} className={`sc-access-card is-${g.line.kind}`} aria-hidden="true" style={{ visibility: "hidden" }}><LineCard line={g.line} /></div>
          ))}
          <p className="sc-log sc-access-hint" aria-hidden={result ? true : undefined}>Run each line from {caller.label ?? caller.name}.</p>
          {result && (
            <div key={result.key} className={`sc-access-card is-${result.ok ? "allowed" : "blocked"} is-live`}>
              <LineCard line={accessNote(scene, caller.name, result.code, result.ok, result.text)} />
            </div>
          )}
        </div>
      </div>
      </div>
      <p className={`sc-log sc-access-prompt ${result ? "is-gone" : ""}`}>
        Run each line from {caller.label ?? caller.name}.
      </p>
    </div>
  );
}

/* ---------- multiplicity cards: each way of writing it, as a card ---------- */
// points: [[label, text, { counts, more, of }]]. The stacks are the amounts it allows: an empty
// dashed slot is zero, "…" is "and more". of: what is counted, in a few words.
function MultCards({ points }) {
  return (
    <ul className="sc-mult-cards">
      {points.map(([label, text, eg], k) => (
        <li key={label} className="sc-mult-card" style={{ "--k": k }}>
          <span className="sc-mult-sym">{label}</span>
          <span className="sc-mult-means">{text}</span>
          <span className="sc-mult-stacks" aria-hidden="true">
            {eg.counts.map((n) => (
              <span key={n} className={`sc-mult-stack ${n === 0 ? "is-zero" : ""}`}>
                {n === 0 ? <i /> : Array.from({ length: n }, (_, j) => <i key={j} />)}
              </span>
            ))}
            {eg.more && <span className="sc-mult-more">…</span>}
          </span>
          <span className="sc-mult-of">{eg.of}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- diagram: classes and lines; select a line to read it ---------- */
const linkKey = (l) => [l.a, l.b, l.type, l.end, l.ma, l.mb, l.label, l.state].join("|");
// Whether the last diagram had its note column open: the next step of the same diagram starts
// that way too, so its classes don't slide back to the middle between steps.
let diagramOpen = false;
function Diagram({ scene, still, prev }) {
  const [picked, setPicked] = useState(null);
  const continues = prev?.type === "diagram" && prev.w === scene.w && prev.h === scene.h;
  const [open, setOpen] = useState(() => (still ? false : continues && diagramOpen));
  // Clicking the open line again closes the note, and the diagram slides back to the middle.
  const pick = (i) => {
    const again = picked === i && open;
    setPicked(again ? null : i);
    setOpen(!again);
  };
  useEffect(() => {
    if (!still) diagramOpen = open;
  }, [open, still]);
  // Classes and lines the step before already showed stay put; only the new ones animate in.
  const known = prev?.type === "diagram" && prev.w === scene.w && prev.h === scene.h
    ? { classes: new Set(prev.classes.map((c) => c.id ?? c.name)), links: new Set(prev.links.map(linkKey)), key: linkKey }
    : null;
  const pickable = scene.links.length > 0;
  return (
    <div className={`sc-diagram ${open ? "is-open" : ""}`}>
      <div className="sc-diagram-figure">
      <UmlDiagram
        w={scene.w}
        h={scene.h}
        classes={scene.classes}
        links={scene.links}
        animate={!still}
        known={known}
        members
        sx={1.25}
        onPick={pickable ? pick : undefined}
        picked={picked}
        title={scene.links.length ? scene.links.map(readLink).join(" ") : `Classes: ${scene.classes.map((c) => c.name).join(", ")}`}
      />
      {/* Before the first click: the diagram sits in the middle with a hint under it. */}
      <p className={`sc-diagram-hint ${open || !(pickable || scene.note) ? "is-gone" : ""}`}>
        {scene.note ?? "Select a line to read it."}
      </p>
      {scene.cards && <MultCards points={scene.cards} />}
      </div>
      {/* The first click opens the note column: it grows in from the right and the diagram glides
          left. Every line's note sits in the same cell; only the picked one shows. */}
      <div className="sc-box-tip sc-tip-stack sc-diagram-notes has-card" aria-live="polite" aria-hidden={open ? undefined : true}>
        <p className={`sc-tip-empty ${picked !== null ? "is-ghost" : ""} ${pickable || scene.note ? "" : "is-blank"}`}>
          {scene.note ?? (pickable ? "Select a line to read it." : "\u00a0")}
        </p>
        {scene.links.map((link, i) => (
          <div key={i} className={picked === i ? "is-on" : "is-ghost"} aria-hidden={picked === i ? undefined : true}>
            <LineCard line={describeLink(link)} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- lifecycle: delete the whole, what happens to the parts? ---------- */
const an = (word) => `${/^[AEIOU]/i.test(word) ? "an" : "a"} ${word}`;

// What deleting the whole showed, as a note: { kind, title, rows }. short: without the "deleted" row.
function lifeNote(scene, short = false) {
  const [wholeName, wholeClass] = scene.whole.split(" : ");
  const part = scene.partClass;
  const deleted = short ? [] : [["deleted", `${wholeName}, the whole`]];
  return scene.kind === "composition"
    ? { kind: "composition", title: "Gone with it", rows: [...deleted, ["its parts", `every ${part} was deleted with it`], ["means", `${an(part)} can't exist without its ${wholeClass}`], ["symbol", `filled diamond at ${wholeClass}`]] }
    : { kind: "aggregation", title: "Still here", rows: [...deleted, ["its parts", `every ${part} is still here`], ["means", `${an(part)} lives on without its ${wholeClass}`], ["symbol", `hollow diamond at ${wholeClass}`]] };
}

// The whole and its parts as objects: the whole on top, its diamond, the parts in a row.
function LifeStage({ scene }) {
  return (
    <div className="sc-life-stage">
      <div className="sc-object sc-life-whole">
        <div className="sc-uml-part sc-uml-name"><code><u>{scene.whole}</u></code></div>
      </div>
      <span className={`sc-life-diamond ${scene.kind === "composition" ? "is-filled" : ""}`} aria-hidden="true" />
      <ul className="sc-life-parts">
        {scene.parts.map((part, i) => (
          <li key={part} className="sc-object sc-life-part" style={{ "--i": i }}>
            <code><u>{part} : {scene.partClass}</u></code>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- lifecompare: two wholes side by side, each deleted on its own ---------- */
// scene: { sides: [lifecycle scene, lifecycle scene] }. Under each, the note of what its delete
// showed takes the place of the prompt (both kept in one cell, so nothing moves).
function LifeSide({ side }) {
  const [deleted, setDeleted] = useState(false);
  const [wholeName] = side.whole.split(" : ");
  return (
    <div className={`sc-life sc-life-side ${deleted ? "is-deleted" : ""} is-${side.kind}`}>
      <div className="sc-call-buttons">
        <button type="button" className="sc-run" onClick={() => setDeleted((d) => !d)}>
          <code>{deleted ? "undo" : `delete ${wholeName}`}</code>
        </button>
      </div>
      <LifeStage scene={side} />
      {/* The prompt folds away and the note unfolds in its place, so the objects start in the
          middle and slide up only as the note grows in. */}
      <div className={`sc-life-fold ${deleted ? "is-shut" : ""}`} aria-hidden={deleted ? true : undefined}>
        <p className="sc-log">Delete {wholeName} and watch its {side.partClass} objects.</p>
      </div>
      <div className={`sc-life-fold sc-life-below sc-diagram-notes ${deleted ? "" : "is-shut"}`} aria-live="polite" aria-hidden={deleted ? undefined : true}>
        <div className={`is-${side.kind === "composition" ? "gone" : "kept"}`}>
          <LineCard line={lifeNote(side, true)} />
        </div>
      </div>
    </div>
  );
}
function LifeCompare({ scene }) {
  return (
    <div className="sc-life-compare">
      {scene.sides.map((side) => <LifeSide key={side.whole} side={side} />)}
    </div>
  );
}

function Lifecycle({ scene }) {
  const [deleted, setDeleted] = useState(false);
  const composition = scene.kind === "composition";
  const [wholeName] = scene.whole.split(" : ");
  const part = scene.partClass;
  // What the delete showed, as a note beside the objects: it slides in once the whole is deleted.
  const note = lifeNote(scene);
  return (
    <div className={`sc-life ${deleted ? "is-deleted" : ""} is-${scene.kind}`}>
      <div className="sc-call-buttons">
        <button type="button" className="sc-run" onClick={() => setDeleted((d) => !d)}>
          <code>{deleted ? "undo" : `delete ${wholeName}`}</code>
        </button>
      </div>
      <div className="sc-life-row">
      <LifeStage scene={scene} />
      <div className="sc-life-note sc-diagram-notes" aria-live="polite" aria-hidden={deleted ? undefined : true}>
        <div className={`is-${composition ? "gone" : "kept"}`}><LineCard line={note} /></div>
      </div>
      </div>
      <p className={`sc-log sc-life-prompt ${deleted ? "is-gone" : ""}`}>
        Delete {wholeName} and watch its {part} objects.
      </p>
    </div>
  );
}

/* ---------- count: does the multiplicity allow this many? ---------- */
const COUNT_MAX = 6;
function multRange(mult) {
  if (mult === "*" || mult === "0..*") return [0, Infinity];
  const range = mult.match(/^(\d+)\.\.(\d+|\*)$/);
  if (range) return [Number(range[1]), range[2] === "*" ? Infinity : Number(range[2])];
  return [Number(mult), Number(mult)];
}

function Count({ scene }) {
  const [count, setCount] = useState(scene.start ?? 0);
  const [min, max] = multRange(scene.mult);
  const ok = count >= min && count <= max;
  const plural = (n) => `${n} ${scene.part}${n === 1 ? "" : "s"}`;
  const slots = Math.max(count, Math.min(min, COUNT_MAX));
  let verdict;
  if (ok) verdict = <><strong>Allowed.</strong> {scene.mult} allows {plural(count)}.</>;
  else if (count < min) verdict = <><strong>Not allowed.</strong> {scene.mult} needs at least {plural(min)}.</>;
  else verdict = <><strong>Not allowed.</strong> {scene.mult} allows at most {plural(max)}.</>;
  return (
    <div className="sc-count-scene">
      <div className="sc-call-buttons">
        <button type="button" className="sc-run" onClick={() => setCount((c) => Math.min(COUNT_MAX, c + 1))} disabled={count >= COUNT_MAX}>
          <code>+ add {scene.part}</code>
        </button>
        <button type="button" className="sc-run" onClick={() => setCount((c) => Math.max(0, c - 1))} disabled={count === 0}>
          <code>− remove</code>
        </button>
      </div>
      <div className="sc-count-row">
        <span className="sc-count-whole"><code>{scene.whole}</code></span>
        <span className="sc-count-line" aria-hidden="true"><code>{scene.mult}</code></span>
        <ul className="sc-count-parts" aria-label={`${plural(count)}`}>
          {Array.from({ length: slots }, (_, i) => (
            <li key={i} className={i >= count ? "is-empty" : i >= max ? "is-extra" : ""}>
              <code>{i < count ? scene.part : "?"}</code>
            </li>
          ))}
          {slots === 0 && <li className="is-none"><code>none</code></li>}
        </ul>
      </div>
      <p className={`sc-log ${ok ? "is-ok" : "is-blocked"}`} aria-live="polite">{verdict}</p>
    </div>
  );
}

/* ---------- dispatch: one call, each subclass answers its own way ---------- */
// scene: { parent, call, objects: [{ name, cls, answer }] }. Running the call reveals each
// object's answer in turn; running it again replays it.
function Dispatch({ scene, still }) {
  const [run, setRun] = useState(still ? 1 : 0);
  const n = scene.objects.length;
  return (
    <div className="sc-dispatch">
      <div className="sc-call-buttons">
        <button type="button" className="sc-run" onClick={() => setRun((r) => r + 1)}>
          <code>for each {scene.parent}: .{scene.call}</code>
        </button>
      </div>
      <ul className="sc-dispatch-list" key={run}>
        {scene.objects.map((o, i) => (
          <li key={o.name} className={`sc-object ${run ? "is-live" : ""}`}>
            <div className="sc-uml-part sc-uml-name"><code><u>{o.name} : {o.cls}</u></code></div>
            <div className="sc-uml-part sc-dispatch-row">
              <code className="sc-plain">{o.name}.{scene.call}</code>
              <span aria-hidden="true">→</span>
              {run
                ? <code className="sc-dispatch-answer sc-fade" style={delayStyle(still ? 0 : 0.2 + i * 0.55)}>{o.answer}</code>
                : <code className="sc-dispatch-answer is-wait">?</code>}
            </div>
          </li>
        ))}
      </ul>
      <p className={`sc-log ${run ? "is-ok" : ""}`} aria-live="polite">
        {run
          ? <><strong>One call, {n} answers.</strong> Each subclass overrides {scene.call}, so each answers its own way.</>
          : `Run the same call on every ${scene.parent}.`}
      </p>
    </div>
  );
}

/* ---------- anatomy: what an object is, part by part ---------- */
// scene: { cls, object, attrs: [[name, type]], values, real: { name, caption, kind: "person" | "cup" } }
// Left: the class, its blanks. Middle: the object, the same blanks filled in, row by row.
// Right: the real thing the object stands for. Below: the four parts of the object's box; the
// selected one lights up in the box. They play through once on their own.
const ANATOMY_STEP_MS = 3200;
function Anatomy({ scene, still }) {
  const instant = still || prefersStill();
  const [part, setPart] = useState(0);
  const [auto, setAuto] = useState(!instant);
  const parts = [
    { id: "name", label: scene.object, text: `The object's own name. It's how the app tells this ${scene.cls.toLowerCase()} apart from every other one.` },
    { id: "cls", label: `: ${scene.cls}`, text: `The class it was made from. That's why it has exactly the blanks ${scene.cls} names: ${scene.attrs.map((a) => a[0]).join(", ")}.` },
    { id: "line", label: "the underline", text: "In UML, an underlined name means an object. A class name is never underlined." },
    { id: "values", label: "the values", text: scene.valuesText },
  ];

  // Plays through once, until the last part or until the learner picks one.
  const playing = auto && part < parts.length - 1;
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => setPart((p) => p + 1), ANATOMY_STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, part]);

  const on = (id) => (parts[part].id === id ? "is-lit" : "");
  return (
    <div className="sc-anat">
      <div className="sc-anat-grid" style={{ "--rows": scene.attrs.length }}>
        <span className="sc-anat-cap">The class</span>
        <span />
        <span className="sc-anat-cap">The object</span>

        <code className="sc-anat-cell is-head is-class">{scene.cls}</code>
        <span className="sc-anat-new">new</span>
        <code className={`sc-anat-cell is-head is-object ${on("line")}`}>
          <u>
            <span className={`sc-anat-part ${on("name")}`}>{scene.object}</span>
            <span className={`sc-anat-part ${on("cls")}`}> : {scene.cls}</span>
          </u>
        </code>

        {scene.attrs.map(([name, type], k) => (
          <Fragment key={name}>
            <code className={`sc-anat-cell is-class ${k === scene.attrs.length - 1 ? "is-last" : ""}`}>- {name} : {type}</code>
            <span className="sc-anat-link" aria-hidden="true" />
            <code className={`sc-anat-cell is-object ${k === scene.attrs.length - 1 ? "is-last" : ""} ${on("values")}`}>
              {name} = <span className="sc-anat-value">{scene.values[k]}</span>
            </code>
          </Fragment>
        ))}

        <div className="sc-anat-real" style={{ gridRow: `1 / span ${scene.attrs.length + 2}` }}>
          <span className="sc-anat-cap">The real thing</span>
          {scene.real.kind === "cup" ? <Cup /> : <Person name={scene.object} size={58} pose="wave" />}
          <span className="sc-anat-real-name">{scene.real.caption}</span>
        </div>
      </div>

      <div className="sc-anat-parts" role="tablist" aria-label={`The parts of ${scene.object}`}>
        {parts.map((p, k) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={k === part}
            className="sc-anat-tab"
            onClick={() => { setAuto(false); setPart(k); }}
          >
            <span className="sc-anat-num">{k + 1}</span>
            {p.id === "name" || p.id === "cls" ? <code>{p.label}</code> : p.label}
          </button>
        ))}
      </div>
      <p className="sc-anat-text" key={part} aria-live="polite">{parts[part].text}</p>
    </div>
  );
}

// A takeaway cup, for objects that are things rather than people.
function Cup() {
  return (
    <svg className="sc-cup" viewBox="0 0 48 60" width="46" height="58" aria-hidden="true">
      <path d="M14 4 Q24 -2 34 4" fill="none" stroke="#c9d3e6" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <rect x="7" y="10" width="34" height="7" rx="3" fill="#e8e1d6" />
      <path d="M10 17 L38 17 L34 56 Q24 59 14 56 Z" fill="#c8915e" />
      <rect x="11" y="28" width="26" height="12" fill="#f5efe6" />
      <circle cx="24" cy="34" r="3.5" fill="#7a4e32" />
    </svg>
  );
}

/* ---------- vismap: the four visibilities, who can use each one ---------- */
// scene: { cls, sub, pkg, other, kinds: [{ sign, who, use, example, why }] }
// Pick a sign: four classes light up (allowed) or lock (blocked), with what it is for and an example.
const VIS_REACH = { "-": ["self"], "#": ["self", "sub"], "~": ["self", "pkg"], "+": ["self", "sub", "pkg", "other"] };
function VisMap({ scene }) {
  const [sign, setSign] = useState(scene.kinds[0].sign);
  const kind = scene.kinds.find((k) => k.sign === sign);
  const reach = VIS_REACH[sign];
  const variable = scene.cls.charAt(0).toLowerCase() + scene.cls.slice(1);
  const isMethod = (k) => k.example.includes("(");
  const name = memberName(kind.example);
  const use = isMethod(kind) ? `${name}()` : name;

  const row = (k) => (
    <button
      key={k.sign}
      type="button"
      className={`sc-vm-row is-${VIS[k.sign]} ${k.sign === sign ? "is-on" : ""}`}
      aria-pressed={k.sign === sign}
      onClick={() => setSign(k.sign)}
    >
      <code>{k.example}</code>
    </button>
  );

  // Each other class tries to use the picked member in code; the verdict stamps in one by one.
  const caller = (id, cls, note, order) => {
    const ok = reach.includes(id);
    return (
      <div key={`${id}-${sign}`} className={`sc-vm-caller is-${id} ${ok ? "is-ok" : "is-blocked"}`} style={{ "--vm-i": order }}>
        {id === "sub" && (
          <svg className="sc-vm-inherit" viewBox="0 0 16 42" aria-hidden="true">
            <path d="M8 42 V12" />
            <path d="M8 1 L15 12 H1 Z" />
          </svg>
        )}
        <code className="sc-vm-name">{cls}</code>
        <span className="sc-vm-note">{note}</span>
        <code className="sc-vm-try">{id === "sub" ? "this" : variable}.{use}</code>
        <span className="sc-vm-verdict">{ok ? "✓ allowed" : "✗ blocked"}</span>
      </div>
    );
  };

  return (
    <div className="sc-vismap">
      <p className="sc-vm-hint">Click a line in <code>{scene.cls}</code>. The other classes try to use it.</p>
      <div className="sc-vm-map">
        <div className="sc-vm-package is-home">
          <span className="sc-vm-tab">package {scene.pkgName ?? "bank"}</span>
          <div className="sc-vm-home">
            <div className="sc-vm-box">
              <div className="sc-vm-box-name"><code>{scene.cls}</code></div>
              <div className="sc-vm-box-part">{scene.kinds.filter((k) => !isMethod(k)).map(row)}</div>
              <div className="sc-vm-box-part">{scene.kinds.filter(isMethod).map(row)}</div>
            </div>
          </div>
          {caller("pkg", scene.pkg, "same package", 1)}
        </div>
        <div className="sc-vm-package is-away">
          <span className="sc-vm-tab">another package</span>
          {caller("other", scene.other, "not related", 3)}
        </div>
        {caller("sub", scene.sub, `subclass of ${scene.cls}`, 2)}
      </div>
      {/* Every note sits in the same cell, so the panel keeps the tallest one's size. */}
      <div className="sc-vm-notes">
        {scene.kinds.map((k) => {
          const on = k.sign === sign;
          return (
            <div key={k.sign} className={`sc-vm-explain sc-note is-${VIS[k.sign]} ${on ? "is-on" : "is-ghost"}`} aria-hidden={!on || undefined}>
              <p className="sc-note-title"><b>{k.sign}</b> {VIS[k.sign]}</p>
              <dl className="sc-vm-facts">
                <div><dt>who:</dt><dd>{k.who}</dd></div>
                <div><dt>here:</dt><dd>{k.why}</dd></div>
                <div><dt>use for:</dt><dd>{k.use}</dd></div>
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- skit: visitors come to a desk; the app remembers each visit ---------- */
// scene: { desk, staff, record, fields, visits: [{ who, say, values }], note }
const VISIT_S = 3.6; // seconds each visitor takes
function Skit({ scene, still }) {
  const instant = still || prefersStill();
  const last = scene.visits.length - 1;
  const recordName = scene.record.charAt(0).toLowerCase() + scene.record.slice(1);
  return (
    <div className={`sc-skit ${instant ? "is-still" : ""}`}>
      <div className="sc-skit-stage">
        <div className="sc-skit-door" aria-hidden="true" />
        {scene.visits.map((v, i) => (
          <div
            key={v.who}
            className={`sc-skit-visitor ${i === last ? "is-last" : ""}`}
            style={{ "--skit-dur": `${VISIT_S}s`, animationDelay: `${i * VISIT_S}s` }}
          >
            <span className="sc-skit-say" style={{ animationDelay: `${i * VISIT_S}s` }}>{v.say}</span>
            <Person name={v.who} size={62} pose="walk" />
            <span className="sc-skit-name">{v.who}</span>
          </div>
        ))}
        <div className="sc-skit-desk">
          {/* The desk's computer: each visit flashes a new record on its screen. */}
          <div className="sc-skit-screen" aria-hidden="true">
            {scene.visits.map((v, i) => (
              <span key={v.who} className={`sc-skit-saved ${i === last ? "is-last" : ""}`} style={{ "--skit-dur": `${VISIT_S}s`, animationDelay: `${i * VISIT_S}s` }}>
                ✓ saved
              </span>
            ))}
          </div>
          <Person name={scene.staff} size={62} pose="idle" className="sc-skit-staff" />
          <span className="sc-skit-counter">{scene.desk}</span>
        </div>
      </div>
      <div className="sc-skit-records">
        <span className="sc-skit-records-title">Saved in the app</span>
        <div className="sc-objects">
          {scene.visits.map((v, i) => (
            <div key={v.who} className="sc-object sc-skit-record" style={delayStyle(instant ? 0 : i * VISIT_S + 2.1)}>
              <div className="sc-uml-part sc-uml-name"><code><u>{recordName}{i + 1} : {scene.record}</u></code></div>
              <div className="sc-uml-part">
                {scene.fields.map((field, k) => <code key={field} className="sc-plain">{field} = {v.values[k]}</code>)}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="sc-count-note sc-fade" style={delayStyle(instant ? 0 : scene.visits.length * VISIT_S)}>{scene.note}</p>
    </div>
  );
}

/* ---------- define: what the concept is, before the scenario starts ---------- */
// scene: { term, badge: { text, tone }, text, case: { title, lines }, points: [[label, text]],
// compare: [[relationship, can each exist on its own?]] with compareAt (this one's row), rule,
// tip, example (a scene), exampleLabel }.
// rule and tip: where a relationship's symbol goes. example: this scenario's own case, drawn.
/* The definition, read like a teacher would say it: the meaning and one example in a short
 * paragraph, this scenario's diagram with the symbol rule under it, and the question to ask.
 * Relationships taught so far are compared at the end. */
function Define({ scene, still }) {
  const Example = scene.example ? SCENES[scene.example.type] : null;
  return (
    <div className={`sc-define ${still ? "is-still" : ""}`}>
      <p className="sc-define-term">
        {scene.term}
        {scene.badge && <span className={`sc-define-badge is-${scene.badge.tone}`}>{scene.badge.text}</span>}
      </p>
      {scene.text && <p className="sc-define-text">
        {scene.text.split(/\*\*(.+?)\*\*/).map((part, k) => (k % 2 ? <strong key={k}>{part}</strong> : part))}
      </p>}
      {scene.points?.length > 0 && (
        scene.points.some((point) => point[2]) ? (
          <MultCards points={scene.points} />
        ) : (
          <dl className="sc-define-keys">
            {scene.points.map(([label, text]) => (
              <div key={label}><dt>{label}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        )
      )}
      {Example && (
        <figure className="sc-define-example">
          {scene.rule && <figcaption>{scene.rule}</figcaption>}
          <Example scene={scene.example} still={still} />
        </figure>
      )}
      {scene.tip && <p className="sc-define-ask">{scene.tip}</p>}
      {scene.compare && (
        <table className="sc-define-compare">
          <caption>Quick comparison</caption>
          <thead><tr><th scope="col">Relationship</th><th scope="col">Can exist independently?</th></tr></thead>
          <tbody>
            {scene.compare.map(([name, answer], k) => (
              <tr key={name} className={k === scene.compareAt ? "is-this" : ""}><td>{name}</td><td>{answer}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ---------- place: click the class where the relationship's symbol goes ---------- */
// scene: { a, b, kind: "composition" | "aggregation" | "inheritance", answer: "a" | "b", why,
// miss }. A wrong click says why that end doesn't fit (miss), never which end does; the learner
// tries again. The right click draws the symbol there and says why (why). Both classes stay
// clickable, also after a right answer, so the learner can try the other end and see why not.
const PLACE_SYMBOL = {
  composition: { a: "◆", b: "◆", name: "filled diamond" },
  aggregation: { a: "◇", b: "◇", name: "hollow diamond" },
  inheritance: { a: "◁", b: "▷", name: "hollow triangle" },
};
function Place({ scene }) {
  const [tries, setTries] = useState([]); // the ends clicked so far
  const last = tries.at(-1);
  const done = last === scene.answer;
  const symbol = PLACE_SYMBOL[scene.kind];
  const box = (end) => (
    <button
      type="button"
      className={`sc-place-class ${last === end ? (done ? "is-right" : "is-wrong") : ""}`}
      onClick={() => setTries((t) => [...t, end])}
      aria-label={`Put the ${symbol.name} at ${scene[end]}`}
    >
      <code>{scene[end]}</code>
    </button>
  );
  return (
    <div className="sc-place">
      <div className="sc-place-row">
        {box("a")}
        <span className={`sc-place-sym ${done && scene.answer === "a" ? "is-on" : ""}`} aria-hidden="true">{symbol.a}</span>
        <span className="sc-place-line" aria-hidden="true" />
        <span className={`sc-place-sym ${done && scene.answer === "b" ? "is-on" : ""}`} aria-hidden="true">{symbol.b}</span>
        {box("b")}
      </div>
      <p className={`sc-log ${last ? (done ? "is-ok" : "is-blocked") : ""}`} aria-live="polite">
        {done
          ? <><strong>Right.</strong> {scene.why}</>
          : last
            ? <><strong>Not that end.</strong> {scene.miss}</>
            : `Click the class that gets the ${symbol.name}.`}
      </p>
    </div>
  );
}

const SCENES = { define: Define, place: Place, anatomy: Anatomy, vismap: VisMap, skit: Skit, dispatch: Dispatch, diagram: Diagram, lifecycle: Lifecycle, lifecompare: LifeCompare, count: Count, crowd: Crowd, form: Form, box: Box, stamp: Stamp, pairs: Pairs, signs: Signs, tag: Tag, read: Read, clue: Clue, call: Call, ctor: Ctor, access: Access };

// still: no animation, the scene as it ends (used by the simple view).
export default function Scene({ scene, still = false, prev = null }) {
  const View = SCENES[scene.type];
  return View ? <View scene={scene} still={still} prev={prev} /> : null;
}
