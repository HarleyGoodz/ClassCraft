/*
 * FourOopPillars.jsx: The Four OOP Pillars lesson (/learn-basics/four-oop-pillars).
 * Purpose: teaches encapsulation, abstraction, inheritance and polymorphism.
 * What it does: shows a card and diagram for each pillar, then an example scenario where
 * selecting a pillar shows how it appears in the diagram.
 */
import { PILLARS, SCENARIOS } from "../questionBank/fourOopPillars.jsx";
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import "../css/dashboard_css.css";
import "../css/four_oop_pillars.css";
import "../css/lesson_path_header.css";
import TopicPager from "../components/TopicPager";
import AnotherScenarioButton from "../components/AnotherScenarioButton";
import PillarPlayground from "../components/PillarPlayground";
import ScenarioLive from "../components/ScenarioLive";
import {
  PillarDiagram,
  ScenarioDiagram,
} from "../components/pillars_diagram";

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

export default function FourOopPillars() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("User");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selectedPillar, setSelectedPillar] = useState("Abstraction");
  // Which pillars the learner has opened in the scenario explorer, and which scenarios they saw.
  const [exploredPillars, setExploredPillars] = useState(() => new Set(["Abstraction"]));
  const [seenScenarios, setSeenScenarios] = useState(() => new Set([0]));
  // The pillar demo being shown in the playground, and which demos the learner has opened.
  const [playgroundPillar, setPlaygroundPillar] = useState("Encapsulation");
  const [triedDemos, setTriedDemos] = useState(() => new Set(["Encapsulation"]));
  const scenario = SCENARIOS[scenarioIndex];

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

  function goToScenario(index) {
    setScenarioIndex(index);
    setSeenScenarios((seen) => new Set(seen).add(index));
  }

  function showAnotherScenario() {
    goToScenario((scenarioIndex + 1) % SCENARIOS.length);
  }

  function openDemo(pillar) {
    setPlaygroundPillar(pillar);
    setTriedDemos((tried) => new Set(tried).add(pillar));
  }

  // "Try it" on a pillar card: open that demo and scroll down to it.
  function tryPillar(pillar) {
    openDemo(pillar);
    document.getElementById("pillar-playground")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function explorePillar(pillar) {
    setSelectedPillar(pillar);
    setExploredPillars((explored) => new Set(explored).add(pillar));
  }

  const unexploredPillars = PILLARS.map((p) => p.name).filter((name) => !exploredPillars.has(name));
  const unseenScenarios = SCENARIOS.length - seenScenarios.size;
  const untriedDemos = PILLARS.map((p) => p.name).filter((name) => !triedDemos.has(name));
  const leftToDo = [
    untriedDemos.length > 0 &&
      `try the ${untriedDemos.join(", ")} ${untriedDemos.length === 1 ? "demo" : "demos"}`,
    unexploredPillars.length > 0 &&
      `select ${unexploredPillars.join(", ")} in the scenario to see where ${unexploredPillars.length === 1 ? "it shows" : "they show"} up`,
    unseenScenarios > 0 &&
      `look at ${unseenScenarios === 1 ? "1 more scenario" : `${unseenScenarios} more scenarios`}`,
  ].filter(Boolean);

  return (
    <div className="app-shell">
      {/* ===== Top navigation (styles in dashboard_css.css) ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      <main className="four-oop-page">
        <p className="lesson-breadcrumb">
          <NavLink to="/learn-basics">Learn the Basics</NavLink>
          <span className="lesson-breadcrumb-separator" aria-hidden="true">
            ›
          </span>
          <span className="lesson-breadcrumb-current" aria-current="page">
            The Four OOP Pillars
          </span>
        </p>

        <header className="four-oop-header">
          <h1>The Four OOP Pillars</h1>
          <p>
            Object-oriented programming uses four core ideas to organize code:
            encapsulation, abstraction, inheritance, and polymorphism.
          </p>
        </header>

        <section className="four-oop-grid" aria-label="The four OOP pillars">
          {PILLARS.map((pillar) => (
            <article className="four-oop-card" key={pillar.name}>
              <h2>{pillar.name}</h2>
              <p className="four-oop-summary">{pillar.summary}</p>
              <PillarDiagram type={pillar.name} />
              <p className="four-oop-example">{pillar.example}</p>
              <button
                type="button"
                className="lesson-btn lesson-btn--secondary four-oop-try"
                onClick={() => tryPillar(pillar.name)}
              >
                Try it ↓
              </button>
            </article>
          ))}
        </section>

        <PillarPlayground pillar={playgroundPillar} onPillarChange={openDemo} tried={triedDemos} />

        <section className="four-oop-scenario" aria-live="polite">
          <div className="lesson-section-top">
            <h2>Example scenario: {scenario.title}</h2>
          </div>
          <p className="scenario-intro">
            {scenario.intro}
          </p>
          {/* The class diagram and the same classes as real things, side by side */}
          <div className="scenario-visual">
            <ScenarioDiagram
              scenario={scenario}
              selectedPillar={selectedPillar}
            />
            <ScenarioLive key={scenarioIndex} scenario={scenario} pillar={selectedPillar} />
          </div>
          <p className="scenario-explorer-hint">
            Pick a pillar to see where it shows up in this diagram.
          </p>
          <div className="pillar-tabs" role="tablist" aria-label="Pillars in this scenario">
            {scenario.pillars.map(({ pillar }) => (
              <button
                key={pillar}
                type="button"
                role="tab"
                aria-selected={selectedPillar === pillar}
                className={`lesson-chip pillar-tab${selectedPillar === pillar ? " is-active" : ""}`}
                onClick={() => explorePillar(pillar)}
              >
                {pillar}
                {exploredPillars.has(pillar) && selectedPillar !== pillar && (
                  <span className="pillar-tab-done"> ✓</span>
                )}
              </button>
            ))}
          </div>
          <p className="pillar-explain" key={`${scenarioIndex}-${selectedPillar}`}>
            <strong>
              {selectedPillar}:
            </strong>{" "}
            {scenario.pillars.find((p) => p.pillar === selectedPillar)?.description}
          </p>
          <AnotherScenarioButton onClick={showAnotherScenario} className="scenario-toggle" />
        </section>

        <TopicPager
          current="four-oop-pillars"
          complete={leftToDo.length === 0}
          confirmNext={
            leftToDo.length > 0
              ? `You could still ${leftToDo.join(", and ")}. You can keep exploring, or move on to Skill Development anyway.`
              : ""
          }
        />
      </main>
    </div>
  );
}