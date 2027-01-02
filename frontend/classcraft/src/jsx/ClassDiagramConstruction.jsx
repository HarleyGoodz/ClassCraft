import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { readStoredUser, storedUsername } from "../utils/storedSession";
import {
  getCachedLearningAttempts,
  hasCachedLearningAttempts,
  getSkillScenarioBreakdown,
  hasAttemptBelowTarget,
  loadLearningAttempts,
  TARGET_FIRST_ATTEMPT_ACCURACY,
} from "../utils/learningAttempts";
import { CDC_SCENARIOS } from "../questionBank/classDiagramConstruction.jsx";
import "../css/class_diagram_construction_css.css";
import { useLogoutConfirm } from "../components/LogoutConfirm";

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

export default function ClassDiagramConstruction() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(storedUsername);
  // The progress cached in this browser, shown at once; the server's copy replaces it when it
  // arrives. "Loading" only shows when nothing is cached yet.
  const [cached] = useState(() => {
    const userId = readStoredUser()?.id;
    return hasCachedLearningAttempts(userId) ? getCachedLearningAttempts(userId) : null;
  });
  const [attempts, setAttempts] = useState(() => cached ?? []);
  const [practiceMode, setPracticeMode] = useState("unmastered");
  const [progressError, setProgressError] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(cached === null);

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw new Error(error.message);
        const user = data.session?.user;
        if (!user) throw new Error("Sign in to view your construction progress.");
        if (active) setUsername(user.user_metadata?.username || "User");

        if (active) setAttempts(getCachedLearningAttempts(user.id));
        const loadedAttempts = await loadLearningAttempts();
        if (active) setAttempts(loadedAttempts);
      } catch (error) {
        console.error("Could not load construction progress:", error);
        if (active) {
          setProgressError(
            error instanceof Error ? error.message : "Could not load your progress."
          );
        }
      } finally {
        if (active) setLoadingProgress(false);
      }
    }

    loadProgress();
    return () => {
      active = false;
    };
  }, []);

  const scenarios = getSkillScenarioBreakdown(
    attempts,
    "class-diagram-construction"
  );
  const masteredIds = new Set(
    scenarios
      .filter((scenario) => scenario.currentlyMeetsTarget)
      .map((scenario) => scenario.scenarioKey)
  );
  const belowTargetIds = new Set(
    scenarios
      .filter((scenario) => hasAttemptBelowTarget(scenario))
      .map((scenario) => scenario.scenarioKey)
  );
  const availableScenarios = CDC_SCENARIOS.filter((scenario) => {
    const scenarioId = String(scenario.id);
    if (practiceMode === "include-mastered") return true;
    if (practiceMode === "below-80") return belowTargetIds.has(scenarioId);
    return !masteredIds.has(scenarioId);
  });

  const [handleLogout, logoutDialog] = useLogoutConfirm();

  const completedCount = masteredIds.size;

  function handleStart() {
    if (availableScenarios.length === 0 || loadingProgress) return;
    navigate("/class-diagram-construction/scenario", {
      state: { scenarioIds: availableScenarios.map((scenario) => scenario.id) },
    });
  }

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />
      {logoutDialog}

      {/* ===== Main content ===== */}
      <main className="cdc-page">
        <header className="cdc-header">
          <h1>Class Diagram Construction</h1>
          <p>Build full class diagrams on your own, then get feedback.</p>
          {progressError && <p className="cdc-progress-error" role="alert">{progressError}</p>}
        </header>

        {/* One UML class box: name, attributes (how it works + progress), operations (focus + start) */}
        <article className="cdc-box">
          <h2 className="cdc-head">
            <span className="cdc-stereo" aria-hidden="true">«class diagram»</span>
            <span className="cdc-name">Build on your own</span>
          </h2>

          <div className="cdc-attrs">
            <ol className="cdc-steps" aria-label="How it works">
              <li>- Read the scenario</li>
              <li>- Add a class box for each class</li>
              <li>- Fill in attributes and methods</li>
              <li>- Draw the lines and numbers</li>
              <li>- Get feedback</li>
            </ol>

            <div className="cdc-progress-box" aria-label="Your progress">
              <p className="cdc-count">
                <strong>{completedCount}</strong> / {CDC_SCENARIOS.length} scenarios at {TARGET_FIRST_ATTEMPT_ACCURACY}%+
              </p>
              <div className="cdc-meter" role="img" aria-label={`${completedCount} of ${CDC_SCENARIOS.length} scenarios at ${TARGET_FIRST_ATTEMPT_ACCURACY}% or higher`} style={{ "--n": CDC_SCENARIOS.length }}>
                {CDC_SCENARIOS.map((scenario) => (
                  <span key={scenario.id} className={masteredIds.has(String(scenario.id)) ? "is-on" : ""} />
                ))}
              </div>
              <ul className="cdc-stats">
                <li>- tried: {scenarios.filter((scenario) => scenario.attempts > 0).length} of {CDC_SCENARIOS.length}</li>
                <li>- below {TARGET_FIRST_ATTEMPT_ACCURACY}%: {belowTargetIds.size}</li>
                <li>- goal: {TARGET_FIRST_ATTEMPT_ACCURACY}% of each diagram</li>
                <li>- {completedCount > 0 ? "✓ Architect badge earned" : `Architect badge: reach ${TARGET_FIRST_ATTEMPT_ACCURACY}% once`}</li>
              </ul>
            </div>
          </div>

          <div className="cdc-ops">
            <fieldset className="cdc-modes">
              <legend>Practice focus</legend>
              <label>
                <input type="radio" name="cdc-practice-mode" value="unmastered" checked={practiceMode === "unmastered"} onChange={() => setPracticeMode("unmastered")} />
                New and incomplete
              </label>
              {completedCount > 0 && (
                <label>
                  <input type="radio" name="cdc-practice-mode" value="include-mastered" checked={practiceMode === "include-mastered"} onChange={() => setPracticeMode("include-mastered")} />
                  Include completed
                </label>
              )}
              <label>
                <input type="radio" name="cdc-practice-mode" value="below-80" checked={practiceMode === "below-80"} onChange={() => setPracticeMode("below-80")} />
                Below {TARGET_FIRST_ATTEMPT_ACCURACY}%
              </label>
            </fieldset>
            <div className="cdc-start">
              <p className="cdc-availability" aria-live="polite">
                {loadingProgress
                  ? "Loading your progress..."
                  : availableScenarios.length === 0
                    ? practiceMode === "below-80"
                      ? `No scenarios below ${TARGET_FIRST_ATTEMPT_ACCURACY}% yet.`
                      : "All done. Pick Include completed."
                    : ""}
              </p>
              <button
                type="button"
                className="cdc-op"
                onClick={handleStart}
                disabled={loadingProgress || availableScenarios.length === 0}
                aria-label="Start"
              >
                + start()
              </button>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}