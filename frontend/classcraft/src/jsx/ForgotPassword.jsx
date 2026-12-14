import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "../utils/supabase";
import AuthFieldHint from "../components/AuthFieldHint";
import { emailHasAccount } from "../utils/emailCheck";
import "../App.css";

export default function ForgotPassword() {
  const location = useLocation();
  // Register's "Reset password" passes the email along.
  const [email, setEmail] = useState(() => location.state?.email ?? "");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailHint, setEmailHint] = useState("");
  const [noAccount, setNoAccount] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNoAccount(false);
    setLoading(true);

    // Check there's an account first. If the check can't run, send the link anyway.
    const hasAccount = await emailHasAccount(email.trim());
    if (hasAccount === false) {
      setLoading(false);
      setNoAccount(true);
      return;
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${window.location.origin}/reset-password` }
    );

    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setSent(true);
  }

  return (
    <main className="simple-auth">
      <form className="simple-auth-form" onSubmit={handleSubmit}>
        <h1>ClassCraft</h1>
        <h2>Forgot password</h2>

        {sent ? (
          <p>
            We sent a password reset link to <strong>{email.trim()}</strong>. Check your
            inbox and spam folder.
          </p>
        ) : (
          <>
            <p>Enter your email and we'll send you a link to reset your password.</p>

            <label htmlFor="email">Email</label>
            <div className="auth-field-anchor">
              <input
                id="email"
                type="email"
                placeholder="Enter email"
                value={email}
                onInvalid={(event) => {
                  event.preventDefault();
                  setEmailHint(
                    event.currentTarget.value.trim()
                      ? "That doesn't look like a valid email address."
                      : "Please enter your email address."
                  );
                }}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setNoAccount(false);
                  if (emailHint) {
                    setEmailHint(!event.currentTarget.value.trim()
                      ? "Please enter your email address."
                      : !event.currentTarget.validity.valid
                        ? "That doesn't look like a valid email address."
                        : "");
                  }
                }}
                onBlur={(event) => {
                  setEmailHint(!event.currentTarget.value.trim()
                    ? "Please enter your email address."
                    : !event.currentTarget.validity.valid
                      ? "That doesn't look like a valid email address."
                      : "");
                }}
                aria-invalid={Boolean(emailHint) || undefined}
                aria-describedby={emailHint ? "forgot-email-hint" : undefined}
                required
              />
              {emailHint && (
                <AuthFieldHint id="forgot-email-hint" title="Email check">{emailHint}</AuthFieldHint>
              )}
            </div>

            {noAccount && (
              <p className="simple-auth-error" role="alert">
                No account found for <strong>{email.trim()}</strong>. Check the spelling, or{" "}
                <Link to="/register">create an account</Link>.
              </p>
            )}

            {error && <p className="simple-auth-error">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </>
        )}

        <p>
          Remembered it? <Link to="/">Back to log in</Link>
        </p>
      </form>
    </main>
  );
}