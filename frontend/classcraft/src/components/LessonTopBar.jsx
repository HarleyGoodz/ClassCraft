/*
 * LessonTopBar.jsx: the bar at the top of every Learn the Basics lesson.
 * Purpose: one obvious way back to the Learn the Basics page, plus where you are in it.
 * What it does: shows a "Learn the Basics" back button on the left and a stepper on the right
 * ("Topic 2 of 4" with one segment per topic). Each segment links to that topic, and the
 * current one is highlighted. Replaces the old breadcrumb, which only repeated the top nav.
 */
import { Link } from "react-router-dom";
import { LEARN_BASICS_TOPICS } from "../utils/learnBasicsTopics";

// back (optional): { label, onClick } replaces the Learn the Basics link, e.g. "All concepts"
// while a concept of the Classes and Objects lesson is open.
export default function LessonTopBar({ current, back }) {
  const index = LEARN_BASICS_TOPICS.findIndex((topic) => topic.key === current);

  return (
    <nav className="lesson-topbar" aria-label="Topic navigation">
      {back ? (
        <button type="button" className="lesson-topbar-back" onClick={back.onClick}>
          <span aria-hidden="true">←</span> {back.label}
        </button>
      ) : (
        <Link to="/learn-basics" className="lesson-topbar-back">
          <span aria-hidden="true">←</span> Learn the Basics
        </Link>
      )}

      <div className="lesson-topbar-steps">
        <span className="lesson-topbar-count">
          Topic {index + 1} of {LEARN_BASICS_TOPICS.length}
        </span>
        <ol className="lesson-topbar-track">
          {LEARN_BASICS_TOPICS.map((topic, i) => (
            <li key={topic.key}>
              <Link
                to={`/learn-basics/${topic.key}`}
                className={`lesson-topbar-step${i === index ? " is-current" : ""}${i < index ? " is-before" : ""}`}
                aria-current={i === index ? "page" : undefined}
                aria-label={`Topic ${i + 1}: ${topic.label}`}
                title={topic.label}
                onClick={() => window.scrollTo(0, 0)}
              />
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
