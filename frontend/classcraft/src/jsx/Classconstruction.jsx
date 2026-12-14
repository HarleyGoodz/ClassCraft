/*
 * Classconstruction.jsx: the Class Construction lesson (/learn-basics/class-construction).
 * Purpose: teaches what belongs in each compartment of a class box.
 * What it does: first explains the parts of a class box with a worked example, then learners
 * build several classes (Student, Book, BankAccount, Dog, Car) by dragging pieces into the
 * compartments, checking their answers and getting a hint for each misplaced piece.
 */
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import "../css/LearnBasics_css.css";
import "../css/class_objects_scenarios.css";
import "../css/ClassConstruction_css.css";
import "../css/lesson_path_header.css";
import TopicPager from "../components/TopicPager";
import LessonTopBar from "../components/LessonTopBar";
import LiveObject from "../components/LiveObject";
import AnotherScenarioButton from "../components/AnotherScenarioButton";
import LessonFeedback from "../components/LessonFeedback";

const ZONES = ["name", "attributes", "methods"];

const ZONE_LABELS = {
  name: "Class Name",
  attributes: "Attributes",
  methods: "Methods",
};

/*
  Each scenario is one class to build. Its pieces are made by makePieces():
  - zone: the compartment the piece belongs to
  - why:  an explanation for each WRONG compartment it could be dropped into.
          These are shown only after "Check answers", and only for the pieces
          the learner misplaced. The correct answer is never revealed.
*/

// The definition each hint opens with, so every hint first says what the compartment is for.
const DEFINES = {
  name: "A class name is the identifier given to a class, written as a plain noun with no sign.",
  attributes: "Attributes are the qualities, traits, or characteristics that belong to an object, written here with a \"-\" sign.",
  methods: "Methods are the actions an object can perform, written here with a \"+\" sign and parentheses.",
};

// Explanations for an attribute (e.g. "- fullName: String") placed in the wrong compartment
const attributeWhy = (noun) => ({
  name: `${DEFINES.name} This one has a "-" sign, so it is an attribute.`,
  methods: `${DEFINES.methods} This one has a "-" sign and no parentheses, so it is an attribute: data the ${noun} has.`,
});

// Explanations for a method (e.g. "+ submitAssignment(): void") placed in the wrong compartment
const methodWhy = () => ({
  name: `${DEFINES.name} This one has a "+" sign and parentheses, so it is a method.`,
  attributes: `${DEFINES.attributes} This one has a "+" sign and parentheses, so it is a method: an action that works with the data stored in attributes.`,
});

// Explanations for the class name placed in the wrong compartment
const nameWhy = (name) => ({
  attributes: `${DEFINES.attributes} "${name}" has no sign: it is the identifier of the class, so it is the class name.`,
  methods: `${DEFINES.methods} "${name}" has no sign or parentheses: it is the identifier of the class, so it is the class name.`,
});

// "- title: String" -> { name: "title", type: "String" }
function parseAttribute(text) {
  const [, name, type] = text.match(/^- (\w+): (\w+)$/);
  return { name, type };
}

// "+ deposit(amount: double): void" -> { name: "deposit", params: "amount: double", returns: "void" }
function parseMethod(text) {
  const [, name, params, returns] = text.match(/^\+ (\w+)\((.*)\): (\w+)$/);
  return { name, params, returns };
}

// Builds the pieces for one class and mixes them so the bank isn't already in order.
function makePieces({ key, name, noun, attributes, methods }) {
  const attrs = attributes.map((text, i) => ({
    id: `${key}-a${i}`, text, zone: "attributes", why: attributeWhy(noun), member: parseAttribute(text).name,
  }));
  const meths = methods.map((text, i) => ({
    id: `${key}-m${i}`, text, zone: "methods", why: methodWhy(), member: parseMethod(text).name,
  }));
  const mixed = [];
  while (attrs.length || meths.length) {
    if (meths.length) mixed.push(meths.shift());
    if (attrs.length) mixed.push(attrs.shift());
  }
  mixed.splice(3, 0, { id: `${key}-n`, text: name, zone: "name", why: nameWhy(name), member: "class" });
  return mixed;
}

const SCENARIOS = [
  {
    key: "student",
    name: "Student",
    noun: "student",
    story: "A school system needs to keep track of each student and let them work on their classes.",
    attributes: ["- idNumber: int", "- fullName: String", "- yearLevel: int"],
    methods: [
      "+ submitAssignment(): void",
      "+ getIdNumber(): int",
      "+ promoteYearLevel(): void",
      "+ updateName(newName: String): void",
    ],
    sample: { name: "student1", values: ["20240015", "Ana Reyes", "1"] },
  },
  {
    key: "book",
    name: "Book",
    noun: "book",
    story: "A library app stores every book on its shelves, and readers can open a book or look up its details.",
    attributes: ["- title: String", "- author: String", "- pages: int", "- isBorrowed: boolean"],
    methods: ["+ open(): void", "+ getTitle(): String", "+ borrow(): boolean"],
    sample: { name: "book1", values: ["Florante at Laura", "Francisco Balagtas", "232", "false"] },
  },
  {
    key: "account",
    name: "BankAccount",
    noun: "bank account",
    story: "A bank keeps an account for each customer. Customers can put money in, take money out, and check how much they have.",
    attributes: ["- accountNumber: String", "- owner: String", "- balance: double"],
    methods: [
      "+ deposit(amount: double): void",
      "+ withdraw(amount: double): boolean",
      "+ getBalance(): double",
    ],
    sample: { name: "account1", values: ["0012-3456", "Maria", "3000.00"] },
  },
  {
    key: "dog",
    name: "Dog",
    noun: "dog",
    story: "A pet clinic records every dog it treats. Each dog can bark, eat, and have its age looked up.",
    attributes: ["- name: String", "- breed: String", "- age: int"],
    methods: ["+ bark(): void", "+ eat(food: String): void", "+ getAge(): int"],
    sample: { name: "choco", values: ["Choco", "Aspin", "2"] },
  },
  {
    key: "car",
    name: "Car",
    noun: "car",
    story: "A car rental shop tracks every car it rents out, and a driver can start, speed up, and stop it.",
    attributes: ["- plateNumber: String", "- color: String", "- speed: int", "- isRunning: boolean"],
    methods: ["+ start(): void", "+ accelerate(amount: int): void", "+ brake(): void"],
    sample: { name: "rentalCar", values: ["ABC 1234", "red", "0", "false"] },
  },
].map((scenario) => ({
  ...scenario,
  pieces: makePieces(scenario),
  // The same class in the shape LiveObject uses, so the built class can come to life.
  live: {
    className: scenario.name,
    attributes: scenario.attributes.map(parseAttribute),
    methods: scenario.methods.map(parseMethod),
  },
}));

const emptyLocations = (pieces) =>
  Object.fromEntries(pieces.map((p) => [p.id, "bank"]));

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

// The worked example shown before the activity. Teacher is not one of the classes to build,
// so it explains the idea without giving away any answers.
const EXPLAIN_PARTS = [
  {
    zone: "name",
    title: "Class name",
    lines: ["Teacher"],
    text: "The top part holds the name of the class. It is a singular noun that starts with a capital letter, with no sign in front. Every object made from this class is a Teacher.",
  },
  {
    zone: "attributes",
    title: "Attributes",
    lines: ["- name: String", "- subject: String", "- yearsTeaching: int"],
    text: "The middle part lists what every object of the class knows or has: its data. Each line is a name and a type. In this topic they start with \"-\" (private), so only the class itself can change them.",
  },
  {
    zone: "methods",
    title: "Methods",
    lines: ["+ teach(topic: String): void", "+ getSubject(): String"],
    text: "The bottom part lists what every object can do. Methods have parentheses, which can hold inputs (parameters). They start with \"+\" (public), so other classes can call them.",
  },
];

function ClassBoxExplainer() {
  const [focus, setFocus] = useState("");
  const focusProps = (zone) => ({
    onMouseEnter: () => setFocus(zone),
    onMouseLeave: () => setFocus(""),
    onFocus: () => setFocus(zone),
    onBlur: () => setFocus(""),
  });

  return (
    <section className="cc-explain" aria-labelledby="cc-explain-title">
      <h2 id="cc-explain-title">How a class box is built</h2>
      <p className="cc-muted">
        Point at a part of the box (or a note) to see which is which.
      </p>

      <div className="cc-explain-layout">
        <div className="cc-explain-box" aria-label="Example class box for Teacher">
          {EXPLAIN_PARTS.map((part, i) => (
            <div
              key={part.zone}
              className={`cc-explain-part cc-explain-part--${part.zone}${focus === part.zone ? " is-focus" : ""}`}
              tabIndex={0}
              {...focusProps(part.zone)}
            >
              <span className="cc-explain-number" aria-hidden="true">{i + 1}</span>
              {part.lines.map((line) => (
                <code key={line}>{line}</code>
              ))}
            </div>
          ))}
        </div>

        <ol className="cc-explain-notes">
          {EXPLAIN_PARTS.map((part, i) => (
            <li
              key={part.zone}
              className={focus === part.zone ? "is-focus" : ""}
              tabIndex={0}
              {...focusProps(part.zone)}
            >
              <span className="cc-explain-number" aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{part.title}</h3>
                <p>{part.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="cc-guide">
        <div className="cc-guide-box">
          <h3 className="cc-anatomy-title">Reading one line</h3>
          <div className="cc-read">
            <div className="cc-read-line">
              <span className="cc-read-kind">Attribute</span>
              <div className="cc-read-code">
                <span className="cc-seg cc-seg--sign"><code>-</code><small>visibility</small></span>
                <span className="cc-seg cc-seg--name"><code>subject</code><small>name</small></span>
                <span className="cc-seg cc-seg--type"><code>: String</code><small>data type</small></span>
              </div>
            </div>
            <div className="cc-read-line">
              <span className="cc-read-kind">Method</span>
              <div className="cc-read-code">
                <span className="cc-seg cc-seg--sign"><code>+</code><small>visibility</small></span>
                <span className="cc-seg cc-seg--name"><code>teach</code><small>name</small></span>
                <span className="cc-seg cc-seg--params"><code>(topic: String)</code><small>inputs</small></span>
                <span className="cc-seg cc-seg--type"><code>: void</code><small>gives back</small></span>
              </div>
            </div>
          </div>
        </div>

        <div className="cc-guide-box">
          <h3 className="cc-anatomy-title">A quick way to tell them apart</h3>
          <ul className="cc-tell">
            <li>
              <code className="cc-tell-example">Teacher</code>
              <span className="cc-tell-clue">No sign, no parentheses</span>
              <span className="cc-tell-kind">Class name</span>
            </li>
            <li>
              <code className="cc-tell-example">- subject: String</code>
              <span className="cc-tell-clue"><code>-</code> sign, no parentheses</span>
              <span className="cc-tell-kind">Attribute</span>
            </li>
            <li>
              <code className="cc-tell-example">+ teach(): void</code>
              <span className="cc-tell-clue"><code>+</code> sign and parentheses</span>
              <span className="cc-tell-kind">Method</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function ClassConstruction() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("User");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [completed, setCompleted] = useState(() => new Set()); // indexes of classes built correctly
  const scenario = SCENARIOS[scenarioIndex];
  const pieces = scenario.pieces;
  const [locations, setLocations] = useState(() => emptyLocations(pieces)); // id -> "bank" | zone
  const [selected, setSelected] = useState(null); // click-to-place fallback
  const [dragOver, setDragOver] = useState(null);
  const [checked, setChecked] = useState(false);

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

  const pieceById = (id) => pieces.find((p) => p.id === id);
  const inLocation = (loc) => pieces.filter((p) => locations[p.id] === loc);

  const placedCount = pieces.filter((p) => locations[p.id] !== "bank").length;

  // ----- Moving pieces -----
  function movePiece(id, target) {
    if (checked || !pieceById(id)) return;
    setLocations((prev) => ({ ...prev, [id]: target }));
    setSelected(null);
  }

  function handleDragStart(e, piece) {
    if (checked) return;
    e.dataTransfer.setData("text/plain", piece.id);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDrop(e, target) {
    e.preventDefault();
    setDragOver(null);
    movePiece(e.dataTransfer.getData("text/plain"), target);
  }

  function handleTargetClick(target) {
    if (selected) movePiece(selected, target);
  }

  function toggleSelect(id) {
    if (checked) return;
    setSelected(selected === id ? null : id);
  }

  // ----- Checking -----
  // "correct" | "wrong" (placed in the wrong compartment) | "missing" (should be placed but was not)
  function status(piece) {
    const loc = locations[piece.id];
    if (piece.zone === null) return loc === "bank" ? "correct" : "wrong";
    if (loc === "bank") return "missing";
    return loc === piece.zone ? "correct" : "wrong";
  }

  // Explains why a piece the learner dragged into a compartment is wrong.
  // Pieces still in the bank never get a hint.
  function feedbackFor(piece) {
    if (status(piece) !== "wrong") return null;
    return piece.why[locations[piece.id]];
  }

  const allCorrect = checked && pieces.every((p) => status(p) === "correct");
  const hasWrongPlacement =
    checked && pieces.some((p) => status(p) === "wrong");
  const hasUnplaced =
    checked && pieces.some((p) => status(p) === "missing");

  function checkAnswers() {
    setChecked(true);
    setSelected(null);
    if (pieces.every((p) => status(p) === "correct")) {
      setCompleted((done) => new Set(done).add(scenarioIndex));
    }
  }

  function goToScenario(index) {
    setScenarioIndex(index);
    setLocations(emptyLocations(SCENARIOS[index].pieces));
    setChecked(false);
    setSelected(null);
  }

  function showAnotherScenario() {
    goToScenario((scenarioIndex + 1) % SCENARIOS.length);
  }

  const isBuilt = completed.has(scenarioIndex);
  // Every placed piece adds its part to the drawing, right or wrong. After checking,
  // parts from wrongly placed pieces are shown as broken.
  const builtParts = new Set(pieces.filter((p) => locations[p.id] !== "bank").map((p) => p.member));
  const brokenParts = new Set(
    checked ? pieces.filter((p) => status(p) === "wrong").map((p) => p.member) : []
  );
  const unfinishedCount = SCENARIOS.length - completed.size;

  function tryAgain() {
    setChecked(false);
  }

  function reset() {
    setLocations(emptyLocations(pieces));
    setChecked(false);
    setSelected(null);
  }

  // ----- Rendering helpers -----
  function renderPiece(piece, extraClass = "") {
    const s = checked ? status(piece) : null;
    const isWrong = s === "wrong";
    const classes = [
      "cc-piece",
      extraClass,
      selected === piece.id ? "selected" : "",
      isWrong ? "cc-wrong" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div key={piece.id} className="cc-piece-wrap">
        <div
          className={classes}
          draggable={!checked}
          onDragStart={(e) => handleDragStart(e, piece)}
          onDragEnd={() => setDragOver(null)}
          onClick={(e) => {
            e.stopPropagation();
            toggleSelect(piece.id);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleSelect(piece.id);
            }
          }}
        >
          {isWrong && <span className="cc-mark" aria-label="incorrect">✗ </span>}
          {piece.text}
        </div>
        {isWrong && (
          <div className="cc-inline-hint" role="status">
            {feedbackFor(piece)}
          </div>
        )}
      </div>
    );
  }

  function dropProps(target) {
    return {
      onDragOver: (e) => {
        if (checked) return;
        e.preventDefault();
        setDragOver(target);
      },
      onDragLeave: () => setDragOver(null),
      onDrop: (e) => handleDrop(e, target),
      onClick: () => handleTargetClick(target),
    };
  }

  function renderZone(zone) {
    const items = inLocation(zone);
    const classes = [
      "cc-zone",
      dragOver === zone ? "cc-zone-over" : "",
      zone === "name" ? "cc-zone-name" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div
        key={zone}
        className={classes}
        aria-label={`${ZONE_LABELS[zone]} compartment`}
        {...dropProps(zone)}
      >
        <span className="cc-zone-label">{ZONE_LABELS[zone]}</span>
        {items.length === 0 ? (
          <span className="cc-zone-empty">Drop here</span>
        ) : (
          items.map((p) => renderPiece(p, "cc-in-zone"))
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      {/* ===== Main content ===== */}
      <main className="learn-basics cc-page lesson-page">
        <LessonTopBar current="class-construction" />
        <header className="learn-basics-header">
          <h1>Class Construction</h1>
          <p>
            A class is drawn as a box with three parts. Build the class from the scenario, then
            watch an object made from it come to life. Stuck? The guide below the activity
            explains each part.
          </p>
        </header>

        <section className="cc-build-intro" aria-labelledby="cc-build-title">
          <div className="cc-build-top lesson-section-top">
            <h2 id="cc-build-title">Build the {scenario.name} class</h2>
          </div>
          <p className="cc-story">
            <strong>Scenario:</strong> {scenario.story}
          </p>
          <p className="cc-muted">
            Drag each piece into the compartment where it belongs. When you are ready, press{" "}
            <strong>Check answers</strong>.
          </p>

          <div className="cc-workspace">
            {/* Class box the learner builds */}
            <section className="cc-canvas" aria-label="Your class diagram">
              <p className="cc-col-label">Your class box</p>
              <div className="cc-class-box">{ZONES.map(renderZone)}</div>
            </section>

            <div className="scenario-arrow cc-creates" aria-hidden="true">
              <span>creates</span>
              <span className="scenario-arrow-icon">→</span>
            </div>

            {/* The object made from the class, built part by part as pieces are placed */}
            <section className="cc-thing" aria-label={`The ${scenario.name} object`}>
              <p className="cc-col-label">Object (real thing)</p>
              <LiveObject
                key={`${scenario.key}-${isBuilt ? "built" : "building"}`}
                scenario={scenario.live}
                obj={scenario.sample}
                locked={!isBuilt}
                build={builtParts}
                broken={brokenParts}
                lockedText={
                  brokenParts.size > 0
                    ? `The red parts come from pieces in the wrong compartment. Fix them to bring ${scenario.sample.name} to life.`
                    : `${placedCount} of ${pieces.length} parts built. Every piece you place adds a part. Build the class correctly to bring ${scenario.sample.name} to life.`
                }
                className={isBuilt ? "object-alive" : ""}
              />
            </section>

            {/* Bank + actions + results */}
            <section className="cc-side">
              <p className="cc-col-label">Pieces</p>
              <div
                className={dragOver === "bank" ? "cc-palette cc-bank cc-bank-over" : "cc-palette cc-bank"}
                {...dropProps("bank")}
              >
                {inLocation("bank").length === 0 ? (
                  <p className="cc-muted">All pieces have been placed.</p>
                ) : (
                  inLocation("bank").map((p) => renderPiece(p))
                )}
              </div>
              <p className="cc-muted">
                Tip: you can also click a piece, then click a compartment. Drag a piece back to the
                bank to take it out.
              </p>

              <div className="cc-actions">
                {!checked ? (
                  <>
                    <button
                      type="button"
                      className="lesson-btn lesson-btn--primary"
                      onClick={checkAnswers}
                      disabled={placedCount === 0}
                    >
                      Check answers
                    </button>
                    <button type="button" className="lesson-btn lesson-btn--secondary" onClick={reset}>
                      Reset
                    </button>
                  </>
                ) : (
                  <>
                    {!allCorrect && (
                      <button type="button" className="lesson-btn lesson-btn--primary" onClick={tryAgain}>
                        Try again
                      </button>
                    )}
                    <button type="button" className="lesson-btn lesson-btn--secondary" onClick={reset}>
                      Start over
                    </button>
                  </>
                )}
              </div>

              {checked && (
                <div className="cc-results">
                  {allCorrect ? (
                    <LessonFeedback tone="ok">
                      <strong>Great job!</strong> Every piece of the {scenario.name} class is in the
                      right place. Look at {scenario.sample.name}: it has come to life! Try its
                      methods, then press <strong>Show another scenario</strong> to build the next class.
                    </LessonFeedback>
                  ) : hasWrongPlacement ? (
                    <LessonFeedback tone="warn">
                      <strong>Not quite.</strong> Some of the pieces you placed are in the wrong
                      compartment. See the notes under them in your class box.
                    </LessonFeedback>
                  ) : hasUnplaced ? (
                    <LessonFeedback tone="ok">
                      <strong>So far so good.</strong> Nothing you placed is wrong. Keep building the
                      class, then check again.
                    </LessonFeedback>
                  ) : null}
                </div>
              )}
            </section>
          </div>

          <AnotherScenarioButton onClick={showAnotherScenario} ready={isBuilt} className="cc-another-scenario" />
        </section>

        <ClassBoxExplainer />

        <TopicPager
          current="class-construction"
          complete={unfinishedCount === 0}
          confirmNext={
            unfinishedCount > 0
              ? `You have built ${completed.size} of ${SCENARIOS.length} classes correctly. You can keep building, or move on anyway since this is just practice.`
              : ""
          }
        />
      </main>
    </div>
  );
}