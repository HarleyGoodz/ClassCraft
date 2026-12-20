/*
 * LearnBasics.jsx: the Learn the Basics topic list page (/learn-basics).
 * Purpose: the starting point for the lessons.
 * What it does: shows each topic from LEARN_BASICS_TOPICS as a class-style card that opens
 * that lesson, listing its concepts with their status (✓ passed, ▸ next). Progress comes from the
 * saved attempts (shown at once from this browser's cache); the first unfinished topic is "Up next".
 */
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import { LEARN_BASICS_TOPICS } from "../utils/learnBasicsTopics";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { getConceptProgress, getConceptSummary } from "../questionBank/conceptProgress";
import { GO1_LESSON, GO2_LESSON, GO3_LESSON, GO4_LESSON } from "../components/go1/lessons";

// Topics whose progress is tracked concept by concept.
const TRACKED = {
  "classes-objects": GO1_LESSON,
  "class-construction": GO2_LESSON,
  "relationships-multiplicity": GO3_LESSON,
  "four-oop-pillars": GO4_LESSON,
};

// One topic's progress: the summary, and each concept with whether it's passed.
function topicProgress(attempts, key) {
  const lesson = TRACKED[key];
  if (!lesson) return null;
  const byConcept = getConceptProgress(attempts, lesson.activityKey, lesson.concepts);
  return {
    ...getConceptSummary(byConcept, lesson.concepts),
    rows: lesson.concepts.map((concept) => ({ id: concept.id, title: concept.title, ...byConcept[concept.id] })),
  };
}

import "../css/LearnBasics_css.css";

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

export default function LearnBasics() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(storedUsername);
  const { attempts, loaded } = useLearningAttemptTracking();
  const progress = Object.fromEntries(LEARN_BASICS_TOPICS.map((topic) => [topic.key, topicProgress(attempts, topic.key)]));
  // Up next: the first tracked topic not finished yet, else the first untracked one.
  const nextKey = loaded
    ? (LEARN_BASICS_TOPICS.find((topic) => progress[topic.key] && progress[topic.key].passed < progress[topic.key].total) ??
        LEARN_BASICS_TOPICS.find((topic) => !progress[topic.key]))?.key
    : null;
  // The next concept to take, in the "Up next" topic.
  const nextConcept = nextKey ? progress[nextKey]?.rows.find((row) => !row.passed) : undefined;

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

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      {/* ===== Main content ===== */}
      <main className="learn-basics">
        <header className="learn-basics-header">
          <h1>Learn the Basics</h1>
          <p>Four topics, in order. Each one builds on the one before it.</p>
        </header>

        <section className="topic-grid" aria-label="Topics">
          {LEARN_BASICS_TOPICS.map((topic, index) => {
            const row = progress[topic.key];
            const done = Boolean(row) && row.passed === row.total;
            const started = Boolean(row) && (row.passed > 0 || row.tries > 0);
            const isNext = topic.key === nextKey;
            const action = !row ? "+ open()" : done ? "+ review()" : started ? "+ continue()" : "+ start()";
            return (
              <button
                key={topic.key}
                type="button"
                className={`topic-button ${isNext ? "is-next" : ""} ${done ? "is-done" : ""}`}
                onClick={() => navigate(`/learn-basics/${topic.key}`)}
                aria-label={`Topic ${index + 1}: ${topic.label}${row ? `, ${row.passed} of ${row.total} concepts passed` : ""}${isNext ? ", up next" : ""}`}
              >
                <span className="topic-header">
                  <span className="topic-stereotype" aria-hidden="true">
                    «topic {String(index + 1).padStart(2, "0")}»
                    {isNext && <span className="topic-flag">up next</span>}
                    {done && <span className="topic-flag is-done">✓ done</span>}
                  </span>
                  <span className="topic-name">{topic.label}</span>
                </span>
                <span className="topic-covers" aria-hidden="true">
                  {row
                    ? row.rows.map((concept) => {
                        const state = concept.passed ? "is-passed" : isNext && concept.id === nextConcept?.id ? "is-up" : "";
                        return (
                          <span key={concept.id} className={`topic-cover lb-concept ${state}`}>
                            <span className="lb-concept-mark">{concept.passed ? "✓" : state ? "▸" : "-"}</span>
                            {concept.title}
                          </span>
                        );
                      })
                    : topic.covers.map((item) => (
                        <span key={item} className="topic-cover">- {item}</span>
                      ))}
                </span>
                {row && (
                  <span className="topic-progress" aria-hidden="true">
                    <span className="topic-progress-text">{row.passed} / {row.total} concepts</span>
                    <span className="topic-progress-bar">
                      <span style={{ width: `${Math.round((row.passed / row.total) * 100)}%` }} />
                    </span>
                  </span>
                )}
                <span className="topic-action" aria-hidden="true">
                  <span>{action}</span>
                  <span className="topic-arrow">→</span>
                </span>
              </button>
            );
          })}
        </section>

      </main>
    </div>
  );
}