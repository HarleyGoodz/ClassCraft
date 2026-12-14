/*
 * ScenarioLive.jsx: the "in real life" panel next to each Four OOP Pillars scenario diagram.
 * Purpose: shows the two child classes of a scenario as actual things the learner controls,
 * so each pillar is something you can see happen, not just a highlighted line.
 * What it does: draws both objects (a light bulb and a thermostat, a bus and a bicycle...)
 * and gives buttons for the parent class's two methods. Calling the first one on both
 * objects makes each react in its own way (polymorphism). Each object shows its private
 * state, which only changes through the buttons (encapsulation). The selected pillar adds
 * labels: what both inherited (inheritance), or a note that the controls only know the
 * parent class (abstraction).
 */
import { useState } from "react";
import LessonFeedback from "./LessonFeedback";

/* ---------- Drawings, one per child class (viewBox 0 0 120 100) ---------- */
function VideoLesson({ active }) {
  return (
    <>
      <rect x="8" y="10" width="104" height="66" rx="4" fill="#20252e" stroke="#4b5260" strokeWidth="2" />
      <rect x="14" y="16" width="92" height="50" fill={active ? "#1f4f8f" : "#0b0d12"} />
      {active ? (
        <>
          <path d="M14 66 L40 38 L58 56 L72 44 L106 66Z" fill="#30a46c" />
          <circle cx="88" cy="28" r="6" fill="#f5c542" />
          <rect x="14" y="62" width="92" height="4" fill="#0b0d12" />
          <rect className="live-progress" x="14" y="62" width="92" height="4" fill="#e5484d" />
        </>
      ) : (
        <path d="M52 30 L52 52 L72 41Z" fill="#e8ecf2" />
      )}
      <rect x="54" y="76" width="12" height="10" fill="#4b5260" />
      <rect x="40" y="86" width="40" height="4" fill="#4b5260" />
    </>
  );
}

function Quiz({ active }) {
  return (
    <>
      <rect x="24" y="6" width="72" height="88" rx="3" fill="#f4efe4" />
      <rect x="32" y="14" width="40" height="6" fill="#6b604f" />
      {[32, 50, 68].map((y, i) => (
        <g key={y}>
          <rect x="32" y={y} width="10" height="10" fill="none" stroke="#6b604f" strokeWidth="1.5" />
          <rect x="48" y={y + 3} width="40" height="4" fill="#c9bfae" />
          {active && (
            <path
              className="live-check"
              style={{ animationDelay: `${i * 0.3}s` }}
              d={`M33 ${y + 5} L37 ${y + 9} L44 ${y - 2}`}
              stroke="#30a46c"
              strokeWidth="3"
              fill="none"
            />
          )}
        </g>
      ))}
    </>
  );
}

function Light({ active }) {
  return (
    <>
      {active && (
        <g className="live-rays" stroke="#f5c542" strokeWidth="3" strokeLinecap="round">
          <line x1="60" y1="4" x2="60" y2="0" />
          <line x1="24" y1="38" x2="16" y2="38" />
          <line x1="96" y1="38" x2="104" y2="38" />
          <line x1="34" y1="12" x2="28" y2="6" />
          <line x1="86" y1="12" x2="92" y2="6" />
        </g>
      )}
      {active && <circle cx="60" cy="38" r="34" fill="#f5c542" opacity="0.18" className="live-glow" />}
      <circle cx="60" cy="38" r="24" fill={active ? "#ffe680" : "#3a404b"} stroke="#a9b0bb" strokeWidth="2" />
      <path d="M52 44 Q56 30 60 44 Q64 30 68 44" stroke={active ? "#e5484d" : "#7a818c"} strokeWidth="2" fill="none" />
      <rect x="50" y="62" width="20" height="18" rx="2" fill="#a9b0bb" />
      <line x1="50" y1="68" x2="70" y2="68" stroke="#7a818c" strokeWidth="2" />
      <line x1="50" y1="74" x2="70" y2="74" stroke="#7a818c" strokeWidth="2" />
    </>
  );
}

function Thermostat({ active }) {
  return (
    <>
      {active && (
        <g className="live-heat" stroke="#e5484d" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M44 10 Q40 5 44 0" />
          <path d="M60 10 Q56 5 60 0" />
          <path d="M76 10 Q72 5 76 0" />
        </g>
      )}
      <circle cx="60" cy="54" r="38" fill="#20252e" stroke={active ? "#e5484d" : "#4b5260"} strokeWidth="5" />
      <circle cx="60" cy="54" r="28" fill="#0b0d12" />
      <text x="60" y="62" className="live-big-text" fill={active ? "#ff8a80" : "#a9b0bb"}>
        {active ? "24°" : "20°"}
      </text>
    </>
  );
}

function CreditCard({ active }) {
  return (
    <>
      <g className={active ? "live-swipe" : ""}>
        <rect x="8" y="20" width="104" height="64" rx="8" fill="#3e5fbf" />
        <rect x="8" y="32" width="104" height="10" fill="#1b2a5a" />
        <rect x="18" y="50" width="16" height="12" rx="2" fill="#f5c542" />
        <text x="20" y="76" className="live-small-text">•••• 4821</text>
      </g>
      {active && <text x="96" y="16" className="live-pop-text">-₱500</text>}
    </>
  );
}

function GCash({ active }) {
  return (
    <>
      <rect x="36" y="6" width="48" height="88" rx="8" fill="#20252e" stroke="#4b5260" strokeWidth="2" />
      <rect x="40" y="14" width="40" height="70" rx="2" fill="#1d6ff2" />
      <circle cx="60" cy="38" r="10" fill="#e8ecf2" />
      <text x="60" y="42" className="live-logo">G</text>
      <rect x="46" y="58" width="28" height="8" rx="4" fill="#e8ecf2" opacity="0.8" />
      {active && (
        <>
          <circle className="live-coin" cx="60" cy="60" r="6" fill="#f5c542" stroke="#b8860b" />
          <text x="98" y="16" className="live-pop-text">-₱500</text>
        </>
      )}
    </>
  );
}

function Warrior({ active }) {
  return (
    <>
      <circle cx="54" cy="24" r="10" fill="#e0b48a" />
      <rect x="44" y="14" width="20" height="6" fill="#7a818c" />
      <rect x="44" y="36" width="20" height="30" rx="3" fill="#7a818c" />
      <rect x="46" y="66" width="7" height="22" fill="#3a404b" />
      <rect x="55" y="66" width="7" height="22" fill="#3a404b" />
      <path d="M28 40 L40 40 L40 58 Q34 66 28 58Z" fill="#8f6233" stroke="#5f4122" strokeWidth="2" />
      <g className={active ? "live-sword" : ""}>
        <rect x="64" y="42" width="6" height="6" fill="#8f6233" />
        <rect x="66" y="10" width="3" height="34" fill="#d9dde3" />
        <rect x="62" y="42" width="11" height="3" fill="#5f4122" />
      </g>
      {active && <path className="live-slash" d="M76 12 Q100 34 80 60" stroke="#e8ecf2" strokeWidth="3" fill="none" />}
    </>
  );
}

function Mage({ active }) {
  return (
    <>
      <polygon points="54,2 42,22 66,22" fill="#7a4bb3" />
      <circle cx="54" cy="28" r="9" fill="#e0b48a" />
      <polygon points="40,88 54,36 68,88" fill="#7a4bb3" />
      <line x1="72" y1="20" x2="72" y2="88" stroke="#8f6233" strokeWidth="3" />
      <circle cx="72" cy="18" r="6" fill={active ? "#9ecbff" : "#5b6270"} className={active ? "live-orb" : ""} />
      {active && <circle className="live-spell" cx="80" cy="18" r="7" fill="#9ecbff" />}
    </>
  );
}

function Bus({ active }) {
  return (
    <>
      <line x1="0" y1="88" x2="120" y2="88" className="live-road" />
      <g className={active ? "live-drive" : ""}>
        <rect x="6" y="30" width="108" height="46" rx="6" fill="#f5c542" />
        {[14, 36, 58, 80].map((x) => <rect key={x} x={x} y="36" width="18" height="14" fill="#cfe6ff" />)}
        <rect x="100" y="36" width="10" height="30" fill="#cfe6ff" />
        <rect x="6" y="58" width="108" height="4" fill="#e5484d" />
      </g>
      {[28, 92].map((cx) => (
        <g key={cx} className={active ? "live-wheel is-spinning" : "live-wheel"}>
          <circle cx={cx} cy="78" r="10" fill="#1b1e24" />
          <circle cx={cx} cy="78" r="4" fill="#a9b0bb" />
          <line x1={cx} y1="70" x2={cx} y2="86" stroke="#5b616b" strokeWidth="2" />
        </g>
      ))}
    </>
  );
}

function Bicycle({ active }) {
  return (
    <>
      <line x1="0" y1="88" x2="120" y2="88" className="live-road" />
      {[30, 90].map((cx) => (
        <g key={cx} className={active ? "live-wheel is-spinning" : "live-wheel"}>
          <circle cx={cx} cy="70" r="17" fill="none" stroke="#e8ecf2" strokeWidth="3" />
          <line x1={cx} y1="53" x2={cx} y2="87" stroke="#7a818c" strokeWidth="1.5" />
          <line x1={cx - 17} y1="70" x2={cx + 17} y2="70" stroke="#7a818c" strokeWidth="1.5" />
        </g>
      ))}
      <path d="M30 70 L52 70 L74 44 L46 44 Z M52 70 L46 44 M74 44 L90 70" stroke="#30a46c" strokeWidth="3.5" fill="none" strokeLinejoin="round" />
      <path d="M40 40 L54 40" stroke="#1b1e24" strokeWidth="4" strokeLinecap="round" />
      <path d="M74 44 L78 32 L86 32" stroke="#a9b0bb" strokeWidth="3" fill="none" strokeLinecap="round" />
      {active && (
        <g className="live-speed" stroke="#a9b0bb" strokeWidth="2" strokeLinecap="round">
          <line x1="0" y1="50" x2="10" y2="50" />
          <line x1="2" y1="60" x2="12" y2="60" />
        </g>
      )}
    </>
  );
}

const DRAWINGS = { VideoLesson, Quiz, Light, Thermostat, CreditCard, GCash, Warrior, Mage, Bus, Bicycle };

/* ---------- What each scenario's methods do ---------- */
// state: the private attribute shown on each object; first/second: the parent's two methods.
const BEHAVIOUR = {
  LearningResource: {
    state: "completed",
    start: [false, false],
    first: { call: "open()", apply: (v) => v, says: ["plays the video", "starts the quiz"] },
    second: { call: "markComplete()", apply: () => true, stops: false },
  },
  SmartDevice: {
    state: "isOn",
    start: [false, false],
    first: { call: "turnOn()", apply: () => true, says: ["lights the room", "starts heating"] },
    second: { call: "turnOff()", apply: () => false, stops: true },
  },
  PaymentMethod: {
    state: "balance",
    start: [5000, 1500],
    first: { call: "pay(500)", apply: (v) => Math.max(0, v - 500), says: ["charges the card", "sends from the wallet"] },
    second: { call: "getBalance()", apply: (v) => v, stops: true },
  },
  Character: {
    state: "health",
    start: [100, 70],
    first: { call: "attack()", apply: (v) => v, says: ["swings a sword", "casts a spell"] },
    second: { call: "takeDamage(10)", apply: (v) => Math.max(0, v - 10), stops: true },
  },
  Vehicle: {
    state: "speed",
    start: [0, 0],
    first: { call: "move()", apply: (_, i) => (i === 0 ? 40 : 15), says: ["drives the route", "pedals forward"] },
    second: { call: "stop()", apply: () => 0, stops: true },
  },
};

const format = (name, value) =>
  name === "balance" ? `₱${value.toLocaleString("en-PH", { minimumFractionDigits: 2 })}` : String(value);

export default function ScenarioLive({ scenario, pillar }) {
  const behaviour = BEHAVIOUR[scenario.parent];
  const [values, setValues] = useState(behaviour?.start ?? [0, 0]);
  const [active, setActive] = useState(false);
  const [last, setLast] = useState(null); // { which, n }

  if (!behaviour) return null;
  const children = [scenario.childOne, scenario.childTwo];
  const inherited = [...scenario.attributes, ...scenario.parentMethods].map((m) =>
    m.replace(/^[-+]\s*/, "").split(/[:(\s]/)[0],
  );

  function call(which) {
    const method = behaviour[which];
    setValues((current) => current.map((v, i) => method.apply(v, i)));
    if (which === "first") setActive(true);
    else if (method.stops) setActive(false);
    setLast((prev) => ({ which, n: (prev?.n ?? 0) + 1 }));
  }

  let message = null;
  if (last?.which === "first") {
    message = `Both got the same ${behaviour.first.call} call, but the ${children[0]} ${behaviour.first.says[0]} and the ${children[1]} ${behaviour.first.says[1]}.`;
  } else if (last?.which === "second") {
    message = `${behaviour.second.call} is written once in ${scenario.parent}, and both objects use it the same way.`;
  }

  return (
    <div className="scenario-live">
      <span className="scenario-live-title">In real life</span>
      {pillar === "Abstraction" && (
        <p className="scenario-live-note">
          These buttons only know <strong>{scenario.parent}</strong>. They don&apos;t know or care
          which kind of object they are controlling.
        </p>
      )}
      <div className="scenario-live-things">
        {children.map((name, i) => {
          const Drawing = DRAWINGS[name];
          return (
            <div key={name} className="scenario-live-thing">
              <svg viewBox="0 0 120 100" className="scenario-live-art" role="img" aria-label={name} key={`${name}-${last?.n ?? 0}`}>
                {Drawing && <Drawing active={active} />}
              </svg>
              <strong>{name}</strong>
              {pillar === "Polymorphism" && active && (
                <span className="scenario-live-result">{behaviour.first.says[i]}</span>
              )}
              <span className={`scenario-live-state${pillar === "Encapsulation" ? " is-emphasis" : ""}`}>
                {pillar === "Encapsulation" && (
                  <svg className="scenario-live-lock" viewBox="0 0 12 15" aria-label="private">
                    <path d="M2 6 V3.5 a4 4 0 0 1 8 0 V6" />
                    <rect x="0" y="6" width="12" height="9" rx="1.5" />
                  </svg>
                )}
                - {behaviour.state}: {format(behaviour.state, values[i])}
              </span>
              {pillar === "Inheritance" && (
                <span className="scenario-live-inherited">
                  from {scenario.parent}: {inherited.join(", ")}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="lesson-btn-row scenario-live-controls">
        <button type="button" className="lesson-btn lesson-btn--primary" onClick={() => call("first")}>
          {behaviour.first.call} on both
        </button>
        <button type="button" className="lesson-btn lesson-btn--secondary" onClick={() => call("second")}>
          {behaviour.second.call} on both
        </button>
      </div>
      {pillar === "Encapsulation" && (
        <p className="scenario-live-note">
          {behaviour.state} is private. The only way to change it is through the methods above.
        </p>
      )}
      {message && (
        <LessonFeedback tone="ok" key={last.n}>
          {message}
        </LessonFeedback>
      )}
    </div>
  );
}
