/*
 * ConceptScenes.jsx: the animated scenes of the GO1 lessons (see questionBank/go1Stories.js).
 * Purpose: shows each idea as a small moving scenario instead of a paragraph.
 * What it does: <Scene scene={...} /> draws one scene. The parent remounts it (key) to replay
 * the animation. call, ctor and access are interactive: the learner presses buttons and
 * watches the objects change. diagram, lifecycle and count are the GO3 (relationships) scenes;
 * dispatch is GO4 (polymorphism): one call, answered differently by each subclass.
 */
import { useEffect, useState } from "react";
import UmlDiagram from "./UmlDiagram";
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

/* ---------- crowd: many of one kind ---------- */
// A few named ones, then a field of many more, while the counter climbs to the total.
const CROWD_TINTS = 5;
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
            <span className={`sc-card-face ${book ? "is-book" : ""}`} aria-hidden="true">{initials(name)}</span>
            <span className="sc-card-name">{name}</span>
            <span className="sc-card-kind">{scene.kind}</span>
          </li>
        ))}
        <li className="sc-card sc-card--more sc-pop" style={delayStyle(0.2 + scene.names.length * 0.08)}>
          <span className="sc-card-more">+{more.toLocaleString()}</span>
          <span className="sc-card-kind">more</span>
        </li>
      </ul>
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
  const { name, attrs = [], methods = [], focus } = scene;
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
      onClick={() => setPicked(text)}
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
          <div key={object.title} className="sc-object sc-stamp-in" style={delayStyle(0.8 + i * 0.5)}>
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
  const [flash, setFlash] = useState(null); // "objectId:field:press number", replays the flash
  const [log, setLog] = useState("");

  function run(c) {
    setObjects((list) => list.map((o) => (o.id === c.object
      ? { ...o, values: { ...o.values, [c.field]: o.values[c.field] + c.by } }
      : o)));
    setFlash((last) => `${c.object}:${c.field}:${Number(last?.split(":")[2] ?? 0) + 1}`);
    setLog(`${c.object}.${c.call}: only ${c.object} changed.`);
  }

  return (
    <div className="sc-call">
      <div className="sc-call-buttons">
        {scene.calls.map((c) => (
          <button key={`${c.object}.${c.call}`} type="button" className="sc-run" onClick={() => run(c)}>
            <code>{c.object}.{c.call}</code>
          </button>
        ))}
      </div>
      <div className="sc-objects">
        {objects.map((o) => (
          <div key={o.id} className={`sc-object is-live ${flash?.startsWith(`${o.id}:`) ? "is-hit" : ""}`}>
            <div className="sc-uml-part sc-uml-name">
              <code><u>{o.id}</u></code>
            </div>
            <div className="sc-uml-part">
              {Object.entries(o.values).map(([k, v]) => (
                <code
                  key={flash?.startsWith(`${o.id}:${k}:`) ? flash : k}
                  className={`sc-plain ${flash?.startsWith(`${o.id}:${k}:`) ? "sc-changed" : ""}`}
                >
                  {k} = {typeof v === "number" ? v.toLocaleString() : v}
                </code>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="sc-log" aria-live="polite">{log || "Run a method to see what changes."}</p>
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
          <div key={values[0]} className="sc-object sc-stamp-in">
            <div className="sc-uml-part sc-uml-name"><code><u>{values[0].toLowerCase()} : {scene.name}</u></code></div>
            <div className="sc-uml-part">
              {scene.fields.map((field, i) => <code key={field} className="sc-plain">{field} = "{values[i]}"</code>)}
            </div>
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

function Access({ scene }) {
  const [values, setValues] = useState(scene.start);
  const [result, setResult] = useState(null); // { ok, text, key }; key replays the animation

  function attempt(tryItem) {
    if (!tryItem.allowed) {
      setResult((last) => ({ ok: false, text: tryItem.why, key: (last?.key ?? 0) + 1 }));
      return;
    }
    if (tryItem.field) setValues((v) => ({ ...v, [tryItem.field]: v[tryItem.field] + tryItem.by }));
    const read = tryItem.read ? ` → ${values[tryItem.read].toLocaleString()}` : "";
    setResult((last) => ({ ok: true, text: `${tryItem.why}${read}`, key: (last?.key ?? 0) + 1 }));
  }

  return (
    <div className="sc-access">
      <div className="sc-access-caller">
        <span className="sc-access-who">Called from <code>{scene.caller}</code></span>
        {scene.tries.map((tryItem) => (
          <button key={tryItem.code} type="button" className="sc-run" onClick={() => attempt(tryItem)}>
            <code>{tryItem.code}</code>
          </button>
        ))}
      </div>
      <div className={`sc-object is-live ${result ? (result.ok ? "is-ok" : "is-blocked") : ""}`} key={result?.key}>
        <div className="sc-uml-part sc-uml-name"><code><u>{scene.object} : {scene.cls}</u></code></div>
        <div className="sc-uml-part">
          {scene.members.map((m) => (
            <code key={m} className="sc-plain">
              <span className={`sc-vis ${m.startsWith("-") ? "is-private" : "is-public"}`}>{m[0]}</span>
              {memberText(m, values)}
            </code>
          ))}
        </div>
      </div>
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

const SCENES = { dispatch: Dispatch, diagram: Diagram, lifecycle: Lifecycle, count: Count, crowd: Crowd, form: Form, box: Box, stamp: Stamp, pairs: Pairs, tag: Tag, call: Call, ctor: Ctor, access: Access };

// still: no animation, the scene as it ends (used by the simple view).
export default function Scene({ scene, still = false }) {
  const View = SCENES[scene.type];
  return View ? <View scene={scene} still={still} /> : null;
}
