/*
 * LessonFeedback.jsx: the feedback box used across the Learn the Basics lessons.
 * Purpose: right and wrong answers look the same in every lesson.
 * What it does: shows a ✓ (tone "ok") or ✗ (tone "warn") icon next to the message, with a
 * matching border. Styles: .lesson-feedback in uml_theme.css.
 */
export default function LessonFeedback({ tone = "ok", children, className = "" }) {
  return (
    <div className={`lesson-feedback is-${tone} ${className}`} role="status">
      <span className="lesson-feedback-icon" aria-hidden="true">{tone === "ok" ? "✓" : "✗"}</span>
      <div className="lesson-feedback-text">{children}</div>
    </div>
  );
}
