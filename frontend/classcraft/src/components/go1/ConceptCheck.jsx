/*
 * ConceptCheck.jsx: the "Check yourself" activity of one GO1 concept.
 * Purpose: learners apply the concept with their hands, not through a multiple-choice quiz.
 * What it does:
 *   - sort:   choose a label (e.g. "Class" / "Not a class"), then select each highlighted word
 *             of a paragraph, or each line of a list (layout "list").
 *   - rename: fix names or UML lines by typing; good ones are left alone. With match "code"
 *             spaces don't matter ("+ getName() : String" = "+getName():String"); with
 *             layout "wide" each box is a full-width row (for whole lines of code).
 *   - preview (sort): drag and drop instead of labels. The lines start in a tray and are
 *             dragged into a class box's compartments or onto "Doesn't belong" (BuildBoard.jsx).
 *   - board "bins" (sort): drag and drop too, onto one bin per label beside the tray (Visibility).
 *   - link:   draw.io style. The set's classes are UML boxes on a canvas with a numbered,
 *             dashed line for each pair. Drag a kind from the tray onto it, or select it; the panel sets which end
 *             gets the diamond or triangle, and the multiplicity at both ends (check.mult). The
 *             canvas draws the answers live (Relationships and Multiplicity, see linkCheck.js).
 *             A kind is dragged from the tray above the diagram onto any line; dropped near one class,
 *             its diamond or triangle goes at that class.
 * "Check" grades everything at once and saves it as one attempt (onChecked). Right answers
 * lock. Wrong ones show a short hint, not the answer, and stay changeable, so the learner fixes
 * them and checks again. Selecting a graded item shows why. "Try a different set" brings new
 * items for the same concept, so passing comes from understanding, not memory.
 * Harder sets: three standard sets in a row right on their first check (streak, from the saved
 * attempts) unlock the concept's hardSets. A Standard / Harder switch then picks the level.
 */
import { useRef, useState } from "react";
import LessonFeedback from "../LessonFeedback";
import PipOwlIcon from "../pip/PipOwlIcon";
import { HARD_UNLOCK_STREAK, checkItems, setBins } from "../../questionBank/go1Concepts";
import UmlDiagram from "./UmlDiagram";
import BuildBoard from "./BuildBoard";
import SortDeck from "./SortDeck";
import { dropAt, swallowNextClick, trackDrag } from "./dragDrop";
import {
  DIRECTIONAL, LINK_LABEL, asksMult, defaultEnd, encodeLink, linkAnswered, linkResult, pairLink, parseLink, readLink,
} from "../../questionBank/linkCheck";

// Rename starts from the names as given; link from the given line (if any); sort starts empty.
function startAnswers(check, set) {
  if (check.type === "rename") return Object.fromEntries(set.boxes.map((box, i) => [i, box.given]));
  const fixedType = check.type === "link" ? linkFixedType(check, set) : null;
  if (fixedType) {
    return Object.fromEntries(set.pairs.map((_, i) => [i, encodeLink({ type: fixedType })]));
  }
  return {};
}

// A set may change the line kinds it offers (harder sets add "No line" as a distractor), or
// lift the check's given line (fixedType: null).
const linkTypes = (check, set) => set.types ?? check.types;
const linkFixedType = (check, set) => (set.fixedType !== undefined ? set.fixedType : check.fixedType);

// The canvas / panel split (side by side), in % of the editor's width, kept between visits.
const SPLIT_KEY = "go3-split";
const SPLIT_MIN = 35;
const SPLIT_MAX = 75;
const readSplit = () => {
  const saved = Number(typeof window !== "undefined" ? window.localStorage?.getItem(SPLIT_KEY) : NaN);
  return saved >= SPLIT_MIN && saved <= SPLIT_MAX ? saved : 64;
};

// What each kind of line means, in a few words (on the tray pieces and in the panel).
const KIND_HELP = {
  association: "works with",
  aggregation: "part of, lives on",
  composition: "part of, deleted with it",
  inheritance: "is a kind of",
  none: "not connected",
};

// A small picture of one line type, with its symbol at the chosen end. len: the width drawn
// (a long line in the pair row, a short one on the buttons).
function LineGlyph({ type, end, len = 120 }) {
  const y = 10;
  const atLeft = end === "a";
  const L = len - 3;
  let symbol = null;
  let x1 = 3;
  let x2 = L;
  if (type === "inheritance") {
    symbol = atLeft
      ? <polygon points={`3,${y} 15,${y - 6} 15,${y + 6}`} />
      : <polygon points={`${L},${y} ${L - 12},${y - 6} ${L - 12},${y + 6}`} />;
    if (atLeft) x1 = 15; else x2 = L - 12;
  } else if (type === "aggregation" || type === "composition") {
    symbol = atLeft
      ? <polygon points={`3,${y} 10,${y - 5} 17,${y} 10,${y + 5}`} />
      : <polygon points={`${L},${y} ${L - 7},${y - 5} ${L - 14},${y} ${L - 7},${y + 5}`} />;
    if (atLeft) x1 = 17; else x2 = L - 14;
  }
  const mid = len / 2;
  return (
    <svg className={`go3-glyph is-${type || "empty"}`} viewBox={`0 0 ${len} 20`} aria-hidden="true">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      {symbol}
      {type === "none" && <path d={`M${mid - 5} 5 L${mid + 5} 15 M${mid + 5} 5 L${mid - 5} 15`} />}
    </svg>
  );
}

// The common multiplicities, offered as chips to click or drag (any other range is typed).
const MULT_CHIPS = [["1", "exactly one"], ["0..1", "zero or one"], ["*", "any number"], ["1..*", "at least one"]];

// A multiplicity in words ("exactly one", "2 to 4"), or null when it isn't one.
function multWords(raw) {
  const v = String(raw ?? "").trim().replace(/\s+/g, "");
  if (v === "1") return "exactly one";
  if (v === "0..1") return "zero or one";
  if (v === "*" || v === "0..*") return "any number of";
  if (v === "1..*") return "at least one";
  if (/^\d+$/.test(v)) return `exactly ${v}`;
  let m = v.match(/^(\d+)\.\.\*$/);
  if (m) return `${m[1]} or more`;
  m = v.match(/^(\d+)\.\.(\d+)$/);
  if (m && Number(m[1]) < Number(m[2])) return `${m[1]} to ${m[2]}`;
  return null;
}

// Polymorphism (rename, editor "override"): the subclass a box belongs to and the parent's line
// it overrides, read from its context ("Circle overrides Shape's + area() : double", or
// "A new method only Circle has." for a method of the subclass's own).
function overrideInfo(box) {
  const own = box.context.match(/only (\w+) has/);
  const child = own ? own[1] : box.context.match(/^(\w+)/)?.[1] ?? "";
  const parentLine = own ? null : box.context.match(/overrides (?:\w+'s )?([+\-#~] .+)$/)?.[1] ?? null;
  return { child, parentLine };
}

// One method line in parts: sign, name, input types, return type (null when it can't be read).
function methodParts(line) {
  const m = String(line ?? "").trim().match(/^([+\-#~])?\s*(\w+)\s*\(([^)]*)\)\s*(?::\s*(\w+))?\s*$/);
  if (!m) return null;
  const types = m[3].split(",").map((p) => p.split(":")[1]?.trim() ?? p.trim()).filter(Boolean).join(",");
  return { sign: m[1] ?? "", name: m[2], types, ret: m[4] ?? "" };
}

// How a subclass's line compares with the parent's, part by part.
function overrideRules(line, parentLine) {
  const mine = methodParts(line);
  const theirs = methodParts(parentLine);
  const same = (key) => Boolean(mine && theirs && mine[key] === theirs[key]);
  return [
    { id: "sign", label: "Same sign", ok: same("sign") },
    { id: "name", label: "Same name", ok: same("name") },
    { id: "types", label: "Same input types", ok: same("types") },
    { id: "ret", label: "Same return type", ok: same("ret") },
  ];
}

// The rule lights under a box (class-name rules, override parts).
const RuleList = ({ rules, label }) => (
  <ul className="go1-rules" aria-label={label}>
    {rules.map((r) => (
      <li key={r.id} className={r.ok ? "is-ok" : "is-off"}>
        <span className="go1-rule-icon" aria-hidden="true">
          <svg viewBox="0 0 12 12" width="8" height="8">
            {r.ok ? <path d="M2.2 6.3 L4.9 8.8 L9.8 3.4" /> : <path d="M3 3 L9 9 M9 3 L3 9" />}
          </svg>
        </span>
        <span className="go1-sr-only">{r.ok ? "Passes:" : "Breaks:"}</span> {r.label}
      </li>
    ))}
  </ul>
);

// A label without its "(…)" note, short enough to sit above a word.
const shortLabel = (label) => label.replace(/\s*\(.*\)$/, "");

// Class-name rules, checked live as the learner types (rename checks with rules: "class-name").
// They point at the rule a name breaks; whether the name fits the box is still up to the answer list.
const ACTION_WORDS = ["enroll", "book", "get", "set", "make", "add", "create", "place", "buy", "pay", "register",
  "check", "borrow", "send", "update", "delete", "save", "process", "handle", "manage", "submit", "order", "reserve", "rent", "sign", "log"];
const VAGUE_NAMES = ["data", "info", "information", "thing", "things", "stuff", "object", "details", "item", "record", "misc", "temp", "entity"];
function nameRules(raw) {
  const v = String(raw ?? "").trim();
  const firstWord = (v.split(/[\s_]+|(?=[A-Z])/).find(Boolean) ?? "").toLowerCase();
  return [
    { id: "one", label: "Singular", ok: v !== "" && !(/s$/i.test(v) && !/(ss|us|is)$/i.test(v)) },
    { id: "case", label: "PascalCase", ok: /^[A-Z][A-Za-z0-9]*$/.test(v) },
    { id: "thing", label: "A thing, not an action", ok: v !== "" && !ACTION_WORDS.includes(firstWord) },
    { id: "specific", label: "Specific", ok: v !== "" && !VAGUE_NAMES.includes(v.toLowerCase()) },
  ];
}

// What each kind of line means, for Pip's reminder when the learner picked the wrong one.
const LINK_MEANS = {
  association: "A plain line (association) means the two work together, and neither is part of the other.",
  aggregation: "A hollow diamond (aggregation) means a whole has parts that survive on their own if it is deleted.",
  composition: "A filled diamond (composition) means the parts belong to the whole and are deleted with it.",
  inheritance: "A triangle (inheritance) means one is a kind of the other: \"a Car is a Vehicle\".",
  none: "No line means the story never connects them at all.",
};

// For a paragraph: the item number of each segment (null for plain text).
const itemNumbers = (segments) => {
  let count = 0;
  return segments.map((segment) => (typeof segment === "string" ? null : count++));
};

export default function ConceptCheck({ concept, onChecked, streak = 0, hardUnlocked = false }) {
  const { check } = concept;
  const [level, setLevel] = useState("standard"); // "standard" | "hard"
  const [setIndex, setSetIndex] = useState(0);
  const sets = level === "hard" ? check.hardSets : check.sets;
  const set = sets[setIndex];
  const hasHard = check.hardSets.length > 0;
  // This set was all right on its first check, in this visit (for the streak message).
  const [firstTryWin, setFirstTryWin] = useState(false);
  const items = checkItems(check, set);

  const [answers, setAnswers] = useState(() => startAnswers(check, set)); // index -> bin id or name
  const [graded, setGraded] = useState(null); // the answers as they were at the last check
  const [focusCard, setFocusCard] = useState(null); // sort: the item the learner asked to sort again
  const [nudge, setNudge] = useState("");
  const [saving, setSaving] = useState(false);
  const [why, setWhy] = useState(null); // the graded item whose reason is shown
  const [misses, setMisses] = useState({}); // sort: index -> how many checks it was wrong on
  const [selected, setSelected] = useState(0); // link: the line being edited
  const [moved, setMoved] = useState({}); // link: class boxes the learner dragged, by name
  const [split, setSplit] = useState(readSplit); // link: canvas width, in %
  const editorRef = useRef(null);
  const [kindDrag, setKindDrag] = useState(null); // link: { type, x, y, over } while a kind is dragged
  const kindDragged = useRef(false);
  const [multSide, setMultSide] = useState("a"); // link: the multiplicity box a clicked chip fills
  const [multDrag, setMultDrag] = useState(null); // link: { value, x, y, over, side } while a chip is dragged
  const multDragged = useRef(false);

  const bins = check.type === "sort" ? setBins(check, set) : [];
  const binById = Object.fromEntries(bins.map((bin) => [bin.id, bin]));

  const clean = (value) => String(value ?? "").trim();
  // How typed answers are compared: as written (trimmed), or as code, ignoring spaces.
  const normal = (value) => (check.match === "code" ? clean(value).replace(/\s+/g, "") : clean(value));
  const isRightAnswer = (i, value) => {
    if (check.type === "rename") return items[i].accept.some((a) => normal(a) === normal(value)) || Boolean(items[i].pattern?.test(normal(value)));
    if (check.type === "link") return linkResult(check, items[i], value).ok;
    return value === items[i].bin;
  };
  const isAnswered = (i) => (check.type === "link" ? linkAnswered(check, answers[i]) : clean(answers[i]) !== "");
  // An item is graded when its answer hasn't changed since the last check.
  const gradedState = (i) => {
    if (!graded || graded[i] === undefined || graded[i] !== answers[i]) return null;
    return isRightAnswer(i, answers[i]) ? "right" : "wrong";
  };
  const locked = (i) => gradedState(i) === "right";

  const allAnswered = items.every((_, i) => isAnswered(i));
  const changedSinceCheck = !graded || items.some((_, i) => graded[i] !== answers[i]);
  const rightCount = graded ? items.filter((_, i) => gradedState(i) === "right").length : 0;
  const wrongCount = graded ? items.filter((_, i) => gradedState(i) === "wrong").length : 0;
  const allRight = Boolean(graded) && rightCount === items.length;
  const unanswered = items.filter((_, i) => !isAnswered(i)).length;

  function answer(i, value) {
    if (locked(i) || saving) return;
    setNudge("");
    setAnswers((current) => ({ ...current, [i]: value }));
  }

  // sort: selecting a word deals its card again (unless it's already right), and Pip talks about it.
  function selectItem(i) {
    if (gradedState(i)) setWhy(i);
    if (locked(i) || saving) return;
    setFocusCard(i);
  }

  async function runCheck() {
    const correct = items.filter((_, i) => isRightAnswer(i, answers[i])).length;
    const firstCheck = graded === null;
    setFirstTryWin(firstCheck && correct === items.length);
    setGraded({ ...answers });
    setWhy(null);
    setFocusCard(null);
    // How many checks each item has been wrong on (Pip shows more help after two).
    setMisses((current) => {
      const next = { ...current };
      items.forEach((_, i) => { if (!isRightAnswer(i, answers[i])) next[i] = (next[i] ?? 0) + 1; });
      return next;
    });
    if (check.type === "link") {
      const firstWrong = items.findIndex((_, i) => !isRightAnswer(i, answers[i]));
      if (firstWrong >= 0) setSelected(firstWrong);
    }
    setSaving(true);
    await onChecked({
      correct,
      required: items.length,
      completed: correct === items.length,
      response: { level, set: setIndex, setTitle: set.title, firstCheck, answers },
    });
    setSaving(false);
  }

  function openSet(nextLevel, index) {
    const list = nextLevel === "hard" ? check.hardSets : check.sets;
    setLevel(nextLevel);
    setSetIndex(index);
    setAnswers(startAnswers(check, list[index]));
    setFirstTryWin(false);
    setGraded(null);
    setFocusCard(null);
    setNudge("");
    setWhy(null);
    setMisses({});
    setSelected(0);
    setMoved({});
  }

  const nextSet = () => openSet(level, (setIndex + 1) % sets.length);

  // sort: the card on the deck: the one the learner picked, else the first one still to sort
  // (not answered yet, or wrong at the last check).
  const isOpen = (i) => !isAnswered(i) || gradedState(i) === "wrong";
  const firstOpen = items.findIndex((_, i) => isOpen(i));
  const deckCurrent = focusCard !== null && !locked(focusCard) ? focusCard : firstOpen >= 0 ? firstOpen : null;

  function placeCard(i, bin) {
    answer(i, bin);
    setFocusCard(null);
  }

  // sort: the sentence around a word, for its card.
  function contextFor(i) {
    if (check.layout === "list") return items[i].note ? { before: "", word: "", after: items[i].note } : null;
    const segs = set.segments;
    const s = segs.findIndex((seg, k) => typeof seg !== "string" && numbers[k] === i);
    if (s < 0) return null;
    const text = (seg) => (typeof seg === "string" ? seg : seg.text);
    let before = "";
    for (let k = s - 1; k >= 0; k--) {
      const t = text(segs[k]);
      const stop = t.lastIndexOf(". ");
      if (stop >= 0) { before = t.slice(stop + 2) + before; break; }
      before = t + before;
    }
    let after = "";
    for (let k = s + 1; k < segs.length; k++) {
      const t = text(segs[k]);
      const stop = t.indexOf(".");
      if (stop >= 0) { after += t.slice(0, stop + 1); break; }
      after += t;
    }
    const clip = 70;
    if (before.length > clip) before = "…" + before.slice(-clip).replace(/^\S*\s/, "");
    if (after.length > clip) after = after.slice(0, clip).replace(/\s\S*$/, "") + "…";
    return { before, word: items[i].text, after };
  }

  // sort: what is off with a wrong answer. It says what the chosen label means and asks
  // the question that sorts it out, without naming the right label.
  function missFor(i) {
    const item = items[i];
    const chosen = binById[answers[i]];
    const text = chosen?.miss ? chosen.miss.replaceAll("{item}", item.text) : item.hint;
    return text;
  }

  // sort: after an item is wrong twice, the full reason is shown so the learner isn't stuck.
  const STUCK_AFTER = 2;
  const coached = ["sort", "rename", "link"].includes(check.type); // Pip explains these checks
  const itemText = (i) => (check.type === "link" ? `${items[i].a} – ${items[i].b}` : items[i].text ?? (clean(answers[i]) || items[i].given));
  const wrongItems = graded && coached ? items.map((_, i) => i).filter((i) => gradedState(i) === "wrong") : [];
  // Pip talks about the item the learner selected, or else the first one to fix.
  // On a diagram check, Pip follows the line selected on the canvas.
  const pipFocus = check.type === "link"
    ? (graded && gradedState(selected) ? selected : (wrongItems[0] ?? null))
    : why !== null && gradedState(why)
      ? why
      : deckCurrent !== null && gradedState(deckCurrent) === "wrong" ? deckCurrent : (wrongItems[0] ?? null);

  const labelChip = (bin, struck) =>
    bin && <span className={`go1-pip-label tone-${bin.tone} ${struck ? "is-struck" : ""}`}>{bin.label}</span>;

  // The score, said by Pip: the first line of the bubble after every check.
  function pipScore() {
    if (changedSinceCheck) {
      return <p className="go1-pip-score">You changed some answers. Press <strong>Check again</strong> when you're ready.</p>;
    }
    if (allRight) {
      return <p className="go1-pip-score is-ok"><strong>All {items.length} correct!</strong> {concept.summary}{streakNote}</p>;
    }
    return (
      <p className="go1-pip-score is-warn">
        <strong>{rightCount} of {items.length} correct.</strong>{" "}
        {wrongCount === 1 ? "One to fix. Let's look at it together." : `${wrongCount} to fix. Let's go through them one at a time.`}
      </p>
    );
  }

  function pipSays(i) {
    if (i === null) {
      const what = check.type === "rename" ? "box" : check.type === "link" ? "line" : "word";
      return <p className="go1-pip-line">{allRight ? `Everything is right. Select any ${what} and I'll tell you why it works.` : `Select any ${what} and I'll tell you about it.`}</p>;
    }
    if (check.type === "rename") return pipSaysRename(i);
    if (check.type === "link") return pipSaysLink(i);
    const item = items[i];
    if (gradedState(i) === "right") {
      return (
        <>
          <p className="go1-pip-line"><strong>Yes!</strong> <code>{item.text}</code> is {labelChip(binById[item.bin])}</p>
          <p className="go1-pip-line">{item.why}</p>
        </>
      );
    }
    // The reason that belongs to this item, right away, then the rule behind the label it was given.
    const chosen = binById[answers[i]];
    return (
      <>
        <p className="go1-pip-line">
          <code>{item.text}</code> is not {labelChip(chosen, true)}.
        </p>
        <p className="go1-pip-why"><strong>Why:</strong> {item.why}</p>
        {chosen?.miss && (
          <p className="go1-pip-more"><strong>Remember:</strong> {missFor(i)}</p>
        )}
        <p className="go1-pip-more">Move it to where it belongs and check again.</p>
      </>
    );
  }

  // link: Pip on one line. It reads the learner's line back in words, next to what the story
  // says, and names the part that is off (the kind, the end, or the numbers). After two misses
  // it reads the correct line.
  function pipSaysLink(i) {
    const pair = items[i];
    const fill = (text) => String(text ?? "").replaceAll("{A}", pair.a).replaceAll("{B}", pair.b);
    const correct = readLink(pairLink(pair));
    if (gradedState(i) === "right") {
      return (
        <>
          <p className="go1-pip-line"><strong>Yes!</strong> {correct}</p>
          {pair.why && <p className="go1-pip-line">{pair.why}</p>}
        </>
      );
    }
    const v = parseLink(answers[i]);
    const r = linkResult(check, pair, answers[i]);
    const drawn = readLink({ a: pair.a, b: pair.b, type: v.type, end: v.end, ma: v.a, mb: v.b });
    let problem;
    if (!r.typeOk) {
      problem = (
        <>
          <p className="go1-pip-line go1-pip-teach">The kind of line is off. {fill(pair.hint ?? check.hint)}</p>
          <p className="go1-pip-more"><strong>Remember:</strong> {LINK_MEANS[v.type]}</p>
        </>
      );
    } else if (!r.endOk) {
      problem = <p className="go1-pip-line go1-pip-teach">{fill(check.endHint)}</p>;
    } else {
      const off = [!r.aOk && pair.a, !r.bOk && pair.b].filter(Boolean);
      problem = (
        <p className="go1-pip-line go1-pip-teach">
          The kind of line is right, but the number next to {off.join(" and ")} is off. {fill(check.multHint)}
        </p>
      );
    }
    const stuck = (misses[i] ?? 0) >= STUCK_AFTER;
    return (
      <>
        <p className="go1-pip-line"><strong>Your line says:</strong> {drawn}</p>
        {pair.note && <p className="go1-pip-line"><strong>The story says:</strong> {pair.note}</p>}
        {problem}
        {stuck
          ? <p className="go1-pip-why"><strong>Here's how it should read:</strong> {correct}{pair.why ? ` ${pair.why}` : ""}</p>
          : <p className="go1-pip-more">Fix it and check again. If it's still wrong, I'll read you the right line.</p>}
      </>
    );
  }

  // rename: Pip on one box. It names what the learner wrote, the rule it breaks, and a nudge;
  // after two misses it shows one answer that works.
  function pipSaysRename(i) {
    const box = items[i];
    const typed = clean(answers[i]);
    if (gradedState(i) === "right") {
      return (
        <>
          <p className="go1-pip-line"><strong>Yes!</strong> <code>{typed}</code> works.</p>
          <p className="go1-pip-line">{box.okWhy}</p>
        </>
      );
    }
    const wasGood = box.accept.some((a) => normal(a) === normal(box.given));
    const opener = normal(typed) === normal(box.given) && !wasGood
      ? <>You left <code>{box.given}</code> as it was, but it breaks a rule.</>
      : wasGood
        ? <>You changed <code>{box.given}</code> to <code>{typed}</code>.</>
        : <>You wrote <code>{typed}</code> for <em>{box.context.toLowerCase()}</em>.</>;
    const broken = check.rules === "class-name" ? nameRules(typed).filter((r) => !r.ok) : [];
    const stuck = (misses[i] ?? 0) >= STUCK_AFTER;
    return (
      <>
        <p className="go1-pip-line">{opener}</p>
        {broken.length > 0 && (
          <p className="go1-pip-line">
            It breaks {broken.length === 1 ? "this rule" : "these rules"}:{" "}
            {broken.map((r) => <span key={r.id} className="go1-pip-rule">{r.label}</span>)}
          </p>
        )}
        <p className="go1-pip-line go1-pip-teach">{box.why}</p>
        {stuck && box.accept?.[0]
          ? <p className="go1-pip-why"><strong>Here's one that works:</strong> <code>{box.accept[0]}</code>. {box.okWhy}</p>
          : <p className="go1-pip-more">Change it and check again. If it's still wrong, I'll show you one that works.</p>}
      </>
    );
  }

  // One selectable sort item: a word in the paragraph, or a row in the list.
  function renderSortItem(item, i, key, asRow) {
    const state = gradedState(i);
    const chosen = binById[answers[i]];
    const label = `${item.text}${chosen ? `, labelled ${chosen.label}` : ", no label yet"}${state ? `, ${state === "right" ? "correct" : "incorrect"}` : ""}`;
    const className = [
      asRow ? "go1-line-item" : "go1-word",
      chosen ? `tone-${chosen.tone} is-marked` : "",
      state ? `is-${state}` : "",
      pipFocus === i ? "is-selected" : "",
      deckCurrent === i ? "is-current" : "",
    ].join(" ");
    const mark = state === "right" ? "✓" : state === "wrong" ? "✗" : "";
    if (asRow) {
      return (
        <button key={key} type="button" className={className} onClick={() => selectItem(i)} aria-label={label}>
          <code className="go1-line-code">{item.text}</code>
          {item.note && <span className="go1-line-note">{item.note}</span>}
          <span className="go1-line-tag">{chosen ? chosen.label : "Not sorted"}</span>
          <span className="go1-mark" aria-hidden="true">{mark}</span>
        </button>
      );
    }
    return (
      <button key={key} type="button" className={className} onClick={() => selectItem(i)} aria-label={label}>
        {chosen && <span className="go1-word-tag" aria-hidden="true">{shortLabel(chosen.label)}</span>}
        {item.text}
        {mark && <span className="go1-mark" aria-hidden="true">{mark}</span>}
      </button>
    );
  }

  // After a first-try win on a standard set: how far the streak is, or that it unlocked.
  const justUnlocked = firstTryWin && level === "standard" && hardUnlocked && streak === HARD_UNLOCK_STREAK;
  let streakNote = null;
  if (firstTryWin && level === "standard" && hasHard && !saving) {
    if (justUnlocked) streakNote = <span className="go1-streak-note is-unlocked">Three in a row on the first try. Harder sets unlocked.</span>;
    else if (!hardUnlocked) {
      const left = HARD_UNLOCK_STREAK - streak;
      streakNote = <span className="go1-streak-note">Right on the first try: streak {streak} of {HARD_UNLOCK_STREAK}. {left} more {left === 1 ? "set" : "sets"} like this unlocks harder sets.</span>;
    }
  }

  // Encapsulation (rename, editor "sign"): the class box; each line's sign is a switch.
  function renderSignClass() {
    const row = (box, i) => {
      const value = String(answers[i] ?? box.given).trim();
      const sign = value[0];
      const rest = value.slice(1).trim();
      const isPublic = sign === "+";
      const state = gradedState(i);
      return (
        <li
          key={`${setIndex}-${i}`}
          className={`go4-seal-row ${state ? `is-${state}` : ""} ${graded && pipFocus === i ? "is-selected" : ""}`}
          onClick={() => state && setWhy(i)}
        >
          <button
            type="button"
            className={`go4-seal-sign ${isPublic ? "is-public" : "is-private"}`}
            onClick={() => answer(i, `${isPublic ? "-" : "+"} ${rest}`)}
            disabled={locked(i) || saving}
            aria-label={`${rest} is ${isPublic ? "public" : "private"}. Select to make it ${isPublic ? "private" : "public"}.`}
          >
            <span className="go4-seal-glyph" aria-hidden="true">{sign}</span>
            <span className="go4-seal-word">{isPublic ? "public" : "private"}</span>
          </button>
          <span className="go4-seal-text">
            <code className="go4-seal-line">{rest}</code>
            <span className="go4-seal-who">{box.context}</span>
          </span>
          {state && <span className="go1-mark" aria-hidden="true">{state === "right" ? "✓" : "✗"}</span>}
        </li>
      );
    };
    const rows = items.map((box, i) => ({ box, i }));
    const part = (list) => <ul className="go4-seal-part">{list.map(({ box, i }) => row(box, i))}</ul>;
    return (
      <div className="go4-seal">
        <div className="go4-seal-name"><code>{set.cls ?? set.title}</code></div>
        {part(rows.filter(({ box }) => !box.given.includes("(")))}
        {part(rows.filter(({ box }) => box.given.includes("(")))}
      </div>
    );
  }

  // Polymorphism (rename, editor "override"): the parent's box on top, a box per subclass under
  // it, each showing the parent's line to match. After a check, each part lights up.
  function renderOverrides() {
    const info = items.map(overrideInfo);
    const parent = items.map((box) => box.context.match(/(\w+)'s /)?.[1]).find(Boolean) ?? "Parent";
    const parentLines = [...new Set(info.map((x) => x.parentLine).filter(Boolean))];
    return (
      <div className="go4-poly">
        <div className="go4-poly-parent">
          <div className="go4-seal-name"><code>{parent}</code></div>
          <ul className="go4-seal-part">
            {parentLines.map((line) => <li key={line} className="go4-poly-pline"><code>{line}</code></li>)}
          </ul>
        </div>
        <div className="go4-poly-kids">
          {items.map((box, i) => {
            const { child, parentLine } = info[i];
            const state = gradedState(i);
            return (
              <div
                key={`${setIndex}-${i}`}
                className={`go4-poly-kid ${state ? `is-${state}` : ""} ${graded && pipFocus === i ? "is-selected" : ""}`}
                onClick={() => state && setWhy(i)}
              >
                <div className="go4-poly-head">
                  <code>{child}</code>
                  <span className="go4-poly-extends" aria-label={`inherits from ${parent}`}>
                    <svg viewBox="0 0 40 12" aria-hidden="true"><path d="M1 6 H28" /><path d="M28 1 L38 6 L28 11 Z" /></svg>
                    {parent}
                  </span>
                </div>
                {parentLine
                  ? <p className="go4-poly-target">Overrides <code>{parentLine}</code></p>
                  : <p className="go4-poly-target is-own">{child}'s own method. It overrides nothing.</p>}
                <label className="go1-rename-name">
                  <span className="go1-sr-only">{child}'s method line</span>
                  <input
                    type="text"
                    value={answers[i] ?? ""}
                    onChange={(event) => answer(i, event.target.value)}
                    onFocus={() => state && setWhy(i)}
                    readOnly={locked(i)}
                    spellCheck={false}
                    autoComplete="off"
                  />
                  {state && <span className="go1-mark" aria-hidden="true">{state === "right" ? "✓" : "✗"}</span>}
                </label>
                {graded && parentLine && <RuleList rules={overrideRules(answers[i], parentLine)} label="Compared with the parent's line" />}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // link: change one part of a pair's answer (type, end, a, b).
  function setLink(i, change) {
    const current = parseLink(answers[i]);
    const next = { ...current, ...change };
    if (change.type && change.type !== current.type) next.end = defaultEnd(change.type);
    answer(i, encodeLink(next));
  }

  // link, draw.io style: select a line on the canvas (or its number), edit it in the panel.
  function renderLinkPanel() {
    const i = Math.min(selected, items.length - 1);
    const pair = items[i];
    const state = gradedState(i);
    const v = parseLink(answers[i]);
    const showMult = asksMult(check, v.type);
    const symbol = v.type === "inheritance" ? "Triangle" : "Diamond";
    const multField = (side, cls, other) => {
      const value = v[side].trim();
      const words = multWords(value);
      return (
        <div
          className={`go3-mq ${multSide === side ? "is-active" : ""} ${multDrag?.side === side && multDrag.over === i ? "is-target" : ""}`}
          data-mult-side={side}
        >
          <label className="go3-mq-question" htmlFor={`go3-m-${side}`}>
            One <code>{other}</code> has how many <code>{cls}</code>?
          </label>
          <input
            id={`go3-m-${side}`}
            type="text"
            value={v[side]}
            onChange={(event) => setLink(i, { [side]: event.target.value })}
            onFocus={() => setMultSide(side)}
            readOnly={locked(i)}
            placeholder="?"
            spellCheck={false}
            autoComplete="off"
          />
          <p className={`go3-mq-read ${value && !words ? "is-bad" : ""}`} aria-live="polite">
            {!value
              ? <>Goes next to <code>{cls}</code> on the line.</>
              : words
                ? <>Reads: each <code>{other}</code> has <strong>{words}</strong> <code>{cls}</code>.</>
                : <>Not a multiplicity yet. Use 1, 0..1, *, 1..* or a range like 2..4.</>}
          </p>
        </div>
      );
    };
    // A chip clicked: fill the highlighted box, then move on to the other box if it is still empty.
    const fillMult = (value) => {
      if (multDragged.current) {
        multDragged.current = false;
        return;
      }
      if (locked(i)) return;
      setLink(i, { [multSide]: value });
      const other = multSide === "a" ? "b" : "a";
      if (!v[other].trim()) setMultSide(other);
    };
    return (
      <aside className={`go3-panel ${state ? `is-${state}` : ""}`} aria-label="Format the selected line">
        <div className="go3-panel-top">
          <div>
            <span className="go1-eyebrow">Line {i + 1} of {items.length}</span>
            <h4 className="go3-panel-title">
              <code>{pair.a}</code><span aria-hidden="true">—</span><code>{pair.b}</code>
              {state && <span className="go1-mark" aria-hidden="true">{state === "right" ? "✓" : "✗"}</span>}
            </h4>
          </div>
          <div className="go3-chips" role="group" aria-label="Lines to draw">
            {items.map((p, k) => {
              const st = gradedState(k);
              const status = st === "right" ? "correct" : st === "wrong" ? "incorrect" : isAnswered(k) ? "drawn" : "not drawn yet";
              return (
                <button
                  key={k}
                  type="button"
                  className={`go3-chip ${st ? `is-${st}` : isAnswered(k) ? "is-done" : ""}`}
                  aria-pressed={k === i}
                  aria-label={`Line ${k + 1}: ${p.a} and ${p.b}, ${status}`}
                  onClick={() => setSelected(k)}
                >
                  {k + 1}
                </button>
              );
            })}
          </div>
        </div>

        {pair.note && <p className="go3-panel-note">{pair.note}</p>}

        <div className="go3-panel-body is-single">
        {!linkFixedType(check, set) && (
          <div className="go3-section go3-kind-now">
            <span className="go3-legend">Line</span>
            {v.type ? (
              <span className="go3-kind-current">
                <LineGlyph type={v.type} end={v.end ?? defaultEnd(v.type)} len={44} />
                <strong>{LINK_LABEL[v.type]}</strong>
                <span>{KIND_HELP[v.type]}</span>
              </span>
            ) : (
              <span className="go3-kind-empty">Not drawn yet. Drag a line from the tray above the diagram onto line {i + 1}.</span>
            )}
          </div>
        )}

        <div className="go3-panel-side">
        {DIRECTIONAL.includes(v.type) && (
          <fieldset className="go3-section">
            <legend>{symbol} at {v.type === "inheritance" ? "the parent" : "the whole"}</legend>
            <div className="go3-ends">
              {[["a", pair.a], ["b", pair.b]].map(([end, name]) => (
                <button
                  key={end}
                  type="button"
                  className="go3-end"
                  aria-pressed={v.end === end}
                  onClick={() => setLink(i, { end })}
                  disabled={locked(i) || saving}
                >
                  <code>{name}</code>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {showMult && (
          <fieldset className="go3-section">
            <legend>Multiplicity</legend>
            <div className="go3-mchips" role="group" aria-label="Common multiplicities">
              {MULT_CHIPS.map(([value, words]) => (
                <button
                  key={value}
                  type="button"
                  className={`go3-mchip ${multDrag?.value === value ? "is-dragging" : ""}`}
                  onPointerDown={(event) => startMultDrag(event, value)}
                  onClick={() => fillMult(value)}
                  disabled={locked(i) || saving}
                  title="Click to fill the highlighted box, or drag it onto a box or an end of a line"
                >
                  <code>{value}</code>
                  <span>{words}</span>
                </button>
              ))}
            </div>
            <p className="go3-mchips-tip">Click a value to fill the highlighted box, or drag it onto an end of the line. Ranges like 2..4 you type.</p>
            <div className="go3-fields">
              {multField("a", pair.a, pair.b)}
              {multField("b", pair.b, pair.a)}
            </div>
          </fieldset>
        )}

        {state === "wrong" && <p className="go3-panel-msg is-wrong">✗ Not right yet. Pip explains it below the diagram.</p>}
        {state === "right" && <p className="go3-panel-msg is-right">{pair.why || readLink(pairLink(pair))}</p>}

        <div className="go3-panel-nav">
          <button type="button" className="go1-btn go1-btn--ghost" onClick={() => setSelected(i - 1)} disabled={i === 0}>← Previous</button>
          <button type="button" className="go1-btn" onClick={() => setSelected(i + 1)} disabled={i === items.length - 1}>Next line →</button>
        </div>
        </div>
        </div>
      </aside>
    );
  }

  // link: drag the divider (or use the arrow keys on it) to give the canvas or the panel more room.
  function saveSplit(value) {
    const next = Math.round(Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, value)));
    setSplit(next);
    window.localStorage?.setItem(SPLIT_KEY, String(next));
  }

  // link: drag a kind from the tray onto a line. Dropped along the line nearer one class, a
  // diamond or triangle goes at that class (on the number: the default end).
  function nearerEnd(pair, x, y) {
    const centre = (name) => {
      const box = editorRef.current?.querySelector(`[data-class="${name}"]`)?.getBoundingClientRect();
      return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
    };
    const a = centre(pair.a);
    const b = centre(pair.b);
    if (!a || !b) return null;
    return Math.hypot(x - a.x, y - a.y) <= Math.hypot(x - b.x, y - b.y) ? "a" : "b";
  }

  // The line under the pointer. A numbered badge wins over a line drawn across it.
  const badgeAt = (e) => document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.closest(".uml-badge"));
  const lineAt = (e) => {
    const badge = badgeAt(e);
    const hit = badge ? badge.closest("[data-link]")?.getAttribute("data-link") : dropAt(e.clientX, e.clientY, "data-link");
    return hit == null ? null : Number(hit);
  };

  // Drag a multiplicity chip: onto a box in the panel, or onto a line, next to the nearer class.
  function startMultDrag(event, value) {
    if (event.button > 0 || saving) return;
    const i = Math.min(selected, items.length - 1);
    const target = (e) => {
      const box = dropAt(e.clientX, e.clientY, "data-mult-side");
      if (box) return { over: i, side: box };
      const k = lineAt(e);
      if (k === null) return { over: null, side: null };
      return { over: k, side: nearerEnd(items[k], e.clientX, e.clientY) };
    };
    trackDrag(event, {
      onMove: (e) => setMultDrag({ value, x: e.clientX, y: e.clientY, ...target(e) }),
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(multDragged);
        setMultDrag(null);
        if (!dropped) return;
        const { over, side } = target(e);
        if (over === null || !side || locked(over)) return;
        setSelected(over);
        const current = parseLink(answers[over]);
        answer(over, encodeLink({ ...current, [side]: value }));
        setMultSide(side === "a" ? "b" : "a");
      },
    });
  }

  function startKindDrag(event, type) {
    if (event.button > 0 || saving) return;
    trackDrag(event, {
      onMove: (e) => setKindDrag({ type, x: e.clientX, y: e.clientY, over: lineAt(e) }),
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(kindDragged);
        setKindDrag(null);
        const k = dropped ? lineAt(e) : null;
        if (k === null) return;
        setSelected(k);
        if (locked(k)) return;
        const change = { type };
        // On the number itself, neither end is nearer: keep the default end there.
        const end = DIRECTIONAL.includes(type) && !badgeAt(e) ? nearerEnd(items[k], e.clientX, e.clientY) : null;
        if (end) change.end = end;
        const current = parseLink(answers[k]);
        const next = { ...current, ...change };
        if (!change.end && type !== current.type) next.end = defaultEnd(type);
        answer(k, encodeLink(next));
      },
    });
  }

  function startSplitDrag(event) {
    const box = editorRef.current?.getBoundingClientRect();
    if (!box) return;
    event.preventDefault();
    const handle = event.currentTarget;
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      // Not every pointer can be captured; the drag still follows it while it stays on the element.
    }
    const move = (e) => saveSplit(((e.clientX - box.left) / box.width) * 100);
    const stop = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }

  function splitKey(event) {
    const step = { ArrowLeft: -5, ArrowRight: 5, Home: SPLIT_MIN - split, End: SPLIT_MAX - split }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    saveSplit(split + step);
  }

  // link: the class boxes, where the learner dragged them.
  const linkClasses = check.type === "link" ? set.classes.map((c) => (moved[c.name] ? { ...c, ...moved[c.name] } : c)) : [];
  const moveClass = (name, x, y) => setMoved((current) => ({ ...current, [name]: { x, y } }));
  const anyMoved = Object.keys(moved).length > 0;

  // link: the learner's lines on the set's diagram. Every pair gets a numbered badge, so even an
  // undrawn (dashed) line can be selected.
  const linkDiagram = check.type === "link" ? set.pairs.map((pair, i) => {
    const v = parseLink(answers[i]);
    const st = gradedState(i);
    const base = {
      a: pair.a, b: pair.b, badge: String(i + 1), badgeState: st ?? (isAnswered(i) ? "done" : undefined),
      ariaLabel: `Line ${i + 1}: ${pair.a} and ${pair.b}. Select to edit it.`,
    };
    if (!v.type || v.type === "none") return { ...base, type: "association", state: "ghost" };
    const mult = asksMult(check, v.type);
    return { ...base, type: v.type, end: v.end, ma: mult ? v.a.trim() : "", mb: mult ? v.b.trim() : "", state: st ?? undefined };
  }).map((link, i) => (kindDrag?.over === i || multDrag?.over === i ? { ...link, focus: true } : link)) : [];
  const canDragKinds = check.type === "link" && !linkFixedType(check, set);

  const numbers = check.type === "sort" && check.layout !== "list" ? itemNumbers(set.segments) : [];

  return (
    <section className="go1-check" aria-labelledby={`go1-check-${concept.id}`}>
      <div className="go1-check-top">
        <div>
          <span className="go1-eyebrow">Check yourself</span>
          <h3 id={`go1-check-${concept.id}`}>{check.prompt}</h3>
        </div>
        <div className="go1-check-meta">
          <span className="go1-check-set">
            {level === "hard" && <span className="go1-hard-badge">Harder</span>}
            {set.title} · {setIndex + 1} of {sets.length}
          </span>
          {hasHard && (hardUnlocked ? (
            <div className="go1-level" role="group" aria-label="Difficulty">
              {[["standard", "Standard"], ["hard", "Harder"]].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="go1-level-btn"
                  aria-pressed={level === id}
                  onClick={() => level !== id && openSet(id, 0)}
                  disabled={saving}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <span className="go1-streak" title="Get three sets in a row right on the first check to unlock harder sets.">
              <span className="go1-streak-pips" aria-hidden="true">
                {Array.from({ length: HARD_UNLOCK_STREAK }, (_, i) => (
                  <span key={i} className={i < Math.min(streak, HARD_UNLOCK_STREAK) ? "is-on" : ""} />
                ))}
              </span>
              <span className="go1-sr-only">First-try streak {Math.min(streak, HARD_UNLOCK_STREAK)} of {HARD_UNLOCK_STREAK}.</span>
              Harder sets locked
            </span>
          ))}
        </div>
      </div>

      {set.story && <p className="go1-check-story">{set.story}</p>}

      {check.type === "sort" && (check.preview || check.board === "bins") && (
        <BuildBoard
          key={`${level}-${setIndex}`}
          layout={check.preview ? "box" : check.boardLayout ?? "bins"}
          noun={check.noun}
          items={items}
          answers={answers}
          bins={bins}
          gradedState={gradedState}
          locked={locked}
          disabled={saving}
          onPlace={(i, bin) => answer(i, bin)}
          onInspect={setWhy}
          inspected={pipFocus}
        />
      )}

      {check.type === "sort" && !check.preview && check.board !== "bins" && (
        <>
          <p className="go1-check-how go1-check-how--block">
            Each {check.layout === "list" ? "line" : "word"} is dealt as a card. Drag it into the right pile{bins.length === 2 ? ", flick it left or right," : ""} or use the keys.
            Select a {check.layout === "list" ? "line" : "word"} to sort it again.
          </p>

          {check.layout === "list" ? (
            <ul className="go1-lines">
              {items.map((item, i) => (
                <li key={`${setIndex}-${i}`}>{renderSortItem(item, i, i, true)}</li>
              ))}
            </ul>
          ) : (
            <p className="go1-paragraph">
              {set.segments.map((segment, s) =>
                typeof segment === "string"
                  ? <span key={s}>{segment}</span>
                  : renderSortItem(segment, numbers[s], `${setIndex}-${s}`, false)
              )}
            </p>
          )}

          <SortDeck
            key={`${level}-${setIndex}`}
            items={items}
            bins={bins}
            answers={answers}
            gradedState={gradedState}
            locked={locked}
            current={deckCurrent}
            onPlace={placeCard}
            onFocus={selectItem}
            contextFor={contextFor}
            disabled={saving}
            noun={check.layout === "list" ? "line" : "word"}
          />
        </>
      )}

      {check.type === "rename" && check.editor === "sign" && (
        <>
          <p className="go1-check-how go1-check-how--block">{check.how}</p>
          {renderSignClass()}
        </>
      )}

      {check.type === "rename" && check.editor === "override" && (
        <>
          <p className="go1-check-how go1-check-how--block">{check.how}</p>
          {renderOverrides()}
        </>
      )}

      {check.type === "rename" && !check.editor && (
        <>
          <p className="go1-check-how go1-check-how--block">{check.how}</p>
          <ul className={`go1-rename ${check.layout === "wide" ? "is-wide" : ""}`}>
            {items.map((box, i) => {
              const state = gradedState(i);
              const rules = check.rules === "class-name" && graded ? nameRules(answers[i]) : null;
              return (
                <li
                  key={`${setIndex}-${i}`}
                  className={`go1-rename-box ${state ? `is-${state}` : ""} ${graded && pipFocus === i ? "is-selected" : ""}`}
                  onClick={() => gradedState(i) && setWhy(i)}
                >
                  {state && (
                    <span className="go1-rename-flag">
                      {state === "right" ? (check.rules === "class-name" ? "✓ Good name" : "✓ Correct") : (check.rules === "class-name" ? "✗ Breaks a rule" : "✗ Not yet")}
                    </span>
                  )}
                  <label className="go1-rename-name">
                    <span className="go1-sr-only">{check.fieldLabel ?? "Class name"} for: {box.context}</span>
                    <input
                      type="text"
                      value={answers[i] ?? ""}
                      onChange={(event) => answer(i, event.target.value)}
                      onFocus={() => gradedState(i) && setWhy(i)}
                      readOnly={locked(i)}
                      spellCheck={false}
                      autoComplete="off"
                    />
                    {state && <span className="go1-mark" aria-hidden="true">{state === "right" ? "✓" : "✗"}</span>}
                  </label>
                  <p className="go1-rename-context">{box.context}</p>
                  {rules && (
                    <ul className="go1-rules" aria-label="Naming rules">
                      {rules.map((r) => (
                        <li key={r.id} className={r.ok ? "is-ok" : "is-off"}>
                          <span className="go1-rule-icon" aria-hidden="true">
                            <svg viewBox="0 0 12 12" width="8" height="8">
                              {r.ok
                                ? <path d="M2.2 6.3 L4.9 8.8 L9.8 3.4" />
                                : <path d="M3 3 L9 9 M9 3 L3 9" />}
                            </svg>
                          </span>
                          <span className="go1-sr-only">{r.ok ? "Passes:" : "Breaks:"}</span> {r.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {check.type === "link" && (
        <>
          <p className="go1-check-how go1-check-how--block">{check.how}</p>
          <div className={`go3-editor ${kindDrag || multDrag ? "is-dragging" : ""}`} ref={editorRef} style={{ "--go3-split": `${split}%` }}>
            <figure className="go3-canvas">
              <figcaption className="go3-canvas-bar">
                <span className="go1-eyebrow">Diagram</span>
                <span className="go3-canvas-tip">
                  {multDrag
                    ? multDrag.over === null
                      ? `Drop ${multDrag.value} on an end of a line, or on a box in the panel.`
                      : `It goes next to ${items[multDrag.over][multDrag.side] ?? "…"}.`
                    : kindDrag
                    ? kindDrag.over === null
                      ? `Drop ${LINK_LABEL[kindDrag.type].toLowerCase()} on a line.`
                      : DIRECTIONAL.includes(kindDrag.type)
                        ? `Drop it nearer the ${kindDrag.type === "inheritance" ? "parent" : "whole"}: the ${kindDrag.type === "inheritance" ? "triangle" : "diamond"} goes there.`
                        : `Drop it on line ${kindDrag.over + 1}.`
                    : canDragKinds
                      ? "Drag a line onto a numbered connection. Drag a box to move it."
                      : "Select a line or its number to edit it. Drag a box to move it."}
                </span>
                {anyMoved && (
                  <button type="button" className="go3-canvas-reset" onClick={() => setMoved({})}>Reset layout</button>
                )}
              </figcaption>
              {canDragKinds && (
                <div className="go3-tray" role="group" aria-label="Line kinds: drag one onto a connection">

                  {linkTypes(check, set).map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`go3-piece ${kindDrag?.type === type ? "is-dragging" : ""}`}
                      onPointerDown={(event) => startKindDrag(event, type)}
                      onClick={() => {
                        if (kindDragged.current) {
                          kindDragged.current = false;
                          return;
                        }
                        const k = Math.min(selected, items.length - 1);
                        if (!locked(k)) setLink(k, { type });
                      }}
                      disabled={saving}
                      title={`Drag onto a connection (or click to use it on line ${Math.min(selected, items.length - 1) + 1})`}
                    >
                      <span className="go3-kind-grip" aria-hidden="true">⋮⋮</span>
                      <LineGlyph type={type} end={defaultEnd(type)} len={40} />
                      <span className="go3-piece-name">{LINK_LABEL[type]}</span>
                      <span className="go3-piece-help">{KIND_HELP[type]}</span>
                    </button>
                  ))}
                </div>
              )}
              <UmlDiagram
                w={set.w}
                h={set.h}
                sx={1.25}
                members
                classes={linkClasses}
                links={linkDiagram}
                onPick={setSelected}
                picked={selected}
                onMoveClass={moveClass}
                title="Your diagram so far"
              />
            </figure>
            <div
              className="go3-splitter"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize the diagram and the format panel"
              aria-valuemin={SPLIT_MIN}
              aria-valuemax={SPLIT_MAX}
              aria-valuenow={split}
              tabIndex={0}
              onPointerDown={startSplitDrag}
              onKeyDown={splitKey}
              onDoubleClick={() => saveSplit(64)}
              title="Drag to resize. Double-click to reset."
            >
              <span aria-hidden="true" />
            </div>
            {renderLinkPanel()}
          </div>
          {multDrag && (
            <div className="go3-kind-float go3-mult-float" style={{ left: multDrag.x + 14, top: multDrag.y + 10 }} aria-hidden="true">
              <code>{multDrag.value}</code>
            </div>
          )}
          {kindDrag && (
            <div className="go3-kind-float" style={{ left: kindDrag.x + 14, top: kindDrag.y + 10 }} aria-hidden="true">
              <LineGlyph type={kindDrag.type} end={defaultEnd(kindDrag.type)} len={44} />
              <span>{LINK_LABEL[kindDrag.type]}</span>
            </div>
          )}
        </>
      )}

            {nudge && <p className="go1-nudge" role="status">{nudge}</p>}

      {graded && !changedSinceCheck && !coached && (
        allRight ? (
          <LessonFeedback tone="ok">
            <strong>All {items.length} correct.</strong> {concept.summary}
            {streakNote}
          </LessonFeedback>
        ) : (
          <LessonFeedback tone="warn">
            <strong>{rightCount} of {items.length} correct.</strong> Change the {wrongCount} marked ✗ and check again.
          </LessonFeedback>
        )
      )}

      {coached && graded && (
        <section className={`go1-pip ${pipFocus !== null ? `is-${gradedState(pipFocus)}` : allRight ? "is-right is-done" : ""}`} aria-live="polite" aria-label="Pip explains">
          <div className="go1-pip-owl" key={`owl-${pipFocus}`}>
            <PipOwlIcon className="go1-pip-icon" size={60} />
          </div>
          <div className="go1-pip-bubble" key={`say-${pipFocus}`}>
            <p className="go1-pip-name">
              Pip
            </p>
            {pipScore()}
            {pipSays(pipFocus)}
            {wrongItems.length > 1 && (
              <div className="go1-pip-nav" role="group" aria-label="Answers to fix">
                {wrongItems.map((i) => (
                  <button
                    key={i}
                    type="button"
                    className={`go1-pip-chip ${i === pipFocus ? "is-on" : ""}`}
                    aria-pressed={i === pipFocus}
                    onClick={() => (check.type === "link" ? setSelected(i) : setWhy(i))}
                  >
                    ✗ {itemText(i)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <div className="go1-check-actions">
        {!allRight && (
          <button
            type="button"
            className="go1-btn go1-btn--primary"
            onClick={runCheck}
            disabled={!allAnswered || !changedSinceCheck || saving}
          >
            {saving ? "Checking…" : graded ? "Check again" : "Check"}
          </button>
        )}
        {justUnlocked && allRight && (
          <button type="button" className="go1-btn go1-btn--primary" onClick={() => openSet("hard", 0)} disabled={saving}>
            Try a harder set
          </button>
        )}
        {sets.length > 1 && graded && (
          <button type="button" className="go1-btn" onClick={nextSet} disabled={saving}>
            {allRight ? "Practice with a different set" : "Try a different set"}
          </button>
        )}
        {!graded && unanswered > 0 && <span className="go1-check-left">{unanswered} left</span>}
      </div>
    </section>
  );
}
