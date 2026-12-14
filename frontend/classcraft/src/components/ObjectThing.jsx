/*
 * ObjectThing.jsx: a drawing of one object (used by LiveObject.jsx).
 * Purpose: shows an object as an actual thing (a red car, a dog, a phone with its battery)
 * instead of only a list of values, so learners see that values describe a real thing.
 * What it does: draws one SVG for the object's class using its current values. The drawing
 * follows the values (a running car drives, a phone's battery bar matches batteryLevel), and
 * the last method called plays its own animation (a car skids when it brakes, a dog barks).
 * `actionKey` changes on every method call so the same animation can play again.
 *
 * Building (Class Construction): every class member draws one part of the thing. "class" is
 * the class name piece, and the rest are attribute or method names. Pass `build` (a Set of the
 * members placed so far) to draw only those parts, and
 * `broken` (a Set) to show parts from wrongly placed pieces in red.
 */

const CAR_COLORS = {
  red: "#e5484d",
  blue: "#3e8bf0",
  green: "#30a46c",
  yellow: "#f5c542",
  black: "#2b2f36",
  white: "#e8ecf2",
};

const DOG_FUR = {
  Aspin: { fur: "#c8945a", dark: "#8f6233" },
  Poodle: { fur: "#efe7da", dark: "#c9b9a1" },
};

const UNPAINTED = "#8d949e";
const UNPAINTED_DARK = "#5f6670";
const BOOK_COVERS = ["#b5452f", "#3d6fb6", "#2f7d5b", "#7a4bb3"];
const SHIRTS = ["#3e8bf0", "#e5484d", "#30a46c"];

// Splits text into short lines so it fits on a book cover.
function wrapWords(text, max) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

// What a drawing needs to know about building: which parts exist and which are broken.
function makeBuild(build, broken) {
  const has = (...members) => !build || members.some((m) => build.has(m));
  // Wraps one part. It pops in when it first appears, and wobbles in red when broken.
  const part = (members, children) => {
    const list = [].concat(members);
    if (!has(...list)) return null;
    if (!build) return <g key={list.join("+")}>{children}</g>;
    const isBroken = list.some((m) => broken?.has(m));
    return (
      <g key={list.join("+")} className={`thing-part${isBroken ? " is-broken" : ""}`}>
        {children}
      </g>
    );
  };
  return { has, part, complete: !build };
}

const Road = () => <line x1="0" y1="101" x2="200" y2="101" className="thing-road" />;

function Car({ values, previous, action, b }) {
  const color = b.has("color") ? CAR_COLORS[values.color] ?? values.color ?? UNPAINTED : UNPAINTED;
  const running = b.complete && values.isRunning === "true";
  const moving = running && Number(values.speed) > 0;
  const braking = action === "brake" && Number(previous.speed) > 0;
  const classes = [
    "thing-car",
    running && "is-running",
    moving && "is-moving",
    braking && "is-braking",
    action === "start" && "is-starting",
    action === "accelerate" && moving && "is-accelerating",
  ].filter(Boolean).join(" ");

  return (
    <g className={classes}>
      <Road />
      {braking && (
        <g className="thing-skid">
          <line x1="14" y1="101" x2="58" y2="101" />
          <line x1="104" y1="101" x2="148" y2="101" />
        </g>
      )}
      {moving && (
        <g className="thing-speed-lines">
          <line x1="2" y1="58" x2="22" y2="58" />
          <line x1="8" y1="70" x2="24" y2="70" />
          <line x1="0" y1="82" x2="18" y2="82" />
        </g>
      )}
      {running && (
        <g className="thing-exhaust">
          <circle cx="24" cy="86" r="4" />
          <circle cx="16" cy="82" r="5" />
          <circle cx="7" cy="76" r="6" />
        </g>
      )}
      <g className="thing-car-whole">
        <g className="thing-car-body">
          {b.part(["class", "color"], (
            <>
              <path
                d="M36 68 L58 44 L124 44 L148 68 L178 71 Q186 72 186 80 L186 88 L28 88 L28 76 Q28 68 36 68Z"
                fill={color}
                stroke="rgba(0,0,0,0.35)"
                strokeWidth="2"
              />
              <path d="M63 49 L88 49 L88 67 L44 67Z" fill="#cfe6ff" opacity="0.9" />
              <path d="M94 49 L121 49 L140 67 L94 67Z" fill="#cfe6ff" opacity="0.9" />
            </>
          ))}
          {b.part("accelerate", <path d="M30 66 L30 56 L46 56 L42 66Z" fill="#2b2f36" />)}
          {b.part("isRunning", <rect x="178" y="74" width="8" height="5" fill={running ? "#fff3a6" : "#d9d9d9"} />)}
          {b.part("brake", <rect x="28" y="73" width="6" height="6" className="thing-brake-light" />)}
          {b.part("start", <rect x="20" y="82" width="10" height="4" fill="#5b616b" />)}
          {b.part(["brand", "plateNumber"], (
            <>
              <rect x="88" y="74" width="44" height="12" rx="2" fill="rgba(0,0,0,0.25)" />
              <text x="110" y="83" className="thing-label">{values.brand ?? values.plateNumber}</text>
            </>
          ))}
        </g>
        {b.part("speed", [62, 152].map((cx) => (
          <g key={cx} className="thing-wheel">
            <circle cx={cx} cy="90" r="12" fill="#1b1e24" />
            <circle cx={cx} cy="90" r="5" fill="#a9b0bb" />
            <line x1={cx} y1="80" x2={cx} y2="100" stroke="#5b616b" strokeWidth="2" />
          </g>
        )))}
      </g>
    </g>
  );
}

function Dog({ values, action, b }) {
  const { fur, dark } = b.has("breed")
    ? DOG_FUR[values.breed] ?? { fur: "#b98a5e", dark: "#7c5734" }
    : { fur: UNPAINTED, dark: UNPAINTED_DARK };
  const fluffy = b.has("breed") && values.breed === "Poodle";
  const candles = Math.min(6, Math.max(1, Number(values.age) || 1));
  return (
    <g className={`thing-dog${action ? ` is-${action}` : ""}`}>
      <Road />
      {b.part("getAge", (
        <path className="thing-dog-tail" d="M52 60 Q36 46 42 32" stroke={fur} strokeWidth="7" fill="none" strokeLinecap="round" />
      ))}
      {b.part(["class", "breed"], (
        <>
          {[60, 74, 104, 118].map((x) => (
            <rect key={x} x={x} y="72" width="10" height="28" rx="4" fill={dark} />
          ))}
          <ellipse cx="90" cy="64" rx="42" ry="20" fill={fur} />
          {fluffy && (
            <g fill={fur}>
              <circle cx="56" cy="60" r="12" />
              <circle cx="122" cy="58" r="12" />
              <circle cx="90" cy="48" r="12" />
            </g>
          )}
          <g className="thing-dog-head">
            <circle cx="138" cy="42" r="19" fill={fur} />
            {fluffy && <circle cx="134" cy="24" r="10" fill={fur} />}
            <ellipse cx="155" cy="49" rx="12" ry="9" fill={fur} />
            <circle cx="142" cy="37" r="2.6" fill="#1b1e24" />
          </g>
        </>
      ))}
      {b.part("age", <path d="M126 28 Q116 44 126 56 Q134 42 132 28Z" fill={dark} />)}
      {b.part("bark", (
        <g className="thing-dog-head">
          <circle cx="166" cy="46" r="3.5" fill="#1b1e24" />
          <path d="M152 56 Q158 61 165 56" stroke="#5a2e1d" strokeWidth="2" fill="none" />
        </g>
      ))}
      {b.part("name", (
        <>
          <path d="M122 56 L132 64" stroke="#e5484d" strokeWidth="5" strokeLinecap="round" />
          <circle cx="128" cy="68" r="4" fill="#f5c542" />
        </>
      ))}
      {b.part("eat", !b.complete || action === "eat" ? (
        <g className={action === "eat" ? "thing-pop" : ""}>
          <ellipse cx="176" cy="96" rx="18" ry="5" fill="#3e8bf0" />
          {action === "eat" && (
            <>
              <circle cx="170" cy="91" r="3" fill="#8f6233" />
              <circle cx="178" cy="90" r="3" fill="#8f6233" />
              <circle cx="184" cy="92" r="3" fill="#8f6233" />
            </>
          )}
        </g>
      ) : null)}
      {action === "bark" && <text x="184" y="30" className="thing-woof">WOOF!</text>}
      {action === "getAge" && (
        <g className="thing-pop">
          <rect x="164" y="80" width="30" height="20" fill="#f4b6c2" stroke="#c96a7d" />
          {Array.from({ length: candles }, (_, i) => (
            <g key={i}>
              <rect x={167 + i * 4.5} y="70" width="2" height="10" fill="#3e8bf0" />
              <circle className="thing-flame" cx={168 + i * 4.5} cy="68" r="1.8" fill="#f5c542" />
            </g>
          ))}
          <text x="179" y="94" className="thing-label">{values.age}</text>
        </g>
      )}
    </g>
  );
}

function Phone({ values, action }) {
  const level = Math.max(0, Math.min(100, Number(values.batteryLevel) || 0));
  const on = values.isOn === "true";
  const batteryColor = level > 50 ? "#30a46c" : level > 20 ? "#f5c542" : "#e5484d";
  const calling = action === "call" && on;
  return (
    <g className={`thing-phone${calling ? " is-calling" : ""}`}>
      <g className="thing-phone-body">
        <rect x="52" y="4" width="62" height="102" rx="10" fill="#20252e" stroke="#4b5260" strokeWidth="2" />
        <rect x="57" y="14" width="52" height="82" rx="3" fill={on ? "#1f4f8f" : "#0b0d12"} />
        {on && (
          <>
            <text x="83" y="42" className="thing-phone-time">{calling ? "📞" : "9:41"}</text>
            <text x="83" y="56" className="thing-label">{calling ? "Calling..." : values.model}</text>
            <rect x="94" y="18" width="11" height="5" fill="none" stroke="#e8ecf2" strokeWidth="1" />
            <rect x="94.5" y="18.5" width={(10 * level) / 100} height="4" fill={batteryColor} />
          </>
        )}
        {!on && <text x="83" y="58" className="thing-label thing-label--faint">off</text>}
        <circle cx="83" cy="101" r="2.5" fill="#4b5260" />
        <text x="83" y="11" className="thing-label thing-label--tiny">{values.brand}</text>
      </g>
      {calling && (
        <g className="thing-ring">
          <path d="M40 30 Q32 40 40 50" />
          <path d="M32 24 Q20 40 32 56" />
          <path d="M126 30 Q134 40 126 50" />
        </g>
      )}
      <g>
        <rect x="130" y="42" width="50" height="24" rx="3" fill="none" stroke="#a9b0bb" strokeWidth="2" />
        <rect x="180" y="49" width="4" height="10" fill="#a9b0bb" />
        <rect className="thing-battery-fill" x="133" y="45" width={(44 * level) / 100} height="18" fill={batteryColor} />
        <text x="155" y="82" className="thing-label">{level}%</text>
        {action === "charge" && (
          <>
            <path className="thing-cable" d="M83 106 Q83 116 120 112 T196 100" />
            <path className="thing-bolt" d="M158 30 L150 44 L157 44 L152 56 L163 40 L156 40 Z" fill="#f5c542" />
          </>
        )}
      </g>
    </g>
  );
}

function Book({ values, action, variant, b }) {
  const cover = BOOK_COVERS[variant % BOOK_COVERS.length];
  const thickness = Math.max(4, Math.min(14, Math.round(Number(values.pages) / 40)));
  if (action === "open") {
    return (
      <g className="thing-book is-open">
        <path d="M100 18 Q70 10 36 16 L36 98 Q70 92 100 100 Z" fill="#f4efe4" stroke={cover} strokeWidth="3" />
        <path d="M100 18 Q130 10 164 16 L164 98 Q130 92 100 100 Z" fill="#f4efe4" stroke={cover} strokeWidth="3" />
        {[32, 42, 52, 62, 72, 82].map((y) => (
          <g key={y} stroke="#b9b0a0" strokeWidth="1.5">
            <line x1="46" y1={y} x2="92" y2={y + 1} />
            <line x1="108" y1={y + 1} x2="154" y2={y} />
          </g>
        ))}
        <text x="68" y="26" className="thing-label thing-label--ink">p. 1</text>
      </g>
    );
  }
  const titleLines = wrapWords(values.title, 11);
  return (
    <g className={`thing-book${action === "getTitle" ? " is-reading" : ""}`}>
      {b.part("pages", (
        <>
          <rect x="130" y="14" width={thickness} height="86" fill="#f4efe4" stroke="#c9bfae" />
          <text x={134 + thickness} y="60" className="thing-label thing-label--start">{values.pages} pages</text>
        </>
      ))}
      {b.part("class", (
        <>
          <rect x="66" y="10" width="64" height="90" rx="3" fill={cover} stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
          <rect x="66" y="10" width="8" height="90" fill="rgba(0,0,0,0.2)" />
        </>
      ))}
      {b.part("getTitle", <rect className="thing-title-glow" x="76" y="24" width="52" height={titleLines.length * 12 + 2} rx="2" />)}
      {b.part("title", titleLines.map((line, i) => (
        <text key={line} x="102" y={34 + i * 12} className="thing-label thing-label--bold">{line}</text>
      )))}
      {b.part("author", <text x="102" y="88" className="thing-label thing-label--tiny">{values.author}</text>)}
      {b.part("isBorrowed", <path d="M116 98 L116 108 L120 104 L124 108 L124 98Z" fill="#e5484d" />)}
      {b.part("open", <rect x="126" y="50" width="8" height="12" rx="2" fill="#f5c542" />)}
      {b.part("borrow", (
        <g>
          <rect x="78" y="62" width="22" height="10" fill="#f4efe4" />
          {[80, 83, 85, 88, 91, 93, 96].map((x) => (
            <line key={x} x1={x} y1="63" x2={x} y2="71" stroke="#1b1e24" strokeWidth="1.2" />
          ))}
        </g>
      ))}
      {b.complete && values.isBorrowed === "true" && (
        <g className={action === "borrow" ? "thing-stamp" : ""}>
          <rect x="70" y="50" width="56" height="16" fill="none" stroke="#e5484d" strokeWidth="2" transform="rotate(-14 98 58)" />
          <text x="98" y="62" className="thing-label thing-label--stamp" transform="rotate(-14 98 58)">BORROWED</text>
        </g>
      )}
    </g>
  );
}

const coinCount = (balance) => Math.min(16, Math.max(0, Math.round((Number(balance) || 0) / 1000)));

function BankAccount({ values, previous, action, b }) {
  const balance = Number(values.balance) || 0;
  const coins = coinCount(values.balance);
  const previousCoins = coinCount(previous.balance);
  const total = Math.max(coins, previousCoins);
  return (
    <g className={`thing-bank${action === "getBalance" ? " is-checking" : ""}`}>
      {b.part("class", <rect x="6" y="22" width="112" height="70" rx="8" fill="#2f6f4f" stroke="rgba(0,0,0,0.35)" strokeWidth="2" />)}
      {b.part("getBalance", <rect x="6" y="48" width="112" height="6" fill="rgba(0,0,0,0.3)" />)}
      {b.part("withdraw", <rect x="16" y="30" width="18" height="13" rx="2" fill="#f5c542" />)}
      {b.part("accountNumber", (
        <text x="16" y="66" className="thing-label thing-label--start thing-label--tiny">{values.accountNumber}</text>
      ))}
      {b.part("owner", (
        <>
          <text x="16" y="76" className="thing-label thing-label--start thing-label--tiny">OWNER</text>
          <text x="16" y="87" className="thing-label thing-label--start thing-label--bold">{values.owner}</text>
        </>
      ))}
      {b.part("balance", (
        <text x="108" y="42" className="thing-label thing-label--end thing-balance">
          ₱{balance.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
        </text>
      ))}
      {b.part("deposit", Array.from({ length: total }, (_, i) => {
        const column = Math.floor(i / 8);
        const row = i % 8;
        const state = i >= coins ? " is-leaving" : i >= previousCoins ? " is-new" : "";
        return (
          <ellipse
            key={i}
            className={`thing-coin${state}`}
            style={{ animationDelay: `${(i - Math.min(coins, previousCoins)) * 0.06}s` }}
            cx={142 + column * 30}
            cy={96 - row * 8}
            rx="12"
            ry="4.5"
            fill="#f5c542"
            stroke="#b8860b"
            strokeWidth="1.5"
          />
        );
      }))}
    </g>
  );
}

// Ana Reyes, so the student is drawn as a girl: long hair (updateName) and a skirt.
function Student({ values, action, variant, b }) {
  const shirt = SHIRTS[variant % SHIRTS.length];
  return (
    <g className={`thing-student${action ? ` is-${action}` : ""}`}>
      <Road />
      {b.part("promoteYearLevel", <rect x="30" y="46" width="14" height="28" rx="4" fill="#7a4bb3" />)}
      {b.part("class", (
        <>
          <rect x="47" y="84" width="7" height="17" fill="#e0b48a" />
          <rect x="58" y="84" width="7" height="17" fill="#e0b48a" />
          <rect x="45" y="97" width="10" height="4" rx="2" fill="#2b2f36" />
          <rect x="57" y="97" width="10" height="4" rx="2" fill="#2b2f36" />
          <rect x="40" y="44" width="32" height="30" rx="6" fill={shirt} />
          <path d="M40 70 L72 70 L78 88 L34 88Z" fill="#2b2f36" />
          <g className="thing-student-head">
            <circle cx="56" cy="30" r="14" fill="#e0b48a" />
            <circle cx="61" cy="30" r="1.8" fill="#1b1e24" />
            <path d="M58 37 Q62 39 66 36" stroke="#5a2e1d" strokeWidth="1.5" fill="none" />
          </g>
        </>
      ))}
      {b.part("updateName", (
        <g className="thing-student-head">
          <path d="M41 48 Q37 30 42 20 Q50 10 60 13 Q72 16 71 30 Q63 22 52 24 Q46 30 47 48Z" fill="#2b1d14" />
          <circle cx="66" cy="19" r="3.2" fill="#f472b6" />
        </g>
      ))}
      {b.part("idNumber", (
        <g className="thing-id-card">
          <line x1="50" y1="44" x2="56" y2="56" stroke="#e8ecf2" strokeWidth="1" />
          <line x1="62" y1="44" x2="56" y2="56" stroke="#e8ecf2" strokeWidth="1" />
          <rect x="49" y="56" width="15" height="11" fill="#e8ecf2" />
          <text x="56.5" y="64" className="thing-label thing-label--ink thing-label--tiny">ID</text>
        </g>
      ))}
      {b.part("submitAssignment", <rect x="70" y="48" width="16" height="7" rx="3" fill={shirt} />)}
      {action === "submitAssignment" && (
        <>
          <g className="thing-paper">
            <rect x="84" y="40" width="14" height="18" fill="#f4efe4" stroke="#b9b0a0" />
            <line x1="87" y1="46" x2="95" y2="46" stroke="#b9b0a0" />
            <line x1="87" y1="50" x2="95" y2="50" stroke="#b9b0a0" />
          </g>
          <rect x="170" y="84" width="26" height="12" fill="none" stroke="#a9b0bb" strokeWidth="2" />
          <text x="183" y="106" className="thing-label thing-label--tiny">tray</text>
        </>
      )}
      {b.part("fullName", (
        <text x="108" y="34" className={`thing-label thing-label--start thing-label--bold${action === "updateName" ? " thing-flash" : ""}`}>
          {values.fullName}
        </text>
      ))}
      {b.part("getIdNumber", (
        <text x="108" y="50" className={`thing-label thing-label--start${action === "getIdNumber" ? " thing-flash" : ""}`}>
          ID {values.idNumber}
        </text>
      ))}
      {b.part("yearLevel", (
        <g className={action === "promoteYearLevel" ? "thing-pop" : ""}>
          <rect x="108" y="58" width="46" height="16" rx="8" fill="#30a46c" />
          <text x="131" y="69" className="thing-label">Year {values.yearLevel}</text>
          {action === "promoteYearLevel" && (
            <text x="160" y="70" className="thing-woof thing-woof--small">★</text>
          )}
        </g>
      ))}
    </g>
  );
}

const DRAWINGS = { Car, Dog, Phone, Book, BankAccount, Student };
const FULL = makeBuild(null, null);

export default function ObjectThing({
  className,
  values,
  previous = values,
  action = "",
  actionKey = 0,
  variant = 0,
  build = null,
  broken = null,
}) {
  const Drawing = DRAWINGS[className];
  // While building, nothing is drawn until the first piece is placed.
  if (!Drawing || build?.size === 0) return null;
  const drawingProps = { values, previous, variant };
  return (
    <svg className="object-thing" viewBox="0 0 200 110" role="img" aria-label={`A drawing of this ${className}`}>
      {build ? (
        <Drawing {...drawingProps} action="" b={makeBuild(build, broken)} />
      ) : (
        // A new key on every method call restarts that method's animation.
        <g key={actionKey}>
          <Drawing {...drawingProps} action={action} b={FULL} />
        </g>
      )}
    </svg>
  );
}
