/*
 * BadgesPanel.jsx: the Badges section on the Dashboard.
 * Purpose: shows learners every badge they've earned and what's left to earn.
 * What it does: lists all badges grouped by Learning, Practice and Mastery. Earned badges
 * are in full colour with the date earned (and a NEW tag for a day). Locked badges are greyed
 * out with a padlock, what to do, and a progress bar where there's a count to reach.
 */
import { useEffect, useState } from "react";
import BadgeMedal from "./BadgeMedal";
import {
  BADGE_GROUPS,
  BADGE_TIERS,
  getAwardedBadges,
  getBadgeStatuses,
  getCompletedLessons,
  getOpenedLessons,
  PROGRESS_CHANGED_EVENT,
} from "../../utils/badges";
import { supabase } from "../../utils/supabase";
import "../../css/badges.css";

const NEW_FOR_MS = 24 * 60 * 60 * 1000;

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
}

export default function BadgesPanel({ attempts }) {
  const [userId, setUserId] = useState(null);
  const [version, setVersion] = useState(0);
  // "NEW" tags compare against the time the Dashboard was opened.
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) setUserId(data.session?.user?.id ?? null);
    });
    // The watcher saves award dates on this event; re-read them a moment later.
    let timer;
    const bump = () => { clearTimeout(timer); timer = setTimeout(() => setVersion((v) => v + 1), 50); };
    window.addEventListener(PROGRESS_CHANGED_EVENT, bump);
    return () => { alive = false; clearTimeout(timer); window.removeEventListener(PROGRESS_CHANGED_EVENT, bump); };
  }, []);

  const statuses = getBadgeStatuses(attempts, getOpenedLessons(userId), getCompletedLessons(userId));
  // `version` is read so a progress event re-renders with fresh award dates.
  const awarded = version >= 0 ? getAwardedBadges(userId) : {};
  const earnedCount = statuses.filter((badge) => badge.earned).length;
  const pct = Math.round((earnedCount / statuses.length) * 100);
  let index = 0;

  return (
    <section className="badges-panel" aria-labelledby="badges-heading">
      <div className="badges-head">
        <h2 className="badges-title" id="badges-heading">Badges</h2>
        <div
          className="badges-total"
          role="progressbar"
          aria-label="Badges earned"
          aria-valuemin={0}
          aria-valuemax={statuses.length}
          aria-valuenow={earnedCount}
        >
          <span className="badges-total-count">{earnedCount} / {statuses.length}</span>
          <span className="badges-total-bar"><span style={{ width: `${pct}%` }} /></span>
        </div>
      </div>

      {BADGE_GROUPS.map((group) => (
        <div key={group.key} className="badges-group">
          <h3 className="badges-group-title">{group.label}</h3>
          <ul className="badges-grid">
            {statuses.filter((badge) => badge.group === group.key).map((badge) => {
              const earnedAt = awarded[badge.id];
              const isNew = badge.earned && earnedAt && now - new Date(earnedAt).getTime() < NEW_FOR_MS;
              const delay = `${index++ * 45}ms`;
              return (
                <li
                  key={badge.id}
                  className={`badge-card${badge.earned ? " badge-card--earned" : " badge-card--locked"}${isNew ? " badge-card--new" : ""}`}
                  style={{ animationDelay: delay }}
                  tabIndex={0}
                  aria-label={`${badge.name}, ${badge.earned ? "earned" : "locked"}. ${badge.description}`}
                >
                  {isNew && <span className="badge-card-new" aria-hidden="true">NEW</span>}
                  <div className="badge-card-medal">
                    <BadgeMedal badge={badge} locked={!badge.earned} size={72} />
                  </div>
                  <p className="badge-card-name">{badge.name}</p>
                  <p className="badge-card-desc">{badge.description}</p>
                  {badge.earned ? (
                    <p className="badge-card-meta">
                      {BADGE_TIERS[badge.tier]?.label}{earnedAt ? ` · ${formatDate(earnedAt)}` : ""}
                    </p>
                  ) : badge.progress ? (
                    <div className="badge-card-progress" aria-hidden="true">
                      <span className="badge-card-progress-bar">
                        <span style={{ width: `${(badge.progress[0] / badge.progress[1]) * 100}%` }} />
                      </span>
                      <span className="badge-card-progress-text">{badge.progress[0]} / {badge.progress[1]}</span>
                    </div>
                  ) : (
                    <p className="badge-card-meta">Locked</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
