/*
 * ClassDiagramScenarios.jsx: the Class Diagram Construction scenario page
 * (/class-diagram-construction/scenario).
 * Purpose: practice building a full class diagram from a scenario, with no guide.
 * What it does: learners add class boxes, type each class's name, attributes and methods, draw
 * the lines between the boxes and drag (or type) the multiplicity at each end, then ask for feedback.
 * Laid out like the Connecting Classes challenge, with Formation challenge class boxes.
 * Shows their previous attempts.
 */
import { CDC_SCENARIOS } from "../questionBank/classDiagramConstruction.jsx";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import ActivityTopBar from "../components/ActivityTopBar";
import LineGlyph from "../components/go1/LineGlyph";
import { dropAt, swallowNextClick, trackDrag } from "../components/go1/dragDrop";
import { MULT_CHIPS } from "../questionBank/relationshipsMultiplicity.js";
import TestAnswerKey from "../components/TestAnswerKey";
import { acceptedVariants, challengeAnswer, gradeChallengeLines } from "../utils/formationGrade";
import { multAnswer, normMult, validMult } from "../questionBank/linkCheck";
import { GUIDED_LESSONS, guidedHistory, guidedNeedsLesson } from "../questionBank/formationGuided";
import { levelFor } from "../components/guided/guidedUtils";
import { OOP_LESSONS } from "../questionBank/oopModelingGuided";
import { LINE_CONCEPT, RM_LESSON_PATH } from "../questionBank/relationshipsMultiplicity.js";
import "../css/class_diagram_construction_css.css";
import "../css/class_diagram_scenarios_css.css";
import "../css/concept_breakdown.css";
import "../css/class_diagram_formation.css";
import "../css/pip_tutor.css";
import "../css/formation_guided.css";
import "../css/relationships_guided.css";
import "../css/relationship_challenge.css";
import { useLogoutConfirm } from "../components/LogoutConfirm";

/*
  Independent Class Diagram Construction – real-life scenarios.

  - The canvas starts EMPTY. The learner adds as many class boxes as they want
    ("+ Add class box") and TYPES everything: the class name (with «abstract» in front when it
    is abstract), each attribute line ("- name: Type") and each method line ("+ name(): Type").
  - Boxes sit on a free canvas: drag a box to move it. To draw a line, pick its kind in the side
    panel, then drag one of the arrows on a box's sides onto another box (or tap the arrow, then
    the box). The symbol goes at the end the drag started from (a triangle at the end it finished
    on), and ⇄ moves it. Each end of a line has a small box: drag a number from the side into it,
    click a number to fill the highlighted box, or type one. A line kind dragged onto a line changes it.
  - Grading does NOT depend on where boxes are. A box is graded as the class whose name was typed
    in it, its lines are matched with that class's lines in any order, and a line is graded
    against the two classes it joins.
  - "Get Feedback" outlines what the learner made (green fits, yellow needs another look), has Pip
    explain each part that needs work, and shows a report: the score per category and what is
    missing or wrong, without naming the answers. The board stays editable: changing anything
    hides the outlines so the learner can fix it and check again (each check is saved as an
    attempt: the first is the first-attempt score, the latest decides "completed").

  Scenario data:
    classes:   the class names the scenario needs
    relations: [{ p, q, rel, mult }]  p = parent / whole class, q = the other class,
               mult = { className: multiplicity shown at that class's end }
    pieces:    { id, text, owner, vis }: the class names and member lines each class has
               (owner null = a distractor from the old drag-and-drop version, not used here)
*/

const TARGET_PERCENT = 80;

/*
 * Adaptive order: each scenario has a level from what it asks for. 1: at most one whole-part
 * line (the other a plain association); 2: a composition and an aggregation to tell apart;
 * 3: inheritance, with abstract classes and polymorphism. The first scenario is level 1; after each one the level follows the results
 * of this visit (levelFor, as in practice with Pip): up after one at 80%+, the same after a miss,
 * down one after two misses in a row.
 */
const levelOfScenario = (scn) =>
  scn.relations.some((r) => r.rel === "Inheritance") ? 3
    : scn.relations.filter((r) => r.rel === "Composition" || r.rel === "Aggregation").length >= 2 ? 2
      : 1;
/** The first of `indices` (into pool) at the wanted level, else at the nearest level. */
function pickAtLevel(pool, indices, level) {
  let best = null;
  for (const i of indices) {
    const gap = Math.abs(levelOfScenario(pool[i]) - level);
    if (best === null || gap < best.gap) best = { i, gap };
  }
  return best?.i ?? 0;
}
const MAX_BOXES = 6;
const RELATIONSHIPS = ["Association", "Inheritance", "Aggregation", "Composition"];
const DIRECTIONAL = ["Inheritance", "Aggregation", "Composition"];

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", end: true },
  { to: "/learn-basics", label: "Learn the Basics" },
  { to: "/skill-development", label: "Skill Development" },
  { to: "/class-diagram-construction", label: "Class Diagram Construction" },
];

function TopNav({ username, onLogout }) {
  const initial = (username || "U").trim().charAt(0).toUpperCase();
  return (
    <header className="topnav">
      <div className="topnav-inner">
        <Link to="/dashboard" className="topnav-brand">ClassCraft</Link>

        <nav className="topnav-links" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "topnav-link active" : "topnav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="topnav-user">
          <span className="topnav-avatar" aria-hidden="true">{initial}</span>
          <span className="topnav-username">{username}</span>
          <button type="button" className="topnav-logout" onClick={onLogout}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

// --- HELPERS ---
// A new line: the kind picked in the side panel, no numbers yet. The symbol sits at the "from"
// end (where the drag started) unless flipped; a triangle goes at the end the drag finished on.
const newLink = (rel) => ({ rel, multL: "", multR: "", flipped: rel === "Inheritance" });
const carriesMult = (rel) => rel !== "Inheritance";

// Free canvas: where new boxes go, and the size to assume before a box is measured
const BOX_W = 176;
const BOX_MIN_W = 140; // a box can be resized between these widths
const BOX_MAX_W = 460;
// The nearest a box gets to the canvas edge (the "Box N" tag and the side arrows stay in view)
const EDGE_X = 8;
const EDGE_Y = 16;
const NEW_BOX_H = 115; // about how tall a new, empty box is
const DEFAULT_BOX_SIZE = { w: BOX_W, h: 165 };
const centerOf = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
// Where the line from the centre of rect r toward point p leaves r
const borderPoint = (r, p) => {
  const c = centerOf(r);
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const scale = Math.min((r.w / 2) / Math.abs(dx || 1e-9), (r.h / 2) / Math.abs(dy || 1e-9));
  return { x: c.x + dx * scale, y: c.y + dy * scale };
};

// What the learner typed as a class name: "«abstract» Account", "<<abstract>> Account" or
// "abstract Account" all mean the abstract class Account.
const readName = (text) => {
  const t = String(text ?? "").trim();
  const m = /^(?:«\s*abstract\s*»|<<\s*abstract\s*>>|abstract\b)\s*/i.exec(t);
  return { name: (m ? t.slice(m[0].length) : t).trim(), abstract: Boolean(m) };
};
const isMethod = (text) => text.includes("(");
const isMember = (text) => isMethod(text) || text.includes(":");
// The scenario's classes, and which of them are abstract (their name piece says «abstract»)
const classesOf = (scn) => scn.classes.map((name) => ({
  name,
  abstract: scn.pieces.some((p) => p.owner === name && !isMember(p.text) && p.text.includes("«abstract»")),
}));
// The UML lines a class should have, as they would be typed: "- password: String"
// What the grader knows about one class of a scenario (see gradeChallengeLines).
const gradeCtx = (scn, cls) => ({ className: cls, otherClasses: scn.classes.filter((c) => c !== cls), text: scn.scenario });
const memberLines = (scn, cls, kind) => scn.pieces
  .filter((p) => p.owner === cls && isMember(p.text) && (kind === "method") === isMethod(p.text))
  .map((p) => `${p.vis} ${p.text}`);

/*
  Grades the board without caring about where boxes are.
  A box is the class whose name was typed in it. Its attribute and method lines are matched
  with that class's lines in any order (gradeChallengeLines). A line is graded against the two
  classes it joins. Every "why" says what is off, never what the answer is.
*/
function grade(scn, boxes, links) {
  const classes = classesOf(scn);
  const taken = new Set();
  const named = boxes.map((b) => {
    const typed = readName(b.name);
    if (!typed.name) return { cls: null, ok: null, why: null };
    const q = `"${b.name.trim()}"`;
    let hit = classes.find((c) => c.name === typed.name);
    let why = null;
    if (!hit) {
      hit = classes.find((c) => c.name.toLowerCase() === typed.name.toLowerCase());
      if (!hit) return { cls: null, ok: false, why: `${q} is not one of the classes this scenario needs.` };
      why = `${q}: check the capital letters. Class names are written in PascalCase.`;
    }
    if (taken.has(hit.name)) return { cls: null, ok: false, why: `${q} is already the name of another box.` };
    taken.add(hit.name);
    if (!why && typed.abstract !== hit.abstract) why = `${q}: look again at whether this class should be «abstract».`;
    return { cls: hit.name, ok: !why, why };
  });

  // Attributes and methods, per box
  const itemOk = {};
  const itemWhy = {};
  const membersFound = {}; // class -> lines matched
  const membersMissing = {}; // class -> lines not typed yet
  boxes.forEach((b, i) => {
    const cls = named[i].cls;
    [["attrs", "attribute"], ["methods", "method"]].forEach(([section, kind]) => {
      const rows = b[section].filter((row) => row.text.trim());
      if (!rows.length && !cls) return;
      if (!cls) {
        rows.forEach((row) => {
          itemOk[row.id] = false;
          itemWhy[row.id] = "Name this box with a class from the scenario first.";
        });
        return;
      }
      const result = gradeChallengeLines(rows.map((row) => row.text), memberLines(scn, cls, kind), kind, gradeCtx(scn, cls));
      rows.forEach((row, r) => {
        const res = result.results[r];
        itemOk[row.id] = Boolean(res?.ok);
        if (res && !res.ok) itemWhy[row.id] = res.mistake;
      });
      membersFound[cls] = (membersFound[cls] ?? 0) + result.found;
      if (result.missing > 0) membersMissing[cls] = (membersMissing[cls] ?? 0) + result.missing;
    });
  });

  // Lines. Key "fromUid-toUid": multL sits at the "from" end, multR at the "to" end.
  const conn = {};
  const connWhy = {};
  const found = [];
  Object.entries(links).forEach(([key, link]) => {
    const [fromUid, toUid] = key.split("-").map(Number);
    const fromIndex = boxes.findIndex((b) => b.uid === fromUid);
    const toIndex = boxes.findIndex((b) => b.uid === toUid);
    if (fromIndex < 0 || toIndex < 0) return;
    const cl = named[fromIndex].cls;
    const cr = named[toIndex].cls;
    const exp = cl && cr
      ? scn.relations.find((r) => (r.p === cl && r.q === cr) || (r.p === cr && r.q === cl))
      : null;
    const whole = link.flipped ? cr : cl;
    const relOk = !!exp && link.rel === exp.rel && (DIRECTIONAL.includes(exp.rel) ? whole === exp.p : true);
    const multOk = (typed, cls) => {
      if (!typed.trim()) return null;
      const want = exp?.mult[cls];
      return Boolean(want) && validMult(typed) && normMult(typed) === normMult(want);
    };
    const multL = carriesMult(link.rel) ? multOk(link.multL, cl) : null;
    const multR = carriesMult(link.rel) ? multOk(link.multR, cr) : null;
    conn[key] = { rel: relOk, multL, multR };

    const pair = `${cl ?? "an unnamed class"} — ${cr ?? "an unnamed class"}`;
    const why = [];
    if (!exp) {
      why.push(cl && cr
        ? "the scenario doesn't link these two classes."
        : "name both boxes with classes from the scenario first.");
    } else if (!relOk) {
      why.push(link.rel === exp.rel
        ? "right kind of line. Which end should the symbol sit on?"
        : "this kind of line doesn't fit. Is one a kind of the other, a part of it, or just linked?");
    }
    const badForm = [link.multL, link.multR].find((v) => carriesMult(link.rel) && v.trim() && !validMult(v));
    if (badForm) why.push(`"${badForm.trim()}" isn't a multiplicity UML uses.`);
    else if (exp && (multL === false || multR === false)) why.push("a number at one end doesn't fit yet. Ask \"for one of the other class, how many?\"");
    if (why.length) connWhy[key] = `${pair}: ${why.join(" Also, ")}`;

    if (exp) found.push({ exp, cl, cr, link, relOk });
  });

  // Required elements, counted per category for the report
  const cats = {
    classes: [named.filter((n) => n.ok).length, scn.classes.length],
    members: [Object.values(membersFound).reduce((a, n) => a + n, 0), scn.pieces.filter((p) => p.owner && isMember(p.text)).length],
    relationships: [0, scn.relations.length],
    multiplicity: [0, 0],
  };
  let missingMults = 0;
  scn.relations.forEach((exp) => {
    cats.multiplicity[1] += Object.values(exp.mult).filter(Boolean).length;
    const hit = found.find((f) => f.exp === exp);
    if (!hit) return;
    if (hit.relOk) cats.relationships[0] += 1;
    [exp.p, exp.q].forEach((cls) => {
      const expected = exp.mult[cls];
      if (!expected) return;
      const typed = (hit.cl === cls ? hit.link.multL : hit.link.multR).trim();
      if (typed && carriesMult(hit.link.rel) && validMult(typed) && normMult(typed) === normMult(expected)) cats.multiplicity[0] += 1;
      else if (!typed) missingMults += 1;
    });
  });

  const satisfied = Object.values(cats).reduce((sum, [s]) => sum + s, 0);
  const total = Object.values(cats).reduce((sum, [, t]) => sum + t, 0);
  const missing = {
    classes: scn.classes.length - named.filter((n) => n.cls).length,
    members: membersMissing,
    relations: scn.relations.length - found.length,
    mults: missingMults,
  };

  return {
    names: named.map((n) => n.ok),
    nameWhy: named.map((n) => n.why),
    itemOk, itemWhy, conn, connWhy, cats, missing, satisfied, total,
  };
}

const plural = (n, one, many) => (n === 1 ? one : many);

/*
  A one-line field that wraps long text onto more lines and grows to fit, so nothing is cut off.
  Enter does not add a line break: each field is one UML line.
*/
function GrowText({ value, onChange, ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  });
  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\n/g, " "))}
      onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
      spellCheck={false}
      autoComplete="off"
      {...rest}
    />
  );
}

const CDC_KEY = "class-diagram-construction";

/*
  What one check got right or wrong, by kind of part: [{ kind, ok }], one entry per kind tried.
  Saved with the attempt so the Learn the Basics refresher can look across checks.
*/
function checkResults(boxes, links, g) {
  const tally = {};
  const mark = (kind, ok) => {
    if (ok === null || ok === undefined) return;
    tally[kind] = (tally[kind] ?? true) && ok;
  };
  boxes.forEach((box, i) => {
    if (g.names[i] === false) mark(g.nameWhy[i]?.includes("«abstract»") ? "abstract" : "class", false);
    else if (g.names[i]) mark("class", true);
    box.attrs.forEach((row) => row.id in g.itemOk && mark("attr", g.itemOk[row.id]));
    box.methods.forEach((row) => row.id in g.itemOk && mark("method", g.itemOk[row.id]));
  });
  const wrongLine = Object.keys(links).find((key) => g.conn[key]?.rel === false);
  Object.values(g.conn).forEach((c) => { mark("line", c.rel); mark("mult", c.multL); mark("mult", c.multR); });
  return { results: Object.entries(tally).map(([kind, ok]) => ({ kind, ok })), wrongRel: wrongLine ? links[wrongLine].rel : null };
}

const lessonFor = (kind, wrongRel) => {
  if (kind === "class" || kind === "attr" || kind === "method") return GUIDED_LESSONS[kind];
  if (kind === "line") return { path: RM_LESSON_PATH, concept: LINE_CONCEPT[wrongRel], title: "Relationship lines", what: "the kind of line" };
  return OOP_LESSONS[kind];
};

/*
  The report shown after "Get Feedback": the score, a bar per category, and what is
  missing or wrong. It never names a correct answer.
*/
function CheckReport({ report, stale, review, onLesson }) {
  const pct = Math.round((report.satisfied / report.total) * 100);
  const met = pct >= TARGET_PERCENT;
  const { missing } = report;
  const issues = [];

  if (missing.classes > 0) {
    issues.push(`${missing.classes} ${plural(missing.classes, "class", "classes")} from the scenario ${plural(missing.classes, "has", "have")} no box yet.`);
  }
  report.nameWhy.forEach((why) => why && issues.push(why));
  Object.entries(missing.members).forEach(([cls, n]) =>
    issues.push(`${cls}: ${n} ${plural(n, "attribute or method", "attributes or methods")} from the scenario ${plural(n, "is", "are")} not in its box yet.`)
  );
  (report.itemNotes ?? []).forEach((note) => issues.push(note));
  Object.values(report.connWhy).forEach((why) => issues.push(why));
  if (missing.relations > 0) {
    issues.push(`${missing.relations} ${plural(missing.relations, "relationship", "relationships")} from the scenario ${plural(missing.relations, "is", "are")} not drawn yet.`);
  }
  if (missing.mults > 0) {
    issues.push(`${missing.mults} multiplicity ${plural(missing.mults, "value is", "values are")} missing on lines you drew.`);
  }

  const categories = [
    ["Classes", report.cats.classes],
    ["Attributes & methods", report.cats.members],
    ["Relationships", report.cats.relationships],
    ["Multiplicity", report.cats.multiplicity],
  ].filter(([, [, total]]) => total > 0);

  return (
    <section className={`gf-pip-panel rmx-result cdx-report${stale ? " is-stale" : ""}`} aria-live="polite">
      <div className={`pip-dialog gf-dialog ${issues.length === 0 ? "is-happy is-win" : "is-thinking"}`}>
        <div className="pip-dialog-head">
          <span className="pip-name">{stale ? "LAST FEEDBACK" : "FEEDBACK"}</span>
        </div>
        <div className="gf-pip-bubble">
          <div className="cdx-score">
            <strong>{pct}%</strong>
            <span className={`cdx-target${met ? " is-met" : ""}`}>{met ? "Target met" : `Target ${TARGET_PERCENT}%`}</span>
          </div>
          <div className="cdx-cats">
            {categories.map(([label, [done, total]]) => (
              <div key={label} className="cdx-cat">
                <span>{label}</span>
                <span className="cdx-bar-track" aria-hidden="true">
                  <span style={{ width: `${(done / total) * 100}%` }} className={done === total ? "is-full" : ""} />
                </span>
                <strong>{Math.round((done / total) * 100)}%</strong>
              </div>
            ))}
          </div>
          {review.length > 0 && (
            <div className="gf-review">
              <p>You missed {review.map((l) => l.what).join(" and ")} in an earlier check too. Want a quick refresher?</p>
              <div className="gf-review-btns">
                {review.map((l) => (
                  <button key={l.title} type="button" className="gf-review-btn" onClick={() => onLesson(l)}>{l.title} lesson ▶</button>
                ))}
              </div>
            </div>
          )}
          {issues.length > 0 ? (
            <ul className="gf-problems">
              {issues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
          ) : (
            <p className="cdx-all">Your diagram captures everything in the scenario.</p>
          )}
          {stale && <p className="gf-locked-note">You changed the diagram. Ask for feedback again when you are ready.</p>}
        </div>
      </div>
    </section>
  );
}

export default function ClassDiagramScenarios() {
  const location = useLocation();
  const navigate = useNavigate();
  const { priorAttempts, recordAttempt, trackingError } = useLearningAttemptTracking();
  const requestedScenarioIds = location.state?.scenarioIds;
  const requestedScenarios = Array.isArray(requestedScenarioIds)
    ? CDC_SCENARIOS.filter((scenario) =>
        requestedScenarioIds.some((id) => String(id) === String(scenario.id))
      )
    : CDC_SCENARIOS;
  const practiceScenarios = requestedScenarios.length
    ? requestedScenarios
    : CDC_SCENARIOS;

  const [username, setUsername] = useState(storedUsername);

  useEffect(() => {
    async function loadUser() {
      const { data: { session } } = await supabase.auth.getSession();
      setUsername(session?.user?.user_metadata?.username || "User");
    }
    loadUser();
  }, []);

  const [handleLogout, logoutDialog] = useLogoutConfirm();

  // The scenarios played this visit, in order (indices into practiceScenarios); the last is open.
  const firstPick = () => pickAtLevel(practiceScenarios, practiceScenarios.map((_, i) => i), 1);
  const [played, setPlayed] = useState(() => [firstPick()]);
  const [index, setIndex] = useState(() => played[0]);
  const scenario = practiceScenarios[index];
  const lastScenario = played.length >= practiceScenarios.length;

  const nextUid = useRef(1);
  const [boxes, setBoxes] = useState([]); // [{ uid, name, attrs: [{ id, text }], methods, x, y }] starts empty
  const [links, setLinks] = useState({}); // "fromUid-toUid" -> { rel, multL, multR, flipped }
  // The line kind picked in the side panel, as in the Connecting Classes challenge: while one is
  // picked, dragging from a class onto another draws that line (or click one, then the other);
  // with none picked, dragging a box moves it. Click the kind again, or Esc, to stop drawing.
  const [drawKind, setDrawKind] = useState(null);
  const nextRowId = useRef(1);
  const [focusRow, setFocusRow] = useState(null); // a new attribute / method row gets the cursor
  const [checked, setChecked] = useState(false); // outlines are showing for the current board
  const [selLink, setSelLink] = useState(null); // the line a clicked number goes on
  const [multSide, setMultSide] = useState("multL"); // the end of that line it goes in
  const [kindDrag, setKindDrag] = useState(null); // a line kind being dragged onto a line
  const [multDrag, setMultDrag] = useState(null); // a number being dragged into a box
  const kindDragged = useRef(false);
  const multDragged = useRef(false);
  const [report, setReport] = useState(null); // the last check result, kept while the learner fixes things
  const [sessionLog, setSessionLog] = useState([]); // this visit's checks, by kind: [{ kind, ok, round }]
  const checkCount = useRef(0);
  const [sideTab, setSideTab] = useState("build"); // sidebar tab: "build" (pieces and tools) or "check" (report)
  const [results, setResults] = useState({}); // index -> { satisfied, total }
  const [finished, setFinished] = useState(false);
  const [full, setFull] = useState(false); // the stage fills the screen; Esc leaves

  useEffect(() => {
    if (!full) return undefined;
    const onKey = (event) => { if (event.key === "Escape") setFull(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  const graded = checked ? grade(scenario, boxes, links) : null;
  // Learn the Basics refresher: a kind missed in this check and in an earlier one too.
  const history = [...guidedHistory(priorAttempts ?? [], CDC_KEY), ...sessionLog];
  const review = report
    ? ["class", "abstract", "attr", "method", "line", "mult"]
        .filter((kind) => guidedNeedsLesson(history, kind, report.round))
        .map((kind) => lessonFor(kind, report.wrongRel))
    : [];

  // --- Board control ---
  // The scenario is passed in on purpose: right after setIndex, `scenario` is still the old one.
  const resetBoard = () => {
    setBoxes([]);
    setLinks({});
    setChecked(false);
    setReport(null);
    setSideTab("build");
    setConnectFrom(null);
    setSelLink(null);
    setMultSide("multL");
  };

  // Any change after a check hides the outlines (the report stays until the next check).
  const edited = () => setChecked(false);

  const goToScenario = (i) => {
    setIndex(i);
    resetBoard();
  };

  // --- Boxes (each has an x / y position on the canvas) ---
  const addBox = () => {
    if (boxes.length >= MAX_BOXES) return;
    edited();
    // In the middle of the part of the canvas in view; a step down and right while a box is
    // already there, so a new box never hides another
    const view = scrollRef.current;
    const cx = view ? view.scrollLeft + view.clientWidth / 2 : 550;
    const cy = view ? view.scrollTop + view.clientHeight / 2 : 200;
    const slot = { x: Math.max(EDGE_X, Math.round(cx - BOX_W / 2)), y: Math.max(EDGE_Y, Math.round(cy - NEW_BOX_H / 2)) };
    while (boxes.some((b) => Math.abs(b.x - slot.x) < 30 && Math.abs(b.y - slot.y) < 30)) {
      slot.x += 36;
      slot.y += 36;
    }
    const uid = nextUid.current++;
    setBoxes([...boxes, { uid, name: "", attrs: [], methods: [], ...slot }]);
  };

  const removeBox = (uid) => {
    edited();
    setBoxes(boxes.filter((b) => b.uid !== uid));
    setLinks(
      Object.fromEntries(
        Object.entries(links).filter(([key]) => !key.split("-").includes(String(uid)))
      )
    );
  };

  // Dragging a box: press anywhere on it (not on a button, a text box or a link arrow) and move.
  // It only becomes a drag after a few pixels, so a plain click still works.
  // Moving boxes does not change the answer, so it keeps the check.
  const boxDrag = useRef(null);
  const suppressClick = useRef(false);
  const [draggingUid, setDraggingUid] = useState(null);
  const startBoxDrag = (event, box) => {
    if (event.button !== 0) return;
    if (event.target.closest("button, input, textarea, .cdx-rs")) return;
    boxDrag.current = {
      uid: box.uid,
      pointerId: event.pointerId,
      el: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      x: box.x,
      y: box.y,
      moved: false,
    };
    // Follow the pointer from the press on, so a quick first move off the box still drags it
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* not every pointer can be captured */ }
  };
  const moveBoxDrag = (event) => {
    const drag = boxDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      setDraggingUid(drag.uid);
    }
    const x = Math.max(EDGE_X, Math.round(drag.x + dx));
    const y = Math.max(EDGE_Y, Math.round(drag.y + dy));
    setBoxes((current) => current.map((b) => (b.uid === drag.uid ? { ...b, x, y } : b)));
  };
  const endBoxDrag = (event) => {
    const drag = boxDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    boxDrag.current = null;
    if (drag.moved) {
      setDraggingUid(null);
      // The click that follows a drag should not press anything
      suppressClick.current = true;
      setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
  };
  const swallowClickAfterDrag = (event) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.stopPropagation();
    event.preventDefault();
  };

  // --- Links (like draw.io): drag from an arrow on a box's side onto another box.
  // Tapping an arrow instead starts "connect mode": then tap the box to connect to.
  const [connectFrom, setConnectFrom] = useState(null);
  const linking = drawKind !== null || connectFrom !== null;
  useEffect(() => {
    if (!linking) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setDrawKind(null);
      setConnectFrom(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [linking]);
  // The arrows on a box's sides work with no kind picked too: they draw an association, and a
  // kind dragged onto the line changes it.
  const createLink = (from, to) => {
    if (from === to) return;
    if (links[`${from}-${to}`] || links[`${to}-${from}`]) return;
    edited();
    setLinks({ ...links, [`${from}-${to}`]: newLink(drawKind ?? "Association") });
    setSelLink(`${from}-${to}`); // the new line is selected: its numbers can go in next
    setMultSide("multL");
  };
  const startOrFinishLink = (uid) => {
    if (connectFrom === null) {
      setConnectFrom(uid);
      return;
    }
    createLink(connectFrom, uid);
    setConnectFrom(null);
  };

  const canvasRef = useRef(null);
  const scrollRef = useRef(null); // the canvas's scroll area: its width spreads the boxes
  const linkDrag = useRef(null);
  const [linkPreview, setLinkPreview] = useState(null); // { from, x, y, target } while dragging an arrow
  const canvasPoint = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const boxUnderPointer = (event) => {
    const el = document.elementFromPoint(event.clientX, event.clientY)?.closest(".cds-class-box[data-uid]");
    return el ? Number(el.dataset.uid) : null;
  };
  const startLinkDrag = (event, uid) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    linkDrag.current = { from: uid, startX: event.clientX, startY: event.clientY, moved: false };
  };
  const moveLinkDrag = (event) => {
    const drag = linkDrag.current;
    if (!drag) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
    drag.moved = true;
    const target = boxUnderPointer(event);
    setLinkPreview({ from: drag.from, ...canvasPoint(event), target: target !== drag.from ? target : null });
  };
  const endLinkDrag = (event) => {
    const drag = linkDrag.current;
    linkDrag.current = null;
    setLinkPreview(null);
    if (!drag) return;
    if (!drag.moved) {
      startOrFinishLink(drag.from); // a tap: pick the other box next
      return;
    }
    const target = boxUnderPointer(event);
    if (target !== null) createLink(drag.from, target);
  };
  const removeLink = (key) => {
    edited();
    setLinks(Object.fromEntries(Object.entries(links).filter(([k]) => k !== key)));
  };

  // Box sizes, measured after render, so lines can end exactly at the box edges.
  const boxEls = useRef(new Map());
  const [sizes, setSizes] = useState({});
  const boxUidsKey = boxes.map((b) => b.uid).join(",");
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      setSizes((prev) => {
        let changed = false;
        const next = { ...prev };
        entries.forEach((entry) => {
          const uid = entry.target.dataset.uid;
          const w = entry.target.offsetWidth;
          const h = entry.target.offsetHeight;
          if (!prev[uid] || prev[uid].w !== w || prev[uid].h !== h) {
            next[uid] = { w, h };
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    });
    boxEls.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [boxUidsKey]);

  // Resizing a box by dragging any edge or corner (dir: "n", "se", ...). A box never gets
  // shorter than its text; dragging the top or left edge moves that edge, the other stays put.
  // Like moving, it does not change the answer, so it keeps the check.
  const startResize = (event, box, dir) => {
    if (event.button > 0) return;
    event.preventDefault();
    event.stopPropagation();
    const el = event.currentTarget.closest(".cdx-box");
    const before = el.style.minHeight;
    el.style.minHeight = "0px";
    const minH = el.offsetHeight; // the height the text needs
    el.style.minHeight = before;
    const start = { px: event.clientX, py: event.clientY, x: box.x, y: box.y, w: el.offsetWidth, h: el.offsetHeight };
    trackDrag(event, {
      onMove: (e) => {
        const dx = e.clientX - start.px;
        const dy = e.clientY - start.py;
        const clampW = (w) => Math.round(Math.min(BOX_MAX_W, Math.max(BOX_MIN_W, w)));
        const clampH = (h) => Math.round(Math.max(minH, h));
        let { x, y, w, h } = start;
        if (dir.includes("e")) w = clampW(start.w + dx);
        if (dir.includes("w")) { w = clampW(start.w - dx); x = Math.max(EDGE_X, start.x + start.w - w); }
        if (dir.includes("s")) h = clampH(start.h + dy);
        if (dir.includes("n")) { h = clampH(start.h - dy); y = Math.max(EDGE_Y, start.y + start.h - h); }
        setBoxes((current) => current.map((b) => (b.uid === box.uid ? { ...b, x, y, w, h } : b)));
      },
      onEnd: () => {},
    });
  };

  // --- Typing in the boxes ---
  const updateBox = (uid, change) => {
    edited();
    setBoxes((current) => current.map((b) => (b.uid === uid ? change(b) : b)));
  };
  const typeName = (uid, value) => updateBox(uid, (b) => ({ ...b, name: value }));
  const typeRow = (uid, section, rowId, value) => updateBox(uid, (b) => ({
    ...b,
    [section]: b[section].map((row) => (row.id === rowId ? { ...row, text: value } : row)),
  }));
  const addRow = (uid, section) => {
    const id = nextRowId.current++;
    updateBox(uid, (b) => ({ ...b, [section]: [...b[section], { id, text: "" }] }));
    setFocusRow(id);
  };
  const removeRow = (uid, section, rowId) =>
    updateBox(uid, (b) => ({ ...b, [section]: b[section].filter((row) => row.id !== rowId) }));

  // --- Lines: the kind, the numbers, the symbol's end ---
  const patchLink = (key, patch) => {
    edited();
    setLinks((current) => ({ ...current, [key]: { ...current[key], ...patch } }));
  };
  // A new kind keeps the line's numbers (inheritance has none).
  const retypeLink = (key, rel) => {
    if (!links[key]) return;
    patchLink(key, carriesMult(rel) ? { rel } : { rel, multL: "", multR: "" });
    setSelLink(key);
  };
  const flipLink = (key) => patchLink(key, { flipped: !links[key].flipped });
  const setMult = (key, field, value) => {
    patchLink(key, { [field]: value });
    setSelLink(key);
  };

  // A clicked number fills the highlighted box, then moves on to the other end if it is empty.
  const fillMult = (value) => {
    if (multDragged.current) { multDragged.current = false; return; }
    const link = selLink ? links[selLink] : null;
    if (!link || !carriesMult(link.rel)) return;
    setMult(selLink, multSide, value);
    const other = multSide === "multL" ? "multR" : "multL";
    if (!link[other]?.trim()) setMultSide(other);
  };

  // The drawn line under the pointer, and which of its ends is nearer.
  const lineAt = (e) => {
    const key = dropAt(e.clientX, e.clientY, "data-link");
    return key && links[key] ? key : null;
  };
  const nearerEnd = (key, e) => {
    const geo = linkGeometry(key);
    if (!geo || !canvasRef.current) return "multL";
    const p = canvasPoint(e);
    return Math.hypot(p.x - geo.start.x, p.y - geo.start.y) <= Math.hypot(p.x - geo.end.x, p.y - geo.end.y) ? "multL" : "multR";
  };

  // A line kind dragged from the side onto a drawn line changes that line.
  const startKindDrag = (event, rel) => {
    if (event.button > 0) return;
    trackDrag(event, {
      onMove: (e) => setKindDrag({ rel, x: e.clientX, y: e.clientY, over: lineAt(e) }),
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(kindDragged);
        setKindDrag(null);
        const key = dropped ? lineAt(e) : null;
        if (key) retypeLink(key, rel);
      },
    });
  };

  // A number goes into a box at a line's end, or onto a line, at the nearer end.
  const startMultDrag = (event, value) => {
    if (event.button > 0) return;
    const target = (e) => {
      const slot = dropAt(e.clientX, e.clientY, "data-mult-slot");
      if (slot) {
        const [key, field] = slot.split(":");
        return { over: key, field };
      }
      const key = lineAt(e);
      if (!key || !carriesMult(links[key].rel)) return { over: null, field: null };
      return { over: key, field: nearerEnd(key, e) };
    };
    trackDrag(event, {
      onMove: (e) => setMultDrag({ value, x: e.clientX, y: e.clientY, ...target(e) }),
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(multDragged);
        setMultDrag(null);
        if (!dropped) return;
        const { over, field } = target(e);
        if (!over || !field) return;
        setMult(over, field, value);
        setMultSide(field === "multL" ? "multR" : "multL");
      },
    });
  };

  // --- Check / next ---
  const nameOf = (uid) => boxes.find((b) => b.uid === uid)?.name.trim() || "an unnamed class";

  const handleCheck = async () => {
    if (boxes.length === 0) return;
    const g = grade(scenario, boxes, links);
    // Each member that needs another look, named by its box and place (never by the answer).
    const itemNotes = boxes.flatMap((box) => ["attrs", "methods"].flatMap((section) =>
      box[section].map((row, r) => g.itemWhy[row.id]
        ? `${nameOf(box.uid)}, ${section === "attrs" ? "attribute" : "method"} ${r + 1}: ${g.itemWhy[row.id]}`
        : null).filter(Boolean)));
    // The final summary shows the best check of each scenario.
    setResults((prev) => ({
      ...prev,
      [index]: prev[index] && prev[index].satisfied >= g.satisfied ? prev[index] : { satisfied: g.satisfied, total: g.total },
    }));
    setChecked(true);
    setSelLink(null);
    checkCount.current += 1;
    const round = `check-${checkCount.current}`;
    const { results: kinds, wrongRel } = checkResults(boxes, links, g);
    setSessionLog((prev) => [...prev, ...kinds.map((r) => ({ ...r, round }))]);
    setReport({ ...g, itemNotes, round, wrongRel, checks: (report?.checks ?? 0) + 1 });
    setSideTab("check");
    await recordAttempt({
      activityKey: CDC_KEY,
      scenarioKey: scenario.id,
      correctElements: g.satisfied,
      requiredElements: g.total,
      completed: g.satisfied === g.total,
      submittedResponse: {
        boxes: boxes.map((box) => ({
          name: box.name.trim() || null,
          attributes: box.attrs.map((row) => row.text.trim()).filter(Boolean),
          methods: box.methods.map((row) => row.text.trim()).filter(Boolean),
        })),
        links,
        results: kinds,
      },
    });
  };

  // Next: a scenario not played yet, at the level this visit's results call for.
  const handleNext = () => {
    const left = practiceScenarios.map((_, i) => i).filter((i) => !played.includes(i));
    if (left.length === 0) {
      setFinished(true);
      return;
    }
    const runs = played.map((i) => Boolean(results[i]) && percentOf(results[i]) >= TARGET_PERCENT);
    const pick = pickAtLevel(practiceScenarios, left, levelFor(runs));
    setPlayed([...played, pick]);
    goToScenario(pick);
  };

  const restartAll = () => {
    const first = firstPick();
    setResults({});
    setFinished(false);
    setPlayed([first]);
    goToScenario(first);
  };

  // --- Rendering helpers ---
  // After a check: green for what fits, red for what needs another look, nothing for the rest.
  const tone = (flag) => (flag === false ? " is-wrong" : flag === true ? " is-ok" : "");

  // One typed row (attribute or method), written like a line of a UML class; × shows on hover
  const renderRows = (box, section) => {
    const label = section === "attrs" ? "attribute" : "method";
    return (
      <>
        {box[section].map((row, r) => (
          <div key={row.id} className="cdx-row">
            <GrowText
              className={`cdx-in${tone(graded?.itemOk[row.id])}`}
              value={row.text}
              onChange={(text) => typeRow(box.uid, section, row.id, text)}
              aria-label={`${nameOf(box.uid)} ${label} ${r + 1}`}
              placeholder={section === "attrs" ? "- name: Type" : "+ name(): Type"}
              autoFocus={row.id === focusRow}
            />
            <button type="button" className="go3-line-x cdx-x" onClick={() => removeRow(box.uid, section, row.id)} aria-label={`Remove ${label} ${r + 1}`} title="Remove this line">×</button>
          </div>
        ))}
        <button type="button" className="cdx-plus" onClick={() => addRow(box.uid, section)}>+ {section === "attrs" ? "Attribute" : "Method"}</button>
      </>
    );
  };

  // Where each box is on the canvas (size measured after the first render)
  const rectOf = (box) => ({ x: box.x, y: box.y, ...(sizes[box.uid] ?? DEFAULT_BOX_SIZE) });

  // A link: the SVG line + symbol, and the parts that sit on it
  function linkGeometry(key) {
    const [fromUid, toUid] = key.split("-").map(Number);
    const from = boxes.find((b) => b.uid === fromUid);
    const to = boxes.find((b) => b.uid === toUid);
    if (!from || !to) return null;
    const a = rectOf(from);
    const b = rectOf(to);
    const start = borderPoint(a, centerOf(b));
    const end = borderPoint(b, centerOf(a));
    const length = Math.hypot(end.x - start.x, end.y - start.y) || 1;
    const u = { x: (end.x - start.x) / length, y: (end.y - start.y) / length };
    return { start, end, u, length, a, b };
  }

  // A line, drawn as in the Connecting Classes challenge (uml-* styles): a thin line, the symbol at
  // its end, lime while selected or while something is dragged over it.
  const renderLinkLine = (key) => {
    const geo = linkGeometry(key);
    if (!geo) return null;
    const link = links[key];
    const { start, end, u } = geo;
    // The symbol sits at the "from" end unless flipped
    const tip = link.flipped ? end : start;
    const dir = link.flipped ? { x: -u.x, y: -u.y } : u;
    const angle = (Math.atan2(dir.y, dir.x) * 180) / Math.PI;
    // The line stops where the symbol starts; an association has no symbol, so it runs to the box
    const symbolLength = link.rel === "Inheritance" ? 14 : link.rel === "Aggregation" || link.rel === "Composition" ? 22 : 0;
    const lineStart = link.flipped ? start : { x: start.x + u.x * symbolLength, y: start.y + u.y * symbolLength };
    const lineEnd = link.flipped ? { x: end.x - u.x * symbolLength, y: end.y - u.y * symbolLength } : end;
    const state = graded?.conn[key]?.rel;
    const focus = kindDrag?.over === key || multDrag?.over === key || (selLink === key && !checked);
    return (
      <g key={key} className={`uml-link${state === true ? " is-right" : state === false ? " is-wrong" : ""}${focus ? " is-picked" : ""}`}>
        {/* A wide invisible stroke: what a dragged kind or number drops on, and what a click selects */}
        <line className="cdx-hit" data-link={key} x1={start.x} y1={start.y} x2={end.x} y2={end.y} onClick={() => setSelLink(key)} />
        <line className="uml-line" x1={lineStart.x} y1={lineStart.y} x2={lineEnd.x} y2={lineEnd.y} />
        {symbolLength > 0 && (
          <g transform={`translate(${tip.x} ${tip.y}) rotate(${angle})`}>
            {link.rel === "Inheritance" ? (
              <polygon className="uml-symbol" points="0,0 14,-7 14,7" />
            ) : (
              <polygon className={`uml-symbol${link.rel === "Composition" ? " is-filled" : ""}`} points="0,0 11,-6 22,0 11,6" />
            )}
          </g>
        )}
      </g>
    );
  };

  // Where a multiplicity box goes at one end of a line, as in the Connecting Classes challenge:
  // against the class box, on the face the line leaves from, just beside the line.
  const SLOT_W = 63; // a 50-wide box plus room for its × on the right
  const SLOT_H = 24;
  const SLOT_VIS = 50;
  const SLOT_GAP = 4; // between the slot and its class box
  const SLOT_SIDE = 9; // between the slot and its line (clear of a diamond or triangle)
  const slotAt = (p, r, dir) => {
    if (Math.abs(p.y - r.y) < 0.5 || Math.abs(p.y - (r.y + r.h)) < 0.5) {
      const y = p.y < r.y + r.h / 2 ? p.y - SLOT_GAP - SLOT_H : p.y + SLOT_GAP;
      return { x: dir.x > 0.15 ? p.x - SLOT_SIDE - SLOT_VIS : p.x + SLOT_SIDE, y };
    }
    const x = p.x > r.x + r.w / 2 ? p.x + SLOT_GAP : p.x - SLOT_GAP - SLOT_W;
    return { x, y: dir.y < -0.15 ? p.y + SLOT_SIDE : p.y - SLOT_SIDE - SLOT_H };
  };

  // The multiplicity box at each end (drag a multiplicity in, or select the box and click one),
  // and, on the selected line, ⇄ / × at its middle
  const renderLinkParts = (key) => {
    const geo = linkGeometry(key);
    if (!geo) return null;
    const link = links[key];
    const { start, end, u, a, b } = geo;
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    const [fromUid, toUid] = key.split("-").map(Number);
    const live = selLink === key && !checked;
    const slot = (field, at, uid, otherUid) => {
      const value = link[field].trim();
      const st = graded?.conn[key]?.[field];
      const active = selLink === key && multSide === field && !checked;
      const target = multDrag?.over === key && multDrag.field === field;
      return (
        <div
          key={field}
          className={`go3-dslot cdx-slot${value ? " is-filled" : ""}${active ? " is-active" : ""}${target ? " is-target" : ""}${st === true ? " is-right" : st === false ? " is-wrong" : ""}`}
          style={{ left: at.x, top: at.y }}
          data-mult-slot={`${key}:${field}`}
          title={`How many ${nameOf(uid)} one ${nameOf(otherUid)} has. Drag a multiplicity here, or select this box and click one.`}
        >
          <input
            type="text"
            value={link[field]}
            readOnly
            onFocus={() => { setSelLink(key); setMultSide(field); }}
            onPointerDown={() => { setSelLink(key); setMultSide(field); }}
            aria-label={`Multiplicity next to ${nameOf(uid)} on the line to ${nameOf(otherUid)}`}
          />
          {value && !checked && (
            <button
              type="button"
              className="go3-dslot-x"
              onClick={() => { setMult(key, field, ""); setMultSide(field); }}
              aria-label={`Clear the multiplicity next to ${nameOf(uid)}`}
              title="Clear"
            >
              ×
            </button>
          )}
        </div>
      );
    };
    return (
      <Fragment key={key}>
        {carriesMult(link.rel) && slot("multL", slotAt(start, a, u), fromUid, toUid)}
        {carriesMult(link.rel) && slot("multR", slotAt(end, b, { x: -u.x, y: -u.y }), toUid, fromUid)}
        {live && (
          <div className="cdx-line-tools" style={{ left: mid.x, top: mid.y }} data-link={key}>
            {DIRECTIONAL.includes(link.rel) && (
              <button type="button" className="go3-line-x is-flip" onClick={() => flipLink(key)} aria-label="Move the symbol to the other end" title="Move the symbol to the other end">
                ⇄
              </button>
            )}
            <button type="button" className="go3-line-x" onClick={() => removeLink(key)} aria-label="Remove this line" title="Remove this line">
              ×
            </button>
          </div>
        )}
      </Fragment>
    );
  };

  const renderBox = (box, i) => (
    <div
      className={`cds-class-box cds-on-canvas cdx-box${drawKind ? " is-connectable" : ""}${draggingUid === box.uid ? " is-dragging" : ""}${connectFrom === box.uid || linkPreview?.from === box.uid ? " is-linking" : ""}${linkPreview?.target === box.uid ? " is-link-target" : ""}`}
      key={`box-${box.uid}`}
      data-uid={box.uid}
      ref={(el) => {
        if (el) boxEls.current.set(box.uid, el);
        else boxEls.current.delete(box.uid);
      }}
      style={{ left: box.x, top: box.y, width: box.w, minHeight: box.h }}
      onPointerDown={(event) => {
        // The grip always moves the box; elsewhere, while drawing (a kind picked, or an arrow
        // tapped), a press on the box draws the line.
        // A press in the hover zone around the box (for its arrows) is on the canvas, not the box.
        const r = event.currentTarget.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
          setSelLink(null);
          return;
        }
        const onGrip = event.target.closest(".cdx-grip");
        if (!onGrip && (drawKind || connectFrom !== null) && !event.target.closest("button, input, textarea, .cdx-rs")) startLinkDrag(event, box.uid);
        else startBoxDrag(event, box);
      }}
      onPointerMove={(event) => { moveLinkDrag(event); moveBoxDrag(event); }}
      onPointerUp={(event) => { endLinkDrag(event); endBoxDrag(event); }}
      onPointerCancel={(event) => {
        linkDrag.current = null;
        setLinkPreview(null);
        endBoxDrag(event);
      }}
      onClickCapture={swallowClickAfterDrag}
    >
      {/* Remove the box: the red round × used on lines and multiplicities */}
      <button type="button" className="go3-line-x cdx-box-x" onClick={() => removeBox(box.uid)} aria-label={`Remove box ${i + 1}`} title="Remove this box">
        ×
      </button>

      {/* The grip on top: press and drag to move the box (the name's text box fills the rest) */}
      <span className="cdx-grip" title="Drag to move this class" aria-hidden="true" />

      {/* An arrow on each side: drag it onto another class to draw a line (or tap it, then the class) */}
      {["top", "right", "bottom", "left"].map((side) => (
        <span
          key={side}
          className={`cds-handle cds-handle--${side} cdx-port${connectFrom === box.uid ? " is-active" : ""}`}
          onPointerDown={(event) => startLinkDrag(event, box.uid)}
          title={`Drag onto another class to draw ${drawKind ? (drawKind === "Inheritance" || drawKind === "Association" ? "an " : "a ") + drawKind.toLowerCase() : "a line"}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 6 H9 M6 3 L9 6 L6 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      ))}

      {/* Every edge and corner: drag to resize the box */}
      {["n", "e", "s", "w", "ne", "nw", "se", "sw"].map((dir) => (
        <span key={dir} className={`cdx-rs cdx-rs--${dir}`} onPointerDown={(event) => startResize(event, box, dir)} aria-hidden="true" />
      ))}

      {/* The three parts of a UML class: name, attributes, methods */}
      <div className="cdx-sec cdx-sec-name">
        <GrowText
          className={`cdx-in cdx-in-name${tone(graded?.names[i])}`}
          value={box.name}
          onChange={(text) => typeName(box.uid, text)}
          aria-label={`Class name of box ${i + 1}`}
          placeholder=" "
        />
      </div>
      <div className="cdx-sec">{renderRows(box, "attrs")}</div>
      <div className="cdx-sec cdx-sec-last">{renderRows(box, "methods")}</div>
    </div>
  );

  // Dashed line from the box being linked to the pointer
  const renderLinkPreview = () => {
    const from = boxes.find((b) => b.uid === linkPreview.from);
    if (!from) return null;
    const start = borderPoint(rectOf(from), linkPreview);
    return (
      <line className="uml-wire" x1={start.x} y1={start.y} x2={linkPreview.x} y2={linkPreview.y} />
    );
  };

  const renderDiagram = () => {
    if (boxes.length === 0) {
      return (
        <div className="cdx-empty">
          <p>Your diagram is empty.</p>
          <p>Press <strong>+ Add class box</strong> for each class the scenario needs.</p>
        </div>
      );
    }
    // The canvas grows to fit the boxes
    const canvasWidth = Math.max(...boxes.map((b) => b.x + rectOf(b).w)) + 40;
    const canvasHeight = Math.max(...boxes.map((b) => b.y + rectOf(b).h)) + 40;
    const linkKeys = Object.keys(links);
    return (
      <div
        className="cds-canvas cdx-canvas"
        ref={canvasRef}
        style={{ minWidth: canvasWidth, minHeight: canvasHeight }}
        onPointerDown={(event) => { if (event.target === event.currentTarget) setSelLink(null); }}
      >
        <svg className="cds-canvas-lines cdx-lines" width="100%" height="100%" aria-hidden="true">
          {linkKeys.map(renderLinkLine)}
          {linkPreview && renderLinkPreview()}
        </svg>
        {boxes.map((box, i) => renderBox(box, i))}
        {linkKeys.map(renderLinkParts)}
      </div>
    );
  };

  const percentOf = (r) => Math.round((r.satisfied / r.total) * 100);

  const tip = connectFrom !== null
    ? "Now click the class to connect it to."
    : multDrag
      ? multDrag.over === null ? `Drop ${multDrag.value} in a box at the end of a line.` : `It goes next to ${nameOf(Number(multDrag.over.split("-")[multDrag.field === "multL" ? 0 : 1]))}.`
      : kindDrag
        ? kindDrag.over === null ? "Drop it on a line to change it." : `Drop it to make this ${kindDrag.rel === "Inheritance" || kindDrag.rel === "Association" ? "an" : "a"} ${kindDrag.rel.toLowerCase()}.`
        : drawKind
          ? "Drag from one class onto another to connect them."
          : "";

  if (finished) {
    return (
      <div className="app-shell">
        <TopNav username={username} onLogout={handleLogout} />
      {logoutDialog}
        <main className="cds-page">
          <section className="cds-results">
            <h1>All scenarios complete</h1>
            {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
            <p className="cds-muted">
              Goal: model at least {TARGET_PERCENT}% of the required diagram elements in each scenario.
            </p>
            <ul className="cds-result-list">
              {played.map((i) => {
                const s = practiceScenarios[i];
                const r = results[i];
                const pct = r ? percentOf(r) : 0;
                return (
                  <li key={s.id}>
                    <span>{s.title}</span>
                    <span className={pct >= TARGET_PERCENT ? "cds-pass" : "cds-fail"}>
                      {pct}% · {pct >= TARGET_PERCENT ? "Target met" : "Keep practicing"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="cds-actions">
              <button className="cds-btn cds-btn-primary" onClick={restartAll}>Try again</button>
              <button className="cds-btn" onClick={() => navigate("/class-diagram-construction")}>Back</button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <TopNav username={username} onLogout={handleLogout} />
      {logoutDialog}

      <main className="class-diagram-formation formation-guided rel-guided is-challenge is-typing rmx cdx">
        <ActivityTopBar
          current={played.length}
          total={practiceScenarios.length}
          challenge
          backTo="/class-diagram-construction"
          backLabel="Class Diagram Construction"
        />

        <div className="gf-head">
          <h1 className="cdf-title">{scenario.title}</h1>
          <span className="gf-tag is-challenge">Independent</span>
          <span className="cdx-pillars" aria-label="OOP pillars in this scenario">
            {scenario.pillars.map((p) => (
              <span key={p} className="cdx-pillar">{p}</span>
            ))}
          </span>
        </div>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <p className="cdf-description gf-scenario ch-brief">
          <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
          {scenario.scenario}
        </p>

        <div className={`gf-stage is-plain rmx-stage cdx-stage${kindDrag || multDrag ? " is-dragging" : ""}${full ? " is-full" : ""}`}>
          {/* Full screen covers the page's scenario panel, so the scenario comes along on top */}
          {full && (
            <p className="cdf-description gf-scenario ch-brief cdx-full-brief">
              <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
              {scenario.scenario}
            </p>
          )}
          <div className="rmx-side">
            <div className="cdx-tabs" role="tablist" aria-label="Side panel">
              <button type="button" role="tab" className={`cdx-tab${sideTab === "build" ? " is-on" : ""}`} aria-selected={sideTab === "build"} onClick={() => setSideTab("build")}>
                Build
              </button>
              <button
                type="button"
                role="tab"
                className={`cdx-tab${sideTab === "check" ? " is-on" : ""}`}
                aria-selected={sideTab === "check"}
                onClick={() => setSideTab("check")}
                disabled={!report}
                title={report ? undefined : "Ask for feedback on your diagram first"}
              >
                Feedback
                {report && <span className={`cdx-tab-score${checked ? "" : " is-stale"}`}>{percentOf(report)}%</span>}
              </button>
            </div>

            {sideTab === "check" && report ? (
              <CheckReport
                report={report}
                stale={!checked}
                review={review}
                onLesson={(l) => navigate(l.path, { state: { openConcept: l.concept } })}
              />
            ) : (
              <aside className="rmx-palette" aria-label="Lines, numbers and typing">
                <div className="rmx-group" role="group" aria-label="Line kinds: pick one, then drag an arrow on a box onto another box">
                  <span className="go3-tray-label">Lines</span>
                  {RELATIONSHIPS.map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      className={`go3-piece is-pick${drawKind === rel ? " is-on" : ""}${kindDrag?.rel === rel ? " is-dragging" : ""}`}
                      onPointerDown={(event) => startKindDrag(event, rel)}
                      onClick={() => {
                        if (kindDragged.current) { kindDragged.current = false; return; }
                        setDrawKind(drawKind === rel ? null : rel);
                        setConnectFrom(null);
                      }}
                      aria-pressed={drawKind === rel}
                      title={drawKind === rel ? `Stop drawing ${rel.toLowerCase()} lines (Esc)` : `Draw ${rel.toLowerCase()} lines: drag from one class onto another (or drag this onto a line to change that line)`}
                    >
                      <span className="go3-kind-grip" aria-hidden="true">⋮⋮</span>
                      <LineGlyph type={rel.toLowerCase()} end={rel === "Inheritance" ? "b" : "a"} len={40} />
                      <span className="go3-piece-name">{rel}</span>
                    </button>
                  ))}
                </div>
                <div className="rmx-group" role="group" aria-label="Multiplicities: drag one into a box at the end of a line">
                  <span className="go3-tray-label">Multiplicity</span>
                  <div className="rmx-chips">
                    {MULT_CHIPS.map(([value, words]) => (
                      <button
                        key={value}
                        type="button"
                        className={`go3-mchip${multDrag?.value === value ? " is-dragging" : ""}`}
                        onPointerDown={(event) => startMultDrag(event, value)}
                        onClick={() => fillMult(value)}
                        aria-disabled={!selLink || !carriesMult(links[selLink]?.rel)}
                        title={`${words}. Drag it into a box at the end of a line, or click to fill the highlighted box`}
                      >
                        <code>{value}</code>
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
            )}
          </div>

          <div className="gf-centre">
            <div className="gf-box-wrap">
              <div className="gf-box rmx-board" key={scenario.id}>
                <figure className="go3-canvas">
                  <figcaption className="go3-canvas-bar cdx-bar">
                    <button type="button" className="cdf-type-add cdx-add" onClick={addBox} disabled={boxes.length >= MAX_BOXES}>
                      + Add class box
                    </button>
                    <span className="go3-canvas-tip" aria-live="polite">{tip}</span>
                    {connectFrom !== null && (
                      <button type="button" className="cdf-type-add cdx-add" onClick={() => setConnectFrom(null)}>Cancel</button>
                    )}
                    {/* Reset is only offered before the first feedback, so a reviewed diagram is revised, not wiped. */}
                    {!report && (
                      <button
                        type="button"
                        className="cdx-full-btn cdx-icon-btn"
                        onClick={resetBoard}
                        disabled={boxes.length === 0}
                        aria-label="Reset the diagram"
                        title="Reset: clear the diagram"
                      >
                        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                          <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 1.5v3h3" />
                        </svg>
                      </button>
                    )}
                    <button
                      type="button"
                      className="cdx-full-btn"
                      onClick={() => setFull(!full)}
                      aria-pressed={full}
                      title={full ? "Leave full screen (Esc)" : "Make the diagram fill the screen"}
                    >
                      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                        {full
                          ? <path d="M6 1v5H1M10 1v5h5M6 15v-5H1M10 15v-5h5" />
                          : <path d="M1 6V1h5M15 6V1h-5M1 10v5h5M15 10v5h-5" />}
                      </svg>
                      {full ? "Exit full screen" : "Full screen"}
                    </button>
                  </figcaption>
                  <div className="cdx-scroll" ref={scrollRef}>{renderDiagram()}</div>
                </figure>
              </div>
            </div>
          </div>
        </div>

        {kindDrag && (
          <div className="go3-kind-float" style={{ left: kindDrag.x + 14, top: kindDrag.y + 10 }} aria-hidden="true">
            <LineGlyph type={kindDrag.rel.toLowerCase()} end={kindDrag.rel === "Inheritance" ? "b" : "a"} len={44} />
            <span>{kindDrag.rel}</span>
          </div>
        )}
        {multDrag && (
          <div className="go3-kind-float go3-mult-float" style={{ left: multDrag.x + 14, top: multDrag.y + 10 }} aria-hidden="true">
            <code>{multDrag.value}</code>
          </div>
        )}

        {/* Testing only (SHOW_ANSWER_KEY): every answer this scenario accepts */}
        <TestAnswerKey
          answers={[
            ...classesOf(scenario).map((c) => ({
              head: "Class",
              options: c.abstract ? [`«abstract» ${c.name}`, `<<abstract>> ${c.name}`] : [c.name],
            })),
            ...scenario.classes.flatMap((cls) => ["attribute", "method"].flatMap((kind) =>
              memberLines(scenario, cls, kind).map((line, _, list) => {
                // Every other name and type the grader takes for this line, as graded (gradeCtx).
                const more = acceptedVariants(line, list, kind, gradeCtx(scenario, cls));
                return {
                  head: `${cls} ${kind}`,
                  options: challengeAnswer(line),
                  also: [{ label: "also as names", items: more.names }, { label: "other types", items: more.types }],
                };
              }))),
            ...scenario.relations.map((r) => ({
              head: `${r.p} — ${r.q}`,
              options: [`${r.rel}${DIRECTIONAL.includes(r.rel) ? `, symbol at ${r.p}` : ""}`],
              note: Object.keys(r.mult).length
                ? Object.entries(r.mult).map(([cls, m]) => `at ${cls}: ${multAnswer(m)}`).join(" · ")
                : "no numbers",
            })),
          ]}
        />

        <div className="cdf-action-bar gf-actions">
          <div className="cdf-action-right cdx-actions-right">
            <button type="button" className="cdf-btn cdf-btn-check" onClick={handleCheck} disabled={boxes.length === 0 || checked}>
              {report ? "Get Feedback Again" : "Get Feedback"}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="cdf-btn cdf-btn-next"
              disabled={!report}
              title={report ? undefined : "Ask for feedback first"}
            >
              {lastScenario ? "Finish" : "Next"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
