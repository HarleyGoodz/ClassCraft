/*
 * pillarArt.jsx: flat drawings used by the Four OOP Pillars playground (PillarPlayground.jsx).
 * Purpose: shows the demos as actual things instead of emoji.
 * What it does:
 * - AnimalArt: a dog, cat, cow, duck, sheep or bird (or a paw print for the Animal class).
 *   With `talking` the head bobs, for makeSound().
 * - CarWithHood: a car whose hood swings open to show the engine parts that start() uses.
 *   With `running` the wheels spin; `startKey` replays the parts lighting up one by one.
 * - SafeArt: a safe that holds a private balance. `event` plays deposit, withdraw or
 *   blocked animations.
 * Styles: the .art-* classes in four_oop_pillars.css.
 */

/* ---------- Animals ---------- */
function Dog() {
  return (
    <>
      <path d="M18 40 Q8 28 14 20" stroke="#c8945a" strokeWidth="5" fill="none" strokeLinecap="round" className="art-tail" />
      {[24, 32, 56, 64].map((x) => <rect key={x} x={x} y="48" width="6" height="18" rx="2" fill="#8f6233" />)}
      <ellipse cx="44" cy="44" rx="26" ry="13" fill="#c8945a" />
      <g className="art-head">
        <circle cx="74" cy="30" r="12" fill="#c8945a" />
        <ellipse cx="85" cy="34" rx="8" ry="6" fill="#c8945a" />
        <circle cx="92" cy="32" r="2.4" fill="#1b1e24" />
        <circle cx="76" cy="27" r="1.8" fill="#1b1e24" />
        <path d="M66 20 Q60 32 67 38 Q71 28 70 20Z" fill="#8f6233" />
      </g>
    </>
  );
}

function Cat() {
  return (
    <>
      <path d="M20 44 Q4 40 10 18" stroke="#9aa3ad" strokeWidth="4" fill="none" strokeLinecap="round" className="art-tail" />
      {[26, 34, 52, 60].map((x) => <rect key={x} x={x} y="48" width="5" height="18" rx="2" fill="#6b737d" />)}
      <ellipse cx="42" cy="45" rx="22" ry="11" fill="#9aa3ad" />
      <g className="art-head">
        <circle cx="70" cy="32" r="12" fill="#9aa3ad" />
        <polygon points="60,26 62,13 70,21" fill="#9aa3ad" />
        <polygon points="72,21 80,13 81,26" fill="#9aa3ad" />
        <circle cx="75" cy="30" r="2" fill="#7ee787" />
        <circle cx="82" cy="35" r="1.6" fill="#f4b6c2" />
        <path d="M80 37 L92 35 M80 38 L92 40" stroke="#e8ecf2" strokeWidth="0.8" />
      </g>
    </>
  );
}

function Cow() {
  return (
    <>
      <path d="M16 34 Q8 42 10 52" stroke="#e8e8e8" strokeWidth="2.5" fill="none" className="art-tail" />
      {[22, 32, 58, 68].map((x) => (
        <g key={x}>
          <rect x={x} y="50" width="7" height="16" fill="#e8e8e8" />
          <rect x={x} y="62" width="7" height="4" fill="#2b2f36" />
        </g>
      ))}
      <rect x="16" y="28" width="62" height="26" rx="10" fill="#f1f1f1" />
      <ellipse cx="32" cy="38" rx="8" ry="6" fill="#2b2f36" />
      <ellipse cx="58" cy="44" rx="7" ry="5" fill="#2b2f36" />
      <g className="art-head">
        <path d="M74 20 Q70 12 76 10 M90 20 Q94 12 88 10" stroke="#d9c7a3" strokeWidth="3" fill="none" />
        <rect x="72" y="18" width="20" height="24" rx="8" fill="#f1f1f1" />
        <rect x="78" y="34" width="16" height="11" rx="5" fill="#f4b6c2" />
        <circle cx="86" cy="27" r="1.8" fill="#1b1e24" />
      </g>
    </>
  );
}

function Duck() {
  return (
    <>
      {[40, 50].map((x) => <path key={x} d={`M${x} 60 L${x} 68 L${x + 5} 68`} stroke="#f08c2e" strokeWidth="2.5" fill="none" />)}
      <ellipse cx="44" cy="48" rx="24" ry="14" fill="#f5f0e1" />
      <path d="M30 44 Q44 36 56 46 Q44 54 30 44Z" fill="#d9d2bd" />
      <g className="art-head">
        <circle cx="66" cy="28" r="11" fill="#f5f0e1" />
        <path d="M76 26 L88 29 L76 33Z" fill="#f08c2e" />
        <circle cx="69" cy="25" r="1.8" fill="#1b1e24" />
      </g>
    </>
  );
}

function Sheep() {
  return (
    <>
      {[30, 40, 54, 62].map((x) => <rect key={x} x={x} y="50" width="5" height="16" fill="#2b2f36" />)}
      <g fill="#f4f4f4">
        <circle cx="30" cy="42" r="11" />
        <circle cx="44" cy="38" r="12" />
        <circle cx="58" cy="42" r="11" />
        <circle cx="38" cy="50" r="9" />
        <circle cx="52" cy="50" r="9" />
      </g>
      <g className="art-head">
        <ellipse cx="74" cy="36" rx="9" ry="11" fill="#2b2f36" />
        <ellipse cx="66" cy="30" rx="5" ry="3" fill="#2b2f36" />
        <circle cx="77" cy="33" r="1.8" fill="#f4f4f4" />
      </g>
    </>
  );
}

function Bird() {
  return (
    <>
      <line x1="14" y1="62" x2="86" y2="62" stroke="#8f6233" strokeWidth="4" strokeLinecap="round" />
      <path d="M34 46 L18 52 L22 42Z" fill="#2f6fcf" />
      <ellipse cx="46" cy="44" rx="16" ry="12" fill="#3e8bf0" />
      <path d="M38 42 Q48 34 56 44 Q46 50 38 42Z" fill="#2f6fcf" />
      <g className="art-head">
        <circle cx="62" cy="32" r="9" fill="#3e8bf0" />
        <path d="M70 30 L78 33 L70 35Z" fill="#f5c542" />
        <circle cx="64" cy="30" r="1.6" fill="#1b1e24" />
      </g>
      <path d="M44 56 L44 62 M50 56 L50 62" stroke="#f08c2e" strokeWidth="2" />
    </>
  );
}

// The Animal class itself isn't any one animal, so it is shown as a paw print.
function Paw() {
  return (
    <g fill="#a9b0bb">
      <ellipse cx="50" cy="50" rx="16" ry="13" />
      <ellipse cx="30" cy="34" rx="6" ry="8" />
      <ellipse cx="42" cy="24" rx="6" ry="8" />
      <ellipse cx="58" cy="24" rx="6" ry="8" />
      <ellipse cx="70" cy="34" rx="6" ry="8" />
    </g>
  );
}

const ANIMALS = { Dog, Cat, Cow, Duck, Sheep, Bird, Animal: Paw };

export function AnimalArt({ kind, talking = false, className = "" }) {
  const Drawing = ANIMALS[kind] ?? Paw;
  return (
    <svg
      className={`art-animal${talking ? " is-talking" : ""} ${className}`}
      viewBox="0 0 100 72"
      role="img"
      aria-label={kind}
    >
      <Drawing />
    </svg>
  );
}

/* ---------- Car with a hood that opens ---------- */
export function CarWithHood({ running, hoodOpen, startKey }) {
  return (
    <svg
      className={`art-car${running ? " is-running" : ""}${hoodOpen ? " is-hood-open" : ""}`}
      viewBox="0 0 260 140"
      role="img"
      aria-label={`A car, ${running ? "running" : "parked"}, hood ${hoodOpen ? "open" : "closed"}`}
    >
      <line x1="0" y1="124" x2="260" y2="124" className="art-road" />
      {running && (
        <g className="art-exhaust">
          <circle cx="16" cy="104" r="5" />
          <circle cx="8" cy="98" r="6" />
        </g>
      )}
      <g className="art-car-body">
        <path
          d="M22 112 L22 92 Q24 82 36 80 L72 78 L100 52 L164 52 L184 78 L236 82 Q248 84 248 96 L248 112 Z"
          fill="#e5484d"
          stroke="rgba(0,0,0,0.35)"
          strokeWidth="2"
        />
        <path d="M78 77 L104 57 L130 57 L130 77Z" fill="#cfe6ff" opacity="0.9" />
        <path d="M136 57 L160 57 L176 77 L136 77Z" fill="#cfe6ff" opacity="0.9" />
        <rect x="238" y="88" width="10" height="6" fill={running ? "#fff3a6" : "#d9d9d9"} />

        {/* Engine bay: only visible with the hood open */}
        <g className="art-engine" key={startKey}>
          <rect x="186" y="80" width="56" height="22" fill="#1b1e24" />
          <g className="art-part" style={{ animationDelay: "0s" }}>
            <rect x="189" y="84" width="10" height="14" fill="#3e8bf0" />
            <text x="194" y="94" className="art-part-label">1</text>
          </g>
          <g className="art-part" style={{ animationDelay: "0.4s" }}>
            <rect x="202" y="84" width="9" height="14" rx="4" fill="#f5c542" />
            <text x="206.5" y="94" className="art-part-label art-part-label--dark">2</text>
          </g>
          <g className="art-part" style={{ animationDelay: "0.8s" }}>
            {[214, 219, 224].map((x) => <rect key={x} x={x} y="84" width="3" height="10" fill="#e8ecf2" />)}
            <text x="219.5" y="101" className="art-part-label">3</text>
          </g>
          <g className="art-part" style={{ animationDelay: "1.2s" }}>
            <rect x="229" y="83" width="11" height="16" rx="2" fill="#7a818c" />
            <text x="234.5" y="94" className="art-part-label">4</text>
          </g>
        </g>

        {/* The hood swings up from its hinge at the windshield */}
        <path className="art-hood" d="M184 78 L238 82 L238 86 L184 82 Z" fill="#c93a3f" />
      </g>
      {[72, 206].map((cx) => (
        <g key={cx} className="art-wheel">
          <circle cx={cx} cy="112" r="16" fill="#1b1e24" />
          <circle cx={cx} cy="112" r="6" fill="#a9b0bb" />
          <line x1={cx} y1="98" x2={cx} y2="126" stroke="#5b616b" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Safe for the encapsulation demo ---------- */
export function SafeArt({ balanceText, event, eventKey }) {
  return (
    <svg
      className={`art-safe${event ? ` is-${event}` : ""}`}
      viewBox="0 0 220 160"
      role="img"
      aria-label={`A safe holding a private balance of ${balanceText}`}
      key={eventKey}
    >
      {event === "deposit" && <circle className="art-coin art-coin--in" cx="110" cy="0" r="7" />}
      <g className="art-safe-body">
        <rect x="50" y="14" width="120" height="122" rx="8" fill="#4b5260" stroke="#2b2f36" strokeWidth="3" />
        <rect x="98" y="8" width="24" height="5" rx="2" fill="#1b1e24" />
        <rect x="62" y="26" width="96" height="98" rx="4" fill="#5b6270" stroke="#3a404b" strokeWidth="2" />
        {/* the private balance, shown on the safe's little screen */}
        <rect x="72" y="34" width="76" height="22" rx="2" className="art-safe-screen" />
        <text x="110" y="49" className="art-safe-text">{event === "blocked" ? "DENIED" : balanceText}</text>
        <circle cx="110" cy="88" r="20" fill="#3a404b" stroke="#a9b0bb" strokeWidth="2" />
        <g className="art-safe-dial">
          <circle cx="110" cy="88" r="12" fill="#7a818c" />
          <line x1="110" y1="78" x2="110" y2="84" stroke="#1b1e24" strokeWidth="2" />
        </g>
        <rect x="146" y="80" width="6" height="18" rx="2" fill="#a9b0bb" />
        <rect x="56" y="136" width="18" height="8" fill="#2b2f36" />
        <rect x="146" y="136" width="18" height="8" fill="#2b2f36" />
      </g>
      {/* padlock: turns red when someone tries to reach the balance directly */}
      <g className="art-padlock" transform="translate(158 4)">
        <path d="M5 13 V8 a7 7 0 0 1 14 0 V13" fill="none" strokeWidth="3" />
        <rect x="1" y="13" width="22" height="17" rx="3" />
      </g>
      {event === "withdraw" && <circle className="art-coin art-coin--out" cx="110" cy="128" r="7" />}
    </svg>
  );
}
