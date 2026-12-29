/*
 * linkFeedback.js: what Pip says about a wrong line on a GO3 diagram check.
 * Purpose: feedback that points at the part of the learner's line that is off (the kind of line,
 * the end the symbol is on, or a number) and sends them back to the story with a question,
 * without ever naming the correct line or number.
 * What it does: linkFeedback(check, set, pair, value) returns
 *   { part, drawn, story, ask }
 *   part:  a short tag for what is off ("Wrong kind of line", "Symbol at the wrong end", ...)
 *   drawn: the learner's own line read back in words (only the part being talked about)
 *   story: the sentence of the story (or the pair's note) about these two classes, or null
 *   ask:   a question aimed at the learner's choice, to rethink it
 * Text in «» is code (class names, numbers).
 */
import { linkResult, normMult, parseLink } from "../../questionBank/linkCheck.js";

const an = (name) => `${/^[AEIOU]/i.test(name) ? "an" : "a"} ${name}`;
const plural = (name) => {
  if (name === "Person") return "people";
  if (/(s|x|ch|sh)$/.test(name)) return `${name}es`;
  if (/[^aeiou]y$/.test(name)) return `${name.slice(0, -1)}ies`;
  return `${name}s`;
};

// "How many" in words, for a number the learner wrote.
function howMany(mult, name) {
  const m = normMult(mult);
  if (m === "1") return `exactly one ${name}`;
  if (m === "0..1") return `at most one ${name} (maybe none)`;
  if (m === "*") return `any number of ${plural(name)}, even none`;
  const atLeast = m.match(/^(\d+)\.\.\*$/);
  if (atLeast) return `at least ${atLeast[1] === "1" ? "one" : atLeast[1]} ${atLeast[1] === "1" ? name : plural(name)}`;
  const range = m.match(/^(\d+)\.\.(\d+)$/);
  if (range) return `${range[1]} to ${range[2]} ${plural(name)}`;
  if (/^\d+$/.test(m)) return `exactly ${m} ${plural(name)}`;
  return null;
}

// The four families a line can belong to: what the learner has to tell apart.
const family = (type) => (type === "aggregation" || type === "composition" ? "whole" : type || "none");

// "OrderItem" -> /order ?items?/i : a class name as it would appear in a sentence.
function nameWords(name) {
  const words = name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(" ");
  const last = words.pop();
  const lastForms = [last, `${last}s`, `${last}es`, last.replace(/y$/, "ies"), last.replace(/fe?$/, "ves")].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return [...words, `(?:${[...new Set(lastForms)].join("|")})`].join("[\\s-]?");
}

// The bit of the story about classes a and b: the clause (between ; and .) naming both, else the
// sentence naming both. Longer class names that contain a shorter one (DigitalProduct, Product)
// are blanked first, so "a digital product" doesn't count as "a product".
export function storyAbout(story, a, b, classNames = []) {
  if (!story) return null;
  return findAbout(story, a, b, classNames, false) ?? findAbout(story, a, b, classNames, true);
}

// short: also accept the last word of a two-word name on its own ("class" for FitnessClass),
// as long as that word isn't a class of its own.
function findAbout(story, a, b, classNames, short) {
  const shortName = (name) => {
    const words = name.replace(/([a-z])([A-Z])/g, "$1 $2").split(" ");
    const last = words.at(-1);
    return words.length > 1 && !classNames.some((c) => c.toLowerCase() === last.toLowerCase()) ? last : name;
  };
  const mentions = (text, full) => {
    const name = short ? shortName(full) : full;
    let t = text;
    for (const other of classNames) {
      if (other !== name && other.length > name.length && other.toLowerCase().includes(name.toLowerCase())) {
        t = t.replace(new RegExp(`\\b${nameWords(other)}\\b`, "gi"), " ");
      }
    }
    return new RegExp(`\\b${nameWords(name)}\\b`, "i").test(t);
  };
  const sentences = story.match(/[^.!?]+[.!?]?/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
  for (const sentence of sentences) {
    const clauses = sentence.split(/;\s*/);
    const hit = clauses.filter((c) => mentions(c, a) && mentions(c, b));
    if (hit.length) return hit.map((c) => c.replace(/[.;]$/, "")).join("; ") + ".";
  }
  const both = sentences.filter((s) => mentions(s, a) && mentions(s, b));
  return both.length ? both.join(" ") : null;
}

// The learner's line, read back as what it claims (without numbers).
function claim(pair, v) {
  const A = `«${pair.a}»`;
  const B = `«${pair.b}»`;
  if (v.type === "none") return `No line: you said ${A} and ${B} are never connected.`;
  if (v.type === "association") return `A plain line: you said ${A} and ${B} work together, and neither is part of the other.`;
  const [top, other] = v.end === "b" ? [pair.b, pair.a] : [pair.a, pair.b];
  if (v.type === "inheritance") return `A triangle at «${top}»: you said ${an(other).replace(other, `«${other}»`)} is a kind of «${top}».`;
  if (v.type === "aggregation") return `A hollow diamond at «${top}»: you said ${an(other).replace(other, `«${other}»`)} is part of ${an(top).replace(top, `«${top}»`)}, and lives on if it is deleted.`;
  return `A filled diamond at «${top}»: you said ${an(other).replace(other, `«${other}»`)} is part of ${an(top).replace(top, `«${top}»`)}, and is deleted with it.`;
}

// A question that makes the learner test their own choice against the story. It is picked by
// what they chose and what they need to tell apart, and never names the line to use.
function askKind(pair, chosen, right) {
  const A = `«${pair.a}»`;
  const B = `«${pair.b}»`;
  const c = family(chosen);
  const r = family(right);
  if (r === "none") return `Look for a sentence that names both ${A} and ${B}. If the story never puts them together, should anything join them?`;
  if (c === "none") return `The story does bring ${A} and ${B} together. What does it say they do with each other?`;
  if (c === "inheritance" || r === "inheritance") {
    return c === "inheritance"
      ? `Say your triangle out loud as a sentence: "${an(pair.a)} is a kind of ${pair.b}" or the other way round. Does the story really say that, or do they just deal with each other?`
      : `Try two sentences: "${an(pair.a)} is a kind of ${pair.b}" and "${an(pair.b)} is a kind of ${pair.a}". Is either one true?`;
  }
  if (c === "whole" && r === "whole") {
    return `You're right that one is part of the other. The two diamonds differ in one thing: when the whole is deleted, what happens to its parts? What does the story say?`;
  }
  if (c === "whole") return `A diamond means one is built out of the other, like wheels are part of a car. Is that what the story says about ${A} and ${B}?`;
  return `A plain line means they only work together. Does the story say one is made of, or contains, the other?`;
}

function askEnd(pair, v) {
  const [top, other] = v.end === "b" ? [pair.b, pair.a] : [pair.a, pair.b];
  if (v.type === "inheritance") {
    return `Your triangle points to «${top}», so you said ${an(other)} is a kind of ${top}. Read that sentence out loud: is it that way round, or the other way?`;
  }
  return `Your diamond is at «${top}», so you made «${top}» the whole and «${other}» the part. Which one does the story say is made of the other?`;
}

export function linkFeedback(check, set, pair, value) {
  const v = parseLink(value);
  const r = linkResult(check, pair, value);
  const names = (set?.classes ?? []).map((c) => c.name);
  const story = pair.note || storyAbout(set?.story, pair.a, pair.b, names);
  // With no sentence to point at, the pair's own hint (a question written for it) helps.
  const own = !story && pair.hint ? " " + pair.hint.replaceAll("{A}", `«${pair.a}»`).replaceAll("{B}", `«${pair.b}»`) : "";
  if (!r.typeOk) return { part: pair.type === "none" && v.type ? "Check this line" : "Wrong kind of line", drawn: claim(pair, v), story, ask: askKind(pair, v.type, pair.type) + own };
  if (!r.endOk) return { part: "Symbol at the wrong end", drawn: claim(pair, v), story, ask: askEnd(pair, v) };
  // The kind and end are right: the numbers. Read back each wrong one, then ask the question
  // that sets it, one side at a time.
  const wrong = [];
  if (!r.bOk) wrong.push({ at: pair.b, from: pair.a, value: v.b });
  if (!r.aOk) wrong.push({ at: pair.a, from: pair.b, value: v.a });
  const drawn = wrong.map((w) => {
    const says = howMany(w.value, w.at);
    return says
      ? `Next to «${w.at}» you put «${w.value.trim()}»: that says each ${w.from} has ${says}.`
      : `Next to «${w.at}» you put «${w.value.trim()}», which isn't a multiplicity.`;
  }).join(" ");
  const ask = wrong.map((w) => `How many ${plural(w.at)} can one ${w.from} have? Is it ever zero? Can it be more than one?`).join(" ");
  return { part: wrong.length > 1 ? "Both numbers are off" : `Wrong number next to ${wrong[0]?.at ?? ""}`, drawn, story, ask };
}
