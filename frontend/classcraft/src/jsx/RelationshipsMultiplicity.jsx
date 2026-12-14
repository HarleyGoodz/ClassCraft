/*
 * RelationshipsMultiplicity.jsx: the Relationships and Multiplicity lesson
 * (/learn-basics/relationships-multiplicity).
 * Purpose: teaches how classes connect and how to read multiplicity.
 * What it does: explains the four relationship types, a guide for choosing between them, and
 * the multiplicity notation (with a playground to try it). Then learners place a connector in
 * several scenarios, get feedback, and see the answer as real objects linked together.
 */
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import "../css/relationships_multiplicity.css";
import "../css/lesson_path_header.css";
import TopicPager from "../components/TopicPager";
import LessonTopBar from "../components/LessonTopBar";
import { MultiplicityPlayground, RelationshipThings } from "../components/RelationshipVisuals";
import AnotherScenarioButton from "../components/AnotherScenarioButton";
import StableStack from "../components/StableStack";
import LessonFeedback from "../components/LessonFeedback";
import { PLAYGROUND_SCENARIOS } from "../questionBank/multiplicityPlayground.js";
import {
  RelationshipConnector,
  RelationshipDiagram,
} from "../components/realations_line";

const RELATIONSHIPS = [
  {
    name: "Association",
    leftClass: "Student",
    rightClass: "Course",
    description:
      "A general connection between classes. For example, a Student enrolls in a Course.",
  },
  {
    name: "Inheritance",
    leftClass: "GraduateStudent",
    rightClass: "Student",
    description:
      "An “is-a” relationship where a child class inherits features from a parent class. For example, GraduateStudent is a Student.",
  },
  {
    name: "Aggregation",
    leftClass: "Team",
    rightClass: "Player",
    description:
      "A whole-part relationship where the parts can exist independently of the whole. For example, a Team has Players.",
  },
  {
    name: "Composition",
    leftClass: "Order",
    rightClass: "OrderItem",
    description:
      "A strong whole-part relationship where the parts belong to the whole. For example, an Order contains OrderItems.",
  },
];

const MULTIPLICITIES = [
  { notation: "1", meaning: "Exactly one" },
  { notation: "0..1", meaning: "Zero or one (optional)" },
  { notation: "* or 0..*", meaning: "Zero or more" },
  { notation: "1..*", meaning: "One or more" },
];

const RELATIONSHIP_CHOICES = [
  "Association",
  "Inheritance",
  "Aggregation",
  "Composition",
];

const EXAMPLES = [
  {
    title: "Student and Course",
    story:
      "Students sign up for courses each semester. A student can take many courses, and each course has many students in it.",
    leftClass: "Student",
    rightClass: "Course",
    leftMultiplicity: "0..*",
    rightMultiplicity: "0..*",
    correctRelationship: "Association",
    description:
      "A student can enroll in zero or many courses, and a course can have zero or many students. The 0..* at both ends expresses that many-to-many relationship.",
    correctFeedback:
      "Correct! Students enroll in courses, so this is an association.",
    things: {
      left: { icon: "🧑‍🎓", name: "Ana" },
      right: { icon: "📘", names: ["Math", "Science", "History"] },
    },
    readsAs: [
      "One Student enrolls in 0..* Courses: none, one, or many.",
      "One Course has 0..* Students.",
    ],
    // Why each wrong connector doesn't fit. These explain the connector's meaning without
    // giving away the answer, so the learner still has to choose.
    wrongFeedback: {
      Inheritance:
        "Inheritance means \"is a kind of\", like a Dog is a kind of Animal. A student isn't a kind of course, so inheritance doesn't fit.",
      Aggregation:
        "Aggregation means a whole that is made up of parts, like a team made of players. A course isn't made up of students, and a student isn't made up of courses. They're just linked.",
      Composition:
        "Composition means a part that can't exist without its whole, like a room in a house. Students and courses each exist on their own, so composition doesn't fit.",
    },
  },
  {
    title: "Team and Player",
    story:
      "A basketball team is made up of players. If the team breaks up, the players don't disappear. They can join another team.",
    leftClass: "Team",
    rightClass: "Player",
    leftMultiplicity: "1",
    rightMultiplicity: "1..*",
    correctRelationship: "Aggregation",
    description:
      "Each team has one or more players, and each player belongs to one team. Players can exist independently of a team, so this is aggregation.",
    correctFeedback:
      "Correct! Players can exist independently of their team, so this is aggregation.",
    things: {
      left: { icon: "🛡️", name: "Eagles" },
      right: { icon: "🏃", names: ["Leo", "Mia", "Sam"] },
    },
    readsAs: [
      "One Team has 1..* Players: at least one.",
      "Each Player plays for exactly 1 Team.",
    ],
    wrongFeedback: {
      Association:
        "Association only says two classes are linked. Here there's more to it: a team is made up of its players, a whole with parts. Look for a connector that shows that.",
      Inheritance:
        "Inheritance means \"is a kind of\", like a Dog is a kind of Animal. A player isn't a kind of team, so inheritance doesn't fit.",
      Composition:
        "Composition means the parts can't exist without the whole. But if a team breaks up, its players still exist, so composition is too strong here.",
    },
  },
  {
    title: "Dog and Animal",
    story:
      "A vet clinic keeps records of the animals it treats. A dog is one kind of animal: it has everything an animal has, plus it can bark.",
    leftClass: "Dog",
    rightClass: "Animal",
    leftMultiplicity: "",
    rightMultiplicity: "",
    correctRelationship: "Inheritance",
    description:
      "A dog is a kind of animal. Dog inherits everything Animal has (a name, eat()) and adds its own bark(). Inheritance lines have no multiplicity, because they link classes, not objects.",
    correctFeedback:
      "Correct! A Dog is an Animal, so this is inheritance. The arrow points to the parent class.",
    wrongFeedback: {
      Association:
        "Association means two separate things that work together, like a doctor and a patient. Here one class is a kind of the other. Try saying \"a Dog is an ___\".",
      Aggregation:
        "Aggregation means a whole made up of parts. A dog isn't a part of an animal: it is one.",
      Composition:
        "Composition means a part that can't exist without its whole. A dog isn't a part of an animal: it is one.",
    },
    things: {
      left: { icon: "🐕", name: "bantay" },
      right: { icon: "🐾" },
    },
    inherit: {
      parent: ["- name: String", "+ eat(): void"],
      child: ["+ bark(): void"],
    },
  },
  {
    title: "House and Room",
    story:
      "A house is divided into rooms. If the house is torn down, its rooms are torn down with it.",
    leftClass: "House",
    rightClass: "Room",
    leftMultiplicity: "1",
    rightMultiplicity: "1..*",
    correctRelationship: "Composition",
    description:
      "A house is made of one or more rooms, and each room belongs to exactly one house. If the house is torn down, its rooms are gone too, so this is composition.",
    correctFeedback:
      "Correct! A room can't exist without its house, so this is composition (filled diamond).",
    wrongFeedback: {
      Association:
        "Association only says two classes are linked. Here a house is made up of rooms, a whole with parts. Look for a connector that shows that.",
      Inheritance:
        "Inheritance means \"is a kind of\". A room isn't a kind of house, so inheritance doesn't fit.",
      Aggregation:
        "Aggregation is close: it is a whole with parts. But in aggregation the parts can live on their own. Can a room exist after its house is torn down?",
    },
    things: {
      left: { icon: "🏠", name: "myHouse" },
      right: { icon: "🚪", names: ["Kitchen", "Bedroom", "Bathroom"] },
    },
    readsAs: [
      "One House has 1..* Rooms: at least one.",
      "Each Room belongs to exactly 1 House.",
    ],
  },
  {
    title: "Doctor and Patient",
    story:
      "At a clinic, doctors treat patients. A doctor sees many patients, and a patient may see more than one doctor.",
    leftClass: "Doctor",
    rightClass: "Patient",
    leftMultiplicity: "1..*",
    rightMultiplicity: "0..*",
    correctRelationship: "Association",
    description:
      "A doctor treats zero or many patients, and each patient is treated by at least one doctor. They are separate people who work together, so this is association.",
    correctFeedback:
      "Correct! Doctors and patients are linked but neither is part of the other, so this is association.",
    wrongFeedback: {
      Inheritance:
        "Inheritance means \"is a kind of\". A patient isn't a kind of doctor, so inheritance doesn't fit.",
      Aggregation:
        "Aggregation means a whole made up of parts. A doctor isn't made up of patients. They just work together.",
      Composition:
        "Composition means a part that can't exist without its whole. Patients exist on their own, with or without a doctor.",
    },
    things: {
      left: { icon: "🧑‍⚕️", name: "Dr. Santos" },
      right: { icon: "🤒", names: ["Carlo", "Bea"] },
    },
    readsAs: [
      "One Doctor treats 0..* Patients.",
      "Each Patient is treated by 1..* Doctors: at least one.",
    ],
  },
  {
    title: "Order and OrderItem",
    story:
      "When you check out online, your order lists each item you bought. If the order is deleted, its order items are deleted too.",
    leftClass: "Order",
    rightClass: "OrderItem",
    leftMultiplicity: "1",
    rightMultiplicity: "1..*",
    correctRelationship: "Composition",
    description:
      "An online order contains one or more order items. An order item only makes sense inside its order, so deleting the order deletes its items. That is composition.",
    correctFeedback:
      "Correct! Order items belong to exactly one order and go away with it, so this is composition.",
    wrongFeedback: {
      Association:
        "Association only says two classes are linked. Here an order is made up of its items, a whole with parts.",
      Inheritance:
        "Inheritance means \"is a kind of\". An order item isn't a kind of order, so inheritance doesn't fit.",
      Aggregation:
        "Aggregation is close: it is a whole with parts. But would an order item still mean anything if its order were deleted?",
    },
    things: {
      left: { icon: "🧾", name: "order1" },
      right: { icon: "📦", names: ["Shoes", "Socks"] },
    },
    readsAs: [
      "One Order has 1..* OrderItems: at least one.",
      "Each OrderItem belongs to exactly 1 Order.",
    ],
  },
];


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

export default function RelationshipsMultiplicity() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("User");
  const [exampleIndex, setExampleIndex] = useState(0);
  const [selectedRelationship, setSelectedRelationship] = useState("");
  const [placedRelationship, setPlacedRelationship] = useState("");
  // Examples the learner has answered correctly at least once.
  const [solvedExamples, setSolvedExamples] = useState(() => new Set());
  // Connectors already tried in the current scenario, so wrong ones stay marked.
  const [triedRelationships, setTriedRelationships] = useState(() => new Set());
  // Multiplicity playground progress: [solved, total]
  const [playground, setPlayground] = useState([0, PLAYGROUND_SCENARIOS.length]);
  const example = EXAMPLES[exampleIndex];
  const isCorrect = placedRelationship === example.correctRelationship;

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

  function goToExample(index) {
    setExampleIndex(index);
    setSelectedRelationship("");
    setPlacedRelationship("");
    setTriedRelationships(new Set());
  }

  function showAnotherExample() {
    goToExample((exampleIndex + 1) % EXAMPLES.length);
  }

  function placeRelationship(relationship) {
    setPlacedRelationship(relationship);
    setTriedRelationships((tried) => new Set(tried).add(relationship));
    if (relationship === example.correctRelationship) {
      setSolvedExamples((solved) => new Set(solved).add(exampleIndex));
    }
  }

  const unsolvedCount = EXAMPLES.length - solvedExamples.size;

  // One relationship scenario. `st` is its state: the connector placed, the one picked and
  // the ones tried. The current scenario uses the real state; the others are drawn invisibly
  // in their solved state so the box is always as tall as the tallest solved scenario.
  function renderExample(ex, idx, st) {
    const correct = st.placed === ex.correctRelationship;
    return (
      <>
          {/* The clue: read this to decide which connector fits */}
          <div className="example-story" key={idx}>
            <span className="example-story-tag">
              Scenario {idx + 1} of {EXAMPLES.length}: {ex.title}
            </span>
            <p>{ex.story}</p>
          </div>

          <div
            className={`example-diagram${correct ? " is-solved" : ""}`}
            aria-label={`${ex.leftClass} and ${ex.rightClass} relationship diagram`}
          >
            <div className="example-class">
              <span className="example-class-icon" aria-hidden="true">{ex.things.left.icon}</span>
              {ex.leftClass}
            </div>
            <div className="example-end">
              <span>{ex.leftMultiplicity}</span>
              <button
                key={st.placed}
                className={`relationship-drop-zone${st.selected ? " is-ready" : ""}${st.placed ? (correct ? " is-correct" : " is-incorrect") : ""}`}
                type="button"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                onClick={() => {
                  if (st.selected) {
                    placeRelationship(st.selected);
                    setSelectedRelationship("");
                  }
                }}
                aria-label="Drop or tap here to place the relationship connector"
              >
                {st.placed ? (
                  <RelationshipConnector type={st.placed} />
                ) : (
                  <span className="drop-prompt">
                    {st.selected ? "Tap to place" : "Drop a connector here"}
                  </span>
                )}
              </button>
              <span>{ex.rightMultiplicity}</span>
            </div>
            <div className="example-class">
              <span className="example-class-icon" aria-hidden="true">{ex.things.right.icon}</span>
              {ex.rightClass}
            </div>
          </div>

          <p className="example-instructions">
            Drag a connector into the gap between the classes. On a touchscreen, tap a
            connector, then tap the gap.
          </p>
          <div className="relationship-choice-list" aria-label="Relationship types">
            {RELATIONSHIP_CHOICES.map((relationship) => {
              const triedWrong = st.tried.has(relationship) && relationship !== ex.correctRelationship;
              return (
                <button
                  className={`relationship-choice${st.selected === relationship ? " is-selected" : ""}${triedWrong ? " is-tried" : ""}`}
                  type="button"
                  key={relationship}
                  draggable
                  aria-label={`Drag ${relationship} connector${triedWrong ? " (already tried)" : ""}`}
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", relationship);
                    event.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() =>
                    setSelectedRelationship((current) =>
                      current === relationship ? "" : relationship,
                    )
                  }
                  aria-pressed={st.selected === relationship}
                >
                  {triedWrong && <span className="relationship-tried-mark" aria-hidden="true">✗</span>}
                  <RelationshipConnector type={relationship} />
                  <span>{relationship}</span>
                </button>
              );
            })}
          </div>

          {st.placed && (
            <LessonFeedback key={st.placed} tone={correct ? "ok" : "warn"}>
              {correct ? (
                ex.correctFeedback
              ) : (
                <>
                  <strong>Not quite.</strong>{" "}
                  {ex.wrongFeedback?.[st.placed] ??
                    `${st.placed} doesn't fit this example.`}{" "}
                  Try another connector.
                </>
              )}
            </LessonFeedback>
          )}

          {/* The explanation names the answer, so it only shows once it is answered. */}
          {correct && (
            <>
              <p className="example-explanation">{ex.description}</p>
              <RelationshipThings key={idx} example={ex} />
            </>
          )}
      </>
    );
  }

  function handleDrop(event) {
    event.preventDefault();
    const relationship = event.dataTransfer.getData("text/plain");
    if (RELATIONSHIP_CHOICES.includes(relationship)) {
      placeRelationship(relationship);
      setSelectedRelationship("");
    }
  }

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      <main className="relationships-multiplicity lesson-page">
        <LessonTopBar current="relationships-multiplicity" />
        <header className="relationships-header">
          <h1>Relationships and Multiplicity</h1>
          <p>
            Class relationships show how types of objects connect. Multiplicity
            tells you how many objects can take part in each connection.
          </p>
        </header>

        <section className="relationships-section">
          <h2>Common class relationships</h2>
          <div className="relationships-grid">
            {RELATIONSHIPS.map((relationship) => (
              <article
                className="relationship-card"
                key={relationship.name}
              >
                <h3>{relationship.name}</h3>
                <RelationshipDiagram
                  type={relationship.name}
                  leftClass={relationship.leftClass}
                  rightClass={relationship.rightClass}
                />
                <p>{relationship.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="relationships-section">
          <h2>Reading multiplicity</h2>
          <p className="relationships-intro">
            Multiplicity is written beside each end of a relationship line. It
            answers: “For one object on the other end, how many of these objects
            can be connected?”
          </p>
          <div className="multiplicity-table-wrap">
            <table className="multiplicity-table">
              <thead>
                <tr>
                  <th scope="col">Notation</th>
                  <th scope="col">Meaning</th>
                </tr>
              </thead>
              <tbody>
                {MULTIPLICITIES.map(({ notation, meaning }) => (
                  <tr key={notation}>
                    <th scope="row">
                      <code>{notation}</code>
                    </th>
                    <td>{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <MultiplicityPlayground onSolve={(solved, total) => setPlayground([solved, total])} />
        </section>

        <section className="relationships-example">
          <div className="example-top lesson-section-top">
            <h2>Build the relationship</h2>
          </div>

          <StableStack
            ghosts={EXAMPLES.map((ex, idx) =>
              idx === exampleIndex
                ? null
                : renderExample(ex, idx, { placed: ex.correctRelationship, selected: "", tried: new Set([ex.correctRelationship]) }),
            )}
          >
            {renderExample(example, exampleIndex, { placed: placedRelationship, selected: selectedRelationship, tried: triedRelationships })}
          </StableStack>

          <AnotherScenarioButton onClick={showAnotherExample} ready={isCorrect} className="another-example-button" />
        </section>

        <TopicPager
          current="relationships-multiplicity"
          complete={unsolvedCount === 0 && playground[0] >= playground[1]}
          confirmNext={
            unsolvedCount > 0 || playground[0] < playground[1]
              ? `You have solved ${solvedExamples.size} of ${EXAMPLES.length} relationship scenarios${playground[0] < playground[1] ? ` and ${playground[0]} of ${playground[1]} multiplicity playground scenarios (use its real-life check)` : ""}. You can keep practicing, or move on anyway since this is just practice.`
              : ""
          }
        />
      </main>
    </div>
  );
}