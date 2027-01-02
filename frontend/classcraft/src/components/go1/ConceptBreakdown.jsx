/*
 * ConceptBreakdown.jsx: a Learn the Basics topic broken down into one concept at a time.
 * Purpose: learners learn each part of a class on its own (a short animated scenario, then a
 * check), in a suggested order they don't have to follow.
 * What it does:
 *   - The map: every concept as a card with its status, what it builds on, and the suggested
 *     next one. Above it: scenarios completed (watched to the end), checks, first-try success.
 *   - A concept: its scenario, played step by step (ConceptStory, scenes in go1Stories.js),
 *     then "Check yourself" (ConceptCheck).
 *     If the concepts it builds on aren't passed yet, it suggests them, but never blocks.
 * Every check is saved through recordAttempt (activity = lesson.activityKey, scenario = concept id).
 * lesson (see lessons.jsx): { activityKey, concepts, stories, eyebrow, title, intro, Blueprint }.
 * Used by Classes and Objects (GO1) and Class Construction (GO2).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import LessonFeedback from "../LessonFeedback";
import ConceptStory from "./ConceptStory";
import ConceptCheck from "./ConceptCheck";
import { allSeen, markSeen, readSeen } from "./scenarioSeen";
import { getConceptProgress, getConceptSummary } from "../../questionBank/conceptProgress";
import { withDefinition } from "../../questionBank/definitions";
import PipAvatar from "../pip/PipAvatar";
import "../../css/pip_tutor.css";
import "../../css/concept_breakdown.css";

const titleIn = (concepts, id) => concepts.find((c) => c.id === id)?.title ?? id;

// The first concept not passed yet whose suggested basics are all passed.
function suggestedNext(concepts, progress) {
  return (
    concepts.find((c) => !progress[c.id].passed && c.requires.every((id) => progress[id]?.passed)) ??
    concepts.find((c) => !progress[c.id].passed) ??
    null
  );
}

const pad = (n) => String(n).padStart(2, "0");

// "Go to <activity>?": asked before leaving the lesson for its Skill Development activity.
function PracticePrompt({ practice, onStay }) {
  const navigate = useNavigate();
  const stayRef = useRef(null);
  useEffect(() => {
    stayRef.current?.focus();
    const onKey = (event) => { if (event.key === "Escape") onStay(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStay]);
  return (
    <div className="topic-confirm-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onStay(); }}>
      <section className="topic-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="go1-practice-confirm-title" aria-describedby="go1-practice-confirm-message">
        <h2 id="go1-practice-confirm-title">Go to {practice.activity}?</h2>
        <p id="go1-practice-confirm-message">You&apos;ll leave this lesson and practice with Pip there.</p>
        <div className="topic-confirm-actions">
          <button type="button" className="topic-confirm-stay" ref={stayRef} onClick={onStay}>Stay here</button>
          <button type="button" className="topic-confirm-go" onClick={() => { window.scrollTo(0, 0); navigate(practice.path); }}>Go practice →</button>
        </div>
      </section>
    </div>
  );
}

// A concept practised in Skill Development: in place of "Check yourself", a link to that activity.
// onGo opens the "Go to <activity>?" prompt.
function PracticeLink({ concept, onGo }) {
  const { practice } = concept;
  return (
    <section className="go1-practice" aria-labelledby={`go1-practice-${concept.id}`}>
      {/* The same animated 3D Pip as in Skill Development, without its music */}
      <PipAvatar className="go1-practice-owl" music={false} onReady={(pip) => { pip?.setMood("happy"); pip?.hover(true); }} />
      <div className="pip-dialog go1-practice-bubble">
        <div className="pip-dialog-head">
          <span className="pip-name">PIP</span>
        </div>
        <p className="go1-practice-line" id={`go1-practice-${concept.id}`}>
          Ready to test your skill? Try it in <strong>{practice.activity}</strong>. You&apos;ll {practice.does}. I&apos;ll guide you first.
        </p>
        <div className="pip-actions">
          <span className="pip-actions-spacer" />
          {/* Same look as the "+ practiceWithPip()" button on the Skill Development page */}
          <button type="button" className="go1-practice-go" onClick={onGo} aria-label={`Practice with Pip in ${practice.activity}`}>
            + practiceWithPip()
          </button>
        </div>
      </div>
    </section>
  );
}

// Scenarios watched to the end, across every concept of the lesson.
function scenarioCount(lesson) {
  let done = 0;
  let total = 0;
  for (const concept of lesson.concepts) {
    const count = lesson.stories[concept.id]?.length ?? 0;
    total += count;
    done += Math.min(readSeen(lesson.activityKey, concept.id).size, count);
  }
  return { done, total };
}

function Progress({ summary, scenarios }) {
  const percent = scenarios.total ? Math.round((scenarios.done / scenarios.total) * 100) : 0;
  const allDone = scenarios.total > 0 && scenarios.done === scenarios.total;
  return (
    <div className="go1-progress">
      <div className="go1-progress-text">
        <span>
          {allDone
            ? <>Completed all <strong>{scenarios.total}</strong> scenarios</>
            : <><strong>{scenarios.done}</strong> of {scenarios.total} scenarios completed</>}
        </span>
        <span className="go1-progress-meta">
          {summary.tries} {summary.tries === 1 ? "check" : "checks"}
          <span aria-hidden="true"> · </span>
          first-try success {summary.firstTryRate === null ? "–" : `${summary.firstTryRate}%`}
          <span aria-hidden="true"> · </span>
          avg. tries to pass {summary.averageTriesToPass ?? "–"}
        </span>
      </div>
      <div
        className="go1-progress-bar"
        role="progressbar"
        aria-label="Scenarios completed"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function ConceptMap({ lesson, progress, onOpen }) {
  const { concepts, Blueprint } = lesson;
  const titleOf = (id) => titleIn(concepts, id);
  const next = suggestedNext(concepts, progress);
  const [focusId, setFocusId] = useState(null);
  return (
    <div className="go1-map">
      <Blueprint progress={progress} focusId={focusId} nextId={next?.id} onFocus={setFocusId} onOpen={onOpen} />
    <ol className="go1-list">
      {concepts.map((concept, index) => {
        const row = progress[concept.id];
        const isNext = next?.id === concept.id;
        // Green once every scenario of the concept has been watched to the end.
        const complete = allSeen(lesson.activityKey, concept.id, lesson.stories[concept.id]?.length ?? 0);
        return (
          <li key={concept.id}>
            <button
              type="button"
              className={`go1-row ${row.passed ? "is-passed" : ""} ${isNext ? "is-next" : ""} ${complete ? "is-complete" : ""} ${focusId === concept.id ? "is-focus" : ""}`}
              onClick={() => onOpen(concept.id)}
              onMouseEnter={() => setFocusId(concept.id)}
              onMouseLeave={() => setFocusId(null)}
              onFocus={() => setFocusId(concept.id)}
              onBlur={() => setFocusId(null)}
            >
              <span className="go1-row-num" aria-hidden="true">{pad(index + 1)}</span>
              <span className="go1-row-main">
                <span className="go1-row-title">{concept.title}</span>
                <span className="go1-row-summary">{concept.summary}</span>
                {concept.requires.length > 0 && (
                  <span className="go1-row-needs">Builds on {concept.requires.map(titleOf).join(", ")}</span>
                )}
                {complete && <span className="go1-row-done">✓ Every scenario finished</span>}
              </span>
              <span className="go1-row-arrow" aria-hidden="true">→</span>
            </button>
          </li>
        );
      })}
    </ol>
    </div>
  );
}

function ConceptView({ lesson, concept, progress, onOpen, onBack, onChecked }) {
  const { concepts } = lesson;
  const titleOf = (id) => titleIn(concepts, id);
  const index = concepts.findIndex((c) => c.id === concept.id);
  const previous = concepts[index - 1];
  const next = concepts[index + 1];
  const missing = concept.requires.filter((id) => !progress[id]?.passed);
  const row = progress[concept.id];
  const checkRef = useRef(null);
  const [asking, setAsking] = useState(false);
  const stay = useCallback(() => setAsking(false), [setAsking]);
  // Every scenario starts with the concept's definition (and, for relationships, a step that
  // places the symbol), so it can't be skipped like the line under the title.
  const stories = useMemo(() => withDefinition(concept, lesson.stories[concept.id]), [concept, lesson.stories]);

  return (
    <article className="go1-concept" aria-labelledby="go1-concept-title">
      <header className="go1-concept-head">
        <div>
          <span className="go1-eyebrow">
            Concept {pad(index + 1)} of {pad(concepts.length)}
          </span>
          <h1 id="go1-concept-title">{concept.title}</h1>
          <p>{concept.summary}</p>
        </div>
      </header>

      {missing.length > 0 && (
        <p className="go1-prereq" role="note">
          Builds on{" "}
          {missing.map((id, i) => (
            <span key={id}>
              {i > 0 && ", "}
              <button type="button" className="go1-link" onClick={() => onOpen(id)}>{titleOf(id)}</button>
            </span>
          ))}
          . You can continue here or start there first.
        </p>
      )}

      <ConceptStory
        key={concept.id}
        stories={stories}
        onSeen={(which) => markSeen(lesson.activityKey, concept.id, which)}
        onDone={() => (concept.practice ? setAsking(true) : checkRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }))}
        doneLabel={concept.practice ? "Test your skill" : undefined}
      />

      <div ref={checkRef} className="go1-check-anchor" />
      {concept.practice ? (
        <PracticeLink concept={concept} onGo={() => setAsking(true)} />
      ) : (
        <ConceptCheck
          key={`check-${concept.id}`}
          concept={concept}
          onChecked={onChecked}
          streak={row.streak}
          triedSets={row.triedSets}
          hardUnlocked={row.hardUnlocked}
        />
      )}

      {asking && concept.practice && <PracticePrompt practice={concept.practice} onStay={stay} />}

      {/* Same look as the topic pager (TopicPager), which is hidden while a concept is open. */}
      <nav className="topic-pager go1-concept-pager" aria-label="Concept navigation">
        {previous ? (
          <button type="button" className="topic-step topic-step--previous" onClick={() => onOpen(previous.id)}>
            <span className="topic-step-arrow" aria-hidden="true">←</span>
            <span className="topic-step-text">
              <span className="topic-step-kicker">Previous concept</span>
              <span className="topic-step-name">{previous.title}</span>
            </span>
          </button>
        ) : (
          <button type="button" className="topic-step topic-step--previous" onClick={onBack}>
            <span className="topic-step-arrow" aria-hidden="true">←</span>
            <span className="topic-step-text">
              <span className="topic-step-kicker">Back to</span>
              <span className="topic-step-name">All concepts</span>
            </span>
          </button>
        )}
        <button type="button" className="topic-step topic-step--next" onClick={() => (next ? onOpen(next.id) : onBack())}>
          <span className="topic-step-text">
            <span className="topic-step-kicker">{next ? "Next concept" : "Done"}</span>
            <span className="topic-step-name">{next ? next.title : "All concepts"}</span>
          </span>
          <span className="topic-step-arrow" aria-hidden="true">→</span>
        </button>
      </nav>
    </article>
  );
}

// openId / onOpen: the open concept (null = the list), kept by the page so its top bar can
// offer "All concepts".
export default function ConceptBreakdown({ lesson, attempts, recordAttempt, loaded, trackingError, openId, onOpen }) {
  const setOpenId = onOpen;
  const topRef = useRef(null);
  const progress = getConceptProgress(attempts, lesson.activityKey, lesson.concepts);
  const summary = getConceptSummary(progress, lesson.concepts);
  const concept = openId ? lesson.concepts.find((c) => c.id === openId) ?? null : null;

  // Opening or leaving a concept starts at the top of the breakdown (not on page load).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [openId]);

  async function handleChecked(result) {
    await recordAttempt({
      activityKey: lesson.activityKey,
      scenarioKey: openId,
      correctElements: result.correct,
      requiredElements: result.required,
      completed: result.completed,
      submittedResponse: result.response,
    });
  }

  return (
    <section className="go1-breakdown" aria-labelledby={concept ? "go1-concept-title" : "go1-title"} ref={topRef}>
      {!concept && (
      <div className="go1-breakdown-head">
        {/* The page's only heading (the lesson pages have none of their own). */}
        <div>
          <span className="go1-eyebrow">{lesson.eyebrow}</span>
          <h1 id="go1-title">{lesson.title}</h1>
          <p>{lesson.intro}</p>
        </div>
        <Progress summary={summary} scenarios={scenarioCount(lesson)} />
      </div>
      )}

      {trackingError && <LessonFeedback tone="warn">{trackingError}</LessonFeedback>}
      {!loaded && <p className="go1-loading">Loading your progress…</p>}

      {concept ? (
        <ConceptView
          lesson={lesson}
          concept={concept}
          progress={progress}
          onOpen={setOpenId}
          onBack={() => setOpenId(null)}
          onChecked={handleChecked}
        />
      ) : (
        <ConceptMap lesson={lesson} progress={progress} onOpen={setOpenId} />
      )}
    </section>
  );
}
