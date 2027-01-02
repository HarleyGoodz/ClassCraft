/*
 * StuckPrompt.jsx: "Finding these tricky?" in Challenge mode.
 * Purpose: when Challenge questions keep coming out wrong, offer the step that fits before the
 * learner keeps failing.
 * What it does: useStuckPrompt(challenge) gives { report, prompt }. The page calls report(points, max)
 * after each checked question. STUCK_AFTER misses in a row open the prompt (a moment later, so
 * the result is seen first), once per visit.
 * Where it sends the learner comes from those misses: if each scored under half, the matching
 * Learn the Basics lesson; otherwise practice with Pip. "I'll keep going" just closes it.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PipAvatar from "../pip/PipAvatar";
import { trapTab } from "../../utils/dialogFocus";

const STUCK_AFTER = 2;
// The result of the last check stays in view for a moment before the prompt opens.
const OPEN_DELAY_MS = 1400;

export function useStuckPrompt(challenge) {
  const misses = useRef([]);
  const shown = useRef(false);
  const [step, setStep] = useState(null);
  const timer = useRef(0);
  const panelRef = useRef(null);
  // What had focus when the prompt opened gets it back when the prompt closes.
  const backRef = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const report = useCallback((points, max) => {
    if (!challenge || shown.current) return;
    const ratio = max ? points / max : 0;
    if (ratio >= 1) { misses.current = []; return; }
    misses.current.push(ratio);
    if (misses.current.length < STUCK_AFTER) return;
    shown.current = true;
    const low = misses.current.every((r) => r < 0.5);
    const next = low
      ? { lead: "A quick look at", place: challenge.lesson.title, tail: "can help.", action: "Review lesson", to: challenge.lesson.path }
      : { lead: "Warm up on", place: challenge.title, tail: "with Pip, then come back.", action: "Practice with Pip", to: challenge.guidedPath };
    timer.current = setTimeout(() => {
      backRef.current = document.activeElement;
      setStep(next);
    }, OPEN_DELAY_MS);
  }, [challenge]);

  const navigate = useNavigate();
  const goRef = useRef(null);
  const close = useCallback(() => setStep(null), []);
  useEffect(() => {
    if (!step) return undefined;
    goRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") close();
      trapTab(event, panelRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      backRef.current?.focus?.();
    };
  }, [step, close]);

  const prompt = step ? (
    <div className="topic-confirm-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section ref={panelRef} className="topic-confirm-dialog stuck-dialog" role="dialog" aria-modal="true" aria-labelledby="stuck-title" aria-describedby="stuck-line">
        <button type="button" className="stuck-close" onClick={close} aria-label="Close">×</button>
        <PipAvatar className="stuck-pip" music={false} onReady={(pip) => pip?.setMood("thinking")} />
        <h2 id="stuck-title">Finding these tricky?</h2>
        {/* The line names the lesson or activity, so the button can stay short. */}
        <p id="stuck-line">{step.lead} <strong>{step.place}</strong> {step.tail}</p>
        {/* Two buttons of the same size, as in the Log out dialog; the way forward in lime. */}
        <div className="stuck-actions">
          <button type="button" className="stuck-stay" onClick={close}>Keep going</button>
          <button type="button" className="stuck-go" ref={goRef} onClick={() => { window.scrollTo(0, 0); navigate(step.to); }}>
            {step.action}
          </button>
        </div>
      </section>
    </div>
  ) : null;
  return { report, prompt };
}
