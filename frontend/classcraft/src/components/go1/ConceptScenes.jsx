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
import { Fragment, useEffect, useState } from "react";
import UmlDiagram from "./UmlDiagram";
import Person from "./Person";
import { readLink } from "../../questionBank/linkCheck";

const VIS = { "-": "private", "+": "public", "#": "protected", "~": "package" };

// What one line of a class box is, in a few words.
function describeLine(line, className) {
  if (line === className) return "Class name: says what kind of thing this is.";
  const method = line.match(/^([-+#~]) (\w+)\((.*)\)(?: : (.+))?$/);
  if (method) {
    const [, sign, name, , returns] = method;
    if (name === className) return `Constructor (${VIS[sign]}): creates a new ${className}.`;
    return `Method (${VIS[sign]}): an action.${returns && returns !== "void" ? ` Gives back a ${returns}.` : ""}`;
  }
  const attr = line.match(/^([-+#~]) (\w+) : (.+)$/);
  if (attr) return `Attribute (${VIS[attr[1]]}): a detail. Holds a ${attr[3]}.`;
  return line;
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
      <p className="sc-box-tip" aria-live="polite">
        {picked ? describeLine(picked, name) : "Select a line to identify it."}
      </p>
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
// it, and what it is for in this story. A note under the table can head off a misreading.
function Signs({ scene }) {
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
  const m = code.match(/=\s*(-?[\d.]+)/);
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
        {effect === "blocked" && tried && <span className="sc-item-tried"><s>{tried}</s></span>}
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

function Access({ scene }) {
  const [values, setValues] = useState(scene.start);
  const [result, setResult] = useState(null); // { ok, text, key, code, member }; key replays the animation

  function attempt(tryItem) {
    const member = scene.members.findIndex((m) => memberName(m) === usedName(tryItem.code));
    const base = { code: tryItem.code, member };
    if (!tryItem.allowed) {
      setResult((last) => ({ ...base, ok: false, text: tryItem.why, key: (last?.key ?? 0) + 1, effect: "blocked", tried: triedValue(tryItem.code) }));
      return;
    }
    if (tryItem.field) setValues((v) => ({ ...v, [tryItem.field]: v[tryItem.field] + tryItem.by }));
    const read = tryItem.read ? ` → ${values[tryItem.read].toLocaleString()}` : "";
    setResult((last) => ({
      ...base, ok: true, text: `${tryItem.why}${read}`, key: (last?.key ?? 0) + 1,
      effect: tryItem.field ? "change" : "read", delta: tryItem.by,
    }));
  }

  return (
    <div className={`sc-access ${scene.item ? "has-item" : ""}`}>
      <div className="sc-access-caller">
        <span className="sc-access-who">Called from <code>{scene.caller}</code></span>
        {scene.tries.map((tryItem) => (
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
      <div className={`sc-object is-live ${result ? (result.ok ? "is-ok" : "is-blocked") : ""}`} key={result?.key}>
        <div className="sc-uml-part sc-uml-name"><code><u>{scene.object} : {scene.cls}</u></code></div>
        <div className="sc-uml-part">
          {scene.members.map((m, k) => {
            const hit = result?.member === k;
            return (
              <code key={m} className={`sc-plain sc-access-member ${hit ? `is-target ${result.ok ? "is-ok" : "is-blocked"}` : ""}`}>
                <span className={`sc-vis ${m.startsWith("-") ? "is-private" : "is-public"}`}>{m[0]}</span>
                {memberText(m, values)}
                {hit && (
                  <span className="sc-access-pin">
                    {result.ok ? "✓ used" : "🔒 blocked"} · {m[0]} {SIGN_NAME[m[0]]}
                  </span>
                )}
              </code>
            );
          })}
        </div>
      </div>
      {scene.item && <AccessItem item={scene.item} value={values[scene.item.field]} result={result} />}
      <p className={`sc-log ${result ? (result.ok ? "is-ok" : "is-blocked") : ""}`} aria-live="polite">
        {result ? <><strong>{result.ok ? "Allowed." : "Blocked."}</strong> {result.text}</> : `Run each line from ${scene.callerLabel ?? scene.caller}.`}
      </p>
    </div>
  );
}

/* ---------- diagram: classes and lines; select a line to read it ---------- */
function Diagram({ scene, still }) {
  const [picked, setPicked] = useState(null);
  const pickable = scene.links.length > 0;
  return (
    <div className="sc-diagram">
      <UmlDiagram
        w={scene.w}
        h={scene.h}
        classes={scene.classes}
        links={scene.links}
        animate={!still}
        members
        sx={1.25}
        onPick={pickable ? setPicked : undefined}
        picked={picked}
        title={scene.links.length ? scene.links.map(readLink).join(" ") : `Classes: ${scene.classes.map((c) => c.name).join(", ")}`}
      />
      {(pickable || scene.note) && (
        <p className="sc-box-tip" aria-live="polite">
          {picked !== null ? readLink(scene.links[picked]) : scene.note ?? "Select a line to read it."}
        </p>
      )}
    </div>
  );
}

/* ---------- lifecycle: delete the whole, what happens to the parts? ---------- */
function Lifecycle({ scene }) {
  const [deleted, setDeleted] = useState(false);
  const composition = scene.kind === "composition";
  const wholeName = scene.whole.split(" : ")[0];
  return (
    <div className={`sc-life ${deleted ? "is-deleted" : ""} is-${scene.kind}`}>
      <div className="sc-call-buttons">
        <button type="button" className="sc-run" onClick={() => setDeleted((d) => !d)}>
          <code>{deleted ? "undo" : `delete ${wholeName}`}</code>
        </button>
      </div>
      <div className="sc-life-stage">
        <div className="sc-object sc-life-whole">
          <div className="sc-uml-part sc-uml-name"><code><u>{scene.whole}</u></code></div>
        </div>
        <span className={`sc-life-diamond ${composition ? "is-filled" : ""}`} aria-hidden="true" />
        <ul className="sc-life-parts">
          {scene.parts.map((part, i) => (
            <li key={part} className="sc-object sc-life-part" style={{ "--i": i }}>
              <code><u>{part} : {scene.partClass}</u></code>
            </li>
          ))}
        </ul>
      </div>
      <p className={`sc-log ${deleted ? (composition ? "is-blocked" : "is-ok") : ""}`} aria-live="polite">
        {!deleted
          ? `Delete ${wholeName} and watch its ${scene.partClass} objects.`
          : composition
            ? <><strong>Gone with it.</strong> Every {scene.partClass} was deleted with {wholeName}: composition, a filled diamond.</>
            : <><strong>Still here.</strong> The {scene.partClass} objects live on without {wholeName}: aggregation, a hollow diamond.</>}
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
      <div className={`sc-vm-explain is-${VIS[sign]}`} key={sign}>
        <p className="sc-vm-lead">
          <span className="sc-vm-symbol">{sign}</span>
          <span><strong>{VIS[sign]}</strong>: {kind.who}</span>
        </p>
        <p className="sc-vm-why"><code>{kind.example}</code> {kind.why}</p>
        <p className="sc-vm-use"><span>Use it for</span>{kind.use}</p>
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

const SCENES = { anatomy: Anatomy, vismap: VisMap, skit: Skit, dispatch: Dispatch, diagram: Diagram, lifecycle: Lifecycle, count: Count, crowd: Crowd, form: Form, box: Box, stamp: Stamp, pairs: Pairs, signs: Signs, tag: Tag, call: Call, ctor: Ctor, access: Access };

// still: no animation, the scene as it ends (used by the simple view).
export default function Scene({ scene, still = false }) {
  const View = SCENES[scene.type];
  return View ? <View scene={scene} still={still} /> : null;
}
