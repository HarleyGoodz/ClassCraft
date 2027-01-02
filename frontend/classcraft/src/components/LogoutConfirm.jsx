/*
 * LogoutConfirm.jsx: the "Log out?" dialog every page's top bar uses.
 * useLogoutConfirm(text?) returns [ask, dialog]: pass ask as the nav's onLogout and render dialog in the page.
 * Cancel gets focus on open, Tab stays inside, and focus goes back on close; Esc or a click outside closes it. While signing out both buttons stay the same, just
 * disabled; a sign-out error shows in the dialog instead of only the console.
 */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";
import { storedUsername } from "../utils/storedSession";
import { trapTab } from "../utils/dialogFocus";

export function useLogoutConfirm(text = "Your progress is saved.") {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panelRef = useRef(null);
  // What had focus when the dialog opened (the Log out button): it gets focus back on close.
  const backRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && !busy) setOpen(false);
      trapTab(event, panelRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy]);

  useEffect(() => {
    if (!open) return undefined;
    return () => backRef.current?.focus?.();
  }, [open]);

  function ask() {
    backRef.current = document.activeElement;
    setError("");
    setOpen(true);
  }

  async function confirm() {
    setBusy(true);
    const { error: signOutError } = await supabase.auth.signOut();
    setBusy(false);
    if (signOutError) {
      setError(signOutError.message);
      return;
    }
    setOpen(false);
    navigate("/", { replace: true });
  }

  const dialog = open ? (
    <div
      className="logout-confirm-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) setOpen(false);
      }}
    >
      <section
        ref={panelRef}
        className="logout-confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="logout-confirm-title"
        aria-describedby="logout-confirm-text"
      >
        <div className="logout-confirm-who">
          <span className="logout-confirm-avatar" aria-hidden="true">{storedUsername().trim().charAt(0).toUpperCase()}</span>
          <span>{storedUsername()}</span>
        </div>
        <h2 id="logout-confirm-title">Log out?</h2>
        <p id="logout-confirm-text">{text}</p>
        <p className="logout-confirm-error" role="alert">{error}</p>
        <div className="logout-confirm-actions">
          <button type="button" className="logout-cancel-button" onClick={() => setOpen(false)} disabled={busy} autoFocus>
            Cancel
          </button>
          <button type="button" className="logout-confirm-button" onClick={confirm} disabled={busy}>
            Log out
          </button>
        </div>
      </section>
    </div>
  ) : null;

  return [ask, dialog];
}
