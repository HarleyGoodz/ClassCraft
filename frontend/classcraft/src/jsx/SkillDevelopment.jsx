/*
 * SkillDevelopment.jsx: the Skill Development page (/skill-development).
 * Purpose: the starting point for the practice activities.
 * What it does: lists the activities and links to each one.
 */
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import {
  getCachedLearningAttempts,
  getSkillScenarioBreakdown,
  hasAttemptBelowTarget,
  loadLearningAttempts,
  TARGET_FIRST_ATTEMPT_ACCURACY,
} from "../utils/learningAttempts";
import {
  getSkillPracticeQuestions,
  SKILL_QUESTION_BANKS,
} from "../utils/skillQuestionSelection";
import { CHALLENGES, CHALLENGE_UNLOCK_GOAL } from "../utils/challenges";
import "../css/skill_development_css.css";
import "../css/relationship_challenge.css";

const EXPERIENCES = [
  {
    key: "class-diagram-formation",
    title: "Class Diagram Formation",
    description:
      "Identify candidate classes and organize attributes, methods, and visibility symbols.",
  },
  {
    key: "class-relationships",
    title: "Class Relationships",
    description:
      "Apply association, inheritance, aggregation, and composition between classes.",
  },
  {
    key: "multiplicity",
    title: "Multiplicity",
    description:
      "Assign the correct multiplicity notation to relationships in a sample class diagram.",
  },
  {
    key: "oop-class-modeling",
    title: "OOP-Based Class Modeling",
    description:
      "Build a complete class diagram from a scenario using the four OOP pillars.",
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

/**
 * Challenge mode entry for an activity card. Locked (with progress) until
 * CHALLENGE_UNLOCK_GOAL scenarios of the normal activity are at the target.
 */
function ChallengePanel({ challenge, masteredCount, challengeMastered, disabled, onStart }) {
  const unlocked = masteredCount >= CHALLENGE_UNLOCK_GOAL;
  const shown = Math.min(masteredCount, CHALLENGE_UNLOCK_GOAL);

  return (
    <div className={`rc-panel ${unlocked ? "" : "is-locked"}`}>
      <div className="rc-panel-head">
        <span className="rc-tag">Challenge mode</span>
        {!unlocked && (
          <svg className="rc-lock-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        )}
      </div>
      {unlocked ? (
        <>
          <p>
            {challenge.scenarios.length} harder scenarios: {challenge.blurb}. No hints until you
            check.
          </p>
          <p className="rc-progress-text">
            {challengeMastered} / {challenge.scenarios.length} challenge scenarios at {TARGET_FIRST_ATTEMPT_ACCURACY}%+
          </p>
          <button type="button" className="rc-start" onClick={onStart} disabled={disabled}>
            Start Challenge
          </button>
        </>
      ) : (
        <>
          <p>
            Bring {CHALLENGE_UNLOCK_GOAL} scenarios to {TARGET_FIRST_ATTEMPT_ACCURACY}% or higher to
            unlock harder scenarios.
          </p>
          <div className="rc-progress" aria-hidden="true">
            <span style={{ width: `${(shown / CHALLENGE_UNLOCK_GOAL) * 100}%` }} />
          </div>
          <p className="rc-progress-text">
            {shown} / {CHALLENGE_UNLOCK_GOAL} mastered to unlock
          </p>
        </>
      )}
    </div>
  );
}

export default function SkillDevelopment() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(storedUsername);
  const [attempts, setAttempts] = useState([]);
  const [userId, setUserId] = useState(null);
  const [progressError, setProgressError] = useState("");
  const [showMastered, setShowMastered] = useState({});
  const [practiceMode, setPracticeMode] = useState({});

  useEffect(() => {
    async function loadProgress() {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        const user = session?.user;
        if (error) throw new Error(error.message);
        if (!user) throw new Error("Sign in to view your Skill Development progress.");

        setUserId(user.id);
        setUsername(user.user_metadata?.username || "User");
        const cachedAttempts = getCachedLearningAttempts(user.id);
        setAttempts(cachedAttempts);

        const loadedAttempts = await loadLearningAttempts();
        setAttempts(loadedAttempts);
      } catch (error) {
        console.error("Could not load learning progress:", error);
        setProgressError(`Progress could not be refreshed: ${error.message}`);
      }
    }

    loadProgress();
  }, []);

  async function handleLogout() {
    // Removed setError to prevent crashes
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }
    navigate("/", { replace: true });
  }

  function handlePractice(experience) {
    const skillQuestions = getSkillPracticeQuestions(
      experience.key,
      SKILL_QUESTION_BANKS[experience.key],
      attempts,
      practiceMode[experience.key] ?? "unmastered"
    );
    if (skillQuestions.length === 0) return;

    navigate(`/skill-development/${experience.key}`, {
      state: { skillQuestions, learningAttempts: attempts },
    });
  }

  function handleChallenge(challenge) {
    // New and unfinished challenge scenarios first; once all are mastered, replay them all.
    let skillQuestions = getSkillPracticeQuestions(challenge.key, challenge.scenarios, attempts, "unmastered");
    if (skillQuestions.length === 0) {
      skillQuestions = getSkillPracticeQuestions(challenge.key, challenge.scenarios, attempts, "include-mastered");
    }
    navigate(challenge.path, {
      state: { skillQuestions, learningAttempts: attempts },
    });
  }

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      {/* ===== Main content ===== */}
      <main className="skill-development">
        <header className="skill-development-header">
          <h1>Skill Development</h1>
          <p className="skill-development-intro">
            Practice all available questions. Completed questions are optional.
          </p>
          {progressError && <p role="alert">{progressError}</p>}
        </header>

        <section className="experience-grid">
          {EXPERIENCES.map((experience) => {
            const scenarios = getSkillScenarioBreakdown(attempts, experience.key);
            const masteredScenarios = scenarios.filter(
              (scenario) => scenario.currentlyMeetsTarget
            );
            const belowTargetScenarios = scenarios.filter((scenario) =>
              hasAttemptBelowTarget(scenario)
            );
            const selectedMode = practiceMode[experience.key] ?? "unmastered";
            const challenge = CHALLENGES[experience.key];
            const availableQuestionCount = selectedMode === "include-mastered"
              ? scenarios.length
              : selectedMode === "below-80"
                ? belowTargetScenarios.length
                : scenarios.length - masteredScenarios.length;
            return (
              <article key={experience.key} className="experience-card">
                <div className="experience-card-body">
                  <h2 className="experience-title">{experience.title}</h2>
                  <p className="experience-description">
                    {experience.description}
                  </p>
                  <p className="experience-availability">
                    {availableQuestionCount} questions available
                  </p>
                  <fieldset className="practice-mode-options">
                    <legend>Practice focus</legend>
                    <label>
                      <input
                        type="radio"
                        name={`practice-mode-${experience.key}`}
                        value="unmastered"
                        checked={selectedMode === "unmastered"}
                        onChange={() =>
                          setPracticeMode((current) => ({
                            ...current,
                            [experience.key]: "unmastered",
                          }))
                        }
                      />
                      New and incomplete
                    </label>
                    {masteredScenarios.length > 0 && (
                      <label>
                        <input
                          type="radio"
                          name={`practice-mode-${experience.key}`}
                          value="include-mastered"
                          checked={selectedMode === "include-mastered"}
                          onChange={() =>
                            setPracticeMode((current) => ({
                              ...current,
                              [experience.key]: "include-mastered",
                            }))
                          }
                        />
                        Include completed
                      </label>
                    )}
                    <label>
                      <input
                        type="radio"
                        name={`practice-mode-${experience.key}`}
                        value="below-80"
                        checked={selectedMode === "below-80"}
                        onChange={() =>
                          setPracticeMode((current) => ({
                            ...current,
                            [experience.key]: "below-80",
                          }))
                        }
                      />
                      Retry ones below {TARGET_FIRST_ATTEMPT_ACCURACY}%
                    </label>
                  </fieldset>
                  {availableQuestionCount === 0 && (
                    <p className="practice-empty-state">
                      {selectedMode === "below-80"
                        ? `No scenarios have an attempt below ${TARGET_FIRST_ATTEMPT_ACCURACY}% yet.`
                        : "All scenarios are completed. Include completed scenarios to keep practicing."}
                    </p>
                  )}
                  {challenge && (
                    <ChallengePanel
                      challenge={challenge}
                      masteredCount={masteredScenarios.length}
                      challengeMastered={
                        getSkillScenarioBreakdown(attempts, challenge.key).filter(
                          (scenario) => scenario.currentlyMeetsTarget
                        ).length
                      }
                      disabled={!userId}
                      onStart={() => handleChallenge(challenge)}
                    />
                  )}
                  {/* Completed scenarios: a button above Practice; the list pops up over the card */}
                  <div className="completed-inline">
                    <button
                      type="button"
                      className="mastered-scenarios-toggle"
                      onClick={() =>
                        setShowMastered((current) => ({
                          ...current,
                          [experience.key]: !current[experience.key],
                        }))
                      }
                      aria-expanded={Boolean(showMastered[experience.key])}
                      disabled={masteredScenarios.length === 0}
                    >
                      <span>Completed scenarios</span>
                      <span className="completed-count">
                        {masteredScenarios.length === 0
                          ? "none yet"
                          : `${showMastered[experience.key] ? "Hide" : "Show"} (${masteredScenarios.length})`}
                      </span>
                    </button>
                    {showMastered[experience.key] && masteredScenarios.length > 0 && (
                      <ul className="mastered-scenario-list is-popover">
                        {masteredScenarios.map((scenario) => (
                          <li key={scenario.scenarioKey}>
                            <span>{scenario.label}</span>
                            <strong>{scenario.latestAttemptAccuracy}%</strong>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                <div className="experience-card-actions">
                  <button
                    type="button"
                    className="practice-button"
                    onClick={() => handlePractice(experience)}
                    disabled={!userId || availableQuestionCount === 0}
                  >
                    Practice
                  </button>
                </div>
              </article>
            );
          })}
        </section>

      </main>
    </div>
  );
}