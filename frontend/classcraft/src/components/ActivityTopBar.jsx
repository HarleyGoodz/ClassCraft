/*
 * ActivityTopBar.jsx: the bar at the top of every Skill Development activity.
 * Purpose: matches the Learn the Basics bar (LessonTopBar) so both areas feel the same: one
 * clear back button on the left, where you are on the right.
 * What it does: shows a "Skill Development" back button and "Scenario N of M" with a thin
 * progress track. On challenge pages the track is orange, matching Challenge mode.
 * showProgress={false} leaves only the back button; label replaces "Scenario N of M";
 * right replaces the whole right side (e.g. the guided streak meter).
 */
import { Link } from "react-router-dom";

export default function ActivityTopBar({ current, total, label = null, right = null, challenge = false, showProgress = true, backTo = "/skill-development", backLabel = "Skill Development" }) {
  const pct = total ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <nav className={`lesson-topbar activity-topbar${challenge ? " is-challenge" : ""}`} aria-label="Activity navigation">
      <Link to={backTo} className="lesson-topbar-back">
        <span aria-hidden="true">←</span> {backLabel}
      </Link>

      {right}
      {showProgress && !right && <div className="lesson-topbar-steps">
        <span className="lesson-topbar-count">
          {label ?? <>Scenario {current} of {total}</>}
        </span>
        <span
          className="activity-topbar-track"
          role="progressbar"
          aria-label="Scenario progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={current}
        >
          <span style={{ width: `${pct}%` }} />
        </span>
      </div>}
    </nav>
  );
}
