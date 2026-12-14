/*
 * BadgeWatcher.jsx: notices newly earned badges and celebrates them.
 * Purpose: badges should pop the moment they're earned, on whatever page that happens.
 * What it does: mounted once in App. It re-checks badges whenever saved progress changes
 * (learningAttempts.js fires PROGRESS_CHANGED_EVENT) or a lesson is opened. Each badge that's
 * newly earned is remembered as awarded and queued for an unlock celebration: the medal drops
 * in spinning with light rays, sparkles, confetti and a fanfare. It waits for the
 * "You got it right!" pop and any Pip tour to finish first, so they never overlap.
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import BadgeMedal from "./BadgeMedal";
import {
  BADGE_TIERS,
  BADGES_BY_ID,
  getAwardedBadges,
  getBadgeStatuses,
  getCompletedLessons,
  getOpenedLessons,
  markLessonOpened,
  PROGRESS_CHANGED_EVENT,
  saveAwardedBadges,
} from "../../utils/badges";
import { getCachedLearningAttempts } from "../../utils/learningAttempts";
import { launchConfetti } from "../../utils/confetti";
import { playBadgeFanfare } from "../../utils/practiceSounds";
import { supabase } from "../../utils/supabase";
import "../../css/badges.css";

const LESSON_PATH = /^\/learn-basics\/([^/]+)\/?$/;
// Other overlays that should finish before a badge celebration starts.
const BUSY_SELECTOR = ".party-pop, .pip-layer";

function isReduced() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function BadgeWatcher() {
  const { pathname } = useLocation();
  const [userId, setUserId] = useState(null);
  const [queue, setQueue] = useState([]);
  const [showing, setShowing] = useState(null);

  // Follow the signed-in account.
  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) setUserId(data.session?.user?.id ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  // Re-check badges when the account changes, progress changes, or a lesson is opened.
  useEffect(() => {
    if (!userId) return undefined;

    function check() {
      const statuses = getBadgeStatuses(
        getCachedLearningAttempts(userId),
        getOpenedLessons(userId),
        getCompletedLessons(userId),
      );
      const awarded = getAwardedBadges(userId);
      const fresh = statuses.filter((badge) => badge.earned && !awarded[badge.id]);
      if (!fresh.length) return;
      const now = new Date().toISOString();
      fresh.forEach((badge) => { awarded[badge.id] = now; });
      saveAwardedBadges(userId, awarded);
      setQueue((current) => [...current, ...fresh.map((badge) => badge.id)]);
    }

    function onProgress(event) {
      if (!event.detail?.userId || event.detail.userId === userId) check();
    }

    const lesson = pathname.match(LESSON_PATH)?.[1];
    if (lesson) markLessonOpened(userId, lesson);
    check();

    window.addEventListener(PROGRESS_CHANGED_EVENT, onProgress);
    return () => window.removeEventListener(PROGRESS_CHANGED_EVENT, onProgress);
  }, [userId, pathname]);

  // Signing out drops anything still waiting to be shown.
  useEffect(() => {
    if (userId) return undefined;
    const timer = setTimeout(() => { setQueue([]); setShowing(null); }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  // Show the next queued badge once the screen is free.
  useEffect(() => {
    if (showing || !queue.length) return undefined;
    let timer;
    function tryShow() {
      if (document.querySelector(BUSY_SELECTOR)) {
        timer = setTimeout(tryShow, 400);
        return;
      }
      setShowing(queue[0]);
      setQueue((current) => current.slice(1));
    }
    timer = setTimeout(tryShow, 600);
    return () => clearTimeout(timer);
  }, [queue, showing]);

  if (!showing) return null;
  const badge = BADGES_BY_ID.get(showing);
  if (!badge) return null;

  return (
    <BadgeUnlock
      key={showing}
      badge={badge}
      remaining={queue.length}
      onNext={() => setShowing(null)}
      onSkipAll={() => { setQueue([]); setShowing(null); }}
    />
  );
}

function BadgeUnlock({ badge, remaining, onNext, onSkipAll }) {
  const canvasRef = useRef(null);
  const buttonRef = useRef(null);
  const [closing, setClosing] = useState(false);
  const reduced = isReduced();

  useEffect(() => {
    playBadgeFanfare();
    const stopConfetti = !reduced && canvasRef.current ? launchConfetti(canvasRef.current) : null;
    // Focus the button once the medal has landed so Enter / Space continue.
    const focusTimer = setTimeout(() => buttonRef.current?.focus({ preventScroll: true }), reduced ? 0 : 900);
    return () => { clearTimeout(focusTimer); stopConfetti?.(); };
  }, [reduced]);

  function close(after) {
    if (closing) return;
    if (reduced) { after(); return; }
    setClosing(true);
    setTimeout(after, 280);
  }

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); close(onSkipAll); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tier = BADGE_TIERS[badge.tier]?.label ?? "";
  const title = "BADGE UNLOCKED!";

  return (
    <div
      className={`badge-unlock badge-unlock--${badge.tier}${closing ? " badge-unlock--closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="badge-unlock-name"
      aria-describedby="badge-unlock-desc"
    >
      <div className="badge-unlock-backdrop" onClick={() => close(onNext)} />
      <canvas ref={canvasRef} className="badge-unlock-confetti" aria-hidden="true" />

      <div className="badge-unlock-card">
        <p className="badge-unlock-kicker" aria-hidden="true">
          {[...title].map((ch, i) => (
            <span key={i} style={{ animationDelay: `${0.75 + i * 0.035}s` }}>{ch === " " ? " " : ch}</span>
          ))}
        </p>
        <p className="badge-sr">Badge unlocked!</p>

        <div className="badge-unlock-stage">
          <div className="badge-unlock-rays" aria-hidden="true" />
          <div className="badge-unlock-glow" aria-hidden="true" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={`badge-unlock-spark badge-unlock-spark--${i}`} aria-hidden="true">✦</span>
          ))}
          <div className="badge-unlock-medal">
            <BadgeMedal badge={badge} shine size={150} />
          </div>
        </div>

        <p className="badge-unlock-tier">{tier} badge</p>
        <h2 className="badge-unlock-name" id="badge-unlock-name">{badge.name}</h2>
        <p className="badge-unlock-desc" id="badge-unlock-desc">{badge.description}</p>

        <div className="badge-unlock-actions">
          {remaining > 0 && (
            <button type="button" className="badge-unlock-skip" onClick={() => close(onSkipAll)}>
              Skip all
            </button>
          )}
          <button type="button" className="badge-unlock-btn" ref={buttonRef} onClick={() => close(onNext)}>
            {remaining > 0 ? `Next badge (${remaining} more) ▶` : "Awesome! ★"}
          </button>
        </div>
      </div>
    </div>
  );
}
