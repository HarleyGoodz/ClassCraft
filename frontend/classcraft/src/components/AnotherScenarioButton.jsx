/*
 * AnotherScenarioButton.jsx: the "Show another scenario" button used in every lesson.
 * Purpose: moving to the next scenario looks and works the same everywhere.
 * What it does: a lime button with a ↻ icon, styled like the "Next topic" link. When `ready` is set (the current
 * scenario is finished) it gently pulses to invite the learner on. Styles:
 * .lesson-btn--another in uml_theme.css.
 */
export default function AnotherScenarioButton({ onClick, ready = false, className = "" }) {
  return (
    <button
      type="button"
      className={`lesson-btn lesson-btn--another${ready ? " is-ready" : ""} ${className}`}
      onClick={onClick}
    >
      <span className="lesson-btn-icon" aria-hidden="true">↻</span>
      Show another scenario
    </button>
  );
}
