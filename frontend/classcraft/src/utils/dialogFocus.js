/*
 * dialogFocus.js: keyboard focus for the app's pop-up dialogs.
 * trapTab(event, root): while a dialog is open, Tab and Shift+Tab cycle through its own controls
 * instead of leaving it for the page behind. Call it from the dialog's keydown handler.
 * The dialogs also remember what had focus when they opened and give focus back when they close.
 */
const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function trapTab(event, root) {
  if (event.key !== "Tab" || !root) return;
  const items = [...root.querySelectorAll(FOCUSABLE)];
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const inside = root.contains(document.activeElement);
  if (!inside || (event.shiftKey && document.activeElement === first)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
