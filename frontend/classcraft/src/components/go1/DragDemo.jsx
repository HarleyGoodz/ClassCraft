/*
 * DragDemo.jsx: a short animation ("Show me how") of how a check is answered.
 * Purpose: learners see the move once before they try it: a pointer picks up a piece and drops
 * it (or clicks and types), and the check changes.
 * What it does, by variant:
 *   "kind":    a line kind (prop kind: the check's own) is dragged from the tray onto the dashed
 *              connection between two classes, and that line appears there.
 *   "mult":    a number is dragged into the empty box at one end of a line; it lands in the box.
 *   "deck":    a card is dragged into a pile (prop labels: the piles, [{ label, tone }]; list: lines, not words).
 *   "bins":    a line is dragged from the list onto a label (labels: as for "deck").
 *   "preview": a line is dragged into the class box's Attributes part, then its ? is clicked and
 *              becomes a sign.
 *   "type":    a box is clicked and a new name (or with code, a UML line) is typed in.
 *   "sign":    a member's + sign is clicked and flips to -.
 * The examples are made up (never from the check's sets), so the demo shows the move, not an answer.
 * shape (optional): how a UML line is built, as labelled pieces ([[text, what it is], …] per
 * line), shown under the animation with shapeNote above it.
 * It stays up as long as it takes to read (its caption and shape, at least one loop), and
 * while the pointer is over it; then it fades out and folds into a "Show me how" button, which
 * plays it again. "Hide" folds it at once, and that choice is kept between visits. With reduced motion
 * it shows the end state.
 * Styles: concept_breakdown.css (.go3-demo).
 */
import { useEffect, useId, useState } from "react";

const KEY = "go3-demo-hidden";
const LOOP_MS = 3200; // one loop of the animation (concept_breakdown.css)
const FADE_MS = 400;
const MS_PER_WORD = 280; // reading time per word of the caption
const MS_PER_PIECE = 450; // reading time per labelled piece of a shape

function Pointer() {
  return <path className="go3-demo-hand" d="M0 0 L0 16 L4 12 L7 19 L10 18 L7 11 L12 11 Z" />;
}

// A piece carried from (x0, y0) to (x1, y1), with the pointer on it.
function Carry({ from, to, children, hand = [0, 0] }) {
  const style = { "--x0": `${from[0]}px`, "--y0": `${from[1]}px`, "--x1": `${to[0]}px`, "--y1": `${to[1]}px` };
  return (
    <g className="go3-demo-move" style={style}>
      {children}
      <g transform={`translate(${hand[0]} ${hand[1]})`}><Pointer /></g>
    </g>
  );
}

// The pointer alone, moving to (x, y) and clicking there.
function Click({ from, at }) {
  const style = { "--x0": `${from[0]}px`, "--y0": `${from[1]}px`, "--x1": `${at[0]}px`, "--y1": `${at[1]}px` };
  return (
    <>
      <circle className="go3-demo-click" cx={at[0]} cy={at[1]} r="9" />
      <g className="go3-demo-move is-click" style={style}><Pointer /></g>
    </>
  );
}

// Short enough to fit a pile or label in the drawing.
const clip = (text, n) => (text.length > n ? `${text.slice(0, n - 1)}…` : text);

// Each kind, on two made-up classes (so it never gives away a story's answer), and where its symbol goes: at the right box (the parent) or
// at the left one (the whole).
const KINDS = {
  association: { label: "Association", a: "ClassA", b: "ClassB" },
  inheritance: { label: "Inheritance", a: "ClassA", b: "ClassB", symbol: "triangle" },
  aggregation: { label: "Aggregation", a: "ClassA", b: "ClassB", symbol: "hollow" },
  composition: { label: "Composition", a: "ClassA", b: "ClassB", symbol: "filled" },
};

function Symbol({ shape }) {
  if (shape === "triangle") return <polygon className="go3-demo-sym is-hollow" points="252,96 238,89 238,103" />;
  if (shape) return <polygon className={`go3-demo-sym ${shape === "filled" ? "is-filled" : "is-hollow"}`} points="108,96 120,90 132,96 120,102" />;
  return null;
}

function KindDemo({ kind }) {
  const k = KINDS[kind] ?? KINDS.association;
  return (
    <svg viewBox="0 0 360 132" className="go3-demo-svg" role="img" aria-label={`A pointer drags ${k.label} from the tray onto the dashed line between ${k.a} and ${k.b}, and that line appears.`}>
      <g className="go3-demo-tray is-start">
        <rect x="12" y="8" width="118" height="26" rx="4" />
        <line x1="22" y1="21" x2="48" y2="21" />
        <text x="56" y="25">{k.label}</text>
      </g>
      <g className="go3-demo-box">
        <rect x="16" y="78" width="92" height="36" rx="3" />
        <text x="62" y="101">{k.a}</text>
      </g>
      <g className="go3-demo-box">
        <rect x="252" y="78" width="92" height="36" rx="3" />
        <text x="298" y="101">{k.b}</text>
      </g>
      <line className="go3-demo-ghost" x1="108" y1="96" x2="252" y2="96" />
      <g className="go3-demo-solid">
        <line x1="108" y1="96" x2="252" y2="96" />
        <Symbol shape={k.symbol} />
      </g>
      <circle className="go3-demo-badge" cx="180" cy="96" r="9" />
      <text className="go3-demo-badge-n" x="180" y="100">1</text>
      <Carry from={[16, 12]} to={[125, 87]} hand={[52, 12]}>
        <g className="go3-demo-piece is-start">
          <rect x="-4" y="-4" width="118" height="26" rx="4" />
          <line x1="6" y1="9" x2="32" y2="9" />
          <text x="40" y="13">{k.label}</text>
        </g>
      </Carry>
    </svg>
  );
}

// The number box sits on the diagram, at ClassB's end of the line, like in the check.
function MultDemo() {
  return (
    <svg viewBox="0 0 360 132" className="go3-demo-svg" role="img" aria-label="A pointer drags the number 1..* into the empty box at ClassB's end of the line, and it lands in the box.">
      <g className="go3-demo-tray">
        <rect x="12" y="8" width="34" height="24" rx="4" />
        <text x="29" y="24">1</text>
        <rect x="52" y="8" width="44" height="24" rx="4" />
        <text x="74" y="24">1..*</text>
        <rect x="102" y="8" width="34" height="24" rx="4" />
        <text x="119" y="24">*</text>
      </g>
      <g className="go3-demo-box">
        <rect x="16" y="82" width="92" height="36" rx="3" />
        <text x="62" y="105">ClassA</text>
      </g>
      <g className="go3-demo-box">
        <rect x="252" y="82" width="92" height="36" rx="3" />
        <text x="298" y="105">ClassB</text>
      </g>
      <line className="go3-demo-line" x1="108" y1="100" x2="252" y2="100" />
      <g className="go3-demo-slot">
        <rect className="go3-demo-ghost-box" x="188" y="56" width="50" height="24" rx="3" />
        <text className="go3-demo-slot-hint" x="213" y="72">drop</text>
      </g>
      <g className="go3-demo-solid-box">
        <rect x="188" y="56" width="50" height="24" rx="3" />
        <text x="208" y="72">1..*</text>
        <circle cx="238" cy="68" r="7" />
        <text className="go3-demo-x" x="238" y="71.5">×</text>
      </g>
      <Carry from={[56, 12]} to={[192, 60]} hand={[22, 10]}>
        <g className="go3-demo-piece">
          <rect x="-4" y="-4" width="44" height="24" rx="4" />
          <text x="18" y="12">1..*</text>
        </g>
      </Carry>
    </svg>
  );
}

// A card dealt in the middle, dragged into the first pile; its count goes up.
function DeckDemo({ labels, list }) {
  const piles = labels.slice(0, 3);
  const first = piles[0].label;
  const w = piles.length === 3 ? 108 : 160;
  const gap = piles.length === 3 ? 6 : 16;
  const x0 = (360 - (piles.length * w + (piles.length - 1) * gap)) / 2;
  const card = list ? "a line" : "a word";
  return (
    <svg viewBox="0 0 360 132" className="go3-demo-svg" role="img" aria-label={`A pointer drags the card into the ${first} pile, and the pile's count goes up.`}>
      <g className="go3-demo-card is-start">
        <rect x="130" y="8" width="100" height="36" rx="5" />
        <text x="180" y="31">{card}</text>
      </g>
      {piles.map(({ label, tone }, k) => {
        const x = x0 + k * (w + gap);
        return (
          <g key={label} className={`go3-demo-pile tone-${tone}`}>
            <rect x={x} y="70" width={w} height="52" rx="5" />
            <rect className="go3-demo-pile-head" x={x} y="70" width={w} height="20" rx="5" />
            <text className="go3-demo-pile-name" x={x + 8} y="84">{clip(label, piles.length === 3 ? 14 : 22)}</text>
            {k === 0 ? (
              <>
                <text className="go3-demo-count go3-demo-was" x={x + w - 12} y="84">0</text>
                <text className="go3-demo-count go3-demo-now" x={x + w - 12} y="84">1</text>
                <text className="go3-demo-landed" x={x + w / 2} y="110">{card}</text>
              </>
            ) : <text className="go3-demo-count" x={x + w - 12} y="84">0</text>}
          </g>
        );
      })}
      <Carry from={[130, 8]} to={[x0 + w / 2 - 50, 92]} hand={[56, 22]}>
        <g className="go3-demo-card is-moving">
          <rect x="0" y="0" width="100" height="36" rx="5" />
          <text x="50" y="23">{card}</text>
        </g>
      </Carry>
    </svg>
  );
}

// A line from the list, dragged onto a label on the right.
function BinsDemo({ labels }) {
  const names = labels.slice(0, 2);
  const first = names[0].label;
  return (
    <svg viewBox="0 0 360 132" className="go3-demo-svg" role="img" aria-label={`A pointer drags a line from the list onto the ${first} label, and it lands there.`}>
      <g className="go3-demo-row is-start">
        <rect x="12" y="14" width="150" height="26" rx="3" />
        <text x="22" y="31">a line</text>
      </g>
      <g className="go3-demo-row">
        <rect x="12" y="48" width="150" height="26" rx="3" />
        <text x="22" y="65">another line</text>
      </g>
      {names.map(({ label, tone }, k) => (
        <g key={label} className={`go3-demo-label tone-${tone}`}>
          <rect x="196" y={10 + k * 60} width="152" height="52" rx="3" />
          <text className="go3-demo-pile-name" x="206" y={26 + k * 60}>{clip(label.toUpperCase(), 20)}</text>
        </g>
      ))}
      <g className="go3-demo-landed-row">
        <rect x="204" y="32" width="136" height="22" rx="3" />
        <text x="212" y="47">a line</text>
      </g>
      <Carry from={[12, 14]} to={[200, 30]} hand={[60, 12]}>
        <g className="go3-demo-row is-moving">
          <rect x="0" y="0" width="150" height="26" rx="3" />
          <text x="10" y="17">a line</text>
        </g>
      </Carry>
    </svg>
  );
}

// A line from the list, dragged into the class box (or onto "Doesn't belong").
function PreviewDemo() {
  return (
    <svg viewBox="0 0 360 132" className="go3-demo-svg" role="img" aria-label="A pointer drags a line into the Attributes part of the class box, then picks the minus sign from the three visibility buttons in front of it.">
      <g className="go3-demo-row is-start">
        <rect x="12" y="20" width="140" height="26" rx="3" />
        <text x="22" y="37">a line</text>
      </g>
      <g className="go3-demo-row">
        <rect x="12" y="54" width="140" height="26" rx="3" />
        <text x="22" y="71">another line</text>
      </g>
      <g className="go3-demo-classbox">
        <rect x="196" y="8" width="152" height="116" rx="2" />
        <line x1="196" y1="34" x2="348" y2="34" />
        <line x1="196" y1="80" x2="348" y2="80" />
        <text x="272" y="25">Class name</text>
        <text className="go3-demo-part go3-demo-was" x="272" y="61">Attributes</text>
        <text x="272" y="106">Methods</text>
      </g>
      <g className="go3-demo-landed-row">
        <rect x="252" y="46" width="90" height="22" rx="3" />
        <text x="260" y="61">a line</text>
        <g className="go3-demo-vis is-ask">
          <rect x="200" y="46" width="50" height="22" rx="4" />
        </g>
        <g className="go3-demo-vis-keys">
          <text x="209" y="61.5">+</text>
          <text x="225" y="61.5">-</text>
          <text x="241" y="61.5">#</text>
        </g>
        <g className="go3-demo-vis is-set">
          <rect x="218" y="48" width="14" height="18" rx="3" />
          <text x="225" y="61.5">-</text>
        </g>
      </g>
      <circle className="go3-demo-click is-second" cx="225" cy="57" r="9" />
      <g className="go3-demo-move is-second" style={{ "--x0": "282px", "--y0": "60px", "--x1": "233px", "--y1": "65px" }}><Pointer /></g>
      <Carry from={[12, 20]} to={[250, 44]} hand={[34, 12]}>
        <g className="go3-demo-row is-moving">
          <rect x="0" y="0" width="92" height="26" rx="3" />
          <text x="10" y="17">a line</text>
        </g>
      </Carry>
    </svg>
  );
}

// A box clicked, its old text cleared, and new text typed in, a letter at a time.
// method: the check is about method lines, so the example is one (made up, like the rest).
function TypeDemo({ code, method = false }) {
  const clipId = `go3-demo-type-${useId().replace(/:/g, "")}`;
  const before = code ? "" : "my_thing";
  const after = code ? (method ? "+ run() : void" : "- qty : int") : "MyThing";
  return (
    <svg viewBox="60 26 290 70" className="go3-demo-svg" role="img" aria-label={`A pointer clicks the box and types ${after}.`}>
      <defs>
        <clipPath id={clipId}>
          <rect className="go3-demo-typeclip" x="96" y="44" width="170" height="30" />
        </clipPath>
      </defs>
      <g className="go3-demo-field">
        <rect x="80" y="40" width="200" height="38" rx="4" />
        {before && <text className="go3-demo-was" x="96" y="64">{before}</text>}
        {!before && <text className="go3-demo-hint go3-demo-was" x="96" y="64">type here</text>}
        <text className="go3-demo-typed" x="96" y="64" clipPath={`url(#${clipId})`}>{after}</text>
        <line className="go3-demo-caret" x1="97" y1="50" x2="97" y2="68" />
      </g>
      <Click from={[320, 92]} at={[244, 62]} />
    </svg>
  );
}

// A member's sign clicked: + public flips to - private.
function SignDemo() {
  return (
    <svg viewBox="0 0 360 132" className="go3-demo-svg" role="img" aria-label="A pointer clicks the + sign of a member, and it flips to -.">
      <g className="go3-demo-classbox">
        <rect x="60" y="14" width="240" height="104" rx="3" />
        <line x1="60" y1="42" x2="300" y2="42" />
        <text x="180" y="33">AClass</text>
      </g>
      <g className="go3-demo-pill is-public go3-demo-was">
        <rect x="74" y="56" width="62" height="22" rx="11" />
        <text x="105" y="71">+ public</text>
      </g>
      <g className="go3-demo-pill is-private go3-demo-now">
        <rect x="74" y="56" width="62" height="22" rx="11" />
        <text x="105" y="71">- private</text>
      </g>
      <text className="go3-demo-member" x="148" y="71">member : Type</text>
      <g className="go3-demo-pill is-public">
        <rect x="74" y="88" width="62" height="22" rx="11" />
        <text x="105" y="103">+ public</text>
      </g>
      <text className="go3-demo-member" x="148" y="103">other : Type</text>
      <Click from={[320, 124]} at={[92, 67]} />
    </svg>
  );
}

const CAPTIONS = {
  kind: "drag a line from the tray onto a dashed connection. It turns into that kind of line. Select a line to flip it (⇄) or remove it (×).",
  mult: "drag a number into the empty box at the end of a line, next to the class it counts. Clear a box with its ×.",
  deck: "drag the card into the pile it belongs to. Select it again later to move it.",
  bins: "drag each line onto its label. Or select a line, then its label.",
  preview: "drag each line into the right part of the class box, or onto \u201cDoesn\u2019t belong\u201d. Then, in front of each attribute and method, click its visibility: + public, - private or # protected.",
  type: "click a box and type your fix. Leave the boxes that are already right as they are.",
  sign: "click a sign to flip it between + (public) and - (private).",
};

export default function DragDemo({ variant = "kind", kind = "association", labels = [], list = false, code = false, shape = null, shapeNote = "" }) {
  const [hidden, setHidden] = useState(() => typeof window !== "undefined" && window.localStorage?.getItem(KEY) === "1");
  const [fading, setFading] = useState(false);
  const [held, setHeld] = useState(false); // the pointer is over it: keep it up
  const typeCaption = code ? "click a box and type the UML line the box asks for. Leave the lines that are already right as they are." : CAPTIONS.type;
  const caption = variant === "type" ? typeCaption : CAPTIONS[variant] ?? CAPTIONS.kind;
  // How long it stays up: time to read it, rounded up to whole loops of the animation.
  const words = `${caption} ${shapeNote}`.split(/\s+/).length;
  const pieces = (shape ?? []).flat().filter(([, label]) => label).length;
  const showMs = Math.ceil(Math.max(LOOP_MS, words * MS_PER_WORD + pieces * MS_PER_PIECE) / LOOP_MS) * LOOP_MS;
  const toggle = (next) => {
    setHidden(next);
    setFading(false);
    window.localStorage?.setItem(KEY, next ? "1" : "0");
  };
  // Once read: fade out, then fold away (for this visit only). Hovering holds it; leaving
  // starts the time again.
  useEffect(() => {
    if (hidden || held) return undefined;
    const fade = window.setTimeout(() => setFading(true), showMs);
    const fold = window.setTimeout(() => { setHidden(true); setFading(false); }, showMs + FADE_MS);
    return () => { window.clearTimeout(fade); window.clearTimeout(fold); };
  }, [hidden, held, showMs]);
  if (hidden) {
    return (
      <button type="button" className="go3-demo-show" onClick={() => { setHidden(false); setFading(false); }}>
        ▶ Show me how
      </button>
    );
  }
  const names = labels.length ? labels : [{ label: "First pile", tone: "class" }, { label: "Second pile", tone: "not" }];
  return (
    <figure
      className={`go3-demo is-${variant} ${fading && !held ? "is-fading" : ""}`}
      onPointerEnter={() => { setHeld(true); setFading(false); }}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {variant === "mult" && <MultDemo />}
      {variant === "kind" && <KindDemo kind={kind} />}
      {variant === "deck" && <DeckDemo labels={names} list={list} />}
      {variant === "bins" && <BinsDemo labels={names} />}
      {variant === "preview" && <PreviewDemo />}
      {variant === "type" && <TypeDemo code={code} method={Boolean(shape) && shape.length === 1 && shape[0].some(([text]) => text === "(")} />}
      {variant === "sign" && <SignDemo />}
      <figcaption>
        <strong>How it works:</strong> {caption}
      </figcaption>
      {shape && (
        <div className="go3-demo-shape">
          {shapeNote && <p>{shapeNote}</p>}
          <div className="go1-shape" aria-label="How a line is built">
            {shape.map((line, k) => (
              <div key={k} className="go1-shape-line">
                {line.map(([text, label], j) => (
                  <span key={j} className={`go1-shape-part ${label ? "" : "is-mark"}`}>
                    <code>{text}</code>
                    {label && <small>{label}</small>}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      <button type="button" className="go3-demo-hide" onClick={() => toggle(true)} aria-label="Hide the example">
        ✕ Hide
      </button>
    </figure>
  );
}
