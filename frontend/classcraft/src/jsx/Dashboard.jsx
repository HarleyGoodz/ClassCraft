import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { useLogoutConfirm } from "../components/LogoutConfirm";
import { storedUsername } from "../utils/storedSession";
import {
  getFirstAttemptMetrics,
  getScenarioLabel,
  getScenarioMetrics,
  CONSTRUCTION_SCENARIO_COUNT,
  getCachedLearningAttempts,
  hasCachedLearningAttempts,
  LEARNING_ACTIVITIES,
  loadLearningAttempts,
  SKILL_EXPERIENCE_SOURCES,
  skillDashboardAttempts,
  TARGET_FIRST_ATTEMPT_ACCURACY,
} from "../utils/learningAttempts";
import { GUIDED_GOAL, guidedRuns, guidedStreakOf } from "../questionBank/formationGuided.js";
import BadgesPanel from "../components/badges/BadgesPanel";
import "../css/dashboard_css.css";

// --- HELPER COMPONENTS ---
// A number whose working-out opens on hover, and also on a click, tap, Enter or Space (touch
// screens have no hover). It closes on a second press, a press elsewhere or Esc.
function useDetails() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const away = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const esc = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const toggle = () => setOpen((value) => !value);
  return {
    open,
    props: {
      ref,
      role: "button",
      tabIndex: 0,
      "aria-expanded": open,
      onClick: toggle,
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(); }
      },
    },
  };
}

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
  const details = useDetails();
  const pct = value ?? 0;
  const status = value === null ? "empty" : targetValue >= TARGET_FIRST_ATTEMPT_ACCURACY ? "pass" : "needs-improvement";
  return (
    <div
      className={`accuracy-breakdown${showBreakdown ? "" : " accuracy-breakdown--static"}${details.open ? " is-open" : ""}`}
      {...(showBreakdown ? details.props : {})}
      aria-label={`Overall ${attemptLabel} accuracy: ${value === null ? "not available" : `${value}%`}${showBreakdown ? ". Press for how it is worked out." : ""}`}
      aria-describedby={showBreakdown ? breakdownId : undefined}
    >
      <div className="meter-row">
        <div className={`accuracy-bar accuracy-bar--${status}`}>
          <div className="accuracy-bar-fill" style={{ width: `${pct}%` }} />
        </div>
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

// lead: the one measure the overview starts with (a little larger).
function MetricCard({ title, value, description, breakdown, lead = false }) {
  const tooltipId = useId();
  const details = useDetails();
  return (
    <article className={`summary-card summary-card--breakdown${lead ? " summary-card--lead" : ""}`}>
      <p className="summary-label">{title}</p>
      <div
        className={`summary-card-value-wrap${details.open ? " is-open" : ""}`}
        {...details.props}
        aria-label={`${title}: ${value}. Press for details.`}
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
  const details = useDetails();
  const isEmpty = value === null;
  return (
    <div
      className={`consistency-metric consistency-metric--interactive${details.open ? " is-open" : ""}`}
      {...details.props}
      aria-label={`Consistency: ${isEmpty ? "not available" : `${value}%`}. Press for details.`}
      aria-describedby={tooltipId}
    >
      <div className="meter-row">
        <div className={`consistency-bar${isEmpty ? " consistency-bar--empty" : ""}`}>
          <div className="consistency-bar-fill" style={{ width: `${value ?? 0}%` }} />
        </div>
        <span className="consistency-bar-label">{isEmpty ? "—" : `${value}%`}</span>
      </div>
      <div className="consistency-breakdown-panel" id={tooltipId}>
        <strong>Consistency</strong>
        {isEmpty ? (
          <p>Attempt scenarios to see how many meet the 80% target on the first try.</p>
        ) : (
          <>
            <p>{met} of {total} scenarios met the 80% target on the first try.</p>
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

// Status rewards improvement: it reads the latest score per scenario, and consistency (scenarios
// right on the first try) decides between On track and Improving. First-attempt accuracy stays
// in its own column as history.
//   latest < 80%                     -> Needs practice
//   latest >= 80%, consistency >= 80% -> On track
//   latest >= 80%, consistency < 80%  -> Improving (retries got there, first tries not yet)
function skillStatus(activity) {
  if (!activity.attemptedScenarios) return "none";
  if (activity.latestAccuracyValue < TARGET_FIRST_ATTEMPT_ACCURACY) return "practice";
  return activity.consistency >= TARGET_FIRST_ATTEMPT_ACCURACY ? "on-track" : "improving";
}

// Practice with Pip: done once GUIDED_GOAL questions in a row were all right (that opens Challenge mode).
function PipStatus({ pip }) {
  if (pip.unlocked) return <span className="badge badge--pass" title="Challenge mode is unlocked">Complete</span>;
  if (!pip.tries) return <span className="badge badge--muted">Not started</span>;
  return <span className="badge badge--info" title={`${pip.progress} of ${GUIDED_GOAL} questions in a row all right`}>In progress · {pip.progress}/{GUIDED_GOAL}</span>;
}

function SkillMetricStatus({ activity }) {
  const status = skillStatus(activity);
  if (status === "none") return <span className="badge badge--muted">No attempts</span>;
  if (status === "practice") return <span className="badge badge--warn" title={`Latest scores average ${activity.latestAccuracy}%, under ${TARGET_FIRST_ATTEMPT_ACCURACY}%`}>Needs practice</span>;
  if (status === "improving") return <span className="badge badge--info" title={`Latest scores meet ${TARGET_FIRST_ATTEMPT_ACCURACY}%; ${activity.consistency}% of scenarios right on the first try`}>Improving</span>;
  return <span className="badge badge--pass">On track</span>;
}

// The one thing to do next, from the learner's own results: finish Pip practice first (it opens
// Challenge mode), then any experience that isn't On track yet (skillStatus).
function nextStep(skills) {
  const pipLeft = skills.find((s) => !s.pip.unlocked);
  if (pipLeft) {
    return {
      title: pipLeft.label,
      meta: pipLeft.pip.tries ? `${pipLeft.pip.progress} of ${GUIDED_GOAL} in a row with Pip` : "Start with Pip",
      progress: [pipLeft.pip.progress, GUIDED_GOAL],
      to: `/skill-development/${pipLeft.key}`,
      action: "Practice with Pip",
    };
  }
  const below = skills.find((s) => skillStatus(s) !== "on-track");
  if (below) {
    const status = skillStatus(below);
    return {
      title: `${below.label} Challenge`,
      meta: status === "none"
        ? "Not tried yet"
        : status === "practice"
          ? `Latest ${below.latestAccuracy}% · aim for ${TARGET_FIRST_ATTEMPT_ACCURACY}%`
          : `${below.consistency}% right first try · aim for ${TARGET_FIRST_ATTEMPT_ACCURACY}%`,
      to: `/skill-development/${below.key}/challenge`,
      action: "Open Challenge",
    };
  }
  return {
    title: "Class Diagram Construction",
    meta: "Everything else is on track",
    to: "/class-diagram-construction",
    action: "Open scenarios",
  };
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

// Stand-in blocks while the first load is pending, so no zeros show as if they were results.
function DashboardSkeleton() {
  return (
    <div className="dash-skeleton" aria-busy="true" aria-label="Loading your progress">
      <div className="dash-skeleton-cards">
        <span /><span /><span /><span />
      </div>
      <span className="dash-skeleton-table" />
      <span className="dash-skeleton-badges" />
    </div>
  );
}

function ErrorBanner({ error, onRetry, onSignInAgain }) {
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
      {error.needsSignIn ? (
        <button type="button" className="progress-alert-action" onClick={onSignInAgain}>
          Sign in again
        </button>
      ) : (
        <button type="button" className="progress-alert-action" onClick={onRetry}>
          Try again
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
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState("skills");
  const [handleLogout, logoutDialog] = useLogoutConfirm();

  // ready: the attempts shown are real (saved on this device, even an empty list, or from the
  // server). Until then the page shows stand-in blocks, and after a failed first load only the
  // error with Try again, never zeros that look like lost progress.
  // Try again bumps reloadKey, which runs the load below once more.
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    async function loadUser() {
      const { data: { session }, error: authError } = await supabase.auth.getSession();
      const user = session?.user;

      if (authError || !user) {
        navigate("/", { replace: true });
        return;
      }

      const hasCache = hasCachedLearningAttempts(user.id);
      try {
        setUsername(user.user_metadata?.username || "User");
        if (hasCache) {
          setAttempts(getCachedLearningAttempts(user.id));
          setReady(true);
        }
        setAttempts(await loadLearningAttempts());
        setReady(true);
      } catch (err) {
        const message = err?.message ?? "";
        setError(
          SESSION_ERROR_PATTERN.test(message)
            ? {
                title: "Your session has expired",
                message: "Sign in again to see your latest scores.",
                needsSignIn: true,
              }
            : hasCache
              ? {
                  title: "Couldn't refresh your progress",
                  message: "This is what was last saved on this device.",
                }
              : {
                  title: "Couldn't load your progress",
                  message: "Your progress is safe. Check your connection and try again.",
                }
        );
      }
    }

    loadUser();
  }, [navigate, reloadKey]);

  async function handleSignInAgain() {
    // The session is already invalid, so a failed signOut shouldn't block the redirect.
    await supabase.auth.signOut().catch(() => {});
    navigate("/", { replace: true });
  }

  // Each experience counts its practice with Pip, its Challenge mode and older practice tries.
  const skillAttempts = skillDashboardAttempts(attempts);
  const skillExperiences = LEARNING_ACTIVITIES.slice(0, 3).map((activity) => {
    const scenarios = getScenarioMetrics(skillAttempts, activity.key);
    const source = SKILL_EXPERIENCE_SOURCES.find((s) => s.key === activity.key);
    const pipRuns = guidedRuns(attempts, source.pip);
    const pip = { ...guidedStreakOf(pipRuns), tries: pipRuns.length };
    return {
      ...activity,
      pip,
      ...getFirstAttemptMetrics(skillAttempts, activity.key),
      accuracyBreakdown: scenarios.filter((scenario) => scenario.accuracy !== null),
      latestAccuracyBreakdown: scenarios.filter(
        (scenario) => scenario.latestAttemptAccuracyValue !== null
      ),
    };
  });
  const skillActivityKeys = new Set(skillExperiences.map((activity) => activity.key));
  const skillScenarios = getScenarioMetrics(skillAttempts).filter(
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
  const masteredSkillScenarios = latestSkillScenarios.filter((scenario) => scenario.currentlyMeetsTarget).length;
  const overallConsistency = attemptedSkillScenarios.length
    ? Math.round((scenariosMeetingTarget / attemptedSkillScenarios.length) * 100)
    : null;
  const constructionScenarios = getScenarioMetrics(attempts, "class-diagram-construction");
  const constructionDone = constructionScenarios.filter((scenario) => scenario.completed).length;

  return (
    <div className="app-shell">
      {/* ===== Top navigation ===== */}
      <TopNav username={username} onLogout={handleLogout} />

      {/* ===== Main content ===== */}
      <main className="my-progress">
        <header className="my-progress-header">
          <div className="my-progress-greeting">
            <h1>Hello, {username}!</h1>
            <p>Here's how you're doing in Skill Development and Class Diagram Construction.</p>
          </div>
          {/* The line is always there so the page doesn't shift when the results arrive. */}
          <div className="next-step" aria-live="polite">
            {ready && (() => {
              const step = nextStep(skillExperiences);
              return (
                <>
                  <span className="next-step-body">
                    <span className="next-step-label">Next</span>
                    <span className="next-step-title">{step.title}</span>
                    <span className="next-step-meta">
                      {step.progress && (
                        <span className="next-step-pips" aria-hidden="true">
                          {Array.from({ length: step.progress[1] }, (_, i) => (
                            <i key={i} className={i < step.progress[0] ? "is-on" : ""} />
                          ))}
                        </span>
                      )}
                      {step.meta}
                    </span>
                  </span>
                  <Link className="next-step-button" to={step.to} onClick={() => window.scrollTo(0, 0)}>{step.action}</Link>
                </>
              );
            })()}
          </div>
        </header>

        {error && <ErrorBanner error={error} onRetry={() => { setError(null); setReloadKey((key) => key + 1); }} onSignInAgain={handleSignInAgain} />}

        {!ready ? (!error && <DashboardSkeleton />) : (<>
        {/* ===== Overview cards ===== */}
        <section className="summary-section" aria-labelledby="progress-overview-heading">
          <div className="summary-section-head">
            <h2 className="summary-section-title" id="progress-overview-heading">
              Progress overview
            </h2>
          </div>
          <div className="summary-grid">
            <MetricCard
              lead
              title="Scenarios mastered"
              value={`${masteredSkillScenarios} / ${latestSkillScenarios.length}`}
              description={`${TARGET_FIRST_ATTEMPT_ACCURACY}%+ on the latest try`}
              breakdown={skillExperiences.map((activity) => ({
                label: activity.label,
                value: `${activity.latestAccuracyBreakdown.filter((s) => s.currentlyMeetsTarget).length} / ${activity.latestAccuracyBreakdown.length} scenarios`,
              }))}
            />
            <MetricCard
              title="Accuracy"
              value={overallFirstAccuracy === null ? "—" : `${overallFirstAccuracy}%`}
              description={overallLatestAccuracy === null ? "First tries" : `First tries · latest ${overallLatestAccuracy}%`}
              breakdown={skillExperiences.map((activity) => ({
                label: activity.label,
                value: activity.accuracy === null ? "No attempts" : `first ${activity.accuracy}% · latest ${activity.latestAccuracy}%`,
              }))}
            />
            <MetricCard
              title="Consistency"
              value={overallConsistency === null ? "—" : `${overallConsistency}%`}
              description={`${scenariosMeetingTarget} of ${attemptedSkillScenarios.length} right on the first try`}
              breakdown={skillExperiences.map((activity) => ({
                label: activity.label,
                value: `${activity.scenariosMeetingTarget} / ${activity.attemptedScenarios} scenarios`,
              }))}
            />
            <MetricCard
              title="Class Diagram Construction"
              value={`${constructionDone} / ${CONSTRUCTION_SCENARIO_COUNT}`}
              description="Scenarios completed"
              breakdown={constructionScenarios.map((scenario) => ({
                label: getScenarioLabel(scenario.activityKey, scenario.scenarioKey),
                value: scenario.completed ? "completed" : `latest ${scenario.latestAttemptAccuracy}%`,
              }))}
            />
          </div>
        </section>

        {/* ===== Tabs ===== */}
        <div className="summary-section-head progress-section-head">
          <h2 className="summary-section-title">Activity breakdown</h2>
        </div>
        {/* Tabs: arrow keys move between them; only the chosen one is in the Tab order. */}
        <div
          className="progress-tabs"
          role="tablist"
          aria-label="Progress area"
          onKeyDown={(event) => {
            const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
            if (!keys.includes(event.key)) return;
            event.preventDefault();
            const next = event.key === "Home" ? "skills" : event.key === "End" ? "construction" : activeTab === "skills" ? "construction" : "skills";
            setActiveTab(next);
            document.getElementById(`progress-tab-${next}`)?.focus();
          }}
        >
          {[["skills", "Skill Development"], ["construction", "Class Diagram Construction"]].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`progress-tab-${key}`}
              aria-selected={activeTab === key}
              aria-controls={`progress-panel-${key}`}
              tabIndex={activeTab === key ? 0 : -1}
              className={activeTab === key ? "progress-tab active" : "progress-tab"}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ===== Skills table ===== */}
        {activeTab === "skills" && (
          <section className="progress-table-wrapper" role="tabpanel" id="progress-panel-skills" aria-labelledby="progress-tab-skills">
            <table className="progress-table skill-progress-table">
              <thead>
                <tr>
                  <th>Experience</th>
                  <th>Practice with Pip</th>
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
                    <td data-label="Experience">
                      <Link className="experience-link" to={`/skill-development/${item.key}`}>{item.label}</Link>
                    </td>
                    <td data-label="Practice with Pip" className="cell-center"><PipStatus pip={item.pip} /></td>
                    <td data-label="First attempt">
                      <AccuracyBar
                        value={item.accuracy}
                        targetValue={item.accuracyValue}
                        breakdown={{ scenarios: item.accuracyBreakdown }}
                      />
                    </td>
                    <td data-label="Latest attempt" className="cell-center">
                      <AccuracyBar
                        value={item.latestAccuracy}
                        targetValue={item.latestAccuracyValue}
                        breakdown={{ scenarios: item.latestAccuracyBreakdown }}
                        attemptLabel="latest-attempt"
                        accuracyKey="latestAttemptAccuracyValue"
                      />
                    </td>
                    <td data-label="Consistency" className="cell-center">
                      <ConsistencyBar
                        value={item.consistency}
                        met={item.scenariosMeetingTarget}
                        total={item.attemptedScenarios}
                        scenarios={item.accuracyBreakdown}
                      />
                    </td>
                    <td data-label="Attempts" className="cell-center">{item.attempts}</td>
                    <td data-label="Status"><SkillMetricStatus activity={item} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* ===== Construction scenarios ===== */}
        {activeTab === "construction" && (
          <section className="progress-table-wrapper" role="tabpanel" id="progress-panel-construction" aria-labelledby="progress-tab-construction">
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
                    <td data-label="Scenario" className="construction-scenario-cell">
                      <Link
                        className="construction-scenario-name experience-link"
                        to="/class-diagram-construction/scenario"
                        state={{ scenarioIds: [item.scenarioKey] }}
                        title="Open this scenario"
                      >
                        {getScenarioLabel(item.activityKey, item.scenarioKey)}
                      </Link>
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
                    <td data-label="First attempt">
                      <AccuracyBar
                        value={item.accuracy}
                        targetValue={item.accuracyValue}
                        breakdown={{ scenarios: [item] }}
                        includeScoreDetails
                      />
                    </td>
                    <td data-label="Latest attempt">
                      <AccuracyBar
                        value={item.latestAttemptAccuracy}
                        targetValue={item.latestAttemptAccuracyValue}
                        breakdown={{ scenarios: [item] }}
                        attemptLabel="latest-attempt"
                        accuracyKey="latestAttemptAccuracyValue"
                        showBreakdown={false}
                      />
                    </td>
                    <td data-label="80% target">
                      {item.accuracy === null
                        ? <span className="badge badge--muted">No first score</span>
                        : item.meetsTarget
                          ? <span className="badge badge--pass">Met</span>
                          : <span className="badge badge--warn">Not met</span>}
                    </td>
                    <td data-label="Attempts" className="cell-center">{item.attempts}</td>
                    <td data-label="Status">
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
        </>)}
      </main>
      {logoutDialog}
    </div>
  );
}
