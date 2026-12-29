/*
 * linkCheck.js: the rules of a relationship line (GO3, Relationships and Multiplicity).
 * Purpose: one place that knows how a line between two classes is written and read, shared by
 * the "draw the line" check, the diagrams and the content checks.
 * What it does:
 *   - a pair (from go3Concepts.js) is { a, b, type, end, mult }: classes a and b, the line type,
 *     which end gets the diamond or triangle ("a" or "b"), and the multiplicity [next to a, next to b].
 *   - a learner's answer is stored as one string "type|end|multA|multB" (parseLink / encodeLink).
 *   - linkResult grades an answer; readLink says a line in words ("Each Customer has any number of Orders.").
 */

export const LINK_TYPES = [
  { id: "association", label: "Association" },
  { id: "aggregation", label: "Aggregation" },
  { id: "composition", label: "Composition" },
  { id: "inheritance", label: "Inheritance" },
  { id: "none", label: "No line" },
];
export const LINK_LABEL = Object.fromEntries(LINK_TYPES.map((t) => [t.id, t.label]));

// Types with a symbol at one end (diamond at the whole, triangle at the parent).
export const DIRECTIONAL = ["aggregation", "composition", "inheritance"];
// Where the symbol starts when a type is picked: diamond on the left, triangle on the right.
export const defaultEnd = (type) => (type === "inheritance" ? "b" : DIRECTIONAL.includes(type) ? "a" : "");
// Types that carry multiplicity (inheritance never does).
export const hasMult = (type) => ["association", "aggregation", "composition"].includes(type);

export function parseLink(value) {
  const [type = "", end = "", a = "", b = ""] = String(value ?? "").split("|");
  return { type, end, a, b };
}

export const encodeLink = ({ type = "", end = "", a = "", b = "" }) =>
  [type, end, String(a).replace(/\|/g, ""), String(b).replace(/\|/g, "")].join("|");

// "0..*" and "*" mean the same; so do "1..1" and "1". Spaces don't matter.
export function normMult(value) {
  let s = String(value ?? "").replace(/\s+/g, "").replace(/…|\.{3}/g, "..");
  if (s === "0..*" || s === "0..n" || s === "n") s = "*";
  const range = s.match(/^(\d+)\.\.(\d+)$/);
  if (range && range[1] === range[2]) s = range[1];
  return s;
}

/**
 * Testing-only answer keys: a multiplicity with the other ways of writing it that count the same
 * (normMult): "0..* (same as *, 0..n, n)", "1 (same as 1..1)".
 */
export function multAnswer(value) {
  const m = normMult(value);
  const same = m === "*" ? ["0..*", "*", "0..n", "n"] : /^\d+$/.test(m) ? [m, `${m}..${m}`] : [String(value)];
  const main = String(value);
  const rest = same.filter((form) => form !== main);
  return rest.length ? `${main} (same as ${rest.join(", ")})` : main;
}

// Is a multiplicity written in a form UML allows? (1, 0..1, *, 1..*, 2..4)
export const validMult = (value) => /^(\d+|\*|\d+\.\.(\d+|\*))$/.test(normMult(value));

// check.mult: the check asks for multiplicity (for the types that carry it).
export const asksMult = (check, type) => Boolean(check.mult) && hasMult(type);

export function linkResult(check, pair, value) {
  const v = parseLink(value);
  const typeOk = v.type === pair.type;
  const endOk = !typeOk || !DIRECTIONAL.includes(pair.type) || v.end === pair.end;
  const needsMult = typeOk && asksMult(check, pair.type) && Boolean(pair.mult);
  const aOk = !needsMult || normMult(v.a) === normMult(pair.mult[0]);
  const bOk = !needsMult || normMult(v.b) === normMult(pair.mult[1]);
  return { typeOk, endOk, aOk, bOk, ok: typeOk && endOk && aOk && bOk };
}

export function linkAnswered(check, value) {
  const v = parseLink(value);
  if (!v.type) return false;
  return !asksMult(check, v.type) || (v.a.trim() !== "" && v.b.trim() !== "");
}

/* ---------- reading a line in words ---------- */
const an = (name) => `${/^[AEIOU]/i.test(name) ? "an" : "a"} ${name}`;
const plural = (name) => {
  if (/(s|x|ch|sh)$/.test(name)) return `${name}es`;
  if (/[^aeiou]y$/.test(name)) return `${name.slice(0, -1)}ies`;
  return `${name}s`;
};

// "How many" in words, with the class name in the right number.
function many(mult, name) {
  const m = normMult(mult);
  if (m === "1") return `exactly one ${name}`;
  if (m === "0..1") return `at most one ${name}`;
  if (m === "*") return `any number of ${plural(name)}`;
  const atLeast = m.match(/^(\d+)\.\.\*$/);
  if (atLeast) return `at least ${atLeast[1] === "1" ? "one" : atLeast[1]} ${atLeast[1] === "1" ? name : plural(name)}`;
  const range = m.match(/^(\d+)\.\.(\d+)$/);
  if (range) return `${range[1]} to ${range[2]} ${plural(name)}`;
  if (/^\d+$/.test(m)) return `exactly ${m} ${plural(name)}`;
  return `${m} ${name}`;
}

// link: { a, b, type, end, ma, mb } (ma / mb: the multiplicity next to a / b).
export function readLink(link) {
  const { a, b, type, end, ma, mb } = link;
  if (type === "none") return `No line: the story never connects ${a} and ${b}.`;
  if (type === "inheritance") {
    const [child, parent] = end === "a" ? [b, a] : [a, b];
    return `Inheritance: ${an(child)} is a kind of ${parent}, so it gets everything ${parent} has. The triangle points to ${parent}.`;
  }
  const counts = [];
  if (mb) counts.push(`Each ${a} has ${many(mb, b)}.`);
  if (ma) counts.push(`Each ${b} has ${many(ma, a)}.`);
  const nums = counts.length ? ` ${counts.join(" ")}` : "";
  if (type === "association") return `Association: ${a} and ${b} work together.${nums}`;
  const [whole, part] = end === "b" ? [b, a] : [a, b];
  if (type === "aggregation") return `Aggregation: ${an(part)} is part of ${an(whole)} but lives on without it (hollow diamond at ${whole}).${nums}`;
  return `Composition: ${an(part)} belongs to its ${whole} and is deleted with it (filled diamond at ${whole}).${nums}`;
}

// The same reading as short labelled rows, for the note beside a diagram when a line is
// selected: { kind, title, rows: [[label, text]] }. It only names this line's own kind.
export function describeLink(link) {
  const { a, b, type, end, ma, mb, label } = link;
  if (type === "none") return { kind: "", title: `${a}   ${b}`, rows: [["line", "none: the story never connects them"]] };
  const named = label ? [["label", label]] : [];
  if (type === "inheritance") {
    const [child, parent] = end === "a" ? [b, a] : [a, b];
    return {
      kind: "inheritance", title: `${child} → ${parent}`,
      rows: [["symbol", `hollow triangle at ${parent}`], ["means", `${an(child)} is a kind of ${parent}`], ["gets", `everything ${parent} has`], ...named],
    };
  }
  const counts = [];
  if (mb) counts.push([`each ${a}`, `has ${many(mb, b)}`]);
  if (ma) counts.push([`each ${b}`, `has ${many(ma, a)}`]);
  if (type === "association") {
    return { kind: "association", title: `${a} — ${b}`, rows: [["symbol", "none, a plain line"], ["means", "they work together"], ...named, ...counts] };
  }
  const [whole, part] = end === "b" ? [b, a] : [a, b];
  const filled = type === "composition";
  return {
    kind: type, title: `${whole} — ${part}`,
    rows: [
      ["symbol", `${filled ? "filled" : "hollow"} diamond at ${whole}`],
      ["means", `${an(part)} is part of ${an(whole)}`],
      [`if ${whole} goes`, filled ? `its ${plural(part)} go too` : `${an(part)} lives on`],
      ...named, ...counts,
    ],
  };
}

// The correct line of a pair, in the shape readLink and the diagrams take.
export const pairLink = (pair) => ({
  a: pair.a, b: pair.b, type: pair.type, end: pair.end,
  ma: pair.mult?.[0] ?? "", mb: pair.mult?.[1] ?? "",
});
