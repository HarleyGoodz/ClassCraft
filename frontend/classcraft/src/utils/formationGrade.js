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
const capitals = (word) => (word.match(/[A-Z]/g) ?? []).length;
const hasCi = (list, word) => list.some((item) => lower(item) === lower(word));
// UML's own type names and Java's wrapper types read as the plain ones: Integer is int.
const PLAIN_TYPE = { Integer: "int", Long: "long", Short: "int", short: "int", Double: "double", Float: "float", Real: "double", Boolean: "boolean" };
// "List<Item>" counts as "List".
const baseType = (type) => {
  const t = type.replace(/\s+/g, "").replace(/<.*>$/, "");
  return PLAIN_TYPE[t] ?? t;
};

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

function nameProblems(name, accept, kind, ctx) {
  const what = kind === "attr" ? "Attribute" : "Method";
  if (!name) return [`Write the ${kind === "attr" ? "attribute" : "method"}'s name after the sign.`];
  const q = `"${name}"`;
  if (/\s/.test(name)) return [`${q} is more than one word: ${what.toLowerCase()} names join the words in camelCase.`];
  if (/[^A-Za-z0-9]/.test(name)) return [`${q} has a symbol in it: ${what.toLowerCase()} names use only letters and numbers.`];
  if (/^[A-Z]/.test(name)) return [`${q} starts with a capital: ${what.toLowerCase()} names start with a lowercase letter (camelCase).`];
  if (accept.includes(name)) return [];
  // "fullname" for "fullName" misses a capital; "checkOutCart" for "checkoutCart" is fine.
  const ci = accept.find((a) => lower(a) === lower(name));
  if (ci && capitals(name) < capitals(ci)) return [`In ${q}, each joined word after the first should start with a capital letter (camelCase).`];
  // The same words, a short form, or part of a longer accepted name (as in Challenge mode),
  // as long as it does not fit another part of the same question (ctx.siblings) as well.
  const fit = (list) => Math.max(0, ...list.map((a) => (lower(a) === lower(name) || sameName(name, a, ctx) ? 100 : partName(name, a, ctx))));
  const own = fit(accept);
  if (own > 0 && own > fit(ctx?.siblings ?? [])) return [];
  if (accept.some((a) => nearly(name, a))) return [`${q} looks like a typo: check its spelling against the highlighted words.`];
  // The name is written correctly (checked above), it just doesn't fit: say so, and why it matters.
  return [kind === "attr"
    ? `${q} is a valid name, but it doesn't describe the highlighted words. A name should say clearly what it holds.`
    : `${q} is a valid name, but it isn't the action in the highlighted words. A name should say clearly what it does.`];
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

/** ctx (optional): { className, text, aliases }, as sameName reads it. */
export function gradeAttribute(typed, answer, ctx) {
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
  problems.push(...nameProblems(name, answer.names, "attr", ctx));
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

export function gradeMethod(typed, answer, ctx) {
  const line = typed.trim();
  const sign = /^[-+#~]/.test(line) ? line[0] : "";
  const rest = line.slice(sign.length).trim();
  const problems = [];
  const signIssue = signProblem(sign, "+", "method", line);
  if (signIssue) problems.push(signIssue);
  const open = rest.indexOf("(");
  const close = rest.indexOf(")", open + 1);
  if (open < 0 || close < 0) {
    problems.push(...nameProblems(rest.split(":")[0].trim(), answer.names, "method", ctx));
    problems.push(`"${line}" has no parentheses: a method has them after its name, even when it takes nothing.`);
    return { ok: false, problems };
  }
  problems.push(...nameProblems(rest.slice(0, open).trim(), answer.names, "method", ctx));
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
const split = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
// Words that add nothing to a name: "healthPoints" or "healthValue" still means "health".
// "seatLimit", "seatCapacity" and "maxSeats" all mean the seats; "depositMoney" is "deposit".
const FILLER = new Set(["point", "points", "pts", "value", "val", "amount", "count", "total", "current", "data", "info", "max", "maximum", "min", "minimum", "limit", "limits", "capacity", "money", "cash"]);
// Small words that only join the others: "weightInKg", "healItself", "setNewTarget".
const STOP = new Set(["the", "a", "an", "of", "in", "on", "at", "it", "its", "self", "itself", "new", "my", "to", "for"]);
// Question or reading words at the start of a name: "checkIfFull", "isFull", "hasRoom" and
// "readCurrentTemp" ask something or read a value.
const ASK = new Set(["is", "has", "can", "check", "if", "get", "read", "fetch", "show", "view", "do"]);
const QUESTION = new Set(["is", "has", "can", "if"]);
// Words read as the same word: short forms ("temp" is "temperature"), the words for an ID
// ("trackingId" is "trackingNumber"), and words that mean the same in a name.
const SAME_WORD = {
  temperature: "temp", quantity: "qty", identifier: "id", description: "desc", address: "addr", password: "pass", image: "img", message: "msg", phone: "tel", acct: "account", acc: "account",
  mobile: "tel", cell: "tel", cellphone: "tel", telephone: "tel", contact: "tel",
  nm: "name", title: "name", bal: "balance", lvl: "level", wt: "weight", prc: "price", dur: "duration", dist: "distance",
  pwd: "pass", pw: "pass", passwd: "pass", dept: "department", emp: "employee", lic: "license", licence: "license",
  cal: "calorie", kcal: "calorie", exp: "expiry", expiration: "expiry", mins: "minute", secs: "second",
  curr: "current", cur: "current", amt: "amount", cnt: "count", tot: "total",
  state: "status", charge: "fee", score: "rating", specialty: "specialization", speciality: "specialization",
  id: "#id", number: "#id", num: "#id", no: "#id", nr: "#id", nbr: "#id", nmbr: "#id", numb: "#id", code: "#id",
  kilogram: "kg", kilograms: "kg", kilo: "kg", kilos: "kg",
  available: "left", remaining: "left",
  opened: "open", opening: "open", created: "open", creation: "open",
  calculate: "calc", compute: "calc", recalculate: "calc", recompute: "calc", work: "calc", figure: "calc",
  hp: "health",
  cost: "price", desired: "target", goal: "target",
  specialisation: "specialization", colour: "color",
};
const singular = (w) => (w.length > 3 && w.endsWith("s") && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w);
const sameWord = (w) => SAME_WORD[w] ?? SAME_WORD[singular(w)] ?? singular(w);
/** A name's meaningful words, each in one spelling: "numberOfCopiesLeft" -> ["copy", "left"]. */
function coreList(name) {
  let list = split(name);
  // "numberOfCopies", "numOfNights" and "numNights" count the copies or nights, they are not IDs.
  const COUNT = ["number", "num", "no", "nr", "nbr", "nmbr", "numb"];
  if (COUNT.includes(list[0]) && list[1] === "of" && list.length > 2) list = list.slice(2);
  else if (COUNT.includes(list[0]) && list.length === 2 && /[^s]s$/.test(list[1])) list = list.slice(1);
  // "checkIn" and "getUp" keep their first word: it is the verb there, not a question ("isOn"
  // still drops its "is").
  const verb = (w, next) => STOP.has(next) && !QUESTION.has(w);
  let start = 0;
  while (start < list.length - 1 && ASK.has(list[start]) && !verb(list[start], list[start + 1])) start += 1;
  list = list.slice(start);
  // "emailAddress" is the email.
  if (list.includes("email")) list = list.filter((w) => w !== "address");
  const joined = list.filter((w) => !STOP.has(w));
  if (joined.length) list = joined;
  // Filler words are dropped, unless the name is only filler ("amount", "amt").
  const mapped = list.map(sameWord);
  const kept = mapped.filter((w) => !FILLER.has(w));
  return kept.length ? kept : mapped;
}
const coreWords = (name) => [...coreList(name)].sort().join(" ");

/*
 * What a scenario adds to the matching: ctx = { className, otherClasses, text, aliases, siblings }.
 *   - className: its words may be left out of a name or added to it ("heroName" is "name" in
 *     a Hero).
 *   - text: the scenario; a name may add a word from it ("calculateShippingFee" for
 *     "calculateFee" when the scenario talks about the shipping fee), but not the name of one of
 *     the otherClasses ("departmentName" is not the Hospital's name).
 *   - aliases: { answerName: [other names that count] }.
 *   - siblings (guided, one part at a time): the names of the question's other parts of the same
 *     kind; a name that fits one of them as well is not taken for this part.
 */
const classWords = (ctx) => new Set(split(ctx?.className ?? "").map(sameWord));
const textWords = (ctx) => new Set(split(ctx?.text ?? "").map(sameWord));
const withoutClass = (list, ctx) => {
  const own = classWords(ctx);
  return list.filter((w) => !own.has(w)).sort().join(" ");
};

// Close enough to the answer's name: the same words (filler words and the class's own name
// aside), or one name inside the other (most of it).
function sameName(typed, answer, ctx) {
  if ((ctx?.aliases?.[answer] ?? []).some((alias) => sameName(typed, alias))) return true;
  const a = letters(typed), b = letters(answer);
  if (a === b || words(typed) === words(answer)) return true;
  const core = coreWords(typed);
  if (core && core === coreWords(answer)) return true;
  const bare = withoutClass(coreList(typed), ctx);
  if (bare && bare === withoutClass(coreList(answer), ctx)) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= 4 && long.includes(short) && short.length / long.length >= 0.6;
}
/*
 * Looser: a shorter name made of some of the answer's own words ("date" for "dateOpened"), or
 * a longer one that adds a word or two from the scenario ("enrollStudent" for "enroll"). Only
 * counted when no other line of the class fits it as well. → the number of words shared (0: no).
 */
function partName(typed, answer, ctx) {
  const got = coreList(typed);
  const want = coreList(answer);
  const has = (list) => (w) => list.includes(w);
  if (!got.length || !want.length) return 0;
  if (got.length < want.length && got.every(has(want))) return got.join("").replace("#", "").length >= 4 ? got.length : 0;
  if (got.length > want.length && want.every(has(got))) {
    const extra = got.filter((w) => !want.includes(w));
    const said = textWords(ctx);
    const own = classWords(ctx);
    const others = new Set((ctx?.otherClasses ?? []).flatMap(split).map(sameWord));
    return extra.length <= 2 && extra.every((w) => !others.has(w) || own.has(w)) && extra.every((w) => said.has(w) || own.has(w)) ? want.length : 0;
  }
  return 0;
}

/**
 * Grades one compartment. lines: what was typed (blank rows skipped); answers: the answer lines.
 * ctx (optional): { className, text, aliases } of the scenario, as sameName reads it.
 * → { results: [{ ok, mistake }] per typed row, found, missing }.
 */
export function gradeChallengeLines(lines, answers, kind, ctx) {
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
    let close = wanted.map((w, i) => ({ w, i })).filter(({ w, i }) => !used.has(i) && sameName(got.name, w.name, ctx));
    // One or two letters off ("couseCode"): the right line, with its name misspelled.
    let misspelled = false;
    if (!close.length) {
      // The line sharing the most words wins; a tie means the name could be either.
      const scored = wanted.map((w, i) => ({ w, i, score: partName(got.name, w.name, ctx) })).filter((x) => x.score > 0);
      const top = Math.max(0, ...scored.map((x) => x.score));
      const part = scored.filter((x) => x.score === top);
      if (part.length === 1 && !used.has(part[0].i)) close = part;
      if (part.length > 1) return { ok: false, extra: true, mistake: `"${line.trim()}" could mean more than one thing in this class. Which one is it?` };
    }
    if (!close.length) {
      close = wanted.map((w, i) => ({ w, i })).filter(({ w, i }) => !used.has(i) && got.name.length >= 5 && nearly(got.name, w.name));
      misspelled = close.length > 0;
    }
    if (!close.length) {
      const twice = wanted.some((w, i) => used.has(i) && sameName(got.name, w.name, ctx));
      return { ok: false, extra: true, mistake: twice ? `"${line.trim()}" is listed twice.` : `"${line.trim()}" is written correctly, but it isn't part of this class. A name should say clearly what it ${kind === "method" ? "does" : "holds"}.` };
    }
    const off = (w) => [
      misspelled && "the name's spelling",
      w.sign !== got.sign && "the visibility sign",
      kind === "method" && (w.params.length !== got.params.length || w.params.some((p, i) => !sameType(p, got.params[i]))) && "the parameters",
      !sameType(w.type, got.type) && !numberForId(w) && (lower(w.type) === lower(got.type) ? `the ${typeWord}'s capital letters` : `the ${typeWord}`),
    ].filter(Boolean);
    // An ID kept as text may also be written as a whole number.
    const numberForId = (w) => kind !== "method" && w.type === "String" && got.type === "int" && idLike(w.name);
    const best = close.reduce((a, b) => (off(b.w).length < off(a.w).length ? b : a));
    used.add(best.i);
    const wrong = off(best.w);
    const dateAlso = best.w.type === "Date" && ["String", "int"].includes(got.type);
    if (!wrong.length) return { ok: true, mistake: "", note: numberForId(best.w) ? idNote(line.trim()) : dateAlso ? dateNote(line.trim(), baseType(/:\s*([\w<>[\]]+)\s*$/.exec(line)[1])) : "" };
    const list = wrong.length > 1 ? `${wrong.slice(0, -1).join(", ")} and ${wrong[wrong.length - 1]} are` : `${wrong[0]} ${wrong[0] === "the parameters" || wrong[0].endsWith("letters") ? "are" : "is"}`;
    return { ok: false, mistake: `"${line.trim()}": ${list} wrong.` };
  });
  const found = results.filter((r) => r?.ok).length;
  // extra: lines that match nothing in the class (they cost a point in Challenge mode).
  const extra = results.filter((r) => r?.extra).length;
  return { results, found, extra, missing: answers.length - used.size };
}

/*
 * Testing only (the answer key): other names and types gradeChallengeLines accepts for one answer
 * line, so testers can see them. Candidates are made from the answer (each word swapped for its
 * short forms and synonyms, a word dropped, the class's name added, "is" added or dropped, the
 * aliases), then kept only when the grader takes them for this line and not for another one.
 * → { names: [...], types: [...] }.
 */
const SAME_GROUPS = (() => {
  const groups = new Map();
  for (const [word, to] of Object.entries(SAME_WORD)) {
    if (!groups.has(to)) groups.set(to, new Set([to.replace("#", "")]));
    groups.get(to).add(word);
  }
  return groups;
})();
const OTHER_TYPES = ["int", "long", "double", "float", "String", "boolean", "Integer", "Long", "Double", "Float", "Real", "Boolean",
  "Date", "DateTime", "LocalDate", "LocalDateTime", "Timestamp", "List", "ArrayList", "List<String>"];
const camelJoin = (list) => list.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join("");
// Names to try for an answer name (see acceptedVariants). kind: "attribute" | "method".
function nameCandidates(name, kind, isBool, ctx) {
  const ws = split(name);
  // A plural or singular only for the last word, and not for words like "opened" or "status".
  const plural = (w, last) => (!last || kind === "method" || /(ed|ss|us|is)$/.test(w) || w.length < 3 ? []
    : [w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.endsWith("s") ? w.slice(0, -1) : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : `${w}s`]);
  const alts = (w, last) => [...new Set([w, ...(SAME_GROUPS.get(sameWord(w)) ?? []), ...plural(w, last)])]
    .filter((x) => /^[a-z]+$/.test(x));
  const cls = split(ctx?.className ?? "");
  const candidates = new Set(ctx?.aliases?.[name] ?? []);
  ws.forEach((w, i) => alts(w, i === ws.length - 1).forEach((x) => candidates.add(camelJoin(ws.map((y, j) => (j === i ? x : y))))));
  if (ws.length > 1) ws.forEach((_, i) => candidates.add(camelJoin(ws.filter((__, j) => j !== i))));
  // The class's name in front of an attribute ("bookTitle"), unless the name already has it.
  if (cls.length && kind !== "method" && !ws.some((w) => cls.includes(w))) {
    candidates.add(camelJoin([...cls, ...ws]));
    if (cls.length > 1) candidates.add(camelJoin([cls[cls.length - 1], ...ws]));
  }
  if (isBool) candidates.add(ws[0] === "is" ? camelJoin(ws.slice(1)) : camelJoin(["is", ...ws]));
  // "maxSeats" → "numberOfSeats": a count of something (a plural word).
  if (ws.length === 2 && FILLER.has(ws[0]) && /[^s]s$/.test(ws[1])) candidates.add(camelJoin(["number", "of", ws[1]]));
  candidates.delete(name);
  return [...candidates].filter((n) => /^[a-z][A-Za-z0-9]*$/.test(n));
}

export function acceptedVariants(line, answers, kind, ctx) {
  const want = parseUmlLine(line);
  const at = answers.indexOf(line);
  if (!want || at < 0) return { names: [], types: [] };
  const others = answers.filter((_, i) => i !== at);
  const takes = (text) => gradeChallengeLines([text], answers, kind, ctx).results[0]?.ok
    && !gradeChallengeLines([text], others, kind, ctx).results[0]?.ok;
  const withName = (name) => line.replace(/^(\s*[-+#~]\s*)[A-Za-z_]\w*/, `$1${name}`);
  const withType = (type) => line.replace(/:\s*[\w<>[\]]+\s*$/, `: ${type}`);
  const names = nameCandidates(want.name, kind, want.type === "boolean", ctx).filter((n) => takes(withName(n))).slice(0, 16);
  const typed = /:\s*([\w<>[\]]+)\s*$/.exec(line)?.[1];
  const types = OTHER_TYPES.filter((t) => t !== typed && takes(withType(t)));
  return { names, types };
}

/**
 * Testing only: the same for a guided (Pip) part. part: { names, types } or { names, returns };
 * ctx as gradeAttribute / gradeMethod take it (with siblings). Names already listed are left out.
 */
export function guidedVariants(part, kind, ctx) {
  const types = part.types ?? part.returns;
  const lineOf = (name, type) => (kind === "method" ? `+ ${name}() : ${type}` : `- ${name} : ${type}`);
  const ok = (text) => (kind === "method" ? gradeMethod(text, part, ctx) : gradeAttribute(text, part, ctx)).ok;
  const listed = new Set(part.names);
  const names = [...new Set(part.names.flatMap((n) => nameCandidates(n, kind, types.includes("boolean"), ctx)))]
    .filter((n) => !listed.has(n) && ok(lineOf(n, types[0]))).slice(0, 16);
  const moreTypes = OTHER_TYPES.filter((t) => !types.includes(t) && ok(lineOf(part.names[0], t)));
  return { names, types: moreTypes };
}
