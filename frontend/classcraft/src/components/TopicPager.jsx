/*
 * TopicPager.jsx: the Previous and Next links at the bottom of each lesson.
 * Purpose: lets learners move between Learn the Basics topics without going back to the list.
 * What it does: finds the current topic in LEARN_BASICS_TOPICS, links to its neighbours, and
 * opens the new page at the top. A lesson can pass `confirmNext` (a message) to ask the
 * learner before moving on, e.g. when they haven't finished the activity. They can still
 * continue, since lessons are only practice.
 * Lesson badges: the lesson passes `complete` once every scenario in it is done. When that is
 * true and the learner has scrolled down to these links (the end of the lesson), the lesson is
 * saved as completed, which can unlock its badge (utils/badges.js).
 */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LEARN_BASICS_TOPICS } from "../utils/learnBasicsTopics";
import { markLessonCompleted, notifyProgressChanged } from "../utils/badges";
import { supabase } from "../utils/supabase";

// Previous and next links at the end of a lesson. The first lesson goes back to the
// topic list, and the last one leads on to Skill Development.
export default function TopicPager({ current, confirmNext = "", complete = false }) {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [reachedEnd, setReachedEnd] = useState(false);
  const stayRef = useRef(null);
  const navRef = useRef(null);
  const index = LEARN_BASICS_TOPICS.findIndex((topic) => topic.key === current);
  const previous = LEARN_BASICS_TOPICS[index - 1];
  const next = LEARN_BASICS_TOPICS[index + 1];
  const nextPath = next ? `/learn-basics/${next.key}` : "/skill-development";

  // The links sit at the bottom of long pages, so the new page must open at the top.
  const scrollToTop = () => window.scrollTo(0, 0);

  // Notice when the learner has scrolled to the end of the lesson.
  useEffect(() => {
    const el = navRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setReachedEnd(true);
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Read to the end and every scenario done: save the lesson as completed (once).
  useEffect(() => {
    if (!complete || !reachedEnd) return undefined;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      const userId = data.session?.user?.id;
      if (alive && userId && markLessonCompleted(userId, current)) notifyProgressChanged(userId);
    });
    return () => { alive = false; };
  }, [complete, reachedEnd, current]);

  useEffect(() => {
    if (!asking) return undefined;
    stayRef.current?.focus();
    const onKey = (event) => { if (event.key === "Escape") setAsking(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [asking]);

  return (
    <>
      {complete && (
        <p className="topic-complete" role="status">
          <span className="topic-complete-icon" aria-hidden="true">✓</span>
          Lesson complete! You finished every scenario in this lesson.
        </p>
      )}
      <nav className="topic-pager" aria-label="Lesson navigation" ref={navRef}>
        <Link
          to={previous ? `/learn-basics/${previous.key}` : "/learn-basics"}
          className="topic-step topic-step--previous"
          onClick={scrollToTop}
        >
          <span className="topic-step-arrow" aria-hidden="true">←</span>
          <span className="topic-step-text">
            <span className="topic-step-kicker">{previous ? "Previous topic" : "Back to"}</span>
            <span className="topic-step-name">{previous ? previous.label : "All topics"}</span>
          </span>
        </Link>

        <Link
          to={nextPath}
          className="topic-step topic-step--next"
          onClick={(event) => {
            if (confirmNext) {
              event.preventDefault();
              setAsking(true);
              return;
            }
            scrollToTop();
          }}
        >
          <span className="topic-step-text">
            <span className="topic-step-kicker">{next ? "Next topic" : "Next up"}</span>
            <span className="topic-step-name">{next ? next.label : "Skill Development"}</span>
          </span>
          <span className="topic-step-arrow" aria-hidden="true">→</span>
        </Link>
      </nav>

      {asking && (
        <div
          className="topic-confirm-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAsking(false);
          }}
        >
          <section
            className="topic-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="topic-confirm-title"
            aria-describedby="topic-confirm-message"
          >
            <h2 id="topic-confirm-title">Move on to {next ? next.label : "Skill Development"}?</h2>
            <p id="topic-confirm-message">{confirmNext}</p>
            <div className="topic-confirm-actions">
              <button type="button" className="topic-confirm-stay" ref={stayRef} onClick={() => setAsking(false)}>
                Keep building
              </button>
              <button
                type="button"
                className="topic-confirm-go"
                onClick={() => {
                  setAsking(false);
                  scrollToTop();
                  navigate(nextPath);
                }}
              >
                Go to next topic →
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
