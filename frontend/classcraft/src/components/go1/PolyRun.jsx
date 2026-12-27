// Polymorphism check, after Check: under each subclass the app calls the method on a real object
// of that subclass. The call presses the object's button, the values it uses light up, it works
// its sum, and the answer pops off it. A line that isn't an override yet can't reach the
// object's own way: the press bounces off, and the note says so without giving the line.
// Timing is CSS: --at (set on the card) is when this card's turn starts.
import { useEffect, useId, useRef, useState } from "react";
import { POLY_OBJECTS } from "../../questionBank/go4Concepts";

const lower = (name) => name.charAt(0).toLowerCase() + name.slice(1);

// The first number in a value counts up from 0 when its element's animation starts.
function CountUp({ text, className }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(text);
  useEffect(() => {
    const match = text.match(/\d[\d,]*(\.\d+)?/);
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!match || still || !ref.current) { setShown(text); return undefined; }
    const target = Number(match[0].replace(/,/g, ""));
    const places = match[1] ? match[1].length - 1 : 0;
    const format = (v) => (match[0].includes(",")
      ? v.toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places })
      : v.toFixed(places));
    const wait = parseFloat(getComputedStyle(ref.current).animationDelay) * 1000 || 0;
    const start = performance.now() + wait;
    let frame;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / 700));
      setShown(text.replace(match[0], format(target * (1 - (1 - p) ** 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return <span ref={ref} className={className}>{shown}</span>;
}

// A drawing of the shape with its sizes. area() fills it from the bottom; other calls trace its edge.
const SHAPES = {
  circle: { d: "M100 42 A30 30 0 1 1 40 42 A30 30 0 1 1 100 42 Z", marks: [["M70 42 H100", 85, 37]] },
  square: { d: "M43 15 H97 V69 H43 Z", marks: [["", 70, 81]] },
  triangle: { d: "M30 72 H110 L70 14 Z", marks: [["", 70, 83], ["M70 14 V72", 76, 50]] },
  rectangle: { d: "M20 24 H120 V64 H20 Z", marks: [["", 70, 77], ["", 127, 47]] },
};
function ShapeDrawing({ shape, fields, fills }) {
  const clip = useId();
  const { d, marks } = SHAPES[shape];
  return (
    <svg className="go4-obj-svg" viewBox="0 0 140 86" aria-hidden="true">
      <clipPath id={clip}><path d={d} /></clipPath>
      {fills && <rect className="go4-obj-fill" x="0" y="0" width="140" height="86" clipPath={`url(#${clip})`} />}
      <path className="go4-obj-edge" d={d} />
      {!fills && <path className="go4-obj-trace" d={d} pathLength="1" />}
      {marks.map(([line, x, y], j) => (
        <g key={j} className="go4-obj-mark" style={{ "--f": j }}>
          {line && <path d={line} />}
          <text x={x} y={y}>{fields[j]?.[1]}</text>
        </g>
      ))}
    </svg>
  );
}

function Field({ field, j }) {
  const [label, value, after] = field;
  return (
    <div className="sc-thing-row go4-obj-field" style={{ "--f": j }}>
      <span className="sc-thing-label">{label}</span>
      {after
        ? <b className="sc-thing-value go4-obj-swap"><span className="is-before">{value}</span><CountUp className="is-after" text={after} /></b>
        : <b className="sc-thing-value">{value}</b>}
    </div>
  );
}

function PolyObject({ obj, child, run, ok }) {
  const method = run.call.match(/^\w+/)?.[0] ?? run.call;
  const button = <span className="sc-thing-btn go4-obj-btn">{method}()</span>;
  const work = ok && run.work && <code className="go4-obj-work">{run.work}</code>;
  const out = ok && <CountUp className="go4-obj-out" text={run.out} />;
  const name = <span className="go4-obj-name"><u>{lower(child)} : {child}</u></span>;

  if (obj.look === "shape") {
    return (
      <div className="go4-obj is-shape">
        {name}
        <ShapeDrawing shape={obj.shape} fields={obj.fields} fills={method === "area"} />
        <div className="go4-obj-foot">{button}{work}</div>
        {out}
      </div>
    );
  }
  if (obj.look === "pet") {
    return (
      <div className="go4-obj is-pet">
        <span className="go4-obj-face" aria-hidden="true">{obj.face}</span>
        <div className="go4-obj-pet-side">
          {name}
          <span className="go4-obj-tag">{obj.fields[0][1]}</span>
          {button}
        </div>
        {ok && <span className="go4-obj-bubble">{run.out}</span>}
      </div>
    );
  }
  return (
    <div className={`go4-obj sc-thing is-compact is-${obj.look} tone-${obj.tone ?? "blue"}`}>
      <div className="sc-thing-top">
        {obj.look === "card" && <span className="sc-thing-chip" aria-hidden="true" />}
        <span className="sc-thing-title">{obj.title}</span>
      </div>
      <div className="sc-thing-rows">{obj.fields.map((field, j) => <Field key={field[0]} field={field} j={j} />)}</div>
      <div className="go4-obj-foot">{button}{work}</div>
      {out}
    </div>
  );
}

export default function PolyRun({ child, run, ok }) {
  const obj = POLY_OBJECTS[child];
  const fields = obj?.look === "pet" ? 1 : obj?.fields.length ?? 0;
  return (
    <div
      className={`go4-kid-run ${ok ? "is-ok" : "is-off"}`}
      style={{ "--fields": fields, "--work": run.work ? 1 : 0 }}
      aria-live="polite"
    >
      <code className="go4-kid-call"><span aria-hidden="true">▶</span> {lower(child)}.{run.call}</code>
      {obj && <PolyObject obj={obj} child={child} run={run} ok={ok} />}
      {ok && <span className="go1-sr-only">{child} answers {run.out}.</span>}
      {!ok && <p className="go4-kid-miss"><span aria-hidden="true">✗</span> Not an override yet, so the call can't reach {child}'s own way.</p>}
    </div>
  );
}
