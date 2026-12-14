import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// A password reset link signs the user in with "type=recovery" in the URL. Supabase clears
// the URL as soon as the client starts, so note it first. If Supabase sent the link to the
// home page (for example, when /reset-password isn't in its allowed Redirect URLs), the app
// can still send the user to the Reset password page instead of into the app.
let openedFromRecoveryLink =
  typeof window !== "undefined" &&
  /(^|[#&?])type=recovery(&|$)/.test(window.location.hash + window.location.search);

/** True if this page load came from a password reset link that hasn't been handled yet. */
export function cameFromRecoveryLink() {
  return openedFromRecoveryLink;
}

/** Called by the Reset password page once it has taken over. */
export function clearRecoveryLink() {
  openedFromRecoveryLink = false;
}

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
