/*
 * formationGrade.js: grades what the learner types in guided Class Diagram Formation.
 * Purpose: one try per box, so a wrong answer has to teach: Pip says which rule it broke, never
 * what the right answer is.
 * What it does: gradeClassName / gradeAttribute / gradeMethod(typed, answer) → { ok, problems }.
 * problems are hints in Pip's voice: they quote what was typed and name the rule it broke, never
 * the answer.
 */

export const CLASS_NAME_RULES = [
  "One word: no spaces, underscores or symbols.",
  "Starts with a capital letter, and so does each joined word (PascalCase).",
  "Singular: it names one thing, not many.",
];
export const ATTRIBUTE_RULES = [
  "Visibility sign first: data is hidden, so other classes can't change it directly.",
  "Then the name in camelCase: lowercase first, each joined word capitalised.",
  "Then a colon and the type: name : Type.",
];
export const METHOD_RULES = [
  "Visibility sign first: other classes need to call it.",
  "Then the name in camelCase, with parentheses after it: name().",
  "Then a colon and the return type: name() : Type.",
];

const lower = (s) => s.toLowerCase();

/*
 * ID-style attributes (a number, an id, a code like an ISBN): a whole number counts, but Pip
 * notes that text works too, since many real IDs have letters or leading zeros.
 */
const idLike = (name) => /(number|num|no|id|isbn)$/i.test(name);
const NUMBER_FOR_ID = ["int", "long"];
/**
 * Testing-only answer key for Challenge mode: an answer line and the same line with each other
 * type it accepts (sameType and the ID rule in gradeChallengeLines).
 */
export function challengeAnswer(line) {
  const m = /^(.*:\s*)([\w<>[\]]+)\s*$/.exec(line);
  const name = /([A-Za-z_]\w*)\s*(\([^)]*\))?\s*:/.exec(line);
  if (!m || !name) return [line];
  const type = m[2];
  const also = type === "Date" ? ["String", "int"] : !name[2] && type === "String" && idLike(name[1]) ? ["int"] : [];
  return [line, ...also.map((other) => `${m[1]}${other}`)];
}
export const idNote = (line) => `"${line}": String works too, since many IDs have letters or leading zeros.`;
/*
 * Dates and times: DateTime is the standard, but a String or a whole number (a timestamp)
 * counts too, with a note saying so.
 */
const DATE_TYPES = ["DateTime", "Date", "LocalDateTime", "LocalDate", "LocalTime", "Time", "Timestamp"];
const DATE_ALSO = ["String", "int", "long"];
export const dateNote = (line, type) => `"${line}": DateTime is the standard, but ${type} is accepted.`;
// One or two letters off: a typo, not a different word.
function nearly(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  if (a === b || Math.abs(a.length - b.length) > 2) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length] <= 2;
}
const hasCi = (list, word) => list.some((item) => lower(item) === lower(word));
// "List<Item>" counts as "List".
const baseType = (type) => type.replace(/\s+/g, "").replace(/<.*>$/, "");

export function gradeClassName(typed, accept) {
  const name = typed.trim();
  if (accept.includes(name)) return { ok: true, problems: [] };
  const problems = [];
  const q = `"${name}"`;
  if (/[^A-Za-z0-9]/.test(name)) problems.push(`${q} isn't one word: a class name has no spaces, underscores or symbols.`);
  else if (/^\d/.test(name)) problems.push(`${q} starts with a number, and a class name can't.`);
  else if (/^[a-z]/.test(name)) problems.push(`${q} starts with a small letter: a class name starts with a capital.`);
  else if (name.length > 1 && name === name.toUpperCase()) problems.push(`${q} is all capitals: only the first letter of each joined word is a capital (PascalCase).`);
  else if (hasCi(accept, name)) problems.push(`In ${q}, each joined word should start with a capital letter (PascalCase).`);
  const joined = name.replace(/[^A-Za-z0-9]/g, "");
  const plural = accept.some((a) => [`${lower(a)}s`, `${lower(a)}es`].includes(lower(joined)));
  if (plural) problems.push(`${q} is plural: a class describes one thing, so its name is singular.`);
  if (!problems.length && !hasCi(accept, joined)) {
    problems.push(accept.some((a) => nearly(joined, a))
      ? `${q} looks like a typo: check its spelling against the highlighted word.`
      : `${q} isn't the thing the highlighted word names. Which kind of thing does the app keep many of?`);
  }
  return { ok: false, problems };
}

function signProblem(sign, want, kind, line) {
  if (!sign) return `"${line}" has no visibility sign: ${kind === "attr" ? "an attribute" : "a method"} line starts with one.`;
  if (sign === want) return null;
  return kind === "attr"
    ? `You used "${sign}": should other classes change this data directly? Pick the sign that keeps it hidden.`
    : `You used "${sign}", but other classes need to call this. Pick the sign that lets them.`;
}

function nameProblems(name, accept, kind) {
  const what = kind === "attr" ? "Attribute" : "Method";
  if (!name) return [`Write the ${kind === "attr" ? "attribute" : "method"}'s name after the sign.`];
  const q = `"${name}"`;
  if (/\s/.test(name)) return [`${q} is more than one word: ${what.toLowerCase()} names join the words in camelCase.`];
  if (/[^A-Za-z0-9]/.test(name)) return [`${q} has a symbol in it: ${what.toLowerCase()} names use only letters and numbers.`];
  if (/^[A-Z]/.test(name)) return [`${q} starts with a capital: ${what.toLowerCase()} names start with a lowercase letter (camelCase).`];
  if (accept.includes(name)) return [];
  if (hasCi(accept, name)) return [`In ${q}, each joined word after the first should start with a capital letter (camelCase).`];
  if (accept.some((a) => nearly(name, a))) return [`${q} looks like a typo: check its spelling against the highlighted words.`];
  return [kind === "attr"
    ? `${q} isn't what the highlighted words describe.`
    : `${q} isn't the action in the highlighted words.`];
}

function typeProblem(type, accept, kind) {
  if (!type) return kind === "attr" ? "Add the type after the colon." : "Add the return type after the colon.";
  const base = baseType(type);
  if (accept.includes(base)) return null;
  if (hasCi(accept, base)) return `"${type}": types are written exactly, so check the capital letters.`;
  return kind === "attr"
    ? `"${type}" doesn't fit this value. Is it text, a whole number, a decimal, a date or a list?`
    : `"${type}" doesn't fit as the return type. Does this action hand a value back?`;
}

export function gradeAttribute(typed, answer) {
  const line = typed.trim();
  const sign = /^[-+#~]/.test(line) ? line[0] : "";
  const rest = line.slice(sign.length).trim();
  const problems = [];
  const signIssue = signProblem(sign, "-", "attr", line);
  if (signIssue) problems.push(signIssue);
  if (rest.includes("(")) {
    problems.push(`"${line}" has parentheses, but attributes have none: those are for methods.`);
    return { ok: false, problems };
  }
  const colon = rest.indexOf(":");
  const name = (colon < 0 ? rest : rest.slice(0, colon)).trim();
  const type = colon < 0 ? "" : rest.slice(colon + 1).trim();
  problems.push(...nameProblems(name, answer.names, "attr"));
  if (colon < 0) problems.push(`"${line}" has no type: after the name, put a colon and the type.`);
  else {
    const typeIssue = typeProblem(type, answer.types, "attr");
    if (typeIssue) problems.push(typeIssue);
  }
  const ok = problems.length === 0;
  const typedType = baseType(type);
  const note = !ok ? ""
    : DATE_TYPES.includes(answer.types[0]) && DATE_ALSO.includes(typedType) ? dateNote(line, typedType)
      : NUMBER_FOR_ID.includes(typedType) && answer.types.includes("String") && idLike(name) ? idNote(line) : "";
  return { ok, problems, note };
}

export function gradeMethod(typed, answer) {
  const line = typed.trim();
  const sign = /^[-+#~]/.test(line) ? line[0] : "";
  const rest = line.slice(sign.length).trim();
  const problems = [];
  const signIssue = signProblem(sign, "+", "method", line);
  if (signIssue) problems.push(signIssue);
  const open = rest.indexOf("(");
  const close = rest.indexOf(")", open + 1);
  if (open < 0 || close < 0) {
    problems.push(...nameProblems(rest.split(":")[0].trim(), answer.names, "method"));
    problems.push(`"${line}" has no parentheses: a method has them after its name, even when it takes nothing.`);
    return { ok: false, problems };
  }
  problems.push(...nameProblems(rest.slice(0, open).trim(), answer.names, "method"));
  // Parameters are optional; written ones follow UML: name : Type.
  const params = rest.slice(open + 1, close).trim();
  if (params && params.split(",").some((p) => !/^\s*\w+\s*:\s*[\w<>[\]]+\s*$/.test(p))) {
    problems.push(`"(${params})": parameters in UML are written name : Type, or leave the parentheses empty.`);
  }
  const after = rest.slice(close + 1).trim();
  if (!after.startsWith(":")) problems.push(`"${line}" has no return type: after the parentheses, put a colon and the type.`);
  else {
    const typeIssue = typeProblem(after.slice(1).trim(), answer.returns, "method");
    if (typeIssue) problems.push(typeIssue);
  }
  return { ok: problems.length === 0, problems };
}

/*
 * Challenge mode: the learner types the whole class with no highlights. Each line is matched
 * with the answer lines (in any order). Pip only says what is wrong in a line (the sign, the
 * type, the parameters, the name), never what it should be.
 */
const SAME_TYPE = [["double", "float"], ["int", "long"], ["Date", "LocalDate", "DateTime", "LocalDateTime", "Timestamp"]];
const typeKey = (type) => {
  const t = baseType(type);
  return SAME_TYPE.find((group) => group.includes(t))?.[0] ?? t;
};
// A date or time may also be kept as text or a number (a timestamp).
const sameType = (want, got) => want === got || (want === "Date" && ["String", "int"].includes(got));

/** "- name: Type" or "+ name(p: T): Type" → parts, or null when it isn't in UML form. */
export function parseUmlLine(text) {
  const m = /^\s*([-+#~])\s*([A-Za-z_]\w*)\s*(\(([^)]*)\))?\s*:\s*([\w<>[\]]+)\s*$/.exec(text);
  if (!m) return null;
  const params = m[3] === undefined ? null : m[4].trim()
    ? m[4].split(",").map((p) => { const t = /^\s*\w+\s*:\s*([\w<>[\]]+)\s*$/.exec(p); return t ? typeKey(t[1]) : "?"; })
    : [];
  return { sign: m[1], name: m[2], params, type: typeKey(m[5]) };
}

const letters = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const words = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/\s+/).sort().join(" ");
// Words that add nothing to a name: "healthPoints" or "healthValue" still means "health".
// "seatLimit" and "maxSeats" both mean the seats.
const FILLER = new Set(["point", "points", "pts", "value", "val", "amount", "count", "number", "num", "no", "total", "current", "data", "info", "max", "maximum", "min", "minimum", "limit", "limits"]);
// Question words at the start of a name: "checkIfFull", "isFull" and "hasRoom" ask something.
const ASK = new Set(["is", "has", "can", "check", "if", "get"]);
const singular = (w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
function coreWords(name) {
  const list = name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/\s+/).filter(Boolean);
  let start = 0;
  while (start < list.length - 1 && ASK.has(list[start])) start += 1;
  return list.slice(start).filter((w) => !FILLER.has(w)).map(singular).sort().join(" ");
}
// Close enough to the answer's name: the same words (filler words aside), or one name inside the
// other (most of it).
function sameName(typed, answer) {
  const a = letters(typed), b = letters(answer);
  if (a === b || words(typed) === words(answer)) return true;
  const core = coreWords(typed);
  if (core && core === coreWords(answer)) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= 4 && long.includes(short) && short.length / long.length >= 0.6;
}

/**
 * Grades one compartment. lines: what was typed (blank rows skipped); answers: the answer lines.
 * → { results: [{ ok, mistake }] per typed row, found, missing }.
 */
export function gradeChallengeLines(lines, answers, kind) {
  const wanted = answers.map(parseUmlLine);
  const used = new Set();
  const typeWord = kind === "method" ? "return type" : "type";
  const results = lines.map((line) => {
    if (!line.trim()) return null;
    const got = parseUmlLine(line);
    if (!got || (kind === "method") !== (got.params !== null)) {
      return { ok: false, mistake: `"${line.trim()}" isn't written as ${kind === "method" ? "a method" : "an attribute"} line.` };
    }
    if (/^[A-Z]/.test(got.name)) return { ok: false, mistake: `"${line.trim()}": the name isn't camelCase.` };
    let close = wanted.map((w, i) => ({ w, i })).filter(({ w, i }) => !used.has(i) && sameName(got.name, w.name));
    // One or two letters off ("couseCode"): the right line, with its name misspelled.
    let misspelled = false;
    if (!close.length) {
      close = wanted.map((w, i) => ({ w, i })).filter(({ w, i }) => !used.has(i) && got.name.length >= 5 && nearly(got.name, w.name));
      misspelled = close.length > 0;
    }
    if (!close.length) {
      const twice = wanted.some((w, i) => used.has(i) && sameName(got.name, w.name));
      return { ok: false, extra: true, mistake: twice ? `"${line.trim()}" is listed twice.` : `"${line.trim()}" isn't part of this class.` };
    }
    const off = (w) => [
      misspelled && "the name's spelling",
      w.sign !== got.sign && "the visibility sign",
      kind === "method" && (w.params.length !== got.params.length || w.params.some((p, i) => !sameType(p, got.params[i]))) && "the parameters",
      !sameType(w.type, got.type) && !numberForId(w) && `the ${typeWord}`,
    ].filter(Boolean);
    // An ID kept as text may also be written as a whole number.
    const numberForId = (w) => kind !== "method" && w.type === "String" && got.type === "int" && idLike(w.name);
    const best = close.reduce((a, b) => (off(b.w).length < off(a.w).length ? b : a));
    used.add(best.i);
    const wrong = off(best.w);
    const dateAlso = best.w.type === "Date" && ["String", "int"].includes(got.type);
    if (!wrong.length) return { ok: true, mistake: "", note: numberForId(best.w) ? idNote(line.trim()) : dateAlso ? dateNote(line.trim(), baseType(/:\s*([\w<>[\]]+)\s*$/.exec(line)[1])) : "" };
    const list = wrong.length > 1 ? `${wrong.slice(0, -1).join(", ")} and ${wrong[wrong.length - 1]} are` : `${wrong[0]} ${wrong[0] === "the parameters" ? "are" : "is"}`;
    return { ok: false, mistake: `"${line.trim()}": ${list} wrong.` };
  });
  const found = results.filter((r) => r?.ok).length;
  // extra: lines that match nothing in the class (they cost a point in Challenge mode).
  const extra = results.filter((r) => r?.extra).length;
  return { results, found, extra, missing: answers.length - used.size };
}
