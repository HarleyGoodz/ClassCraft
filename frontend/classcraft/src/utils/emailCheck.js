const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

// Asks the backend whether an account uses this email.
// Returns true or false, or null if the check couldn't run (so callers can carry on).
export async function emailHasAccount(email) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/account-check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) return null;
    const result = await response.json();
    return typeof result.exists === "boolean" ? result.exists : null;
  } catch {
    return null;
  }
}

// Returns a message if the address can't receive mail, otherwise "".
// If the check itself can't run, signup continues: the confirmation email still
// has to be clicked before the account works.
export async function findEmailProblem(email) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/email-check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) return "";

    const result = await response.json();
    return result.valid === false ? result.error : "";
  } catch {
    return "";
  }
}
