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
 *   "wire":    a line is drawn by dragging from one class box onto another (nothing is there first).
 * The examples are made up (never from the check's sets), so the demo shows the move, not an answer.
 * shape (optional): how a UML line is built, as labelled pieces ([[text, what it is], …] per
 * line), shown under the animation with shapeNote above it.
 * It stays open, playing in a loop, until the learner closes it with "Hide"; then it folds into a
 * "Show me how" button, which opens it again. A check (prop id) closed once stays closed for the
 * rest of the visit, not reopened for every set. With reduced motion it shows the end state.
 * Styles: concept_breakdown.css (.go3-demo).
 */
import { useEffect, useId, useRef, useState } from "react";

// The checks whose demo the learner closed in this visit (by the check's id): they stay folded
// into "Show me how" until the page is opened again.
const played = new Set();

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

// Drawing freely: the pointer presses on ClassA and drags onto ClassB; a wire follows it, and
// on the drop it becomes a line. kind: a diamond lands at ClassA, where the drag began; a triangle at ClassB.
function WireDemo({ kind }) {
  const diamond = kind === "aggregation" || kind === "composition" || kind === "mixed";
  const triangle = kind === "inheritance";
  return (
    <svg viewBox="0 0 360 132" className="go3-demo-svg" role="img" aria-label="A pointer drags from ClassA onto ClassB, and a line appears between them.">
      <g className="go3-demo-box">
        <rect x="16" y="48" width="92" height="36" rx="3" />
        <text x="62" y="71">ClassA</text>
      </g>
      <g className="go3-demo-box is-target">
        <rect x="252" y="48" width="92" height="36" rx="3" />
        <text x="298" y="71">ClassB</text>
      </g>
      <line className="go3-demo-wire" x1="108" y1="66" x2="268" y2="66" pathLength="1" />
      <g className="go3-demo-solid">
        <line x1="108" y1="66" x2={triangle ? 238 : 252} y2="66" />
        {triangle && <polygon className="go3-demo-sym is-hollow" points="252,66 238,59 238,73" />}
        {diamond && <polygon className={`go3-demo-sym ${kind === "composition" ? "is-filled" : "is-hollow"}`} points="108,66 120,60 132,66 120,72" />}
      </g>
      <g className="go3-demo-move" style={{ "--x0": "90px", "--y0": "64px", "--x1": "268px", "--y1": "64px" }}><Pointer /></g>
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
        <rect x="102" y="8" width="44" height="24" rx="4" />
        <text x="124" y="24">0..*</text>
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

// The deck as the check draws it: with two piles, one on each side of the card (with three or
// four, the card above a row of piles). The card is dragged into the first pile: the pile's
// "Nothing yet" gives way to the word as a chip, its count goes up, and the next card is dealt.
function DeckDemo({ labels, list }) {
  const pair = labels.length === 2;
  const piles = labels.slice(0, pair ? 2 : 4);
  const first = piles[0].label;
  const word = list ? "a line" : "a word";
  const next = list ? "next line" : "next word";
  // Two piles have no key badge (the arrows were dropped); a row of piles is numbered.
  const keys = pair ? null : piles.map((_, k) => String(k + 1));
  const four = piles.length === 4;

  // Where each pile sits: [x, y, width, height].
  const spots = pair
    ? [[4, 14, 112, 104], [244, 14, 112, 104]]
    : piles.map((_, k) => (four ? [4 + k * 108, 68, 104, 58] : [6 + k * 118, 68, 112, 58]));
  // Four piles need a wider drawing, so their names fit.
  const width = four ? 440 : 360;
  const card = pair ? [122, 18, 116, 96] : [width / 2 - 70, 4, 140, 56];
  const [cx, cy, cw, ch] = card;

  const pile = ({ label, tone }, k) => {
    const [x, y, w, h] = spots[k];
    const head = pair ? 26 : 20;
    return (
      <g key={label} className={`go3-demo-deckpile tone-${tone}`}>
        <rect className="go3-demo-deckpile-body" x={x} y={y} width={w} height={h} rx="7" />
        <path className="go3-demo-deckpile-head" d={`M${x} ${y + head} V${y + 7} Q${x} ${y} ${x + 7} ${y} H${x + w - 7} Q${x + w} ${y} ${x + w} ${y + 7} V${y + head} Z`} />
        {keys && <rect className="go3-demo-deckpile-key" x={x + 6} y={y + head / 2 - 7} width="14" height="14" rx="3" />}
        {keys && <text className="go3-demo-deckpile-keytext" x={x + 13} y={y + head / 2 + 3.5}>{keys[k]}</text>}
        <text className="go3-demo-deckpile-name" x={x + (keys ? 25 : 9)} y={y + head / 2 + 3.5}>{clip(label, four ? 10 : 12)}</text>
        <rect className="go3-demo-deckpile-count" x={x + w - 22} y={y + head / 2 - 7} width="17" height="14" rx="7" />
        {k === 0 ? (
          <>
            <text className="go3-demo-deckpile-n go3-demo-was" x={x + w - 13.5} y={y + head / 2 + 3.5}>0</text>
            <text className="go3-demo-deckpile-n go3-demo-now" x={x + w - 13.5} y={y + head / 2 + 3.5}>1</text>
            <text className="go3-demo-deckpile-empty go3-demo-was" x={x + 8} y={y + head + 16}>Nothing yet</text>
            <g className="go3-demo-landed-chip">
              <rect x={x + 6} y={y + head + 6} width="62" height="17" rx="8.5" />
              <text x={x + 37} y={y + head + 18}>{word}</text>
            </g>
          </>
        ) : (
          <>
            <text className="go3-demo-deckpile-n" x={x + w - 13.5} y={y + head / 2 + 3.5}>0</text>
            <text className="go3-demo-deckpile-empty" x={x + 8} y={y + head + 16}>Nothing yet</text>
          </>
        )}
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${width} 132`} className="go3-demo-svg" style={four ? { width: "min(100%, 440px)" } : undefined} role="img" aria-label={`A pointer drags the card into the ${first} pile: it shows there as a chip, the pile's count goes up, and the next card comes.`}>
      {piles.map(pile)}
      <g className="go3-demo-deckcard">
        <rect x={cx} y={cy} width={cw} height={ch} rx="8" />
        <text className="go3-demo-deckcard-n go3-demo-was" x={cx + cw / 2} y={cy + (pair ? 18 : 13)}>CARD 1 OF 8</text>
        <text className="go3-demo-deckcard-n go3-demo-now" x={cx + cw / 2} y={cy + (pair ? 18 : 13)}>CARD 2 OF 8</text>
        <text className="go3-demo-deckcard-word go3-demo-was" x={cx + cw / 2} y={cy + (pair ? 50 : 34)}>{word}</text>
        <text className="go3-demo-deckcard-word go3-demo-now" x={cx + cw / 2} y={cy + (pair ? 50 : 34)}>{next}</text>
        <text className="go3-demo-deckcard-hint" x={cx + cw / 2} y={cy + ch - (pair ? 12 : 8)}>{pair ? "Drag or flick it" : `Drag it · keys 1–${piles.length}`}</text>
      </g>
      {/* The card being carried, as a small copy of it */}
      <Carry from={[cx + cw / 2 - 40, cy + (pair ? 34 : 18)]} to={[spots[0][0] + 6, spots[0][1] + (pair ? 30 : 24)]} hand={[52, 18]}>
        <g className="go3-demo-deckcard is-moving">
          <rect x="0" y="0" width="80" height="26" rx="6" />
          <text className="go3-demo-deckcard-word is-small" x="40" y="17">{word}</text>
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
  preview: "drag each line into the right part of the class box, or onto the box under it when the class doesn\u2019t need it. Then, in front of each attribute and method, click its visibility: + public, - private or # protected.",
  type: "click a box and type your fix. Leave the boxes that are already right as they are.",
  sign: "click a sign to flip it between + (public) and - (private).",
  wire: "drag from one class onto another to draw a line between them. Draw a line only where the story links two classes. Select a line, then its ×, to remove it.",
  wireKinds: "pick a kind of line, then drag from one class onto another. A diamond goes at the class you start from: drag from the whole to the part. Select a line to flip it (⇄) or remove it (×).",
  wireMixed: "pick a kind of line, then drag from one class onto another. A diamond goes where you start: drag from the whole onto the part. A triangle goes where you drop: drag from the child onto the parent. Select a line to flip it (⇄) or remove it (×).",
  wireInherit: "pick a kind of line, then drag from one class onto another. For inheritance, drag from the child onto the parent: the triangle goes at the parent. Select a line to flip it (⇄) or remove it (×).",
};

export default function DragDemo({ id = null, variant = "kind", kind = "association", labels = [], list = false, code = false, blank = false, shape = null, shapeNote = "" }) {
  const [hidden, setHidden] = useState(() => id !== null && played.has(id));
  // It waits, paused at its start, until it is on screen: scrolled down to, or brought there by
  // "Check yourself". Then it plays from the start.
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined");
  const figureRef = useRef(null);
  useEffect(() => {
    const el = figureRef.current;
    if (hidden || seen || !el) return undefined;
    const watch = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
    }, { threshold: 0.6 });
    watch.observe(el);
    return () => watch.disconnect();
  }, [hidden, seen]);
  const typeCaption = code ? "click a box and type the UML line the box asks for. Leave the lines that are already right as they are."
    : blank ? "every box starts empty. Click one and type a name for the class it describes." : CAPTIONS.type;
  const wireCaption = kind === "mixed" ? CAPTIONS.wireMixed : kind === "inheritance" ? CAPTIONS.wireInherit : kind === "aggregation" || kind === "composition" ? CAPTIONS.wireKinds : CAPTIONS.wire;
  const caption = variant === "type" ? typeCaption : variant === "wire" ? wireCaption : CAPTIONS[variant] ?? CAPTIONS.kind;
  // Only the learner closes it.
  const fold = () => {
    if (id !== null) played.add(id);
    setHidden(true);
  };
  if (hidden) {
    return (
      <button type="button" className="go3-demo-show" onClick={() => { setHidden(false); setSeen(true); }}>
        ▶ Show me how
      </button>
    );
  }
  const names = labels.length ? labels : [{ label: "First pile", tone: "class" }, { label: "Second pile", tone: "not" }];
  return (
    <figure
      ref={figureRef}
      className={`go3-demo is-${variant} ${seen ? "" : "is-waiting"}`}
    >
      {variant === "mult" && <MultDemo />}
      {variant === "kind" && <KindDemo kind={kind} />}
      {variant === "deck" && <DeckDemo labels={names} list={list} />}
      {variant === "bins" && <BinsDemo labels={names} />}
      {variant === "preview" && <PreviewDemo />}
      {variant === "type" && <TypeDemo code={code} method={Boolean(shape) && shape.length === 1 && shape[0].some(([text]) => text === "(")} />}
      {variant === "sign" && <SignDemo />}
      {variant === "wire" && <WireDemo kind={kind} />}
      <figcaption>
        <span><strong>How it works:</strong> {caption}</span>
        <button type="button" className="go3-demo-hide" onClick={fold} aria-label="Hide the example">
          ✕ Hide
        </button>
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
    </figure>
  );
}
