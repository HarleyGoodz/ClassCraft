/*
 * ClassObjects.jsx: the Classes and Objects lesson (/learn-basics/classes-objects).
 * Purpose: teaches the difference between a class (blueprint) and an object (real instance).
 * What it does: explains both with code samples, then shows example scenarios of a class
 * diagram and the objects made from it. Each object is drawn as an actual thing, and its
 * method buttons change only that object's values.
 */
import { SCENARIOS } from "../questionBank/classObjects.jsx";
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import "../css/class_objects.css";
import "../css/class_objects_scenarios.css";
import "../css/lesson_path_header.css";
import TopicPager from "../components/TopicPager";
import LessonTopBar from "../components/LessonTopBar";
import LiveObject from "../components/LiveObject";
import AnotherScenarioButton from "../components/AnotherScenarioButton";
import StableStack from "../components/StableStack";

/*
  Plain-English meaning of each data type used in the scenarios.
*/
const TYPE_MEANINGS = {
  String: "text (words, names, letters)",
  int: "a whole number (no decimals)",
  double: "a number with decimals",
  boolean: "true or false",
};

/*
  Scenarios shown by the "Show another scenario" button.
  - attributes: { name, type }       -> written as  - name: type
  - methods:    { name, params, returns } -> written as  + name(params): returns
  - objects:    values are in the same order as the attributes
*/


const attributeLine = (a) => `- ${a.name}: ${a.type}`;
const methodLine = (m) => `+ ${m.name}(${m.params}): ${m.returns}`;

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

export default function ClassObjects() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("User");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [seenScenarios, setSeenScenarios] = useState(() => new Set([0]));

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
  const scenario = SCENARIOS[scenarioIndex];

  const usedTypes = [...new Set(scenario.attributes.map((a) => a.type))];
  const firstAttr = scenario.attributes[0];
  const methodWithParams =
    scenario.methods.find((m) => m.params) || scenario.methods[0];

  function goToScenario(index) {
    setScenarioIndex(index);
    setSeenScenarios((seen) => new Set(seen).add(index));
  }

  function showAnotherScenario() {
    goToScenario((scenarioIndex + 1) % SCENARIOS.length);
  }

  const unseenCount = SCENARIOS.length - seenScenarios.size;

  // One scenario: class box, the objects made from it and the explanation. Drawn for the
  // current scenario and, invisibly, for the others so the box keeps the same height.
  function renderScenario(sc, idx, live = false) {
    return (
      <>
        <div className="scenario-body" aria-live={live ? "polite" : undefined}>
          {/* Class diagram (blueprint) */}
          <div className="scenario-class">
            <span className="scenario-tag">Class diagram (blueprint)</span>
            <div className="uml-box">
              <div className="uml-compartment uml-name">
                <strong>{sc.className}</strong>
              </div>
              <div className="uml-compartment">
                {sc.attributes.map((a) => (
                  <div key={a.name} className="uml-line">
                    <code>{attributeLine(a)}</code>
                  </div>
                ))}
              </div>
              <div className="uml-compartment">
                {sc.methods.map((m) => (
                  <div key={m.name} className="uml-line">
                    <code>{methodLine(m)}</code>
                  </div>
                ))}
              </div>
            </div>
            <p className="scenario-small">No values yet. It is only a plan.</p>
          </div>

          <div className="scenario-arrow" aria-hidden="true">
            <span>creates</span>
            <span className="scenario-arrow-icon">→</span>
          </div>

          {/* Objects (real things), stamped out of the blueprint */}
          <div className="scenario-objects" key={idx}>
            {sc.objects.map((obj, objIndex) => (
              <LiveObject
                key={`${idx}-${obj.name}`}
                scenario={sc}
                obj={obj}
                variant={objIndex}
                className="object-stamp"
                style={{ animationDelay: `${0.15 + objIndex * 0.25}s` }}
              />
            ))}
          </div>
        </div>
        <p className="scenario-explain">{sc.explain}</p>
      </>
    );
  }

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      {/* ===== Main content ===== */}
      <main className="class-objects lesson-page">
        <LessonTopBar current="classes-objects" />
        <header className="class-objects-header">
          <h1>Classes and Objects</h1>
          <p>
            Before you can build a class diagram, you need to tell the
            difference between a <strong>class</strong> (a blueprint) and an{" "}
            <strong>object</strong> (a real instance of that blueprint).
          </p>
        </header>

        {/* ===== Lesson cards ===== */}
        <section className="lesson-grid">
          <article className="lesson-card lesson-card--class">
            <h2>What is a Class?</h2>
            <p>
              A <strong>class</strong> is a template or blueprint. It defines
              what kinds of <em>attributes</em> (data) and{" "}
              <em>methods</em> (behaviors) an object of that type will have —
              but it holds no actual values by itself.
            </p>
            <pre className="lesson-code">
{`class Student {
  name;
  id;
  enroll(course) { ... }
}`}
            </pre>
            <p className="lesson-note">
              The <code>Student</code> class says every student has a{" "}
              <code>name</code> and <code>id</code>, and can <code>enroll</code>
              . It doesn't name any specific student.
            </p>
          </article>

          <article className="lesson-card lesson-card--object">
            <h2>What is an Object?</h2>
            <p>
              An <strong>object</strong> is a real, usable instance of a class.
              It is created from the class blueprint and holds its own values.
            </p>
            <pre className="lesson-code">
{`john = new Student();
john.name = "John Cruz";
john.id = "2024-001";`}
            </pre>
            <p className="lesson-note">
              <code>john</code> is an object — a specific Student whose{" "}
              <code>name</code> is "John Cruz". Another object,{" "}
              <code>maria</code>, could be created from the same class with
              different values.
            </p>
          </article>
        </section>

        {/* ===== Relationship callout ===== */}
        <section className="relationship-callout">
          <h2>The Relationship</h2>
          <p>
            A class is to an object as a <strong>cookie cutter</strong> is to a
            cookie, or a <strong>house blueprint</strong> is to an actual
            house. You can create many objects from one class — each with
            its own data, but sharing the same structure.
          </p>
        </section>

        {/* ===== Another scenario ===== */}
        <section className="scenario-section" aria-labelledby="scenario-title">
          <div className="scenario-top lesson-section-top">
            <div>
              <h2 id="scenario-title">See it in another scenario</h2>
              <p className="scenario-intro">
                The class diagram is the blueprint. The objects are the real
                things made from it.
              </p>
            </div>
          </div>

          <StableStack ghosts={SCENARIOS.map((sc, idx) => (idx === scenarioIndex ? null : renderScenario(sc, idx)))}>
            {renderScenario(scenario, scenarioIndex, true)}
          </StableStack>
          <p className="object-try-hint">
            Try pressing a method button under an object. Only that object changes: the other
            object made from the same class keeps its own values.
          </p>

          <AnotherScenarioButton onClick={showAnotherScenario} />
        </section>

        <TopicPager
          current="classes-objects"
          complete={unseenCount === 0}
          confirmNext={
            unseenCount > 0
              ? `You have seen ${seenScenarios.size} of ${SCENARIOS.length} scenarios. Press "Show another scenario" to see ${unseenCount === 1 ? "the last one" : `the other ${unseenCount}`}, or move on anyway since this is just practice.`
              : ""
          }
        />
      </main>
    </div>
  );
}