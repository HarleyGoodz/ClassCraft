/*
 * PipOwlIcon.jsx: flat 2D drawing of Pip the owl.
 * Used on the "Ask Pip" button and as the face of every feedback / hint bubble (AuthFieldHint),
 * so the same mentor speaks everywhere in ClassCraft.
 * The wing and hat classes let the "Ask Pip" button animate them on hover (pip_tutor CSS).
 */
export default function PipOwlIcon({ className = "pip-icon", size = 34 }) {
  return (
    <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      {/* Wings sit behind the body; the right one waves when the button is hovered. */}
      <ellipse className="pip-icon-wing pip-icon-wing--left" cx="14" cy="46" rx="5" ry="10" fill="#9C6440" />
      <ellipse className="pip-icon-wing pip-icon-wing--right" cx="50" cy="46" rx="5" ry="10" fill="#9C6440" />
      <g className="pip-icon-hat">
        <path d="M20 22 L31 5 Q35 0 41 3 Q36 5 35 9 L44 22 Z" fill="#6E5CD6" />
        <rect x="10" y="21" width="44" height="4" rx="2" fill="#5B4BB7" />
      </g>
      <circle cx="32" cy="42" r="18" fill="#B97A4F" />
      <ellipse cx="32" cy="48" rx="11" ry="9" fill="#F8E3C4" />
      <circle cx="25" cy="38" r="6" fill="#fff" />
      <circle cx="39" cy="38" r="6" fill="#fff" />
      <circle cx="25.5" cy="38.5" r="3.2" fill="#2B1B14" />
      <circle cx="38.5" cy="38.5" r="3.2" fill="#2B1B14" />
      <path d="M29 44 L35 44 L32 48 Z" fill="#F39A3C" />
    </svg>
  );
}
