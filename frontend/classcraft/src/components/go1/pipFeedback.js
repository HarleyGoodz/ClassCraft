/*
 * pipFeedback.js: what Pip says about a wrong answer, worked out from the answer itself.
 * Purpose: feedback has to be about what the learner did, not a fixed line written for the
 * starting text. It explains why the answer is wrong, never what the right answer is.
 * What it does:
 *   (Sort checks quote the story itself: see storyQuote in ConceptCheck.jsx.)
 *   nameProblems(typed)        rename (class names): one sentence per rule the typed name breaks.
 *   lineProblems(typed, want)  rename (UML lines): compares the typed line with the expected one
 *                              part by part (sign, name, parentheses, inputs, colon, type) and
 *                              says where each problem is and what the typed part does, never
 *                              what belongs there.
 * Text in «…» is code; ConceptCheck renders it as <code>.
 */

/* ---------------- Rename: class names ---------------- */

export const ACTION_WORDS = ["enroll", "book", "get", "set", "make", "add", "create", "place", "buy", "pay", "register",
  "check", "borrow", "send", "update", "delete", "save", "process", "handle", "manage", "submit", "reserve", "rent", "sign", "log"];
export const VAGUE_NAMES = ["data", "info", "information", "thing", "things", "stuff", "object", "details", "item", "record", "misc", "temp", "entity"];

const firstWordOf = (v) => (v.split(/[\s_-]+|(?=[A-Z])/).find(Boolean) ?? "").toLowerCase();
const isPlural = (v) => /s$/i.test(v) && !/(ss|us|is)$/i.test(v);
// Letters no one could read as a word: no vowel at all, or five consonants in a row.
const isGibberish = (v) => /[a-z]/i.test(v) && (!/[aeiouy]/i.test(v) || /[b-df-hj-np-tv-xz]{5,}/i.test(v));

const isAllCaps = (v) => /^[A-Z0-9]{3,}$/.test(v);
// A vague word inside a longer name, like the "Info" in CustomerInfo: it adds nothing to the name.
const VAGUE_PARTS = ["info", "information", "data", "details", "detail", "stuff", "thing", "things", "misc", "temp"];
const wordsOf = (v) => v.split(/[\s_-]+|(?=[A-Z][a-z])/).filter(Boolean);
const vaguePart = (v) => {
  const words = wordsOf(v);
  return words.length > 1 ? words.find((w) => VAGUE_PARTS.includes(w.toLowerCase())) ?? null : null;
};

// The four rules shown live under each box.
export function nameRules(raw) {
  const v = String(raw ?? "").trim();
  return [
    { id: "one", label: "Singular", ok: v !== "" && !isPlural(v) },
    { id: "case", label: "PascalCase", ok: /^[A-Z][A-Za-z0-9]*$/.test(v) && !isAllCaps(v) },
    { id: "thing", label: "A thing, not an action", ok: v !== "" && !ACTION_WORDS.includes(firstWordOf(v)) },
    { id: "specific", label: "Specific", ok: v !== "" && !VAGUE_NAMES.includes(v.toLowerCase()) && !vaguePart(v) && !isGibberish(v) },
  ];
}

// Why the typed name breaks each rule it breaks, about the name itself.
export function nameProblems(raw) {
  const v = String(raw ?? "").trim();
  if (v === "") return ["The box is empty. Every class needs a name."];
  const out = [];
  if (isGibberish(v)) {
    out.push(`«${v}» isn't a word anyone could read. Someone opening the diagram should know what the class is from its name alone.`);
  } else if (VAGUE_NAMES.includes(v.toLowerCase())) {
    out.push(`«${v}» could be about anything: every class holds ${v.toLowerCase()}. The name has to say which thing this box describes.`);
  } else if (vaguePart(v)) {
    const part = vaguePart(v);
    out.push(`«${v}» has “${part}” in it, which adds nothing: every class holds ${part.toLowerCase()}. A class is named after the thing itself.`);
  }
  const action = firstWordOf(v);
  if (ACTION_WORDS.includes(action)) {
    out.push(`«${v}» starts with “${action}”, which is something you do. A class names a thing the app keeps a record of, not an action.`);
  }
  if (isPlural(v)) {
    out.push(`«${v}» ends in -s, so it names many of them. A class describes one, and the app makes many objects from it.`);
  }
  if (/\s/.test(v)) out.push(`«${v}» has a space in it. It reads as two words, not one name.`);
  else if (/[_-]/.test(v)) out.push(`«${v}» has ${v.includes("_") ? "an underscore" : "a dash"}, which breaks PascalCase.`);
  else if (/^[a-z]/.test(v)) out.push(`«${v}» starts with a small “${v[0]}”, which breaks PascalCase.`);
  else if (isAllCaps(v)) out.push(`«${v}» is all capitals, which breaks PascalCase.`);
  else if (!/^[A-Za-z0-9]+$/.test(v)) out.push(`«${v}» has characters a class name can't have.`);
  return out;
}

/* ---------------- Rename: a good name for the wrong thing ---------------- */

// Lenient match: a name that passes every rule and ends with an accepted name, like
// AirlinePassenger for Passenger or FlightReservation for Reservation, counts as right.
export function fitsLoosely(raw, accept) {
  const v = String(raw ?? "").trim();
  if (!nameRules(v).every((r) => r.ok)) return false;
  const typed = wordsOf(v).map((w) => w.toLowerCase());
  return accept.some((a) => {
    const want = wordsOf(a).map((w) => w.toLowerCase());
    return typed.length > want.length && want.every((w, k) => typed[typed.length - want.length + k] === w);
  });
}

// Typing distance: letters added, dropped or changed, and two letters swapped, each count as one.
const distance = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
};
const lowWords = (v) => wordsOf(v).map((w) => w.toLowerCase());
const lowFirst = (t) => t.charAt(0).toLowerCase() + t.slice(1);

// Lenient spelling: one letter off an accepted name (two for long names) still counts, as long as
// the name passes every rule. Pip then asks the learner to check the spelling, without fixing it.
export function nearlySpelled(raw, accept) {
  const v = String(raw ?? "").trim();
  if (v.length < 5 || !nameRules(v).every((r) => r.ok)) return false;
  return accept.some((a) => {
    const d = distance(v.toLowerCase(), a.toLowerCase());
    return d > 0 && d <= (a.length >= 10 ? 2 : 1);
  });
}

// A name that passes every rule but isn't accepted: works out what about this name doesn't fit
// the box (a misspelt word, an extra word, half a name, an action, a different thing) and asks
// about it. It never names an accepted answer.
export function fitProblems(raw, box) {
  const v = String(raw ?? "").trim();
  const low = v.toLowerCase();
  const about = `“${lowFirst(box.context)}”`;
  const accepted = box.accept.map((a) => ({ text: a, low: a.toLowerCase(), words: lowWords(a) }));
  const typedWords = wordsOf(v);
  const typedLow = typedWords.map((w) => w.toLowerCase());

  // Nearly an accepted name: point at the word that's off, not at the fix.
  const near = accepted
    .map((a) => ({ ...a, d: distance(low, a.low) }))
    .filter((a) => a.d > 0 && a.d <= 2 && v.length >= 4)
    .sort((a, b) => a.d - b.d)[0];
  if (near) {
    const off = typedWords.find((w) => !near.words.includes(w.toLowerCase()));
    return [off && typedWords.length > 1
      ? `«${v}» is close. Look at «${off}» on its own: is that the word you meant, spelled the way the box says it? The box is ${about}.`
      : `«${v}» is close. Read it letter by letter against the box: ${about}.`];
  }

  // Every word of an accepted name is there, plus more.
  const base = accepted.find((a) => a.words.every((w) => typedLow.includes(w)) && typedLow.length > a.words.length);
  if (base) {
    const extra = typedWords.filter((w) => !base.words.includes(w.toLowerCase()));
    return [`«${v}» has more in it than the name needs. What does «${extra.join("")}» tell you that the rest of the name doesn't?`];
  }

  // Only part of an accepted name.
  const part = accepted.find((a) => typedLow.every((w) => a.words.includes(w)) && a.words.length > typedLow.length);
  if (part) {
    return [`«${v}» says only part of it. On its own, could «${v}» mean something other than ${about}?`];
  }

  // Still carries the action the box started with.
  const action = typedWords.find((w) => ACTION_WORDS.includes(w.toLowerCase()));
  if (action) {
    return [`«${v}» still has «${action}» in it, which is something you do. The class is the record the app keeps afterwards, not the doing.`];
  }

  // Shares a word with the description, but isn't the thing described.
  const contextWords = lowWords(box.context.replace(/[^A-Za-z\s-]/g, " "));
  if (typedLow.some((w) => contextWords.some((c) => c === w || c.startsWith(w) && w.length >= 4))) {
    return [`«${v}» takes a word from the box, but does it name the thing itself? Picture one object of this class: ${about}. Is that a «${v}»?`];
  }

  // A different thing altogether.
  return [`Is a «${v}» the same thing as ${about}, or something next to it? Someone reading only the name should picture exactly this.`];
}

/* ---------------- Rename: UML lines ---------------- */

const SIGN_NAME = { "-": "private", "+": "public", "#": "protected", "~": "package" };
const SIGN_MEANS = {
  "-": "only the class itself can use it",
  "+": "any class can use it",
  "#": "only the class and its subclasses can use it",
  "~": "only classes in the same package can use it",
};
const TYPE_MEANS = {
  String: "text, like a name",
  int: "a whole number, like 48",
  double: "a number with decimals, like 125.50",
  boolean: "only true or false",
  void: "nothing",
  char: "one single character",
};
const typeMeans = (t) => TYPE_MEANS[t] ?? `a ${t} object`;
const lowerEq = (a, b) => a.toLowerCase() === b.toLowerCase();

// Reads a line like "- name : String" or "+ rent(days : int) : double" into its parts.
export function parseLine(raw) {
  const text = String(raw ?? "").trim();
  const m = text.match(/^([+\-#~])?\s*([A-Za-z_]\w*)?\s*(\(([^)]*)\)?)?\s*(:)?\s*(.*)$/);
  if (!m) return { text, ok: false };
  const [, sign = "", name = "", paren = "", inside = "", colon = "", rest = ""] = m;
  const pieces = paren ? inside.split(",").map((p) => p.trim()) : [];
  const params = pieces.filter(Boolean).map((p) => {
    const [pn, ...pt] = p.split(":");
    return { name: pn.trim(), type: pt.join(":").trim(), hasColon: pt.length > 0 };
  });
  return {
    emptyInput: pieces.length > 1 && pieces.some((p) => p === ""),
    text, ok: true, sign, name,
    hasParens: Boolean(paren), closed: !paren || paren.endsWith(")"),
    params, hasColon: Boolean(colon), type: rest.trim(),
  };
}

// What is wrong with a typed line, part by part. `want` is a correct line; `opts.override`
// means it must match a parent's line. Each sentence starts with where the problem is, in ⟦…⟧
// ("The type"), never with what to write there. It says what the learner's part does or why it
// doesn't work, then asks a question that sends them back to the question (or the line shape
// in Show me how). It never names the missing piece or writes the right part.
const SHAPE = "Compare it with the shape in Show me how, piece by piece.";
// Typed letters that start like a type but go on ("intdffasd", "Stringadsfas", "Coursfasde").
const KNOWN_TYPES = Object.keys({ String: 1, int: 1, double: 1, boolean: 1, void: 1, char: 1 });
const looksLikeJunkType = (t, wantType) => isGibberish(t)
  || [...KNOWN_TYPES, wantType].some((k) => k && t.length > k.length + 1 && t.toLowerCase().startsWith(k.toLowerCase().slice(0, 4)) && !lowerEq(t, k));

export function lineProblems(typed, want, opts = {}) {
  const t = parseLine(typed);
  const w = parseLine(want);
  const out = [];
  const add = (part, text) => out.push(`⟦${part}⟧ ${text}`);
  const ask = opts.override ? "Look at the parent's line" : "Read the question again";
  const kind = w.hasParens ? "operation" : "attribute";
  if (!t.text) return ["⟦The line⟧ The box is empty, so the class shows nothing here."];
  if (!t.ok || !t.name) return [`⟦The line⟧ I can't find a name in «${t.text}», so nobody can tell what this line is about. ${SHAPE}`];

  // A name typed as two words ("is paid"): say so, then read the rest as if it were one name.
  const spaced = t.text.match(/^([+\-#~])?\s*([A-Za-z_]\w*)\s+([A-Za-z_]\w*)(?=\s*[:(])/);
  if (spaced) {
    add("The name", `«${spaced[2]} ${spaced[3]}» has a space in it, so it reads as two words, not one name.`);
    const rest = parseLine(`${spaced[1] ?? ""} ${spaced[2]}${spaced[3]}${t.text.slice(spaced[0].length)}`);
    Object.assign(t, rest, { name: lowerEq(rest.name, w.name) ? w.name : rest.name });
  }

  // The visibility sign.
  if (!t.sign && w.sign) add("The start of the line", "Nothing at the start of the line says which classes may use it. What does the question say about who can use it?");
  else if (t.sign && w.sign && t.sign !== w.sign) {
    add("The visibility", opts.override
      ? `«${t.sign}» makes it ${SIGN_NAME[t.sign]}, which is different from the parent's line.`
      : `You wrote «${t.sign}», which is ${SIGN_NAME[t.sign]}: ${SIGN_MEANS[t.sign]}. Is that what the question describes?`);
  }

  // The name.
  if (t.name !== w.name) {
    if (lowerEq(t.name, w.name)) {
      add("The name", opts.override
        ? `«${t.name}» has different capitals from the parent's method, so Java would treat it as a different method.`
        : `«${t.name}» doesn't match the name in the question letter for letter. Look closely at its capitals.`);
    } else if (opts.override) {
      add("The name", `«${t.name}» is a different name from the parent's method, so it would be a new method, not an override.`);
    } else {
      add("The name", `«${t.name}» isn't the name the question gives. ${ask}: what is this ${kind} called?`);
    }
  }

  // After the name: an operation or an attribute?
  if (w.hasParens && !t.hasParens) add("After the name", `As written, «${t.name}» reads as an attribute, a detail the class stores. The question describes something it does. What makes a line read as an operation?`);
  if (!w.hasParens && t.hasParens) add("After the name", "The ( ) make it read as an operation, something the class does. The question describes a detail the class stores.");
  if (t.hasParens && !t.closed) add("The ( )", "The ( is opened but never closed.");
  if (t.emptyInput) add("Inside the ( )", "There's a comma with nothing after it.");

  // Parameters, when both are operations.
  if (w.hasParens && t.hasParens) {
    if (w.params.length === 0 && t.params.length > 0) add("Inside the ( )", `It takes a parameter, but the question says it takes none. ${ask}.`);
    else if (w.params.length > 0 && t.params.length === 0) add("Inside the ( )", `The ( ) are empty, but the question says it takes ${w.params.length === 1 ? "a parameter" : `${w.params.length} parameters`}. What goes in?`);
    else if (w.params.length !== t.params.length) add("Inside the ( )", `It takes ${t.params.length} ${t.params.length === 1 ? "parameter" : "parameters"}, but the question says ${w.params.length}.`);
    else if (t.params.length > 1 && t.params.some((p, k) => p.name !== w.params[k].name)
      && [...t.params].map((p) => p.name).sort().join() === [...w.params].map((p) => p.name).sort().join()) {
      add("Inside the ( )", `The parameters are all there, but not in the order the question gives them. ${ask}: which one comes first?`);
    } else {
      t.params.forEach((p, k) => {
        const wp = w.params[k];
        // The parameter's name: camelCase, and the name the question gives.
        if (p.name && p.name !== wp.name) {
          if (lowerEq(p.name, wp.name) && /^[A-Z]/.test(p.name)) add("The parameter", `«${p.name}» starts with a capital, which breaks camelCase. A parameter is named like an attribute.`);
          else if (lowerEq(p.name, wp.name)) add("The parameter", `«${p.name}» doesn't match the question letter for letter. Look closely at its capitals.`);
          else if (!/\s/.test(p.name)) add("The parameter", `«${p.name}» isn't the parameter name the question gives. ${ask}: what is it called?`);
        }
        if (!p.hasColon && /\s/.test(p.name)) add("The parameter", `«${p.name}» is written the way Java code writes it. Is that how a UML line writes a parameter? ${SHAPE}`);
        else if (!p.hasColon || !p.type) add("The parameter", `«${p.name}» doesn't say what kind of value it is. ${ask}: what goes in?`);
        else if (p.type !== wp.type) {
          if (lowerEq(p.type, wp.type)) add("The parameter's type", `«${p.type}» doesn't match the question letter for letter. Types are case-sensitive.`);
          else if (looksLikeJunkType(p.type, wp.type)) add("The parameter's type", `«${p.type}» isn't a type, so nobody can tell what kind of value goes in. ${ask}.`);
          else add("The parameter's type", opts.override
            ? `«${p.name} : ${p.type}» has a different type from the parent's parameter, so it wouldn't override it.`
            : `«${p.name} : ${p.type}» is ${typeMeans(p.type)}. What kind of value does the question say goes in?`);
        }
      });
    }
  }

  // Between the name (or the ( )) and the type, then the type itself. Both are checked, so a
  // line can be told about each.
  if (w.type) {
    const between = w.hasParens ? "Between the ( ) and the return type" : "Between the name and the type";
    const typePart = w.hasParens ? "The return type" : "The type";
    if (!t.hasColon && t.type) {
      add(between, `«${t.text}» runs straight from the ${w.hasParens ? "( )" : "name"} into «${t.type}», so nothing marks where one ends and the other starts. ${SHAPE}`);
    }
    if (!t.type) {
      add(typePart, w.hasParens ? `It doesn't say what it gives back. ${ask}: what does it return?` : `It doesn't say what kind of value it holds. ${ask}: what does it hold?`);
    } else if (t.type.includes(":")) {
      add(typePart, w.hasParens
        ? `«${t.type}» looks like a parameter, but it's outside the ( ). Where do an operation's inputs go?`
        : `«${t.type}» has a second colon, so it reads as more than one thing after the name. An attribute holds one value.`);
    } else if (t.type !== w.type) {
      if (lowerEq(t.type, w.type)) add(typePart, `«${t.type}» doesn't match the question letter for letter. Types are case-sensitive.`);
      else if (looksLikeJunkType(t.type, w.type) || (/^[a-z]/.test(t.type) && !TYPE_MEANS[t.type])) {
        add(typePart, `«${t.type}» isn't a type, so nobody can tell what it ${w.hasParens ? "gives back" : "holds"}. ${ask}: what does it ${w.hasParens ? "return" : "hold"}?`);
      } else if (opts.override) add(typePart, `It returns «${t.type}», which is different from the parent's line.`);
      else add(typePart, w.hasParens
        ? `You wrote «${t.type}», which means it returns ${typeMeans(t.type)}. What does the question say it returns?`
        : `You wrote «${t.type}», which holds ${typeMeans(t.type)}. What does the question say it holds?`);
    }
  } else if (t.type) add("After the name", `«${t.type}» doesn't fit here: the question describes nothing like it.`);

  if (out.length === 0) add("The line", `Something in «${t.text}» doesn't follow the shape of a UML line. ${SHAPE}`);
  return out;
}
