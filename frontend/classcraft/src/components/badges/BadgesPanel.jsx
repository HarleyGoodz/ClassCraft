/*
 * BadgesPanel.jsx: the Badges section on the Dashboard.
 * Purpose: shows learners what they've earned lately and what's closest to unlock, without
 * listing every badge all the time.
 * What it does: by default shows the overall count, the most recently earned badges and the
 * locked badges with the most progress ("Next up"). "View all badges" opens the full
 * collection, one group at a time behind tabs. A badge gets a NEW tag only on the first visit
 * after it's earned; opening the Dashboard marks it as seen, so the tag is gone next time.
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
  getSeenBadges,
  PROGRESS_CHANGED_EVENT,
  saveSeenBadges,
} from "../../utils/badges";
import { supabase } from "../../utils/supabase";
import "../../css/badges.css";

const RECENT_COUNT = 4;
const NEXT_UP_COUNT = 4;

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
}

function progressRatio(badge) {
  return badge.progress ? badge.progress[0] / badge.progress[1] : 0;
}

/** Small row item used in the collapsed view. */
function BadgeChip({ badge, earnedAt, isNew }) {
  return (
    <li
      className={`badge-chip${badge.earned ? " badge-chip--earned" : " badge-chip--locked"}${isNew ? " badge-chip--new" : ""}`}
      tabIndex={0}
      title={badge.description}
      aria-label={`${badge.name}, ${badge.earned ? "earned" : "locked"}. ${badge.description}`}
    >
      <BadgeMedal badge={badge} locked={!badge.earned} size={44} />
      <div className="badge-chip-body">
        <p className="badge-chip-name">
          {badge.name}
          {isNew && <span className="badge-new-tag" aria-hidden="true">NEW</span>}
        </p>
        {badge.earned ? (
          <p className="badge-chip-meta">
            {BADGE_TIERS[badge.tier]?.label}{earnedAt ? ` · ${formatDate(earnedAt)}` : ""}
          </p>
        ) : badge.progress ? (
          <div className="badge-card-progress" aria-hidden="true">
            <span className="badge-card-progress-bar">
              <span style={{ width: `${progressRatio(badge) * 100}%` }} />
            </span>
            <span className="badge-card-progress-text">{badge.progress[0]} / {badge.progress[1]}</span>
          </div>
        ) : (
          <p className="badge-chip-meta">{badge.description}</p>
        )}
      </div>
    </li>
  );
}

export default function BadgesPanel({ attempts }) {
  const [userId, setUserId] = useState(null);
  const [version, setVersion] = useState(0);
  // Badge ids already seen before this visit; anything earned and not in here is NEW.
  const [seenBefore, setSeenBefore] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [activeGroup, setActiveGroup] = useState(BADGE_GROUPS[0]?.key);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const uid = data.session?.user?.id ?? null;
      setUserId(uid);
      // First time on the new system: treat everything already earned as seen.
      setSeenBefore(new Set(getSeenBadges(uid) ?? Object.keys(getAwardedBadges(uid))));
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
  const earned = statuses.filter((badge) => badge.earned);
  const earnedKey = earned.map((badge) => badge.id).join(",");
  const pct = statuses.length ? Math.round((earned.length / statuses.length) * 100) : 0;
  const isNew = (badge) => Boolean(badge.earned && seenBefore && !seenBefore.has(badge.id));

  // Once shown, earned badges count as seen, so NEW disappears on the next visit.
  useEffect(() => {
    if (!userId || !seenBefore) return;
    saveSeenBadges(userId, [...new Set([...seenBefore, ...earnedKey.split(",").filter(Boolean)])]);
  }, [userId, seenBefore, earnedKey]);

  const recent = [...earned]
    .sort((a, b) => (awarded[b.id] ? Date.parse(awarded[b.id]) : 0) - (awarded[a.id] ? Date.parse(awarded[a.id]) : 0))
    .slice(0, RECENT_COUNT);
  const nextUp = statuses
    .filter((badge) => !badge.earned)
    .sort((a, b) => progressRatio(b) - progressRatio(a))
    .slice(0, NEXT_UP_COUNT);
  const newCount = earned.filter(isNew).length;

  return (
    <section className="summary-section badges-section" aria-labelledby="badges-heading">
      <div className="summary-section-head">
        <h2 className="summary-section-title" id="badges-heading">Badges</h2>
        <p className="summary-section-note">
          {newCount > 0 ? `${newCount} new since your last visit` : "Earn badges by learning, practicing and taking on challenges."}
        </p>
      </div>

      <div className="badges-panel">
        <div className="badges-head">
          <div
            className="badges-total"
            role="progressbar"
            aria-label="Badges earned"
            aria-valuemin={0}
            aria-valuemax={statuses.length}
            aria-valuenow={earned.length}
          >
            <span className="badges-total-count">{earned.length} / {statuses.length} earned</span>
            <span className="badges-total-bar"><span style={{ width: `${pct}%` }} /></span>
          </div>
          <button
            type="button"
            className="badges-toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded((open) => !open)}
          >
            {expanded ? "Show summary" : "View all badges"}
          </button>
        </div>

        {!expanded ? (
          <div className="badges-summary">
            <div className="badges-col">
              <h3 className="badges-group-title">Recently earned</h3>
              {recent.length ? (
                <ul className="badges-chip-list">
                  {recent.map((badge) => (
                    <BadgeChip key={badge.id} badge={badge} earnedAt={awarded[badge.id]} isNew={isNew(badge)} />
                  ))}
                </ul>
              ) : (
                <p className="badges-empty">No badges yet. Open a Learn the Basics topic to earn your first one.</p>
              )}
            </div>
            <div className="badges-col">
              <h3 className="badges-group-title">Next up</h3>
              {nextUp.length ? (
                <ul className="badges-chip-list">
                  {nextUp.map((badge) => <BadgeChip key={badge.id} badge={badge} />)}
                </ul>
              ) : (
                <p className="badges-empty">Every badge earned. Nice work!</p>
              )}
            </div>
          </div>
        ) : (
          <div className="badges-all">
            <div className="badges-group-tabs" role="tablist" aria-label="Badge groups">
              {BADGE_GROUPS.map((group) => {
                const inGroup = statuses.filter((badge) => badge.group === group.key);
                const done = inGroup.filter((badge) => badge.earned).length;
                return (
                  <button
                    key={group.key}
                    type="button"
                    role="tab"
                    aria-selected={activeGroup === group.key}
                    className={`badges-group-tab${activeGroup === group.key ? " is-active" : ""}`}
                    onClick={() => setActiveGroup(group.key)}
                  >
                    {group.label} <span className="badges-group-tab-count">{done}/{inGroup.length}</span>
                  </button>
                );
              })}
            </div>
            <ul className="badges-grid" role="tabpanel">
              {statuses.filter((badge) => badge.group === activeGroup).map((badge, index) => {
                const earnedAt = awarded[badge.id];
                const fresh = isNew(badge);
                return (
                  <li
                    key={badge.id}
                    className={`badge-card${badge.earned ? " badge-card--earned" : " badge-card--locked"}${fresh ? " badge-card--new" : ""}`}
                    style={{ animationDelay: `${index * 40}ms` }}
                    tabIndex={0}
                    aria-label={`${badge.name}, ${badge.earned ? "earned" : "locked"}. ${badge.description}`}
                  >
                    {fresh && <span className="badge-card-new" aria-hidden="true">NEW</span>}
                    <div className="badge-card-medal">
                      <BadgeMedal badge={badge} locked={!badge.earned} size={64} />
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
                          <span style={{ width: `${progressRatio(badge) * 100}%` }} />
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
        )}
      </div>
    </section>
  );
}
