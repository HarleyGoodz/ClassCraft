/*
 * storedSession.js: the signed-in user, read straight from the browser's saved session.
 * Purpose: pages can show the username and the cached progress on their first paint, instead
 * of waiting for supabase.auth.getSession() (asynchronous) before showing anything.
 * What it does: Supabase keeps the session in localStorage under "sb-<project>-auth-token".
 * readStoredUser() returns that session's user (or null); it is only a first guess, and the
 * pages still confirm it with getSession() right after.
 */
const SESSION_KEY = /^sb-.+-auth-token$/;

export function readStoredUser() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !SESSION_KEY.test(key)) continue;
      const session = JSON.parse(localStorage.getItem(key));
      const user = session?.user ?? session?.currentSession?.user;
      if (user?.id) return user;
    }
  } catch {
    // No storage (private mode) or an unreadable session: wait for getSession instead.
  }
  return null;
}

// For useState: the saved username, or "User" until getSession answers.
export const storedUsername = () => readStoredUser()?.user_metadata?.username || "User";
