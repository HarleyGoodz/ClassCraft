/*
 * ClassDiagramScenarios.jsx: the Class Diagram Construction scenario page
 * (/class-diagram-construction/scenario).
 * Purpose: practice building a full class diagram from a scenario.
 * What it does: learners place pieces, relationship lines and multiplicity on a diagram and
 * work through the scenarios. Shows their previous attempts.
 */
import { CDC_SCENARIOS } from "../questionBank/classDiagramConstruction.jsx";
import { Fragment, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { usePointerDragDrop } from "../hooks/usePointerDragDrop.jsx";
import PreviousAttemptNotice from "../components/PreviousAttemptNotice";
import LessonFeedback from "../components/LessonFeedback";
import AuthFieldHint from "../components/AuthFieldHint";
import "../css/class_diagram_construction_css.css";
import "../css/class_diagram_scenarios_css.css";

/*
  Independent Class Diagram Construction – real-life scenarios.

  - The canvas starts EMPTY. The learner adds as many class boxes as they want
    ("+ Add class box"), then builds the diagram by drag and drop:
    class names, attributes, methods, visibility signs, relationships, multiplicity.
  - Boxes sit on a free canvas: drag a box by its top bar to move it. Dragging one of the
    arrows on a box's sides onto another box (or tapping the arrow, then the box) draws a line between them that follows the boxes.
    Each link has a relationship drop zone in the middle and a multiplicity zone at each
    end, and the symbol can be flipped (⇄) to choose which end it marks (parent / whole).
  - Grading does NOT depend on where boxes are. A box is graded as the class the learner
    put in its name slot, and a link is graded against the two classes it joins.
  - "Get Feedback" outlines what the learner placed (green fits, yellow needs another look),
    has Pip explain each item that needs work, and shows a report: the score per category and what is
    missing or wrong, without naming the answers. The board stays editable: changing anything
    hides the outlines so the learner can fix it and check again (each check is saved as an
    attempt: the first is the first-attempt score, the latest decides "completed").

  Scenario data:
    classes:   the class names the scenario needs
    relations: [{ p, q, rel, mult }]  p = parent / whole class, q = the other class,
               mult = { className: multiplicity shown at that class's end }
    pieces:    { id, text, owner, vis }
               owner = class the piece belongs to (null = does not belong to any class)
               vis   = correct visibility sign for attributes and methods
*/

const TARGET_PERCENT = 80;
const MAX_BOXES = 6;
const RELATIONSHIPS = ["Association", "Inheritance", "Aggregation", "Composition"];
const DIRECTIONAL = ["Inheritance", "Aggregation", "Composition"];
const MULTIPLICITIES = ["1", "0..1", "0..*", "1..*"];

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
const kindOf = (text) =>
  text.includes("(") ? "method" : text.includes(":") ? "attribute" : "class";
const SECTION_KIND = { attrs: "attribute", methods: "method" };

const emptyLink = { rel: null, multL: null, multR: null, flipped: false };

// Free canvas: where new boxes go, and the size to assume before a box is measured
const BOX_SLOTS = [
  { x: 24, y: 40 }, { x: 360, y: 40 }, { x: 696, y: 40 },
  { x: 24, y: 380 }, { x: 360, y: 380 }, { x: 696, y: 380 },
];
const DEFAULT_BOX_SIZE = { w: 230, h: 230 };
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
const shuffled = (pieces) => [...pieces].sort(() => Math.random() - 0.5);

// The class a box stands for = the class the learner dropped in its name slot (null if none / not a real class)
const classOfBox = (box) =>
  box.name && kindOf(box.name.text) === "class" ? box.name.owner : null;

/*
  UML relationship symbols, drawn instead of words.
  The shape marks the parent / whole end. `flipped` moves it to the right-hand end.
    Association: plain line        Inheritance: hollow triangle
    Aggregation: hollow diamond    Composition: filled diamond
*/
function RelSymbol({ type, flipped = false }) {
  const stroke = "var(--cc-wire)";
  let end = null;
  if (type === "Inheritance") {
    end = <polygon points="2,12 26,3 26,21" fill="var(--cc-surface)" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />;
  } else if (type === "Aggregation") {
    end = <polygon points="2,12 14,3 26,12 14,21" fill="var(--cc-surface)" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />;
  } else if (type === "Composition") {
    end = <polygon points="2,12 14,3 26,12 14,21" fill={stroke} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />;
  }

  return (
    <span className={`cds-sym ${flipped ? "flipped" : ""}`} role="img" aria-label={type}>
      {end && (
        <svg className="cds-sym-end" width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
          {end}
        </svg>
      )}
      <span className="cds-sym-line" />
    </span>
  );
}

/*
  Grades the board without caring about box order.
  Returns what is right / wrong (for the outlines) and how many required
  elements were modeled correctly (for the final summary).
*/
function grade(scn, boxes, links) {
  // Class names: right if the piece is one of the scenario's real classes
  const names = boxes.map((b) => (b.name ? classOfBox(b) !== null : null));
  const nameWhy = boxes.map((b) => {
    if (!b.name) return null;
    if (kindOf(b.name.text) !== "class") return `"${b.name.text}" is not a class name. Only a class name goes in the top slot.`;
    if (b.name.owner === null) return `"${b.name.text}" is not one of the classes this scenario needs.`;
    return null;
  });

  // Attributes and methods: right if they belong to the class named in THAT box, with the right sign.
  // itemWhy says what is wrong without naming the right answer.
  const itemOk = {};
  const itemWhy = {};
  boxes.forEach((b) => {
    const cls = classOfBox(b);
    ["attrs", "methods"].forEach((section) => {
      const seen = new Set();
      b[section].forEach((item) => {
        const owned = scn.pieces.find(
          (q) => q.owner !== null && q.owner === cls && q.text === item.text && kindOf(q.text) === SECTION_KIND[section]
        );
        const ok = !!owned && owned.vis === item.currentVis && !seen.has(item.text);
        itemOk[item.id] = ok;
        if (!ok) {
          if (cls === null) itemWhy[item.id] = "Name this box with a class from the scenario first.";
          else if (kindOf(item.text) !== SECTION_KIND[section])
            itemWhy[item.id] = kindOf(item.text) === "method"
              ? "This is a method (it has \"()\"). It goes in Methods."
              : kindOf(item.text) === "attribute"
                ? "This is an attribute. It goes in Attributes."
                : "This is a class name, not a member.";
          else if (seen.has(item.text)) itemWhy[item.id] = "Already listed in this box.";
          else if (item.owner === null) itemWhy[item.id] = "The scenario never mentions this.";
          else if (owned) itemWhy[item.id] = "Right class, but the visibility sign does not fit. Who may use it?";
          else itemWhy[item.id] = "This belongs to a different class.";
        }
        seen.add(item.text);
      });
    });
  });

  // Connectors: every link the learner drew between two boxes.
  // Key "fromUid-toUid": multL sits at the "from" end, multR at the "to" end,
  // and the symbol is at the "from" end unless flipped.
  const conn = {}; // key -> { rel, multL, multR } (true / false / null)
  const connWhy = {}; // key -> sentence about the line
  const found = []; // expected relations that the learner modeled between the right two boxes
  Object.entries(links).forEach(([key, link]) => {
    const [fromUid, toUid] = key.split("-").map(Number);
    const fromIndex = boxes.findIndex((b) => b.uid === fromUid);
    const toIndex = boxes.findIndex((b) => b.uid === toUid);
    if (fromIndex < 0 || toIndex < 0) return;
    const cl = classOfBox(boxes[fromIndex]);
    const cr = classOfBox(boxes[toIndex]);
    const exp =
      cl && cr
        ? scn.relations.find((r) => (r.p === cl && r.q === cr) || (r.p === cr && r.q === cl))
        : null;
    const whole = link.flipped ? cr : cl;

    const relOk = link.rel
      ? !!exp && link.rel === exp.rel && (DIRECTIONAL.includes(exp.rel) ? whole === exp.p : true)
      : null;
    const multLOk = link.multL ? !!exp && link.multL === (exp.mult[cl] ?? null) : null;
    const multROk = link.multR ? !!exp && link.multR === (exp.mult[cr] ?? null) : null;
    conn[key] = { rel: relOk, multL: multLOk, multR: multROk };

    const pair = `${cl ?? `Box ${fromIndex + 1}`} — ${cr ?? `Box ${toIndex + 1}`}`;
    if ((link.rel || link.multL || link.multR) && !exp) {
      connWhy[key] = cl && cr
        ? `${pair}: these two classes are not directly connected in the scenario.`
        : `${pair}: name both boxes with scenario classes before connecting them.`;
    } else if (exp && !link.rel) {
      connWhy[key] = `${pair}: these classes are related, but there is no line yet.`;
    } else if (exp && relOk === false) {
      connWhy[key] = link.rel === exp.rel
        ? `${pair}: right kind of line. Which end should the symbol sit on?`
        : `${pair}: this kind of line does not fit. Is one a kind of the other, a part of it, or just linked?`;
    }
    if (exp && (multLOk === false || multROk === false)) {
      connWhy[key] = `${connWhy[key] ? `${connWhy[key]} Also, ` : `${pair}: `}a multiplicity does not fit yet. Ask "for one of the other class, how many?"`;
    }

    if (exp) found.push({ exp, cl, cr, link, relOk });
  });

  // Required elements, counted per category for the report
  const cats = {
    classes: [0, scn.classes.length],
    members: [0, 0],
    relationships: [0, scn.relations.length],
    multiplicity: [0, 0],
  };
  cats.classes[0] = scn.classes.filter((c) => boxes.some((b) => classOfBox(b) === c)).length;

  const missingMembers = {}; // class -> number of its members not in its box at all
  scn.pieces
    .filter((q) => q.owner && kindOf(q.text) !== "class")
    .forEach((q) => {
      cats.members[1] += 1;
      const section = kindOf(q.text) === "attribute" ? "attrs" : "methods";
      const home = boxes.find((b) => classOfBox(b) === q.owner);
      if (home && home[section].some((it) => it.text === q.text && it.currentVis === q.vis && itemOk[it.id])) {
        cats.members[0] += 1;
      } else if (home && !home[section].some((it) => it.text === q.text)) {
        missingMembers[q.owner] = (missingMembers[q.owner] ?? 0) + 1;
      }
    });

  let missingMults = 0;
  scn.relations.forEach((exp) => {
    cats.multiplicity[1] += Object.values(exp.mult).filter(Boolean).length;
    const hit = found.find((f) => f.exp === exp);
    if (!hit) return;
    if (hit.relOk) cats.relationships[0] += 1;
    [exp.p, exp.q].forEach((cls) => {
      const expected = exp.mult[cls];
      if (!expected) return;
      const placed = hit.cl === cls ? hit.link.multL : hit.link.multR;
      if (placed === expected) cats.multiplicity[0] += 1;
      else if (!placed) missingMults += 1;
    });
  });

  const satisfied = Object.values(cats).reduce((sum, [s]) => sum + s, 0);
  const total = Object.values(cats).reduce((sum, [, t]) => sum + t, 0);
  const missing = {
    classes: cats.classes[1] - cats.classes[0],
    members: missingMembers,
    relations: scn.relations.length - found.length,
    mults: missingMults,
  };

  return { names, nameWhy, itemOk, itemWhy, conn, connWhy, cats, missing, satisfied, total };
}

const plural = (n, one, many) => (n === 1 ? one : many);

/*
  The report shown after "Get Feedback": the score, a bar per category, and what is
  missing or wrong. It never names a correct answer.
*/
function CheckReport({ report, stale }) {
  const pct = Math.round((report.satisfied / report.total) * 100);
  const met = pct >= TARGET_PERCENT;
  const { missing } = report;
  const issues = [];

  if (missing.classes > 0) {
    issues.push(`${missing.classes} ${plural(missing.classes, "class", "classes")} from the scenario ${plural(missing.classes, "has", "have")} no box yet.`);
  }
  report.nameWhy.forEach((why, i) => why && issues.push(`Box ${i + 1}: ${why}`));
  Object.entries(missing.members).forEach(([cls, n]) =>
    issues.push(`${cls}: ${n} ${plural(n, "attribute or method", "attributes or methods")} from the scenario ${plural(n, "is", "are")} not in its box yet.`)
  );
  const wrongItems = Object.keys(report.itemWhy).length;
  if (wrongItems > 0) {
    issues.push(`${wrongItems} placed ${plural(wrongItems, "member needs", "members need")} another look. Pip explains each one next to the item.`);
  }
  Object.values(report.connWhy).forEach((why) => issues.push(why));
  if (missing.relations > 0) {
    issues.push(`${missing.relations} ${plural(missing.relations, "relationship", "relationships")} from the scenario ${plural(missing.relations, "is", "are")} not drawn. Drag the arrow on a box's side onto the other box to connect them.`);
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
    <section className={`cds-report ${stale ? "is-stale" : ""}`} aria-live="polite">
      <div className="cds-report-head">
        <div>
          <p className="cds-report-label">{stale ? "Last feedback" : "Your diagram"}</p>
          <p className="cds-report-score">{pct}% of the scenario modeled</p>
        </div>
        <span className={`cds-report-target ${met ? "is-met" : ""}`}>
          {met ? "Target met" : `Below the ${TARGET_PERCENT}% target`}
        </span>
      </div>

      <div className="cds-report-cats">
        {categories.map(([label, [done, total]]) => (
          <div key={label} className="cds-report-cat">
            <span>{label}</span>
            <span className="cds-report-bar" aria-hidden="true">
              <span style={{ width: `${(done / total) * 100}%` }} className={done === total ? "is-full" : ""} />
            </span>
            <strong>{Math.round((done / total) * 100)}%</strong>
          </div>
        ))}
      </div>

      {issues.length > 0 ? (
        <div className="cds-report-issues">
          {issues.map((issue) => (
            <LessonFeedback key={issue} tone="warn">{issue}</LessonFeedback>
          ))}
        </div>
      ) : (
        <LessonFeedback tone="ok">Your diagram captures everything in the scenario.</LessonFeedback>
      )}
      {report.checks > 1 && !stale && (
        <p className="cds-report-note">Each time you ask for feedback it is saved. The first one is your first attempt, and the latest one decides whether this scenario is completed.</p>
      )}
    </section>
  );
}

export default function ClassDiagramScenarios() {
  const location = useLocation();
  const navigate = useNavigate();
  const { attempts, recordAttempt, trackingError } = useLearningAttemptTracking();
  const { startDrag, previewElement } = usePointerDragDrop();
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

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }
    navigate("/", { replace: true });
  }

  const [index, setIndex] = useState(0);
  const scenario = practiceScenarios[index];

  const nextUid = useRef(1);
  const [boxes, setBoxes] = useState([]); // [{ uid, name, attrs, methods }] starts empty
  const [links, setLinks] = useState({}); // "leftUid-rightUid" -> { rel, multL, multR, flipped }
  const [bank, setBank] = useState(() => shuffled(practiceScenarios[0].pieces));
  const [checked, setChecked] = useState(false); // outlines are showing for the current board
  const [dismissedHints, setDismissedHints] = useState(() => new Set()); // Pip bubbles closed with ×, cleared on every Check
  const [report, setReport] = useState(null); // the last check result, kept while the learner fixes things
  const [sideTab, setSideTab] = useState("build"); // sidebar tab: "build" (pieces and tools) or "check" (report)
  const [results, setResults] = useState({}); // index -> { satisfied, total }
  const [finished, setFinished] = useState(false);
  const [dragOver, setDragOver] = useState(null);
  const [selectedPlacement, setSelectedPlacement] = useState(null);

  const graded = checked ? grade(scenario, boxes, links) : null;
  const originalPiece = (id) => scenario.pieces.find((p) => p.id === id);

  // --- Board control ---
  // The scenario is passed in on purpose: right after setIndex, `scenario` is still the old one.
  const resetBoard = (scn) => {
    setBoxes([]);
    setLinks({});
    setBank(shuffled(scn.pieces));
    setChecked(false);
    setReport(null);
    setSideTab("build");
    setConnectFrom(null);
    setDragOver(null);
    setSelectedPlacement(null);
  };

  // Any change after a check hides the outlines (the report stays until the next check).
  const edited = () => setChecked(false);

  const goToScenario = (i) => {
    setIndex(i);
    resetBoard(practiceScenarios[i]);
  };

  // --- Boxes (each has an x / y position on the canvas) ---
  const addBox = () => {
    if (boxes.length >= MAX_BOXES) return;
    edited();
    // First grid slot with no box near it
    const slot = BOX_SLOTS.find(
      (pos) => !boxes.some((b) => Math.abs(b.x - pos.x) < 120 && Math.abs(b.y - pos.y) < 120)
    ) ?? { x: 24 + boxes.length * 24, y: 24 + boxes.length * 24 };
    const uid = nextUid.current++;
    setBoxes([...boxes, { uid, name: null, attrs: [], methods: [], ...slot }]);
    // A new box comes already linked to the last box (the link can be removed with its ✕,
    // and more links can be drawn from the arrows on a box's sides).
    const previous = boxes[boxes.length - 1];
    if (previous) setLinks({ ...links, [`${previous.uid}-${uid}`]: emptyLink });
  };

  const removeBox = (uid) => {
    edited();
    const box = boxes.find((b) => b.uid === uid);
    const returned = [box.name, ...box.attrs, ...box.methods]
      .filter(Boolean)
      .map((p) => originalPiece(p.id));
    setBank([...bank, ...returned]);
    setBoxes(boxes.filter((b) => b.uid !== uid));
    setLinks(
      Object.fromEntries(
        Object.entries(links).filter(([key]) => !key.split("-").includes(String(uid)))
      )
    );
  };

  // Dragging a box: press anywhere on it (not on a button, piece, sign or link arrow) and move.
  // It only becomes a drag after a few pixels, so a plain click still places / removes pieces.
  // Moving boxes does not change the answer, so it keeps the check.
  const boxDrag = useRef(null);
  const suppressClick = useRef(false);
  const [draggingUid, setDraggingUid] = useState(null);
  const startBoxDrag = (event, box) => {
    if (event.button !== 0) return;
    if (event.target.closest("button, .cds-item, .cds-class-name, .cds-handle, .cds-link-target")) return;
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
  };
  const moveBoxDrag = (event) => {
    const drag = boxDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      drag.el.setPointerCapture(event.pointerId);
      setDraggingUid(drag.uid);
    }
    const x = Math.max(0, Math.round(drag.x + dx));
    const y = Math.max(0, Math.round(drag.y + dy));
    setBoxes((current) => current.map((b) => (b.uid === drag.uid ? { ...b, x, y } : b)));
  };
  const endBoxDrag = (event) => {
    const drag = boxDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    boxDrag.current = null;
    if (drag.moved) {
      setDraggingUid(null);
      // The click that follows a drag should not place or remove anything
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
  const createLink = (from, to) => {
    if (from === to) return;
    if (links[`${from}-${to}`] || links[`${to}-${from}`]) return;
    edited();
    setLinks({ ...links, [`${from}-${to}`]: emptyLink });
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

  // --- Drag and drop: class pieces ---
  const placePiece = (id, uid, section) => {
    const piece = bank.find((p) => p.id === id);
    if (!piece) return;

    const target = boxes.find((b) => b.uid === uid);
    if (!target) return;
    const previousName = section === "name" ? target.name : null;
    edited();

    setBoxes(
      boxes.map((b) => {
        if (b.uid !== uid) return b;
        if (section === "name") return { ...b, name: piece };
        return { ...b, [section]: [...b[section], { ...piece, currentVis: "+" }] };
      })
    );
    setBank([...bank.filter((p) => p.id !== id), ...(previousName ? [previousName] : [])]);
  };

  const dropPiece = (e, uid, section) => {
    e.preventDefault();
    setDragOver(null);
    placePiece(e.dataTransfer.getData("piece"), uid, section);
  };

  const removePiece = (uid, section, piece) => {
    edited();
    setBoxes(
      boxes.map((b) => {
        if (b.uid !== uid) return b;
        if (section === "name") return { ...b, name: null };
        return { ...b, [section]: b[section].filter((it) => it.id !== piece.id) };
      })
    );
    setBank([...bank, originalPiece(piece.id)]);
  };

  const toggleVisibility = (uid, section, id) => {
    edited();
    const order = ["+", "-", "#"];
    setBoxes(
      boxes.map((b) =>
        b.uid !== uid
          ? b
          : {
              ...b,
              [section]: b[section].map((it) =>
                it.id === id
                  ? { ...it, currentVis: order[(order.indexOf(it.currentVis) + 1) % order.length] }
                  : it
              ),
            }
      )
    );
  };

  // --- Drag and drop: relationships and multiplicity (on the links) ---
  const patchLink = (key, patch) => {
    edited();
    setLinks({ ...links, [key]: { ...(links[key] || emptyLink), ...patch } });
  };

  const placeLink = (value, key, field) => {
    if (!value) return;
    patchLink(key, { [field]: value });
  };

  const dropLink = (e, key, field, dataKey) => {
    e.preventDefault();
    setDragOver(null);
    placeLink(e.dataTransfer.getData(dataKey), key, field);
  };

  const handlePointerDrop = (payload, target) => {
    const [targetType, owner, destination] = target.split("|");
    if (targetType === "piece" && payload.kind === "piece") {
      placePiece(payload.id, Number(owner), destination);
    } else if (
      targetType === "link" &&
      ((destination === "rel" && payload.kind === "relationship") ||
        (destination !== "rel" && payload.kind === "multiplicity"))
    ) {
      placeLink(payload.value, owner, destination);
    }
    setSelectedPlacement(null);
    setDragOver(null);
  };

  const handleTargetClick = (target, onEmptyClick) => {
    if (selectedPlacement) {
      handlePointerDrop(selectedPlacement.payload, target);
      return;
    }
    onEmptyClick?.();
  };

  const beginPlacementDrag = (event, payload, label) => {
    setSelectedPlacement(null);
    startDrag(event, payload, label, handlePointerDrop);
  };

  const selectPlacement = (payload, label) => {
    setSelectedPlacement({ payload, label });
  };

  const clearLinkField = (key, field) => {
    patchLink(key, { [field]: null });
  };

  const flipLink = (key) => {
    patchLink(key, { flipped: !(links[key] || emptyLink).flipped });
  };

  const allowDrop = (e, key) => {
    e.preventDefault();
    setDragOver(key);
  };

  // --- Check / next ---
  const handleCheck = async () => {
    if (boxes.length === 0) return;
    const g = grade(scenario, boxes, links);
    // The final summary shows the best check of each scenario.
    setResults((prev) => ({
      ...prev,
      [index]: prev[index] && prev[index].satisfied >= g.satisfied ? prev[index] : { satisfied: g.satisfied, total: g.total },
    }));
    setChecked(true);
    setDismissedHints(new Set());
    setReport({ ...g, checks: (report?.checks ?? 0) + 1 });
    setSideTab("check");
    await recordAttempt({
      activityKey: "class-diagram-construction",
      scenarioKey: scenario.id,
      correctElements: g.satisfied,
      requiredElements: g.total,
      completed: g.satisfied === g.total,
      submittedResponse: {
        boxes: boxes.map((box) => ({
          name: box.name?.text ?? null,
          attributes: box.attrs.map((item) => ({ text: item.text, visibility: item.currentVis })),
          methods: box.methods.map((item) => ({ text: item.text, visibility: item.currentVis })),
        })),
        links,
      },
    });
  };

  const handleNext = () => {
    if (index < practiceScenarios.length - 1) goToScenario(index + 1);
    else setFinished(true);
  };

  const restartAll = () => {
    setResults({});
    setFinished(false);
    goToScenario(0);
  };

  // --- Rendering helpers ---
  // Items that need another look get a yellow outline, ones that fit get a green outline.
  // Boxes the learner did not use (null / undefined) get nothing.
  const mark = (flag) => (flag === false ? "cds-wrong" : flag === true ? "cds-right" : "");

  // Pip explains a mistake in a speech bubble (same look as Skill Development); × closes it.
  const renderHint = (why, key, title) =>
    why && !dismissedHints.has(key) && (
      <AuthFieldHint
        className="cdf-field-hint cc-hint-compact"
        title={title}
        onDismiss={() => setDismissedHints((keys) => new Set(keys).add(key))}
      >
        {why}
      </AuthFieldHint>
    );

  const renderItems = (box, section) =>
    box[section].map((item) => (
      <div key={item.id} className={`cds-item ${mark(graded?.itemOk[item.id])}`}>
        <span className="cds-vis" onClick={(event) => {
          event.stopPropagation();
          toggleVisibility(box.uid, section, item.id);
        }}>
          {item.currentVis}
        </span>
        <span className="cds-item-text" onClick={(event) => {
          event.stopPropagation();
          removePiece(box.uid, section, item);
        }}>
          {item.text}
        </span>
        {renderHint(graded?.itemWhy[item.id], `item:${item.id}`, section === "attrs" ? "Attribute" : "Method")}
      </div>
    ));

  // One drop zone for a relationship line or a multiplicity, placed at (x, y) on the canvas
  const renderZone = (key, field, dataKey, placeholder, extraClass = "", position = null) => {
    const link = links[key] || emptyLink;
    const value = link[field];
    const zoneKey = `${key}-${field}`;
    return (
      <div
        className={[
          "cds-zone",
          extraClass,
          selectedPlacement ? "cds-drop-ready" : "",
          value ? "filled" : "",
          dragOver === zoneKey ? "over" : "",
          mark(graded?.conn[key]?.[field]),
        ].filter(Boolean).join(" ")}
        style={position ? { left: position.x, top: position.y } : undefined}
        data-drop-target={`link|${key}|${field}`}
        onDragOver={(e) => allowDrop(e, zoneKey)}
        onDragLeave={() => setDragOver(null)}
        onDrop={(e) => dropLink(e, key, field, dataKey)}
        onClick={() => handleTargetClick(`link|${key}|${field}`, () => clearLinkField(key, field))}
      >
        {value ?? placeholder}
      </div>
    );
  };

  // Where each box is on the canvas (size measured after the first render)
  const rectOf = (box) => ({ x: box.x, y: box.y, ...(sizes[box.uid] ?? DEFAULT_BOX_SIZE) });

  // A link: the SVG line + symbol, and the zones that sit on it
  const linkGeometry = (key) => {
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
    return { start, end, u, length };
  };

  const renderLinkLine = (key) => {
    const geo = linkGeometry(key);
    if (!geo) return null;
    const link = links[key];
    const { start, end, u } = geo;
    // The symbol sits at the "from" end unless flipped
    const tip = link.flipped ? end : start;
    const dir = link.flipped ? { x: -u.x, y: -u.y } : u;
    const angle = (Math.atan2(dir.y, dir.x) * 180) / Math.PI;
    const symbolLength = link.rel === "Inheritance" ? 18 : link.rel ? 26 : 0;
    const lineStart = link.flipped ? start : { x: start.x + u.x * symbolLength, y: start.y + u.y * symbolLength };
    const lineEnd = link.flipped ? { x: end.x - u.x * symbolLength, y: end.y - u.y * symbolLength } : end;
    const state = graded?.conn[key]?.rel;
    const color = state === false ? "var(--cc-warn)" : state === true ? "var(--cc-ok)" : "var(--cc-wire)";
    return (
      <g key={key}>
        <line x1={lineStart.x} y1={lineStart.y} x2={lineEnd.x} y2={lineEnd.y} stroke={color} strokeWidth="2" />
        {link.rel && link.rel !== "Association" && (
          <g transform={`translate(${tip.x} ${tip.y}) rotate(${angle})`}>
            {link.rel === "Inheritance" ? (
              <polygon points="0,0 18,-10 18,10" fill="var(--cc-sunken)" stroke={color} strokeWidth="2" strokeLinejoin="round" />
            ) : (
              <polygon
                points="0,0 13,-8 26,0 13,8"
                fill={link.rel === "Composition" ? color : "var(--cc-sunken)"}
                stroke={color}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            )}
          </g>
        )}
      </g>
    );
  };

  // Line zone in the middle, a multiplicity zone near each end (off to one side of the line)
  const renderLinkZones = (key) => {
    const geo = linkGeometry(key);
    if (!geo) return null;
    const link = links[key];
    const { start, end, u, length } = geo;
    const n = { x: -u.y, y: u.x }; // perpendicular
    const side = n.y > 0 ? -1 : 1; // keep the numbers above the line when possible
    const along = Math.min(44, length / 3);
    const multAt = (p, dir) => ({
      x: p.x + dir * u.x * along + side * n.x * 26,
      y: p.y + dir * u.y * along + side * n.y * 26,
    });
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    return (
      <Fragment key={key}>
        {renderZone(key, "multL", "multiplicity_type", "Mult", "cds-zone-mult cds-on-canvas", multAt(start, 1))}
        {renderZone(key, "multR", "multiplicity_type", "Mult", "cds-zone-mult cds-on-canvas", multAt(end, -1))}
        <div className="cds-link-chip" style={{ left: mid.x, top: mid.y }}>
          {renderZone(key, "rel", "relationship_type", "Drop line", "cds-zone-rel")}
          {link.rel && link.rel !== "Association" && (
            <button type="button" className="cds-flip" onClick={() => flipLink(key)} aria-label="Flip the symbol to the other end">
              ⇄
            </button>
          )}
          <button type="button" className="cds-flip" onClick={() => removeLink(key)} aria-label="Remove this link">
            ✕
          </button>
        </div>
      </Fragment>
    );
  };

  const renderBox = (box, i) => (
    <div
      className={`cds-class-box cds-on-canvas${draggingUid === box.uid ? " is-dragging" : ""}${connectFrom === box.uid || linkPreview?.from === box.uid ? " is-linking" : ""}${linkPreview?.target === box.uid ? " is-link-target" : ""}`}
      key={`box-${box.uid}`}
      data-uid={box.uid}
      ref={(el) => {
        if (el) boxEls.current.set(box.uid, el);
        else boxEls.current.delete(box.uid);
      }}
      style={{ left: box.x, top: box.y }}
      onPointerDown={(event) => startBoxDrag(event, box)}
      onPointerMove={moveBoxDrag}
      onPointerUp={endBoxDrag}
      onPointerCancel={endBoxDrag}
      onClickCapture={swallowClickAfterDrag}
    >
      {/* Top border: the "Box N" tag and remove button */}
      <div className="cds-box-bar" title="Drag to move this box">
        <span className="cds-box-number">Box {i + 1}</span>
        <span className="cds-grip" aria-hidden="true" />
        <span className="cds-box-controls">
          <button
            type="button"
            onClick={() => removeBox(box.uid)}
            aria-label="Remove box"
          >
            ✕
          </button>
        </span>
      </div>

      {/* Arrows on each side: drag one onto another box to link them (or tap, then tap a box) */}
      {["top", "right", "bottom", "left"].map((sideName) => (
        <button
          key={sideName}
          type="button"
          className={`cds-handle cds-handle--${sideName}${connectFrom === box.uid ? " is-active" : ""}`}
          onPointerDown={(event) => startLinkDrag(event, box.uid)}
          onPointerMove={moveLinkDrag}
          onPointerUp={endLinkDrag}
          onPointerCancel={() => {
            linkDrag.current = null;
            setLinkPreview(null);
          }}
          aria-label={`Link Box ${i + 1} to another box`}
          title="Drag to another box to connect"
        >
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="M2 6h7M6 2.5 9.5 6 6 9.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      ))}

      {/* While linking, every other box can be clicked to finish the link */}
      {connectFrom !== null && connectFrom !== box.uid && (
        <button type="button" className="cds-link-target" onClick={() => startOrFinishLink(box.uid)}>
          Connect here
        </button>
      )}

      <div
        className={[
          "cds-class-header",
          selectedPlacement ? "cds-drop-ready" : "",
          dragOver === `${box.uid}-name` ? "over" : "",
          mark(graded?.names[i]),
        ].filter(Boolean).join(" ")}
        data-drop-target={`piece|${box.uid}|name`}
        onDragOver={(e) => allowDrop(e, `${box.uid}-name`)}
        onDragLeave={() => setDragOver(null)}
        onDrop={(e) => dropPiece(e, box.uid, "name")}
        onClick={() => handleTargetClick(`piece|${box.uid}|name`)}
      >
        {box.name ? (
          <span className="cds-class-name" onClick={(event) => {
            event.stopPropagation();
            removePiece(box.uid, "name", box.name);
          }}>
            {box.name.text}
          </span>
        ) : (
          <span className="cds-placeholder">Drop class name</span>
        )}
      </div>
      {renderHint(graded?.nameWhy[i], `name:${box.uid}`, "Class name")}
      {["attrs", "methods"].map((section) => (
        <div
          key={section}
          className={`cds-section ${selectedPlacement ? "cds-drop-ready" : ""} ${dragOver === `${box.uid}-${section}` ? "over" : ""}`}
          data-drop-target={`piece|${box.uid}|${section}`}
          onDragOver={(e) => allowDrop(e, `${box.uid}-${section}`)}
          onDragLeave={() => setDragOver(null)}
          onDrop={(e) => dropPiece(e, box.uid, section)}
          onClick={() => handleTargetClick(`piece|${box.uid}|${section}`)}
        >
          <span className="cds-section-label">
            {section === "attrs" ? "Attributes" : "Methods"}
          </span>
          {renderItems(box, section)}
        </div>
      ))}
    </div>
  );

  // Dashed line from the box being linked to the pointer
  const renderLinkPreview = () => {
    const from = boxes.find((b) => b.uid === linkPreview.from);
    if (!from) return null;
    const start = borderPoint(rectOf(from), linkPreview);
    return (
      <line
        className="cds-link-preview"
        x1={start.x}
        y1={start.y}
        x2={linkPreview.x}
        y2={linkPreview.y}
        stroke="var(--cc-lime)"
        strokeWidth="2"
        strokeDasharray="6 5"
      />
    );
  };

  const renderDiagram = () => {
    if (boxes.length === 0) {
      return (
        <div className="cds-empty">
          <p>Your diagram is empty.</p>
          <p className="cds-muted">
            Press <strong>+ Add class box</strong> for each class you need. Each new box comes linked to the one before
            it. Drag a box by its top bar to move it, use ✕ on a line to remove it, and drag an arrow on a box's side onto another box to add one.
          </p>
        </div>
      );
    }
    // The canvas grows to fit the boxes
    const canvasWidth = Math.max(...boxes.map((b) => b.x + rectOf(b).w)) + 60;
    const canvasHeight = Math.max(420, ...boxes.map((b) => b.y + rectOf(b).h)) + 60;
    const linkKeys = Object.keys(links);
    return (
      <div className="cds-canvas" ref={canvasRef} style={{ minWidth: canvasWidth, height: canvasHeight }}>
        <svg className="cds-canvas-lines" width="100%" height="100%" aria-hidden="true">
          {linkKeys.map(renderLinkLine)}
          {linkPreview && renderLinkPreview()}
        </svg>
        {boxes.map((box, i) => renderBox(box, i))}
        {linkKeys.map(renderLinkZones)}
      </div>
    );
  };

  const percentOf = (r) => Math.round((r.satisfied / r.total) * 100);

  return (
    <div className="app-shell">
      {/* ===== Top navigation (styles in class_diagram_construction_css.css) ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      <main className="cds-page">
        {/* ===== Results ===== */}
        {finished ? (
          <section className="cds-results">
            <h1>All scenarios complete</h1>
            {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
            <p className="cds-muted">
              Goal: model at least {TARGET_PERCENT}% of the required diagram elements in each scenario.
            </p>
            <ul className="cds-result-list">
              {practiceScenarios.map((s, i) => {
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
        ) : (
          <>
            {/* ===== Header ===== */}
            <div className="cds-top">
              <div className="cds-top-left">
                <div className="cds-breadcrumb">
                  <span className="cds-breadcrumb-link" onClick={() => navigate("/class-diagram-construction")}>
                    Class Diagram Construction
                  </span>
                  <span className="cds-breadcrumb-sep">&rsaquo;</span>
                  <span>Scenario</span>
                </div>
                <h1 className="cds-title">{scenario.title}</h1>
              </div>
              <div className="cds-counter">Scenario {index + 1} of {practiceScenarios.length}</div>
            </div>

            {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
            <div className="cds-workspace">
              {/* ===== Diagram ===== */}
              <div className="cds-diagram-col">
                <PreviousAttemptNotice
                  attempts={attempts}
                  activityKey="class-diagram-construction"
                  scenarioKey={scenario.id}
                />
                <p className="cds-scenario">
                  <strong>Scenario:</strong> {scenario.scenario}
                </p>
                <div className="cds-meta">
                  <span>
                    <strong>OOP pillars:</strong>{" "}
                    {scenario.pillars.map((p) => (
                      <span key={p} className="cds-chip">{p}</span>
                    ))}
                  </span>
                  <details className="cds-help">
                    <summary>How to build</summary>
                    <p>
                      Signs: <code>+</code> public · <code>-</code> private · <code>#</code> protected. Click a sign to
                      change it. Add a box for each class and drag it by its top bar to place it anywhere. Each new
                      box comes linked to the one before it; remove a link with its ✕, or drag one of the arrows on a
                      box's sides onto another box to add one. Drop a relationship line
                      in the middle of the link and a multiplicity at each end. Use ⇄ to move the symbol to the other end.
                      Click a placed piece to send it back.
                    </p>
                  </details>
                </div>

                <div className="cds-toolbar">
                  <button
                    type="button"
                    className="cds-btn cds-btn-primary"
                    onClick={addBox}
                    disabled={boxes.length >= MAX_BOXES}
                  >
                    + Add class box
                  </button>
                  <span className="cds-muted">{boxes.length} / {MAX_BOXES} boxes</span>
                  {connectFrom !== null && (
                    <span className="cds-connect-hint">
                      Tap the box to connect to.
                      <button type="button" className="cds-btn" onClick={() => setConnectFrom(null)}>Cancel</button>
                    </span>
                  )}
                </div>
                <div className="cds-diagram">{renderDiagram()}</div>
              </div>

              {/* ===== Banks ===== */}
              <aside className="cds-bank-col">
                <div className="cds-tabs" role="tablist" aria-label="Sidebar">
                  <button
                    type="button"
                    role="tab"
                    className={`cds-tab${sideTab === "build" ? " is-active" : ""}`}
                    aria-selected={sideTab === "build"}
                    onClick={() => setSideTab("build")}
                  >
                    Build
                  </button>
                  <button
                    type="button"
                    role="tab"
                    className={`cds-tab${sideTab === "check" ? " is-active" : ""}`}
                    aria-selected={sideTab === "check"}
                    onClick={() => setSideTab("check")}
                    disabled={!report}
                    title={report ? undefined : "Ask for feedback on your diagram first"}
                  >
                    Feedback
                    {report && (
                      <span className={`cds-tab-badge${!checked ? " is-stale" : ""}`}>
                        {Math.round((report.satisfied / report.total) * 100)}%
                      </span>
                    )}
                  </button>
                </div>
                <div className="cds-side-scroll" role="tabpanel">
                  {sideTab === "build" || !report ? (
                    <>
                      <h3 className="cds-subtitle">Pieces</h3>
                      <div className="cds-bank" onDragOver={(e) => e.preventDefault()}>
                        {bank.length === 0 ? (
                          <p className="cds-muted">All pieces have been placed.</p>
                        ) : (
                          bank.map((piece) => (
                            <div
                              key={piece.id}
                              className={`cds-piece${selectedPlacement?.payload.id === piece.id ? " cds-selected" : ""}`}
                              onPointerDown={(event) => beginPlacementDrag(
                                event,
                                { kind: "piece", id: piece.id },
                                piece.text
                              )}
                              onClick={() => selectPlacement({ kind: "piece", id: piece.id }, piece.text)}
                            >
                              {piece.text}
                            </div>
                          ))
                        )}
                      </div>

                      <h3 className="cds-subtitle">Relationship lines</h3>
                      <div className="cds-tools">
                        {RELATIONSHIPS.map((r) => (
                          <div
                            key={r}
                            className={`cds-tool${selectedPlacement?.payload.value === r ? " cds-selected" : ""}`}
                            onPointerDown={(event) => beginPlacementDrag(
                              event,
                              { kind: "relationship", value: r },
                              r
                            )}
                            onClick={() => selectPlacement({ kind: "relationship", value: r }, r)}
                          >
                            <RelSymbol type={r} />
                          </div>
                        ))}
                      </div>

                      <h3 className="cds-subtitle">Multiplicity</h3>
                      <div className="cds-tools">
                        {MULTIPLICITIES.map((m) => (
                          <div
                            key={m}
                            className={`cds-tool${selectedPlacement?.payload.value === m ? " cds-selected" : ""}`}
                            onPointerDown={(event) => beginPlacementDrag(
                              event,
                              { kind: "multiplicity", value: m },
                              m
                            )}
                            onClick={() => selectPlacement({ kind: "multiplicity", value: m }, m)}
                          >
                            {m}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <CheckReport report={report} stale={!checked} />
                  )}
                </div>

                {/* ===== Actions (always in view) ===== */}
                <div className="cds-action-bar">
                  <span className="cds-note">
                    {checked
                      ? "Revise anything Pip pointed out and ask for feedback again, or move on."
                      : report
                        ? "Diagram changed. Ask for feedback again when you are ready."
                        : ""}
                  </span>
                  {/* Reset is only offered before the first feedback, so a reviewed diagram is revised, not wiped. */}
                  {!report && (
                    <button className="cds-btn" onClick={() => resetBoard(scenario)}>Reset</button>
                  )}
                  {!checked && (
                    <button
                      className="cds-btn cds-btn-primary"
                      onClick={handleCheck}
                      disabled={boxes.length === 0}
                    >
                      {report ? "Get Feedback Again" : "Get Feedback"}
                    </button>
                  )}
                  {report && (
                    <button className={`cds-btn ${checked ? "cds-btn-primary" : ""}`} onClick={handleNext}>
                      {index === practiceScenarios.length - 1 ? "Finish" : "Next Scenario →"}
                    </button>
                  )}
                </div>
              </aside>
            </div>
          </>
        )}
        {previewElement}
      </main>
    </div>
  );
}