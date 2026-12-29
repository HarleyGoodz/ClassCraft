/*
 * Classconstruction.jsx: the Class Construction lesson (/learn-basics/class-construction).
 * Purpose: GO2. After Classes and Objects taught the parts of a class, learners write them:
 * attribute lines and method lines in UML notation, fixing broken lines, and finally a whole
 * class box built from a short story.
 * What it does: shows ConceptBreakdown with GO2_LESSON (a short animated scenario per concept,
 * then a hands-on check, with harder sets after a first-try streak). Every check is saved as a
 * learning attempt (activity "learn-construction"). The lesson counts as completed once every
 * concept is passed.
 */
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import "../css/class_objects.css";
import "../css/lesson_path_header.css";
import TopicPager from "../components/TopicPager";
import LessonTopBar from "../components/LessonTopBar";
import ConceptBreakdown from "../components/go1/ConceptBreakdown";
import { GO2_LESSON } from "../components/go1/lessons";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { getConceptProgress, getConceptSummary } from "../questionBank/conceptProgress";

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

export default function ClassConstruction() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(storedUsername);
  const { attempts, recordAttempt, trackingError, loaded } = useLearningAttemptTracking();
  const summary = getConceptSummary(
    getConceptProgress(attempts, GO2_LESSON.activityKey, GO2_LESSON.concepts),
    GO2_LESSON.concepts
  );
  const conceptsLeft = summary.total - summary.passed;
  // The open concept (null = the concept list). While one is open, the top bar goes back to
  // the list and the topic pager is hidden (the concept has its own Previous/Next).
  // Pip can send a learner straight to one concept (state.openConcept, from guided Formation).
  const location = useLocation();
  const [openId, setOpenId] = useState(() => location.state?.openConcept ?? null);
  const conceptOpen = openId !== null;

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
      <main className="class-objects lesson-page">
        <LessonTopBar
          current="class-construction"
          back={conceptOpen ? { label: "All concepts", onClick: () => setOpenId(null) } : undefined}
        />
        <ConceptBreakdown
          lesson={GO2_LESSON}
          attempts={attempts}
          recordAttempt={recordAttempt}
          loaded={loaded}
          trackingError={trackingError}
          openId={openId}
          onOpen={setOpenId}
        />

        {!conceptOpen && (
        <TopicPager
          current="class-construction"
          complete={conceptsLeft === 0}
          confirmNext={
            conceptsLeft > 0
              ? `You have passed ${summary.passed} of ${summary.total} concepts. You can move on and come back to the ${conceptsLeft === 1 ? "last one" : `other ${conceptsLeft}`} later.`
              : ""
          }
        />
        )}
      </main>
    </div>
  );
}
