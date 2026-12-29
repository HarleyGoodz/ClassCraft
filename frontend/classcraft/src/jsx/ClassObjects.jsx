/*
 * ClassObjects.jsx: the Classes and Objects lesson (/learn-basics/classes-objects).
 * Purpose: GO1. Learners learn what a class is, its parts, and how it differs from an object.
 * What it does: shows ConceptBreakdown, which teaches each part of a class one at a time
 * (a short animated scenario, then "Check yourself"). Every check is saved as a learning
 * attempt, which gives the repetition and success-rate metrics. The lesson counts as completed
 * once every concept is passed.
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
import { GO1_LESSON } from "../components/go1/lessons";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { getGo1Progress, getGo1Summary } from "../questionBank/go1Concepts";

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
  const [username, setUsername] = useState(storedUsername);
  const { attempts, recordAttempt, trackingError, loaded } = useLearningAttemptTracking();
  const go1 = getGo1Summary(getGo1Progress(attempts));
  const conceptsLeft = go1.total - go1.passed;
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
          current="classes-objects"
          back={conceptOpen ? { label: "All concepts", onClick: () => setOpenId(null) } : undefined}
        />
        <ConceptBreakdown
          lesson={GO1_LESSON}
          attempts={attempts}
          recordAttempt={recordAttempt}
          loaded={loaded}
          trackingError={trackingError}
          openId={openId}
          onOpen={setOpenId}
        />

        {!conceptOpen && (
        <TopicPager
          current="classes-objects"
          complete={conceptsLeft === 0}
          confirmNext={
            conceptsLeft > 0
              ? `You have passed ${go1.passed} of ${go1.total} concepts. You can move on and come back to the ${conceptsLeft === 1 ? "last one" : `other ${conceptsLeft}`} later.`
              : ""
          }
        />
        )}
      </main>
    </div>
  );
}
