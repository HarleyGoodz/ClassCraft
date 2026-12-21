/*
 * ConceptStory.jsx: plays one GO1 concept's scenario, one step at a time.
 * Purpose: one short sentence and one animated scene per step, so nothing is a wall of text.
 * What it does:
 *   - "Different scenario" moves to the concept's next scenario (stories); it starts at step 1.
 *   - Step-by-step view (default): a step bar, the current sentence and its animated scene,
 *     with Back, Replay and Next. The last step's button goes to "Check yourself".
 *   - Simple view: every step of the scenario at once, scenes shown still, nothing to press
 *     through. The choice is remembered on this device (localStorage).
 */
import { useEffect, useState } from "react";
import Scene from "./ConceptScenes";

const SIMPLE_KEY = "go1-simple-view";

function readSimple() {
  try {
    return localStorage.getItem(SIMPLE_KEY) === "1";
  } catch {
    return false;
  }
}

// onSeen(index): a scenario was watched to its last step (or shown whole in the simple view).
export default function ConceptStory({ stories, onDone, onSeen }) {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [simple, setSimple] = useState(readSimple);
  const story = stories[which];
  const current = story.steps[step];
  const last = step === story.steps.length - 1;

  useEffect(() => {
    if (simple || last) onSeen?.(which);
  }, [simple, last, which, onSeen]);

  function go(index) {
    setStep(index);
    setRun((n) => n + 1);
  }

  function pick(index) {
    setWhich(index);
    go(0);
  }

  function toggleSimple() {
    setSimple((on) => {
      try {
        localStorage.setItem(SIMPLE_KEY, on ? "0" : "1");
      } catch {
        // Not saved (private mode); the switch still works for this visit.
      }
      return !on;
    });
    go(0);
  }

  const checkButton = (
    <button type="button" className="go1-btn go1-btn--primary" onClick={onDone}>
      Check yourself
    </button>
  );

  return (
    <section className={`go1-story ${simple ? "is-simple" : ""}`} aria-label={`Scenario: ${story.scenario}`}>
      <header className="go1-story-head">
        <div className="go1-story-title">
          <span className="go1-eyebrow">Scenario</span>
          <span key={which} className="go1-story-name">{story.scenario}</span>
        </div>
        <span className="go1-spacer" />
        {!simple && (
          <span className="go1-story-count">
            Step {step + 1} of {story.steps.length}
          </span>
        )}
        {stories.length > 1 && (
          <button
            type="button"
            className="go1-shuffle"
            onClick={() => pick((which + 1) % stories.length)}
            aria-label={`Different scenario (showing ${which + 1} of ${stories.length})`}
          >
            <svg className="go1-shuffle-icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 5h9l-2.5-2.5M14 11H5l2.5 2.5" />
            </svg>
            Different scenario
            <span className="go1-shuffle-count" aria-hidden="true">{which + 1}/{stories.length}</span>
          </button>
        )}
        <button
          type="button"
          className={`go1-switch ${simple ? "is-on" : ""}`}
          aria-pressed={simple}
          onClick={toggleSimple}
        >
          <span className="go1-switch-track" aria-hidden="true"><span /></span>
          Simple view
        </button>
      </header>

      {simple ? (
        <>
          <ol className="go1-story-all">
            {story.steps.map((s, i) => (
              <li key={`${which}-${i}`}>
                <p className="go1-story-say">
                  <span className="go1-story-all-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  {s.say}
                  {s.try && <span className="go1-story-try">Interactive</span>}
                </p>
                <div className="go1-story-scene go1-still">
                  <Scene scene={s.scene} still />
                </div>
              </li>
            ))}
          </ol>
          <footer className="go1-story-foot">
            <span className="go1-spacer" />
            {checkButton}
          </footer>
        </>
      ) : (
        <>
          <div className="go1-steps" role="group" aria-label="Steps">
            {story.steps.map((_, i) => (
              <button
                key={`${which}-${i}`}
                type="button"
                className={`go1-step ${i <= step ? "is-done" : ""}`}
                aria-label={`Step ${i + 1}`}
                aria-current={i === step ? "step" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>

          <p key={`say-${which}-${step}`} className="go1-story-say" aria-live="polite">
            {current.say}
            {current.try && <span className="go1-story-try">Interactive</span>}
          </p>

          <div key={`${which}-${step}-${run}`} className="go1-story-scene">
            <Scene scene={current.scene} />
          </div>

          <footer className="go1-story-foot">
            <button type="button" className="go1-btn go1-btn--ghost" onClick={() => go(step - 1)} disabled={step === 0}>
              Back
            </button>
            <button type="button" className="go1-btn go1-btn--ghost" onClick={() => setRun((n) => n + 1)}>
              Replay
            </button>
            <span className="go1-spacer" />
            {last ? (
              <>
                {stories.length > 1 && (
                  <button type="button" className="go1-btn" onClick={() => pick((which + 1) % stories.length)}>
                    Next scenario
                  </button>
                )}
                {checkButton}
              </>
            ) : (
              <button type="button" className="go1-btn go1-btn--primary" onClick={() => go(step + 1)}>
                Next
              </button>
            )}
          </footer>
        </>
      )}
    </section>
  );
}
