/*
 * Person.jsx: a small cartoon person for the lesson scenes (ConceptScenes.jsx).
 * Purpose: scenes about people (students, members, customers) show real-looking characters
 * instead of initials, so the scenario reads like a little story.
 * What it does: draws one person as an SVG. The look (skin, hair, shirt) comes from the name,
 * so "Maria" always looks the same in every scene. pose adds a CSS animation:
 *   walk (legs swing, body bobs), wave (right arm waves), jump (a happy hop), idle (breathing).
 */
const SKIN = ["#f3cba5", "#e0ac83", "#b9805a", "#8a5a3c"];
const HAIR = ["#2b1b14", "#5a3420", "#161616", "#8a5a2b", "#3b2a4a"];
const SHIRT = ["#5b95ff", "#ff62ad", "#a8ea7f", "#ffcf6b", "#7fd6c4", "#c79bff"];
const PANTS = ["#2c3a5c", "#3b3247", "#25414a"];

// A small stable hash, so each name keeps its look.
const hash = (text) => [...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export default function Person({ name = "", size = 48, pose = "idle", className = "", style }) {
  const h = hash(name);
  const skin = SKIN[h % SKIN.length];
  const hair = HAIR[(h >>> 3) % HAIR.length];
  const shirt = SHIRT[(h >>> 6) % SHIRT.length];
  const pants = PANTS[(h >>> 9) % PANTS.length];
  const longHair = (h >>> 12) % 2 === 0;
  return (
    <svg
      className={`sc-person is-${pose} ${className}`}
      viewBox="0 0 48 72"
      width={size}
      height={size * 1.5}
      style={style}
      aria-hidden="true"
    >
      <g className="sc-person-body">
        {/* Legs */}
        <rect className="sc-person-leg is-left" x="15" y="50" width="7" height="18" rx="3.5" fill={pants} />
        <rect className="sc-person-leg is-right" x="26" y="50" width="7" height="18" rx="3.5" fill={pants} />
        <ellipse cx="18.5" cy="69" rx="5" ry="2.4" fill="#1a1f2e" />
        <ellipse cx="29.5" cy="69" rx="5" ry="2.4" fill="#1a1f2e" />
        {/* Long hair falls behind the shoulders */}
        {longHair && <path d="M11 20 Q11 40 16 42 L32 42 Q37 40 37 20 Z" fill={hair} />}
        {/* Arms */}
        <rect className="sc-person-arm is-left" x="7" y="31" width="7" height="19" rx="3.5" fill={shirt} />
        <rect className="sc-person-arm is-right" x="34" y="31" width="7" height="19" rx="3.5" fill={shirt} />
        <circle className="sc-person-hand is-left" cx="10.5" cy="50" r="3" fill={skin} />
        <circle className="sc-person-hand is-right" cx="37.5" cy="50" r="3" fill={skin} />
        {/* Shirt */}
        <rect x="12" y="29" width="24" height="25" rx="9" fill={shirt} />
        <path d="M20 29 Q24 34 28 29" fill="none" stroke="rgb(0 0 0 / 18%)" strokeWidth="1.5" />
        {/* Head */}
        <circle cx="24" cy="17" r="11.5" fill={skin} />
        <path
          d={longHair ? "M12.5 17 Q12 4 24 4.5 Q36 4 35.5 17 Q30 9 24 10 Q17 9 12.5 17 Z" : "M13 14 Q14 4 24 4.5 Q34 4 35 14 Q29 8.5 22 10 Q16 10 13 14 Z"}
          fill={hair}
        />
        {/* Face */}
        <circle className="sc-person-eye" cx="19.5" cy="18" r="1.6" fill="#1b1410" />
        <circle className="sc-person-eye" cx="28.5" cy="18" r="1.6" fill="#1b1410" />
        <circle cx="16.5" cy="22" r="2" fill="#ff8a8a" opacity="0.35" />
        <circle cx="31.5" cy="22" r="2" fill="#ff8a8a" opacity="0.35" />
        <path d="M20.5 22.5 Q24 25.5 27.5 22.5" fill="none" stroke="#1b1410" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
