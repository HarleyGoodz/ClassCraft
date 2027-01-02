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
 *             Each attribute and method is shown without its sign: in the box the learner gives it
 *             one (+ - #), and it's right only in the right place with the right sign.
 *   - board "bins" (sort): drag and drop too, onto one bin per label beside the tray (Visibility).
 *   - link:   draw.io style. The set's classes are UML boxes on a canvas with a numbered,
 *             dashed line for each pair. Drag a kind from the tray onto it, or select it; the panel sets which end
 *             gets the diamond or triangle, and the multiplicity at both ends (check.mult). The
 *             canvas draws the answers live (Relationships and Multiplicity, see linkCheck.js).
 *             A kind is dragged from the tray above the diagram onto any line; dropped near one class,
 *             its diamond or triangle goes at that class.
 * "Check" grades everything at once and saves it as one attempt (onChecked). Each set gets one
 * check: after it the whole set locks. Wrong answers explain why the answer given is wrong, never
 * what the right answer is, and selecting a graded item shows why. To practise again the learner
 * takes "Try a different set" (one not tried yet, when there is one), so passing comes from
 * understanding, not from retrying the same items.
 * Harder sets: three standard sets in a row all right when checked (streak; a miss resets it,
 * from the saved attempts) unlock the concept's hardSets. A Standard / Harder switch then picks the level.
 */
import { useRef, useState } from "react";
import LessonFeedback from "../LessonFeedback";
import PipOwlIcon from "../pip/PipOwlIcon";
import { HARD_UNLOCK_SETS, checkItems, setBins } from "../../questionBank/go1Concepts";
import UmlDiagram from "./UmlDiagram";
import BuildBoard from "./BuildBoard";
import SortDeck from "./SortDeck";
import { linkFeedback } from "./linkFeedback";
import DragDemo from "./DragDemo";
import LineGlyph from "./LineGlyph";
import PolyRun from "./PolyRun";
import { dropAt, swallowNextClick, trackDrag } from "./dragDrop";
import { fitProblems, fitsLoosely, lineProblems, nameProblems, nameRules, nearlySpelled } from "./pipFeedback";
import {
  DIRECTIONAL, LINK_LABEL, asksMult, defaultEnd, encodeLink, linkAnswered, linkResult, pairLink, parseLink, readLink,
} from "../../questionBank/linkCheck";

// Rename starts from the names as given (a blank set starts every box empty); link from the given line (if any); sort starts empty.
function startAnswers(check, set) {
  if (check.type === "rename") return Object.fromEntries(set.boxes.map((box, i) => [i, set.blank ? "" : box.given]));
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



// What each kind of line means, in a few words (on the tray pieces and in the panel).
const KIND_HELP = {
  association: "works with",
  aggregation: "part of, lives on",
  composition: "part of, deleted with it",
  inheritance: "is a kind of",
  none: "not connected",
};


// The common multiplicities, offered as chips to click or drag (any other range is typed).
// The "Show me how" demo's kind: the last one offered, or "mixed" when free drawing offers both a
// diamond and a triangle (they go at different ends of the drag).
const demoKind = (kinds, draw) =>
  draw && kinds.includes("inheritance") && kinds.some((type) => type === "aggregation" || type === "composition") ? "mixed" : kinds.at(-1);
const MULT_CHIPS = [["1", "exactly one"], ["0..1", "zero or one"], ["0..*", "zero or more"], ["1..*", "at least one"]];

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

// Pip's text marks code with «…».
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);
const withCode = (text) => text.split(/«([^»]*)»/).map((part, k) => (k % 2 ? <code key={k}>{part}</code> : part));

// For a paragraph: the item number of each segment (null for plain text).
const itemNumbers = (segments) => {
  let count = 0;
  return segments.map((segment) => (typeof segment === "string" ? null : count++));
};

// The next standard set to offer: the first one after `from` that hasn't been tried yet, or
// simply the next one once every set has been tried.
function nextStandardSet(count, tried, from) {
  for (let step = 1; step <= count; step += 1) {
    const index = (from + step) % count;
    if (!tried.includes(index)) return index;
  }
  return (from + 1) % count;
}

// Build the class: the learner chooses each line's visibility, so a line is shown without its
// sign and keeps it as `sign`. A line in SIGNED_BINS needs a sign before it counts as placed.
const SIGNED_BINS = ["attr", "method"];
// The bins whose lines get a sign: the class box of Build the class (preview), or the bins a
// check lists in signBins (the inheritance family: parent and both subclasses).
const signBinsOf = (check) => (check.preview ? SIGNED_BINS : check.signBins ?? []);
// attr or method: the bin says it in the class box; elsewhere the ( ) do.
const kindOf = (item) => (SIGNED_BINS.includes(item.bin) ? item.bin : /\(/.test(item.text) ? "method" : "attr");
const SIGN_WORD = { "+": "public", "-": "private", "#": "protected" };
function withoutSigns(check, items) {
  if (signBinsOf(check).length === 0) return items;
  return items.map((item) => {
    const m = /^([-+#~]) (.+)$/.exec(item.text ?? "");
    return m ? { ...item, text: m[2], sign: m[1] } : item;
  });
}
// Why a sign is wrong for an attribute or a method. It says what the given sign would allow and
// sends the learner back to the story, never which sign is right.
const SIGN_WHY = {
  attr: {
    "+": "+ (public) lets any other class change this value directly, so nothing checks what goes in. Does the story let everyone touch it?",
    "-": "- (private) means only the class itself can use it. Does the story say anyone else uses it directly?",
    "#": "# (protected) also lets the classes made from this one use it directly. Does the story mention any?",
  },
  method: {
    "+": "+ (public) means any class can call it. Does the story say it is only used inside the class?",
    "-": "- (private) means only the class itself can call it. Who does this in the story?",
    "#": "# (protected) means only the class and the classes made from it can call it. Does the story mention any?",
  },
};
const SIGN_ASK = {
  attr: "What does the story say about who may use this detail directly?",
  method: "Who does this in the story: the class itself, or someone using the app?",
};
// The same, for a family with no story (inheritance): it sends the learner back to what
// encapsulation said about data and methods, never naming the sign.
const FAMILY_SIGN_WHY = {
  attr: {
    "+": "+ (public) lets any other class change this value directly, so nothing checks what goes in. Should a class leave its data open like that?",
    "#": "# (protected) opens it to the classes made from this one. Do any classes in this diagram come from it?",
  },
  method: {
    "-": "- (private) means only the class itself can call it. Is this only a helper inside the class, or something others ask it to do?",
    "#": "# (protected) means only the class and its subclasses can call it. Is that everyone who needs it?",
  },
};
const FAMILY_SIGN_ASK = {
  attr: "Think back to encapsulation: who should be able to touch a class's data directly?",
  method: "Think back to encapsulation: how do other classes use a class?",
};

export default function ConceptCheck({ concept, onChecked, streak = 0, triedSets = [], hardUnlocked = false }) {
  const { check } = concept;
  const [level, setLevel] = useState("standard"); // "standard" | "hard"
  const [setIndex, setSetIndex] = useState(() => nextStandardSet(check.sets.length, triedSets, -1));
  const sets = level === "hard" ? check.hardSets : check.sets;
  const set = sets[setIndex];
  const hasHard = check.hardSets.length > 0;
  // This set was all right on its first attempt ever, in this visit (for the unlock message).
  const [firstTryWin, setFirstTryWin] = useState(false);
  const [streakBroken, setStreakBroken] = useState(false); // this check was a miss, after a streak
  const [wasUnlocked, setWasUnlocked] = useState(hardUnlocked); // before this check
  const items = withoutSigns(check, checkItems(check, set));

  const [answers, setAnswers] = useState(() => startAnswers(check, set)); // index -> bin id or name
  const [signs, setSigns] = useState({}); // preview: index -> the sign the learner gave the line
  const [graded, setGraded] = useState(null); // the answers as they were at the last check
  const [focusCard, setFocusCard] = useState(null); // sort: the item the learner asked to sort again
  const [nudge, setNudge] = useState("");
  const [saving, setSaving] = useState(false);
  const [why, setWhy] = useState(null); // the graded item whose reason is shown
  const [selected, setSelected] = useState(0); // link: the line being edited
  const [moved, setMoved] = useState({}); // link: class boxes the learner dragged, by name
  const editorRef = useRef(null);
  const [kindDrag, setKindDrag] = useState(null); // link: { type, x, y, over } while a kind is dragged
  const kindDragged = useRef(false);
  const [multSide, setMultSide] = useState("a"); // link: the multiplicity box a clicked chip fills
  const [multDrag, setMultDrag] = useState(null); // link: { value, x, y, over, side } while a chip is dragged
  const multDragged = useRef(false);
  const [drawPick, setDrawPick] = useState(null); // link, set.draw: the kind of line the next one drawn gets

  const bins = check.type === "sort" ? setBins(check, set) : [];
  const binById = Object.fromEntries(bins.map((bin) => [bin.id, bin]));

  const clean = (value) => String(value ?? "").trim();
  // link: a check whose tray has no "No line" piece reads a connection left empty as no line.
  const emptyIsNone = check.type === "link" && !linkTypes(check, set).includes("none");
  const linkValue = (value) => (emptyIsNone && !parseLink(value).type ? encodeLink({ type: "none" }) : value);
  // link, set.draw: the learner draws each line from one class to another; nothing is shown
  // first. A pair the story never names (unlisted) counts in the score only once it has a line.
  const draw = check.type === "link" && Boolean(set.draw);
  const isDrawn = (i) => Boolean(parseLink(answers[i]).type);
  const counts = (i) => !(draw && items[i]?.unlisted && !isDrawn(i));
  const drawKinds = draw ? linkTypes(check, set).filter((type) => type !== "none") : [];
  const drawKind = drawKinds.includes(drawPick) ? drawPick : drawKinds[0];
  // Picking a kind sets the next line drawn; lines already drawn keep theirs (remove one and draw
  // it again to change it).
  // How typed answers are compared: as written (trimmed), or as code, ignoring spaces.
  const normal = (value) => (check.match === "code" ? clean(value).replace(/\s+/g, "") : clean(value));
  // Lenient line checks (check.lenient): spaces are already ignored; a ; at the end and the
  // capitals of the types and parameter names don't matter either. The member's own name still
  // has to match. Pip then says what to tidy, without fixing it.
  const lenientKey = (value) => {
    const v = normal(value).replace(/;+$/, "");
    const m = v.match(/^([+\-#~]?)([A-Za-z_]\w*)(.*)$/);
    return m ? m[1] + m[2] + m[3].toLowerCase() : v;
  };
  const memberName = (value) => normal(value).match(/^[+\-#~]?([A-Za-z_]\w*)/)?.[1] ?? "";
  const exactRight = (i, value) => items[i].accept.some((a) => normal(a) === normal(value)) || Boolean(items[i].pattern?.test(normal(value)));
  const looseRight = (i, value) => Boolean(check.lenient) && (
    items[i].accept.some((a) => lenientKey(a) === lenientKey(value))
    || Boolean(items[i].pattern && memberName(value) === memberName(items[i].accept[0])
      && new RegExp(items[i].pattern.source, "i").test(normal(value).replace(/;+$/, "")))
  );
  // The sign is right. In the inheritance family, the parent's data may also be # (protected):
  // its subclasses then use it directly, which many class diagrams do.
  const signFits = (i, sign) => sign === items[i].sign
    || (!check.preview && items[i].bin === "parent" && kindOf(items[i]) === "attr" && sign === "#");
  const isRightAnswer = (i, value) => {
    if (check.type === "rename") {
      return exactRight(i, value) || looseRight(i, value)
        || (check.rules === "class-name" && (fitsLoosely(value, items[i].accept) || nearlySpelled(value, items[i].accept)));
    }
    if (check.type === "link") return linkResult(check, items[i], linkValue(value)).ok;
    if (signBinsOf(check).includes(value)) return value === items[i].bin && signFits(i, signs[i]);
    return value === items[i].bin || Boolean(items[i].also?.includes(value));
  };
  const needsSign = (i) => signBinsOf(check).includes(answers[i]) && !signs[i];
  const isAnswered = (i) => (check.type === "link" ? linkAnswered(check, linkValue(answers[i])) : clean(answers[i]) !== "" && !needsSign(i));
  // An item is graded when its answer hasn't changed since the last check.
  const gradedState = (i) => {
    if (!graded || !(i in graded) || graded[i] !== (answers[i] ?? "")) return null;
    return isRightAnswer(i, answers[i]) ? "right" : "wrong";
  };
  const locked = () => graded !== null; // one check per set: then everything locks

  const allAnswered = items.every((_, i) => isAnswered(i));
  const changedSinceCheck = !graded || items.some((_, i) => graded[i] !== (answers[i] ?? ""));
  const rightCount = graded ? items.filter((_, i) => counts(i) && gradedState(i) === "right").length : 0;
  const wrongCount = graded ? items.filter((_, i) => gradedState(i) === "wrong").length : 0;
  const scoredCount = items.filter((_, i) => counts(i)).length;
  const allRight = Boolean(graded) && items.every((_, i) => gradedState(i) === "right");
  const unanswered = items.filter((_, i) => !isAnswered(i)).length;

  function answer(i, value) {
    if (locked(i) || saving) return;
    setNudge("");
    setAnswers((current) => ({ ...current, [i]: value }));
  }

  function giveSign(i, sign) {
    if (locked(i) || saving) return;
    setNudge("");
    setSigns((current) => ({ ...current, [i]: sign }));
  }

  // sort: selecting a word deals its card again (unless it's already right), and Pip talks about it.
  function selectItem(i) {
    if (gradedState(i)) setWhy(i);
    if (locked() || saving) return;
    setFocusCard(i);
  }

  async function runCheck() {
    const scored = items.map((_, i) => i).filter(counts);
    const correct = scored.filter((i) => isRightAnswer(i, answers[i])).length;
    const allOk = items.every((_, i) => isRightAnswer(i, answers[i]));
    const firstCheck = graded === null;
    const forStreak = level === "standard"; // every standard check counts toward the streak
    setFirstTryWin(forStreak && allOk);
    setStreakBroken(forStreak && !allOk && streak > 0);
    setWasUnlocked(hardUnlocked);
    // Every item is graded, also one left empty (a link check reads an empty connection as no line).
    setGraded(Object.fromEntries(items.map((_, i) => [i, answers[i] ?? ""])));
    setWhy(null);
    setFocusCard(null);
    if (check.type === "link") {
      // Drawing freely, a line that is missing has nothing to select: start with a drawn one.
      const wrong = items.map((_, i) => i).filter((i) => !isRightAnswer(i, answers[i]));
      const firstWrong = draw ? (wrong.find(isDrawn) ?? wrong[0]) : wrong[0];
      if (firstWrong !== undefined) setSelected(firstWrong);
    }
    setSaving(true);
    await onChecked({
      correct,
      required: scored.length,
      completed: allOk,
      response: { level, set: setIndex, setTitle: set.title, firstCheck, answers, ...(signBinsOf(check).length ? { signs } : {}) },
    });
    setSaving(false);
  }

  function openSet(nextLevel, index) {
    const list = nextLevel === "hard" ? check.hardSets : check.sets;
    setLevel(nextLevel);
    setSetIndex(index);
    setAnswers(startAnswers(check, list[index]));
    setSigns({});
    setFirstTryWin(false);
    setStreakBroken(false);
    setGraded(null);
    setFocusCard(null);
    setNudge("");
    setWhy(null);
    setSelected(0);
    setMoved({});
  }

  // Before the check: clear every answer back to how the set started (class boxes stay where they are).
  const startState = startAnswers(check, set);
  const anyChanged = items.some((_, i) => (answers[i] ?? "") !== (startState[i] ?? "")) || Object.keys(signs).length > 0;
  function resetAnswers() {
    if (graded || saving) return;
    setAnswers(startState);
    setSigns({});
    setFocusCard(null);
    setNudge("");
    setWhy(null);
    setSelected(0);
    setMultSide("a");
  }

  const nextSet = () => openSet(level, level === "standard" ? nextStandardSet(sets.length, [...triedSets, setIndex], setIndex) : (setIndex + 1) % sets.length);

  // sort: the card on the deck: the one the learner picked, else the first one still to sort
  // (not answered yet, or wrong at the last check).
  const isOpen = (i) => !isAnswered(i) || gradedState(i) === "wrong";
  const firstOpen = items.findIndex((_, i) => isOpen(i));
  const deckCurrent = graded ? null : focusCard !== null ? focusCard : firstOpen >= 0 ? firstOpen : null;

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

  // sort: the story's sentence about an item, quoted with the item marked. A paragraph check
  // quotes the sentence around the word; a list check with a story quotes the sentence that
  // shares the most words with the line (camelCase split: "isAvailable" → "available").
  function storyQuote(i) {
    if (check.layout !== "list") {
      const ctx = contextFor(i);
      if (!ctx) return null;
      return <>“{ctx.before}<mark className="go1-pip-mark">{ctx.word}</mark>{ctx.after}”</>;
    }
    if (!set.story) return null;
    const words = items[i].text.replace(/^[-+#~]\s*/, "").split(/[^A-Za-z]+|(?=[A-Z])/)
      .map((w) => w.toLowerCase()).filter((w) => w.length > 3 && !["string", "double", "boolean", "void", "list"].includes(w));
    if (!words.length) return null;
    const stem = (w) => w.slice(0, Math.max(4, w.length - 2));
    let best = null;
    let bestScore = 0;
    for (const sentence of set.story.split(/(?<=[.!?])\s+/)) {
      const lower = sentence.toLowerCase();
      const score = words.filter((w) => lower.includes(stem(w))).length;
      if (score > bestScore) { best = sentence; bestScore = score; }
    }
    return best ? `“${best}”` : null;
  }

  // sort: what is off with a wrong answer. It says what the chosen label means and asks
  // the question that sorts it out, without naming the right label.
  function missFor(i) {
    const item = items[i];
    const chosen = binById[answers[i]];
    const text = chosen?.miss ? chosen.miss.replaceAll("{item}", item.text) : item.hint;
    return text;
  }

  const coached = ["sort", "rename", "link"].includes(check.type); // Pip explains these checks
  // Drawing freely, a missing line isn't named: that would say where it goes.
  const itemText = (i) => (check.type === "link" ? (draw && !isDrawn(i) ? "a missing line" : `${items[i].a} – ${items[i].b}`) : items[i].text ?? (clean(answers[i]) || items[i].given));
  const wrongItems = graded && coached ? items.map((_, i) => i).filter((i) => gradedState(i) === "wrong")
    .sort((x, y) => (draw ? Number(isDrawn(y)) - Number(isDrawn(x)) : 0)) : [];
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
      return <p className="go1-pip-score is-ok"><strong>All {scoredCount} correct!</strong> {concept.summary}{streakNote}</p>;
    }
    return (
      <p className="go1-pip-score is-warn">
        <strong>{rightCount} of {scoredCount} correct.</strong>{" "}
        {wrongCount === 1 ? "One was wrong. Here's why." : `${wrongCount} were wrong. Let's go through why, one at a time.`}{" "}
        Then try a different set.
        {hasHard && !hardUnlocked && streakBroken && !saving && (
          <span className="go1-streak-note">A mistake starts your streak over: 0 of {HARD_UNLOCK_SETS}. Get {HARD_UNLOCK_SETS} consecutive sets all right on the first attempt to unlock harder sets.</span>
        )}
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
    if (gradedState(i) === "right" && answers[i] !== item.bin) {
      // A second answer that also counts (a verb the app keeps a record of): say why it works,
      // then the other way to read it.
      return (
        <>
          <p className="go1-pip-line"><strong>Counted.</strong> <code>{item.text}</code> works as {labelChip(binById[answers[i]])}: it is something done in the app.</p>
          <p className="go1-pip-line">There&apos;s another way to read it. {item.why}</p>
        </>
      );
    }
    if (gradedState(i) === "right") {
      return (
        <>
          <p className="go1-pip-line"><strong>Yes!</strong> <code>{signs[i] && signBinsOf(check).includes(item.bin) ? `${signs[i]} ${item.text}` : item.text}</code> is {labelChip(binById[item.bin])}</p>
          <p className="go1-pip-line">{item.why}</p>
        </>
      );
    }
    // Why the label it was given doesn't fit: what that label means, and the story's own words
    // about this item, quoted as they are (Pip doesn't explain them: that would be the answer).
    // The right label is never named.
    const chosen = binById[answers[i]];
    // Build the class: the right place, but the wrong sign.
    if (answers[i] === item.bin && signBinsOf(check).includes(item.bin)) {
      const given = signs[i];
      const kind = kindOf(item);
      const signWhy = check.preview ? SIGN_WHY[kind][given] : FAMILY_SIGN_WHY[kind][given];
      const signAsk = check.preview ? SIGN_ASK[kind] : FAMILY_SIGN_ASK[kind];
      return (
        <>
          <p className="go1-pip-line">
            <code>{item.text}</code> is in the right place, but <code>{given} {item.text}</code> has the wrong sign.
          </p>
          <p className="go1-pip-why"><strong>Why not {SIGN_WORD[given]}:</strong> {signWhy}</p>
          {storyQuote(i) && <p className="go1-pip-line go1-pip-teach"><strong>The story says:</strong> {storyQuote(i)}</p>}
          <p className="go1-pip-more"><strong>Ask yourself:</strong> {signAsk}</p>
          <p className="go1-pip-more">Keep this in mind for the next set.</p>
        </>
      );
    }
    const quote = storyQuote(i);
    return (
      <>
        <p className="go1-pip-line">
          <code>{item.text}</code> is not {labelChip(chosen, true)}.
        </p>
        <p className="go1-pip-why"><strong>Why not:</strong> {missFor(i)}</p>
        {quote && <p className="go1-pip-line go1-pip-teach"><strong>The story says:</strong> {quote}</p>}
        {chosen?.miss && item.hint && <p className="go1-pip-more"><strong>Ask yourself:</strong> {item.hint}</p>}
        <p className="go1-pip-more">Keep this in mind for the next set.</p>
      </>
    );
  }

  // link: Pip on one line. It reads the learner's line back in words, next to what the story
  // says, and names the part that is off (the kind, the end, or the numbers), without reading
  // out the correct line.
  function pipSaysLink(i) {
    const pair = items[i];
    // Drawing freely: a line that should be there but isn't. Pip doesn't say between which classes.
    if (draw && gradedState(i) === "wrong" && !isDrawn(i)) {
      const missing = items.filter((_, k) => gradedState(k) === "wrong" && !isDrawn(k)).length;
      return (
        <>
          <p className="go1-pip-line">{missing === 1 ? "One line is missing." : `${missing} lines are missing.`}</p>
          <p className="go1-pip-line go1-pip-teach"><strong>Ask yourself:</strong> Read each sentence again. Which two classes does a verb join?</p>
          <p className="go1-pip-more">Fix it in your head, and try it on the next set.</p>
        </>
      );
    }
    const correct = readLink(pairLink(pair));
    if (gradedState(i) === "right") {
      return (
        <>
          <p className="go1-pip-line"><strong>Yes!</strong> {correct}</p>
          {pair.why && <p className="go1-pip-line">{pair.why}</p>}
        </>
      );
    }
    // Wrong: the part that is off, the learner's own line read back, the story's sentence about
    // the pair, and a question aimed at their choice. The correct line is never shown.
    const fb = linkFeedback(check, set, pair, linkValue(answers[i]));
    return (
      <>
        <p className="go1-pip-line"><span className="go1-pip-rule">{fb.part}</span> {withCode(fb.drawn)}</p>
        {fb.story && <p className="go1-pip-line"><strong>The story says:</strong> “{fb.story}”</p>}
        <p className="go1-pip-line go1-pip-teach"><strong>Ask yourself:</strong> {withCode(fb.ask)}</p>
        <p className="go1-pip-more">Fix it in your head, and try it on the next set.</p>
      </>
    );
  }

  // rename: Pip on one box. It names what the learner wrote, the rule it breaks, and a nudge,
  // never a line that works.
  function pipSaysRename(i) {
    const box = items[i];
    const typed = clean(answers[i]);
    if (gradedState(i) === "right") {
      return (
        <>
          <p className="go1-pip-line"><strong>Yes!</strong> <code>{typed}</code> works.</p>
          <p className="go1-pip-line">{box.okWhy}</p>
          {check.lenient && !exactRight(i, typed) && (
            <p className="go1-pip-more">
              Counted, but tidy it before you use it in code:
              {/;\s*$/.test(typed) && " a UML line doesn't end in a ;."}
              {!exactRight(i, typed.replace(/;+\s*$/, "")) && " Java is case-sensitive, so check the capitals in it."}
            </p>
          )}
          {check.rules === "class-name" && !box.accept.some((a) => normal(a) === normal(typed)) && nearlySpelled(typed, box.accept) && (
            <p className="go1-pip-more">Counted, but read <code>{typed}</code> again letter by letter. In code, one wrong letter makes it a different name.</p>
          )}
        </>
      );
    }
    const wasGood = !set.blank && box.accept.some((a) => normal(a) === normal(box.given));
    const opener = !set.blank && normal(typed) === normal(box.given) && !wasGood
      ? <>You left <code>{box.given}</code> as it was, but it breaks a rule.</>
      : wasGood
        ? <>You changed <code>{box.given}</code> to <code>{typed}</code>.</>
        : check.match === "code"
          ? <>You wrote <code>{typed}</code>.</>
          : <>You wrote <code>{typed}</code> for <em>{lowerFirst(box.context)}</em>.</>;
    const isName = check.rules === "class-name";
    const broken = isName ? nameRules(typed).filter((r) => !r.ok) : [];
    // What is wrong, worked out from what was typed. A name that breaks no rule but doesn't fit
    // the box, or a line that was right before the change, gets a sentence of its own.
    let problems = isName
      ? nameProblems(typed)
      : check.match === "code" ? lineProblems(typed, box.accept[0], { override: check.editor === "override" }) : [];
    if (isName && problems.length === 0 && !set.blank && normal(typed) === normal(box.given)) problems = [box.why];
    else if (isName && problems.length === 0) {
      problems = fitProblems(typed, box);
    }
    if (!isName && check.match !== "code") problems = [box.why];
    return (
      <>
        <p className="go1-pip-line">{opener}</p>
        {broken.length > 0 && (
          <p className="go1-pip-line">
            It breaks {broken.length === 1 ? "this rule" : "these rules"}:{" "}
            {broken.map((r) => <span key={r.id} className="go1-pip-rule">{r.label}</span>)}
          </p>
        )}
        {problems.map((text, k) => {
          const [, part, rest] = text.match(/^⟦(.+?)⟧\s*([\s\S]*)$/) ?? [null, null, text];
          return (
            <p key={k} className="go1-pip-line go1-pip-teach">
              {part && <span className="go1-pip-rule">{part}</span>} {withCode(rest)}
            </p>
          );
        })}
        {wasGood && <p className="go1-pip-more">The line you started with already worked.</p>}
        <p className="go1-pip-more">Keep this in mind for the next set.</p>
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

  // After a set that was all right on its first attempt: how many so far, or that it unlocked.
  const justUnlocked = firstTryWin && !wasUnlocked && hardUnlocked;
  let streakNote = null;
  if (firstTryWin && hasHard && !saving) {
    if (justUnlocked) streakNote = <span className="go1-streak-note is-unlocked">{HARD_UNLOCK_SETS} consecutive sets all right on the first attempt! Harder sets are unlocked.</span>;
    else if (!hardUnlocked) {
      const left = HARD_UNLOCK_SETS - streak;
      streakNote = <span className="go1-streak-note">That&apos;s {streak} of {HARD_UNLOCK_SETS} consecutive first-attempt passes. Get {left} more {left === 1 ? "set" : "sets"} all right on the first attempt, in a row, to unlock harder sets.</span>;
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
  // it, each with its own line to fix. After a check, each part lights up, and the app runs the
  // call on every subclass (box.run) so the learner sees each answer it its own way. A line
  // that isn't an override yet says so, never what the right line is.
  function renderOverrides() {
    const info = items.map(overrideInfo);
    const parent = items.map((box) => box.context.match(/(\w+)'s /)?.[1]).find(Boolean) ?? "Parent";
    const parentLines = [...new Set(info.map((x) => x.parentLine).filter(Boolean))];
    const runOrder = items.map((box, i) => (box.run ? i : -1)).filter((i) => i >= 0);
    return (
      <div className={`go4-poly ${graded ? "is-running" : ""}`}>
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
                className={`go4-poly-kid ${state ? `is-${state}` : ""} ${graded && pipFocus === i ? "is-selected" : ""} ${graded && box.run ? "is-run" : ""}`}
                style={{ "--kid": Math.max(0, runOrder.indexOf(i)) }}
                onClick={() => state && setWhy(i)}
              >
                <div className="go4-poly-head">
                  <code>{child}</code>
                  <span className="go4-poly-extends" aria-label={`inherits from ${parent}`}>
                    <svg viewBox="0 0 40 12" aria-hidden="true"><path d="M1 6 H28" /><path d="M28 1 L38 6 L28 11 Z" /></svg>
                    {parent}
                  </span>
                </div>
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
                {graded && box.run && <PolyRun child={child} run={box.run} ok={state === "right"} />}
              </div>
            );
          })}
        </div>
        {graded && runOrder.length > 0 && runOrder.every((i) => gradedState(i) === "right") && (
          <p className="go4-poly-run-foot" style={{ "--kid": runOrder.length }}>One call, a different answer from each subclass. That's polymorphism.</p>
        )}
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

  // link: a chip clicked fills the highlighted box of the selected line, then moves on to the
  // other box if it is still empty.
  function fillMult(value) {
    if (multDragged.current) {
      multDragged.current = false;
      return;
    }
    const i = Math.min(selected, items.length - 1);
    if (locked(i)) return;
    setLink(i, { [multSide]: value });
    const other = multSide === "a" ? "b" : "a";
    if (!parseLink(answers[i])[other].trim()) setMultSide(other);
  }

  // link: the empty box at one end of line i, drawn on the diagram itself. Drop (or click) a
  // value in, type a range such as 2..4, or clear it with ×.
  function renderSlot(i, side, box) {
    const pair = items[i];
    const v = parseLink(answers[i]);
    const value = v[side].trim();
    const cls = pair[side];
    const other = pair[side === "a" ? "b" : "a"];
    // Graded, each box shows its own result: on a wrong line, the right number stays green.
    const lineState = gradedState(i);
    const sideOk = () => {
      const r = linkResult(check, pair, linkValue(answers[i]));
      return r.typeOk && (side === "a" ? r.aOk : r.bOk);
    };
    const st = lineState === "wrong" && value ? (sideOk() ? "right" : "wrong") : lineState;
    const active = selected === i && multSide === side && !locked(i);
    const target = multDrag?.over === i && multDrag.side === side;
    const bad = value && !multWords(value);
    return (
      <foreignObject key={side} x={box.x} y={box.y} width={box.width} height={box.height}>
        <div
          className={`go3-dslot ${value ? "is-filled" : ""} ${active ? "is-active" : ""} ${target ? "is-target" : ""} ${bad ? "is-bad" : ""} ${st ? `is-${st}` : ""}`}
          data-mult-slot={`${i}:${side}`}
          title={bad ? "Not a multiplicity yet. Use 1, 0..1, 0..*, 1..* or a range like 2..4." : `How many ${cls} one ${other} has`}
        >
          <input
            type="text"
            value={v[side]}
            onChange={(event) => setLink(i, { [side]: event.target.value })}
            onFocus={() => { setSelected(i); setMultSide(side); }}
            onPointerDown={() => { setSelected(i); setMultSide(side); }}
            readOnly={locked(i)}
            placeholder="drop"
            aria-label={`Line ${i + 1}, multiplicity next to ${cls}: how many ${cls} one ${other} has`}
            spellCheck={false}
            autoComplete="off"
          />
          {value && !locked(i) && (
            <button
              type="button"
              className="go3-dslot-x"
              onClick={() => { setLink(i, { [side]: "" }); setSelected(i); setMultSide(side); }}
              aria-label={`Clear the multiplicity next to ${cls} on line ${i + 1}`}
              title="Clear"
            >
              ×
            </button>
          )}
        </div>
      </foreignObject>
    );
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

  // Drag a multiplicity chip: onto a box at a line's end, or onto a line, next to the nearer class.
  function startMultDrag(event, value) {
    if (event.button > 0 || saving) return;
    const target = (e) => {
      const slot = dropAt(e.clientX, e.clientY, "data-mult-slot");
      if (slot) {
        const [k, side] = slot.split(":");
        return { over: Number(k), side };
      }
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
        // On the number neither end is nearer: the default end (the ⇄ bubble flips it).
        const end = DIRECTIONAL.includes(type) && !badgeAt(e) ? nearerEnd(items[k], e.clientX, e.clientY) : null;
        if (end) change.end = end;
        const current = parseLink(answers[k]);
        const next = { ...current, ...change };
        if (!change.end && type !== current.type) next.end = defaultEnd(type);
        answer(k, encodeLink(next));
      },
    });
  }

  // link: the class boxes, where the learner dragged them.
  const linkClasses = check.type === "link" ? set.classes.map((c) => (moved[c.name] ? { ...c, ...moved[c.name] } : c)) : [];
  const moveClass = (name, x, y) => setMoved((current) => ({ ...current, [name]: { x, y } }));
  const anyMoved = Object.keys(moved).length > 0;
  const linkSel = check.type === "link" ? Math.min(selected, items.length - 1) : 0; // link: the line being edited

  // link: the learner's lines on the set's diagram. Every pair gets a numbered badge, so even an
  // undrawn (dashed) line can be selected.
  const linkDiagram = check.type === "link" ? set.pairs.map((pair, i) => {
    const v = parseLink(answers[i]);
    const st = gradedState(i);
    // Drawing freely: only the lines the learner drew, with no number badge; boxes for the
    // multiplicity at their ends when the check asks for it.
    if (draw) {
      if (!v.type) return null;
      return { a: pair.a, b: pair.b, type: v.type, end: v.end, bare: true, slots: asksMult(check, v.type), removable: i === linkSel && !locked(i), flippable: i === linkSel && DIRECTIONAL.includes(v.type) && !locked(i), state: st ?? undefined, ariaLabel: `The line between ${pair.a} and ${pair.b}. Select it to remove it.` };
    }
    const base = {
      a: pair.a, b: pair.b, badge: String(i + 1), badgeState: st ?? (linkAnswered(check, answers[i]) ? "done" : undefined),
      ariaLabel: `Line ${i + 1}: ${pair.a} and ${pair.b}. Select to edit it.`,
    };
    if (!v.type || v.type === "none") return { ...base, type: "association", state: "ghost" };
    const mult = asksMult(check, v.type);
    return { ...base, type: v.type, end: v.end, slots: mult, removable: i === linkSel && !linkFixedType(check, set) && !locked(i), flippable: i === linkSel && DIRECTIONAL.includes(v.type) && !locked(i), state: st ?? undefined };
  }).map((link, i) => (link && (kindDrag?.over === i || multDrag?.over === i) ? { ...link, focus: true } : link)) : [];
  const canDragKinds = check.type === "link" && !linkFixedType(check, set) && !draw;
  // Drawing freely: a line from class a to class b (either way round). It selects the line.
  function connect(a, b) {
    const i = items.findIndex((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
    if (i < 0 || locked(i) || saving) return;
    setSelected(i);
    // A diamond goes where the drag started (from the whole to the part); a triangle where it
    // ends (from the child onto the parent).
    const at = drawKind === "inheritance" ? b : a;
    if (!isDrawn(i)) answer(i, encodeLink({ type: drawKind, end: items[i].a === at ? "a" : "b" }));
  }
  // Drawing freely, the number tray stays while any kind of line takes numbers.
  const multAsked = check.type === "link" && (draw
    ? drawKinds.some((type) => asksMult(check, type))
    : asksMult(check, linkFixedType(check, set) ?? parseLink(answers[linkSel]).type ?? "association"));

  // link: the selected line, to the right of the tray's pieces: its story when the set has one,
  // else which pair it is and what is drawn on it so far.
  let lineNote = null;
  if (draw) {
    const shown = isDrawn(linkSel) ? items[linkSel] : null;
    const st = shown ? gradedState(linkSel) : null;
    // Both texts sit in the same place, the one not shown kept invisible, so the bar keeps one
    // height and the diagram below never moves.
    lineNote = (
      <p className="go3-mtray-note go3-note-stack">
        <span className={shown ? "is-ghost" : ""} aria-hidden={shown ? true : undefined}>Drag from one class onto another. No line where the story never links them.</span>
        <span className={shown ? "" : "is-ghost"} aria-hidden={shown ? undefined : true}>
          {shown && <><code>{shown.a}</code> — <code>{shown.b}</code> · {LINK_LABEL[parseLink(answers[linkSel]).type]}{!locked(linkSel) && " · × removes it"}</>}
          {st && <span className="go1-mark" aria-hidden="true"> {st === "right" ? "✓" : "✗"}</span>}
        </span>
      </p>
    );
  } else if (check.type === "link" && items[linkSel]) {
    // The note for line k with a given kind (null: nothing drawn yet), and its mark.
    const noteFor = (k, type, end, mark) => {
      const pair = items[k];
      return (
        <>
          <strong>Line {k + 1}:</strong>{" "}
          {pair.note || (
            <>
              <code>{pair.a}</code> — <code>{pair.b}</code>
              {" · "}
              {type ? <span className="go3-mtray-kind"><LineGlyph type={type} end={end ?? defaultEnd(type)} len={28} /> {LINK_LABEL[type]}</span> : emptyIsNone ? "empty: no line" : "no line yet"}
            </>
          )}
          {mark && <span className="go1-mark" aria-hidden="true"> {mark}</span>}
        </>
      );
    };
    const v = parseLink(answers[linkSel]);
    const st = gradedState(linkSel);
    // Every note this bar can show sits in the same place, all but one invisible, so the bar
    // has the height of the longest and the diagram below never moves.
    const kinds = [...linkTypes(check, set), null];
    lineNote = (
      <p className="go3-mtray-note go3-note-stack">
        {items.flatMap((_, k) => kinds.map((type) => (
          <span key={`${k}-${type}`} className="is-ghost" aria-hidden="true">{noteFor(k, type, null, "✓")}</span>
        )))}
        <span>{noteFor(linkSel, v.type, v.end, st ? (st === "right" ? "✓" : "✗") : null)}</span>
      </p>
    );
  }

  // "Show me how": which move this check is answered with.
  let demoVariant = null;
  if (check.type === "link") {
    if (draw) demoVariant = "wire";
    else if (canDragKinds) demoVariant = "kind";
    else if (asksMult(check, linkFixedType(check, set) ?? "association")) demoVariant = "mult";
  } else if (check.type === "sort") {
    demoVariant = check.preview ? "preview" : check.board === "bins" ? "bins" : "deck";
  } else if (check.type === "rename") {
    demoVariant = check.editor === "sign" ? "sign" : "type";
  }

  const numbers = check.type === "sort" && check.layout !== "list" ? itemNumbers(set.segments) : [];

  return (
    <section className="go1-check" aria-labelledby={`go1-check-${concept.id}`}>
      <div className="go1-check-top">
        <div>
          <span className="go1-eyebrow">Check yourself · {set.title}</span>
          <h3 id={`go1-check-${concept.id}`}>{check.prompt}</h3>
        </div>
        <div className="go1-check-meta">
          {level === "hard" && <span className="go1-check-set"><span className="go1-hard-badge">Harder</span></span>}
          {hasHard && (hardUnlocked ? (
            <div className="go1-level" role="group" aria-label="Difficulty">
              {[["standard", "Standard"], ["hard", "Harder"]].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="go1-level-btn"
                  aria-pressed={level === id}
                  onClick={() => level !== id && openSet(id, id === "standard" ? nextStandardSet(check.sets.length, triedSets, -1) : 0)}
                  disabled={saving}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            // Locked: the same switch, with Harder filling up one third per set right in a row.
            <div className="go1-level-wrap">
              <div className="go1-level" role="group" aria-label="Difficulty">
                <button type="button" className="go1-level-btn" aria-pressed="true" disabled>Standard</button>
                <span
                  className="go1-level-btn is-locked"
                  style={{ "--fill": `${(Math.min(streak, HARD_UNLOCK_SETS) / HARD_UNLOCK_SETS) * 100}%` }}
                  title={`Locked. Get ${HARD_UNLOCK_SETS} consecutive sets all right on the first attempt to unlock. A mistake starts over.`}
                >
                  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
                    <rect x="2" y="5.5" width="8" height="5.5" rx="1" />
                    <path d="M4 5.5 V4 a2 2 0 0 1 4 0 V5.5" />
                  </svg>
                  Harder
                  <span className="go1-level-count">{Math.min(streak, HARD_UNLOCK_SETS)}/{HARD_UNLOCK_SETS}</span>
                  <span className="go1-sr-only">locked: {Math.min(streak, HARD_UNLOCK_SETS)} of {HARD_UNLOCK_SETS} consecutive sets all right on the first attempt</span>
                </span>
              </div>
              <span className="go1-level-hint">{HARD_UNLOCK_SETS} consecutive first-attempt passes unlock it</span>
            </div>
          ))}
        </div>
      </div>

      {/* "Show me how" first, then the story, then the board. */}
      {!graded && demoVariant && (
        <DragDemo
          id={concept.id}
          variant={demoVariant}
          kind={check.type === "link" ? demoKind(linkTypes(check, set).filter((type) => type !== "none"), draw) : undefined}
          labels={bins.map((bin) => ({ label: bin.label, tone: bin.tone }))}
          list={check.layout === "list"}
          code={check.match === "code"}
          blank={!!set.blank}
          shape={check.shape ?? null}
          shapeNote={check.shapeNote ?? ""}
        />
      )}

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
          signBins={signBinsOf(check)}
          signs={signs}
          onSign={giveSign}
          onInspect={setWhy}
          inspected={pipFocus}
        />
      )}

      {check.type === "sort" && !check.preview && check.board !== "bins" && (
        <>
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
          {check.how && <p className="go1-check-how go1-check-how--block">{check.how}</p>}
          {renderSignClass()}
        </>
      )}

      {check.type === "rename" && check.editor === "override" && (
        <>
          {check.how && <p className="go1-check-how go1-check-how--block">{check.how}</p>}
          {renderOverrides()}
        </>
      )}

      {check.type === "rename" && !check.editor && (
        <>
          {(set.how ?? check.how) && <p className="go1-check-how go1-check-how--block">{set.how ?? check.how}</p>}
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
                      {state === "right" ? (check.rules === "class-name" ? "✓ Good name" : "✓ Correct") : (check.rules === "class-name" ? (rules?.every((r) => r.ok) ? "✗ Doesn't fit the box" : "✗ Breaks a rule") : "✗ Wrong")}
                    </span>
                  )}
                  <label className="go1-rename-name">
                    <span className="go1-sr-only">{check.fieldLabel ?? "Class name"} for: {box.context}</span>
                    <input
                      type="text"
                      value={answers[i] ?? ""}
                      onChange={(event) => answer(i, event.target.value)}
                      onFocus={() => gradedState(i) && setWhy(i)}
                      placeholder={set.blank ? "Type a name" : undefined}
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
          {check.how && <p className="go1-check-how go1-check-how--block">{check.how}</p>}
          <div className={`go3-editor ${kindDrag || multDrag ? "is-dragging" : ""}`} ref={editorRef} >
            <figure className="go3-canvas">
              <figcaption className="go3-canvas-bar">
                <span className="go1-eyebrow">Diagram</span>
                <span className="go3-canvas-tip">
                  {multDrag
                    ? multDrag.over === null
                      ? `Drop ${multDrag.value} in a box at the end of a line.`
                      : `It goes next to ${items[multDrag.over][multDrag.side] ?? "…"}.`
                    : kindDrag
                    ? kindDrag.over === null
                      ? `Drop ${LINK_LABEL[kindDrag.type].toLowerCase()} on a line.`
                      : DIRECTIONAL.includes(kindDrag.type)
                        ? `Drop it nearer the ${kindDrag.type === "inheritance" ? "parent" : "whole"}: the ${kindDrag.type === "inheritance" ? "triangle" : "diamond"} goes there.`
                        : `Drop it on line ${kindDrag.over + 1}.`
                    : draw
                      ? drawKinds.some((type) => DIRECTIONAL.includes(type))
                        ? !drawKinds.includes("inheritance")
                          ? "Pick a kind, then drag from one class onto another. A diamond goes at the class you start from."
                          : drawKinds.some((type) => type === "aggregation" || type === "composition")
                            ? "Pick a kind, then drag: from the whole onto the part, or from the child onto the parent."
                            : "Pick a kind, then drag from one class onto another. For inheritance, drag from the child onto the parent."
                        : "Drag from one class onto another to draw a line."
                      : canDragKinds
                      ? "Drag a line onto a numbered connection. Drag a box to move it."
                      : "Select a line or its number to edit it. Drag a box to move it."}
                </span>
                {anyMoved && (
                  <button type="button" className="go3-canvas-reset" onClick={() => setMoved({})}>Reset layout</button>
                )}
              </figcaption>
              {draw && (
                <div className="go3-tray" role="group" aria-label="Drawing lines">
                  <span className="go3-tray-label">Draw a line</span>
                  {drawKinds.length === 1 ? (
                    <span className="go3-piece is-static">
                      <LineGlyph type={drawKind} end={defaultEnd(drawKind)} len={40} />
                      <span className="go3-piece-name">{LINK_LABEL[drawKind]}</span>
                      <span className="go3-piece-help">{KIND_HELP[drawKind]}</span>
                    </span>
                  ) : drawKinds.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`go3-piece is-pick ${drawKind === type ? "is-on" : ""}`}
                      aria-pressed={drawKind === type}
                      onClick={() => setDrawPick(type)}
                      disabled={saving || Boolean(graded)}
                      title={`Draw the next line as ${LINK_LABEL[type].toLowerCase()}`}
                    >
                      <LineGlyph type={type} end={defaultEnd(type)} len={40} />
                      <span className="go3-piece-name">{LINK_LABEL[type]}</span>
                      <span className="go3-piece-help">{KIND_HELP[type]}</span>
                    </button>
                  ))}
                  {lineNote}
                </div>
              )}
              {canDragKinds && (
                <div className="go3-tray" role="group" aria-label="Line kinds: drag one onto a connection">
                  <span className="go3-tray-label">Drag a line</span>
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
                  {lineNote}
                </div>
              )}
              {multAsked && (
                <div className="go3-tray go3-mtray" role="group" aria-label="Multiplicities: drag one into a box at the end of a line">
                  <span className="go3-tray-label">Drag a number</span>
                  {MULT_CHIPS.map(([value, words]) => (
                    <button
                      key={value}
                      type="button"
                      className={`go3-mchip ${multDrag?.value === value ? "is-dragging" : ""}`}
                      onPointerDown={(event) => startMultDrag(event, value)}
                      onClick={() => fillMult(value)}
                      disabled={locked(linkSel) || saving}
                      title={`${words}. Drag it into a box at the end of a line, or click to fill the highlighted box`}
                    >
                      <code>{value}</code>
                    </button>
                  ))}
                  {!canDragKinds && !draw && lineNote}
                </div>
              )}
              <UmlDiagram
                w={set.w}
                h={set.h}
                sx={1.35}
                sy={1.5}
                members
                classes={linkClasses}
                links={linkDiagram}
                onPick={setSelected}
                picked={selected}
                onMoveClass={draw ? undefined : moveClass}
                onConnect={draw && !graded ? connect : undefined}
                renderSlot={renderSlot}
                onRemove={(i) => { setSelected(i); answer(i, encodeLink({})); }}
                onFlip={(i) => { setSelected(i); const v = parseLink(answers[i]); setLink(i, { end: v.end === "a" ? "b" : "a" }); }}
                title="Your diagram so far"
              />
            </figure>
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
            <strong>All {scoredCount} correct.</strong> {concept.summary}
            {streakNote}
          </LessonFeedback>
        ) : (
          <LessonFeedback tone="warn">
            <strong>{rightCount} of {scoredCount} correct.</strong> Select one marked ✗ to see why, then try a different set.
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
        {(!graded || saving) && (
          <button
            type="button"
            className="go1-btn go1-btn--primary"
            onClick={runCheck}
            disabled={!allAnswered || Boolean(graded) || saving}
          >
            {saving ? "Checking…" : "Check"}
          </button>
        )}
        {!graded && !saving && (
          <button
            type="button"
            className="go1-btn go1-btn--reset"
            onClick={resetAnswers}
            disabled={!anyChanged}
            title="Clear all your answers and start this set again"
          >
            ↺ Reset
          </button>
        )}
        {justUnlocked && allRight && (
          <button type="button" className="go1-btn go1-btn--primary" onClick={() => openSet("hard", 0)} disabled={saving}>
            Try a harder set
          </button>
        )}
        {sets.length > 1 && graded && !saving && (
          <button type="button" className={`go1-btn${justUnlocked ? "" : " go1-btn--primary"}`} onClick={nextSet}>
            Try a different set
          </button>
        )}
        {!graded && unanswered > 0 && <span className="go1-check-left">{unanswered} left</span>}
      </div>
    </section>
  );
}
