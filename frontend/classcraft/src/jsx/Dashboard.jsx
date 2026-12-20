import { useEffect, useId, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import {
  getFirstAttemptMetrics,
  getScenarioLabel,
  getScenarioMetrics,
  getCachedLearningAttempts,
  LEARNING_ACTIVITIES,
  loadLearningAttempts,
  TARGET_FIRST_ATTEMPT_ACCURACY,
} from "../utils/learningAttempts";
import BadgesPanel from "../components/badges/BadgesPanel";
import "../css/dashboard_css.css";

// --- HELPER COMPONENTS ---
function AccuracyBar({
  value,
  targetValue = value,
  breakdown = { scenarios: [] },
  attemptLabel = "first-attempt",
  accuracyKey = "accuracyValue",
  showBreakdown = true,
  includeScoreDetails = false,
}) {
  const breakdownId = useId();
  const pct = value ?? 0;
  const status = value === null ? "empty" : targetValue >= TARGET_FIRST_ATTEMPT_ACCURACY ? "pass" : "needs-improvement";
  return (
    <div
      className={`accuracy-breakdown${showBreakdown ? "" : " accuracy-breakdown--static"}`}
      tabIndex={showBreakdown ? 0 : undefined}
      role={showBreakdown ? "group" : undefined}
      aria-label={`Overall ${attemptLabel} accuracy: ${value === null ? "not available" : `${value}%`}`}
      aria-describedby={showBreakdown ? breakdownId : undefined}
    >
      <div className={`accuracy-bar accuracy-bar--${status}`}>
        <div className="accuracy-bar-fill" style={{ width: `${pct}%` }} />
        <span className="accuracy-bar-label">{value === null ? "—" : `${pct}%`}</span>
      </div>
      {showBreakdown && (
        <div className="accuracy-breakdown-panel" id={breakdownId}>
          <strong>How this is calculated</strong>
          {breakdown.scenarios.length ? (
            <>
              <p>
                The average of each scenario's {attemptLabel} accuracy:
                <br />
                ({breakdown.scenarios.map((scenario) => `${formatPercentage(scenario[accuracyKey])}%`).join(" + ")})
                {" / "}{breakdown.scenarios.length} scenarios = {value}%.
              </p>
              <ul>
                {breakdown.scenarios.map((scenario) => (
                  <li key={scenario.scenarioKey}>
                    {getScenarioLabel(scenario.activityKey, scenario.scenarioKey)}: {formatPercentage(scenario[accuracyKey])}%
                    {includeScoreDetails && typeof scenario.firstAttemptRequired === "number" && (
                      <> ({scenario.firstAttemptCorrect}/{scenario.firstAttemptRequired} elements)</>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>No first attempts have been recorded yet.</p>
          )}
        </div>
      )}
    </div>
  );
}

function formatPercentage(value) {
  return Number(value.toFixed(1)).toString();
}

function MetricCard({ title, value, description, breakdown }) {
  const tooltipId = useId();
  return (
    <article className="summary-card summary-card--breakdown">
      <p className="summary-label">{title}</p>
      <div
        className="summary-card-value-wrap"
        tabIndex={0}
        aria-label={`${title}: ${value}`}
        aria-describedby={tooltipId}
      >
        <p className="summary-value">{value}</p>
        <div className="summary-card-breakdown-tooltip" id={tooltipId}>
          <strong>{title} breakdown</strong>
          {breakdown.length ? (
            <ul>
              {breakdown.map((item) => <li key={item.label}>{item.label}: {item.value}</li>)}
            </ul>
          ) : (
            <p>No attempts recorded yet.</p>
          )}
        </div>
      </div>
      <p className="summary-sub">{description}</p>
    </article>
  );
}

function ConsistencyBar({ value, met, total, scenarios }) {
  const tooltipId = useId();
  const isEmpty = value === null;
  return (
    <div
      className="consistency-metric consistency-metric--interactive"
      tabIndex={0}
      role="group"
      aria-label={`Consistency: ${isEmpty ? "not available" : `${value}%`}`}
      aria-describedby={tooltipId}
    >
      <div className={`consistency-bar${isEmpty ? " consistency-bar--empty" : ""}`}>
        <div className="consistency-bar-fill" style={{ width: `${value ?? 0}%` }} />
        <span className="consistency-bar-label">{isEmpty ? "—" : `${value}%`}</span>
      </div>
      <div className="consistency-breakdown-panel" id={tooltipId}>
        <strong>Consistency</strong>
        {isEmpty ? (
          <p>Attempt scenarios to see how many meet the 80% target.</p>
        ) : (
          <>
            <p>{met} of {total} scenarios met the 80% target.</p>
            <ul>
              {scenarios.map((scenario) => (
                <li key={scenario.scenarioKey}>
                  {getScenarioLabel(scenario.activityKey, scenario.scenarioKey)}:{" "}
                  {formatPercentage(scenario.accuracyValue)}%{" "}
                  {scenario.meetsTarget ? "(met)" : "(not met)"}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ value, targetValue = value }) {
  if (value === null) return <span className="badge badge--muted">Not started</span>;
  if (targetValue >= TARGET_FIRST_ATTEMPT_ACCURACY) return <span className="badge badge--pass">On track</span>;
  return <span className="badge badge--warn">Needs practice</span>;
}

function SkillMetricStatus({ activity }) {
  if (!activity.attemptedScenarios) return <span className="badge badge--info">No attempts</span>;
  return <StatusBadge value={activity.accuracy} targetValue={activity.accuracyValue} />;
}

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

function ErrorBanner({ error, onSignInAgain }) {
  return (
    <div className="progress-alert" role="alert">
      <svg className="progress-alert-icon" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <div className="progress-alert-text">
        <strong className="progress-alert-title">{error.title}</strong>
        <span className="progress-alert-message">{error.message}</span>
      </div>
      {error.needsSignIn && (
        <button type="button" className="progress-alert-action" onClick={onSignInAgain}>
          Sign in again
        </button>
      )}
    </div>
  );
}

const SESSION_ERROR_PATTERN = /token|jwt|expired|unauthori[sz]ed|session/i;

export default function Dashboard() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(storedUsername);
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [activeTab, setActiveTab] = useState("skills");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    async function loadUser() {
      // 1. Check authentication with Supabase
      const { data: { session }, error: authError } = await supabase.auth.getSession();
      const user = session?.user;

      if (authError || !user) {
        navigate("/", { replace: true });
        return;
      }

      try {
        setUsername(user.user_metadata?.username || "User");
        setAttempts(getCachedLearningAttempts(user.id));
        setAttempts(await loadLearningAttempts());
      } catch (err) {
        const message = err?.message ?? "";
        setError(
          SESSION_ERROR_PATTERN.test(message)
            ? {
                title: "Couldn't load your progress",
                message: "Your session has expired. Sign in again to see your latest scores.",
                needsSignIn: true,
              }
            : {
                title: "Couldn't load your progress",
                message: message || "Something went wrong. Please try again in a moment.",
              }
        );
      }
    }

    loadUser();
  }, [navigate]);

  function handleLogout() {
    setLogoutError("");
    setShowLogoutConfirm(true);
  }

  async function confirmLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setLogoutError(error.message);
      return;
    }
    navigate("/", { replace: true });
  }

  async function handleSignInAgain() {
    // The session is already invalid, so a failed signOut shouldn't block the redirect.
    await supabase.auth.signOut().catch(() => {});
    navigate("/", { replace: true });
  }

  const skillExperiences = LEARNING_ACTIVITIES.slice(0, 4).map((activity) => {
    const scenarios = getScenarioMetrics(attempts, activity.key);
    return {
      ...activity,
      ...getFirstAttemptMetrics(attempts, activity.key),
      accuracyBreakdown: scenarios.filter((scenario) => scenario.accuracy !== null),
      latestAccuracyBreakdown: scenarios.filter(
        (scenario) => scenario.latestAttemptAccuracyValue !== null
      ),
    };
  });
  const skillActivityKeys = new Set(skillExperiences.map((activity) => activity.key));
  const skillScenarios = getScenarioMetrics(attempts).filter(
    (scenario) => skillActivityKeys.has(scenario.activityKey)
  );
  const attemptedSkillScenarios = skillScenarios.filter((scenario) => scenario.accuracy !== null);
  const latestSkillScenarios = skillScenarios.filter(
    (scenario) => scenario.latestAttemptAccuracyValue !== null
  );
  const overallFirstAccuracy = attemptedSkillScenarios.length
    ? Math.round(
        attemptedSkillScenarios.reduce((sum, scenario) => sum + scenario.accuracyValue, 0) /
          attemptedSkillScenarios.length
      )
    : null;
  const overallLatestAccuracy = latestSkillScenarios.length
    ? Math.round(
        latestSkillScenarios.reduce((sum, scenario) => sum + scenario.latestAttemptAccuracyValue, 0) /
          latestSkillScenarios.length
      )
    : null;
  const scenariosMeetingTarget = attemptedSkillScenarios.filter((scenario) => scenario.meetsTarget).length;
  const practicedSkills = skillExperiences.filter((activity) => activity.attemptedScenarios > 0).length;
  const constructionScenarios = getScenarioMetrics(attempts, "class-diagram-construction");

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      {/* ===== Main content ===== */}
      <main className="my-progress">
        <header className="my-progress-header">
          <h1>Hello, {username}!</h1>
          <p>Here's how you're doing in Skill Development and Class Diagram Construction.</p>
        </header>

        {error && <ErrorBanner error={error} onSignInAgain={handleSignInAgain} />}

        {/* ===== Overview cards ===== */}
        <section className="summary-section" aria-labelledby="progress-overview-heading">
          <div className="summary-section-head">
            <h2 className="summary-section-title" id="progress-overview-heading">
              Progress overview
            </h2>
            <p className="summary-section-note">
              First-attempt accuracy stays fixed; latest-attempt accuracy uses your most recent score per scenario.
            </p>
          </div>
          <div className="summary-grid">
            <MetricCard
              title="First-attempt accuracy"
              value={overallFirstAccuracy === null ? "—" : `${overallFirstAccuracy}%`}
              description={`Across ${attemptedSkillScenarios.length} attempted scenarios`}
              breakdown={skillExperiences.map((activity) => ({
                label: activity.label,
                value: activity.accuracy === null ? "No attempts" : `${activity.accuracy}%`,
              }))}
            />
            <MetricCard
              title="Latest-attempt accuracy"
              value={overallLatestAccuracy === null ? "—" : `${overallLatestAccuracy}%`}
              description="Most recent score per scenario"
              breakdown={skillExperiences.map((activity) => ({
                label: activity.label,
                value: activity.latestAccuracy === null ? "No attempts" : `${activity.latestAccuracy}%`,
              }))}
            />
            <MetricCard
              title="Scenarios meeting target"
              value={`${scenariosMeetingTarget} / ${attemptedSkillScenarios.length}`}
              description="At least 80% on the first attempt"
              breakdown={skillExperiences.map((activity) => ({
                label: activity.label,
                value: `${activity.scenariosMeetingTarget} / ${activity.attemptedScenarios} scenarios`,
              }))}
            />
            <MetricCard
              title="Experiences practiced"
              value={`${practicedSkills} / ${skillExperiences.length}`}
              description="With at least one attempt"
              breakdown={skillExperiences.map((activity) => ({
                label: activity.label,
                value: `${activity.attemptedScenarios} scenarios · ${activity.attempts} attempts`,
              }))}
            />
          </div>
        </section>

        {/* ===== Tabs ===== */}
        <div className="summary-section-head progress-section-head">
          <h2 className="summary-section-title">Activity breakdown</h2>
          <p className="summary-section-note">Hover a bar to see how it was worked out.</p>
        </div>
        <div className="progress-tabs" role="tablist" aria-label="Progress area">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "skills"}
            className={activeTab === "skills" ? "progress-tab active" : "progress-tab"}
            onClick={() => setActiveTab("skills")}
          >
            Skill Development
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "construction"}
            className={activeTab === "construction" ? "progress-tab active" : "progress-tab"}
            onClick={() => setActiveTab("construction")}
          >
            Class Diagram Construction
          </button>
        </div>

        {/* ===== Skills table ===== */}
        {activeTab === "skills" && (
          <section className="progress-table-wrapper">
            <table className="progress-table skill-progress-table">
              <thead>
                <tr>
                  <th>Experience</th>
                  <th>First attempt</th>
                  <th>Latest attempt</th>
                  <th>Consistency</th>
                  <th>Attempts</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {skillExperiences.map((item) => (
                  <tr key={item.key}>
                    <td>{item.label}</td>
                    <td>
                      <AccuracyBar
                        value={item.accuracy}
                        targetValue={item.accuracyValue}
                        breakdown={{ scenarios: item.accuracyBreakdown }}
                      />
                    </td>
                    <td className="cell-center">
                      <AccuracyBar
                        value={item.latestAccuracy}
                        targetValue={item.latestAccuracyValue}
                        breakdown={{ scenarios: item.latestAccuracyBreakdown }}
                        attemptLabel="latest-attempt"
                        accuracyKey="latestAttemptAccuracyValue"
                      />
                    </td>
                    <td className="cell-center">
                      <ConsistencyBar
                        value={item.consistency}
                        met={item.scenariosMeetingTarget}
                        total={item.attemptedScenarios}
                        scenarios={item.accuracyBreakdown}
                      />
                    </td>
                    <td className="cell-center">{item.attempts}</td>
                    <td><SkillMetricStatus activity={item} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* ===== Construction scenarios ===== */}
        {activeTab === "construction" && (
          <section className="progress-table-wrapper">
            <table className="progress-table construction-progress-table">
              <thead>
                <tr>
                  <th>Scenario</th>
                  <th>First attempt</th>
                  <th>Latest attempt</th>
                  <th>80% target</th>
                  <th>Attempts</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {constructionScenarios.map((item) => (
                  <tr key={item.scenarioKey}>
                    <td className="construction-scenario-cell">
                      <span className="construction-scenario-name">
                        {getScenarioLabel(item.activityKey, item.scenarioKey)}
                      </span>
                      <details className="construction-score-details">
                        <summary>Score breakdown</summary>
                        <ul>
                          {item.scoreHistory.map((score) => (
                            <li key={score.attemptNumber}>
                              <span>Attempt {score.attemptNumber}</span>
                              <strong>
                                {score.correctElements}/{score.requiredElements}
                              </strong>
                            </li>
                          ))}
                        </ul>
                      </details>
                    </td>
                    <td>
                      <AccuracyBar
                        value={item.accuracy}
                        targetValue={item.accuracyValue}
                        breakdown={{ scenarios: [item] }}
                        includeScoreDetails
                      />
                    </td>
                    <td>
                      <AccuracyBar
                        value={item.latestAttemptAccuracy}
                        targetValue={item.latestAttemptAccuracyValue}
                        breakdown={{ scenarios: [item] }}
                        attemptLabel="latest-attempt"
                        accuracyKey="latestAttemptAccuracyValue"
                        showBreakdown={false}
                      />
                    </td>
                    <td>
                      {item.accuracy === null
                        ? <span className="badge badge--muted">No first score</span>
                        : item.meetsTarget
                          ? <span className="badge badge--pass">Met</span>
                          : <span className="badge badge--warn">Not met</span>}
                    </td>
                    <td className="cell-center">{item.attempts}</td>
                    <td>
                      {item.completed
                        ? <span className="badge badge--pass">Completed</span>
                        : <span className="badge badge--muted">In progress</span>}
                    </td>
                  </tr>
                ))}
                {constructionScenarios.length === 0 && (
                  <tr><td colSpan="6">No construction scenarios submitted yet.</td></tr>
                )}
              </tbody>
            </table>
          </section>
        )}

        {/* ===== Badges ===== */}
        <BadgesPanel attempts={attempts} />
      </main>
      {showLogoutConfirm && (
        <div
          className="logout-confirm-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowLogoutConfirm(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setShowLogoutConfirm(false);
          }}
        >
          <section className="logout-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title">
            <h2 id="logout-confirm-title">Log out?</h2>
            <p>Are you sure you want to log out of ClassCraft?</p>
            {logoutError && <p className="logout-confirm-error" role="alert">{logoutError}</p>}
            <div className="logout-confirm-actions">
              <button type="button" className="logout-cancel-button" onClick={() => setShowLogoutConfirm(false)}>Cancel</button>
              <button type="button" className="logout-confirm-button" onClick={confirmLogout}>Log out</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
