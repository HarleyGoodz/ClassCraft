import PipOwlIcon from "./pip/PipOwlIcon";

/*
 * AuthFieldHint.jsx: Pip the owl with a speech bubble.
 * Used for field hints on the sign-in pages and for answer feedback in the Skill Development
 * activities, so feedback looks the same everywhere.
 * - tone "warn" (default): yellow bubble, for hints and mistakes.
 * - tone "ok": green bubble, for correct answers.
 * - onDismiss: when given, shows an × button that closes the bubble.
 * Styles: .auth-field-hint in uml_theme.css; the in-activity layout is .cdf-field-hint.
 */
export default function AuthFieldHint({ id, title, children, className = "", tone = "warn", onDismiss }) {
  return (
    <div id={id} className={`auth-field-hint is-${tone} ${className}`.trim()} role="status">
      <PipOwlIcon className="auth-field-agent" size={42} />
      <span className="auth-field-speech">
        <strong>{title}</strong>
        <span>{children}</span>
        {onDismiss && (
          <button
            type="button"
            className="auth-field-dismiss"
            aria-label={`Dismiss ${title ?? "hint"}`}
            title="Dismiss"
            onClick={(event) => {
              event.stopPropagation(); // don't trigger the drop zone underneath
              onDismiss();
            }}
          >
            ×
          </button>
        )}
      </span>
    </div>
  );
}
