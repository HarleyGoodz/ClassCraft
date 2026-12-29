/*
 * SkillDevelopment.jsx: the Skill Development page (/skill-development).
 * Purpose: the starting point for the practice activities.
 * What it does: lists the activities and links to each one. Each card has the same five rows,
 * lined up across the cards (CSS subgrid): the title, what it practises, the Pip streak, Challenge
 * mode (locked with its progress, or open with the challenge progress and Start), and the buttons.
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
  resetLearningAttempts,
  TARGET_FIRST_ATTEMPT_ACCURACY,
} from "../utils/learningAttempts";
import {
  getSkillPracticeQuestions,
  SKILL_QUESTION_BANKS,
} from "../utils/skillQuestionSelection";
import { CHALLENGES, challengeUnlock } from "../utils/challenges";
import { GUIDED_FORMATION_KEY, GUIDED_GOAL, SHOW_ANSWER_KEY, guidedProgress } from "../questionBank/formationGuided.js";
import { RM_GUIDED_KEY, RM_KEY } from "../questionBank/relationshipsMultiplicity.js";
import { OOP_GUIDED_KEY, OOP_KEY } from "../questionBank/oopModelingGuided.js";
import "../css/skill_development_css.css";
import "../css/relationship_challenge.css";

const EXPERIENCES = [
  {
    key: "class-diagram-formation",
    title: "Class Diagram Formation",
    description:
      "Identify candidate classes and organize attributes, methods, and visibility symbols.",
    // Practised with Pip one typed answer at a time, with no scores (FormationGuided.jsx).
    covers: ["Find the classes", "Attributes", "Methods", "Visibility + - #"],
    guided: true,
    guidedKey: GUIDED_FORMATION_KEY,
  },
  {
    key: RM_KEY,
    title: "Connecting Classes",
    description:
      "Connect classes with association, inheritance, aggregation, or composition, and the multiplicity at each end.",
    // Practised with Pip: the line, its symbol's end, then the numbers (RelationshipsMultiplicityGuided.jsx).
    covers: ["Association", "Aggregation", "Composition", "Inheritance", "Multiplicity"],
    guided: true,
    guidedKey: RM_GUIDED_KEY,
  },
  {
    key: OOP_KEY,
    title: "OOP-Based Class Modeling",
    description:
      "Model two classes with the OOP pillars: who owns each member, who can use it, how the classes connect, and what is abstract.",
    // Practised with Pip: each member, the line, then «abstract» or the number (OOPModelingGuided.jsx).
    covers: ["Encapsulation", "Inheritance", "Abstraction", "Polymorphism"],
    guided: true,
    guidedKey: OOP_GUIDED_KEY,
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
 * Challenge mode, drawn as a method row of the card's class box. Locked until enough scenarios
 * of the normal activity are at the target, or, for a guided activity, until the Pip streak is done.
 */
function ChallengeButton({ challenge, unlock, disabled, onStart }) {
  const { unlocked, goal } = unlock;
  const why = challenge.guided
    ? `Get ${goal} questions with Pip right in a row to unlock Challenge mode.`
    : `Bring ${goal} scenarios to ${TARGET_FIRST_ATTEMPT_ACCURACY}% or higher to unlock Challenge mode.`;
  return (
    <button
      type="button"
      className={`sd-op sd-op-challenge ${unlocked ? "" : "is-locked"}`}
      onClick={onStart}
      disabled={disabled || !unlocked}
      title={unlocked ? "Challenge mode: harder scenarios, no hints until you check." : why}
      aria-label={unlocked ? "Challenge mode" : `Challenge mode, locked. ${why}`}
    >
      <span className="sd-op-text">{unlocked ? "+" : "-"} challenge()</span>
      {!unlocked && (
        <svg className="sd-op-lock" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="11" width="16" height="10" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      )}
    </button>
  );
}

/** A row of equal segments, the first `value` of them filled. */
function Meter({ value, max, tone, label }) {
  return (
    <div className={`sd-meter is-${tone}`} role="img" aria-label={`${label}: ${Math.min(value, max)} of ${max}`} style={{ "--n": max }}>
      {Array.from({ length: max }, (_, i) => <span key={i} className={i < value ? "is-on" : ""} />)}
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
  const [resetting, setResetting] = useState(null);

  // Testing only (shown while SHOW_ANSWER_KEY is on): delete every try in one activity, its
  // Challenge mode and (Formation) its guided set, so it can be tested from the start again.
  async function handleResetTries(experience, keys) {
    if (!window.confirm(`Delete all your tries in ${experience.title} (practice${CHALLENGES[experience.key] ? ", Challenge mode" : ""}${experience.guided ? ", guided with Pip" : ""})? This can't be undone.`)) return;
    setResetting(experience.key);
    try {
      await resetLearningAttempts(keys);
      setAttempts((current) => current.filter((attempt) => !keys.includes(attempt.activityKey)));
      setProgressError("");
    } catch (error) {
      console.error("Could not reset tries:", error);
      setProgressError(`Tries could not be reset: ${error.message}`);
    } finally {
      setResetting(null);
    }
  }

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
    // Guided by Pip: the page picks its own questions.
    if (experience.guided) {
      navigate(`/skill-development/${experience.key}`, { state: { learningAttempts: attempts } });
      return;
    }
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
          {EXPERIENCES.map((experience, index) => {
            const scenarios = getSkillScenarioBreakdown(attempts, experience.key);
            const masteredScenarios = scenarios.filter(
              (scenario) => scenario.currentlyMeetsTarget
            );
            const belowTargetScenarios = scenarios.filter((scenario) =>
              hasAttemptBelowTarget(scenario)
            );
            const selectedMode = practiceMode[experience.key] ?? "unmastered";
            const challenge = CHALLENGES[experience.key];
            const guidedDone = experience.guided ? guidedProgress(attempts, experience.guidedKey) : 0;
            const streakDone = experience.guided && guidedDone >= GUIDED_GOAL;
            const availableQuestionCount = experience.guided ? SKILL_QUESTION_BANKS[experience.key].length : selectedMode === "include-mastered"
              ? scenarios.length
              : selectedMode === "below-80"
                ? belowTargetScenarios.length
                : scenarios.length - masteredScenarios.length;
            return (
              <article key={experience.key} className={`experience-card sd-class ${streakDone ? "is-done" : ""}`}>
                  <h2 className="experience-title sd-head">
                    <span className="sd-stereo" aria-hidden="true">
                      «skill development {String(index + 1).padStart(2, "0")}»
                      {streakDone && <span className="sd-flag">✓ done</span>}
                    </span>
                    <span className="sd-name">{experience.title}</span>
                  </h2>
                  <ul className="sd-covers" aria-label={experience.description}>
                    {experience.covers.map((item) => <li key={item}>- {item}</li>)}
                  </ul>
                  {experience.guided ? (
                    <div className="sd-streak">
                      <span className="sd-count">{guidedDone} / {GUIDED_GOAL} right in a row with Pip</span>
                      <Meter value={guidedDone} max={GUIDED_GOAL} tone="pip" label="Questions right in a row" />
                    </div>
                  ) : (
                  <div className="sd-streak">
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
                  {/* Completed scenarios: the list pops up over the card. A guided activity has no scores to list. */}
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
                  )}
                <div className="experience-card-actions">
                  <div className="sd-ops">
                    <button
                      type="button"
                      className="sd-op sd-op-pip"
                      onClick={() => handlePractice(experience)}
                      disabled={!userId || availableQuestionCount === 0}
                      aria-label={experience.guided ? "Practice with Pip" : "Practice"}
                    >
                      <span className="sd-op-text">+ {experience.guided ? "practiceWithPip()" : "practice()"}</span>
                    </button>
                    {challenge && (
                      <ChallengeButton
                        challenge={challenge}
                        unlock={challengeUnlock(challenge, attempts, masteredScenarios.length)}
                        disabled={!userId}
                        onStart={() => handleChallenge(challenge)}
                      />
                    )}
                  </div>
                  {SHOW_ANSWER_KEY && (() => {
                    const keys = [experience.key, challenge?.key, experience.guided && experience.guidedKey].filter(Boolean);
                    const tries = attempts.filter((attempt) => keys.includes(attempt.activityKey)).length;
                    return (
                      <button
                        type="button"
                        className="reset-tries-button"
                        onClick={() => handleResetTries(experience, keys)}
                        disabled={!userId || tries === 0 || resetting !== null}
                      >
                        {resetting === experience.key ? "Resetting…" : `Reset tries (testing)${tries ? `: ${tries}` : ""}`}
                      </button>
                    );
                  })()}
                </div>
              </article>
            );
          })}
        </section>

      </main>
    </div>
  );
}