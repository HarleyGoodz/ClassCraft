/*
 * UmlDiagram.jsx: a small class diagram drawn in SVG (GO3, Relationships and Multiplicity).
 * Purpose: one drawing for the scenarios, the "draw the line" check and the concept map, so a
 * line looks the same everywhere.
 * What it does: draws UML class boxes (name, attribute and method compartments) at given
 * centres and the lines between them: association (plain), aggregation (hollow diamond at the
 * whole), composition (filled diamond), inheritance (hollow triangle at the parent), with the
 * multiplicity at each end and an optional label.
 *   classes: [{ id, name, x, y, attrs, state }]  (state "ghost": dashed, not there yet)
 *   links:   [{ a, b, type, end, ma, mb, label, state, focus, badge, badgeState, ariaLabel }]
 *            state "ghost" (dashed, not drawn yet) | "right" | "wrong"; badge: a number on the line,
 *            at badgeAt (0..1 along it, default the middle); badgeOnly: draw just the badge.
 *   members: fill each box's attributes from CLASS_ATTRS when a class gives none.
 *   sx:      spreads the boxes sideways (x and the width are multiplied), for wider boxes.
 *   animate: lines draw themselves one after another. onPick(i): lines become buttons
 *            (data-link={i}: a drop place for dragged line kinds);
 *   onHover(i | null): told when one is hovered or focused.
 *   onMoveClass(name, x, y): boxes can be dragged (or moved with the arrow keys when focused);
 *            x and y are the new centre, in the same units as the classes' own x and y.
 */
import { readLink } from "../../questionBank/linkCheck";
import { CLASS_ATTRS } from "../../questionBank/umlMembers";

const NAME_H = 24;
const LINE_H = 15;
const EMPTY_H = 8;

function boxOf(c, members, sx) {
  const attrs = c.attrs ?? (members ? CLASS_ATTRS[c.name] ?? [] : []);
  const width = Math.round(Math.max(76, c.name.length * 7.6 + 24, ...attrs.map((a) => a.length * 6.6 + 18)));
  const attrH = attrs.length ? attrs.length * LINE_H + 8 : EMPTY_H;
  const height = NAME_H + attrH + EMPTY_H;
  return { ...c, x: c.x * sx, attrs, width, height, attrH, hw: width / 2, hh: height / 2 };
}

// Where the segment from the centre of box c towards point t leaves the box.
function edge(c, t) {
  const dx = t.x - c.x;
  const dy = t.y - c.y;
  const sx = dx === 0 ? Infinity : c.hw / Math.abs(dx);
  const sy = dy === 0 ? Infinity : c.hh / Math.abs(dy);
  const s = Math.min(sx, sy);
  return { x: c.x + dx * s, y: c.y + dy * s };
}

const add = (p, v, k = 1) => ({ x: p.x + v.x * k, y: p.y + v.y * k });
const pts = (list) => list.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

// The geometry of one line: its ends, the symbol, and where the texts go.
function geometry(link, boxes) {
  const A = boxes[link.a];
  const B = boxes[link.b];
  if (!A || !B) return null;
  const pA = edge(A, B);
  const pB = edge(B, A);
  const len = Math.hypot(pB.x - pA.x, pB.y - pA.y) || 1;
  const u = { x: (pB.x - pA.x) / len, y: (pB.y - pA.y) / len }; // a → b
  let n = { x: -u.y, y: u.x };
  if (n.y > 0.01 || (Math.abs(n.y) <= 0.01 && n.x < 0)) n = { x: -n.x, y: -n.y }; // texts above / to the right
  const ghost = link.state === "ghost";
  let symbol = null;
  let line = [pA, pB];
  if (!ghost && ["aggregation", "composition", "inheritance"].includes(link.type) && (link.end === "a" || link.end === "b")) {
    const tip = link.end === "a" ? pA : pB;
    const into = link.end === "a" ? { x: -u.x, y: -u.y } : u; // pointing into the box at that end
    if (link.type === "inheritance") {
      const base = add(tip, into, -15);
      symbol = { kind: "triangle", points: pts([tip, add(base, n, 8), add(base, n, -8)]) };
      line = link.end === "a" ? [base, pB] : [pA, base];
    } else {
      const mid = add(tip, into, -10);
      const back = add(tip, into, -20);
      symbol = { kind: link.type === "composition" ? "diamond filled" : "diamond", points: pts([tip, add(mid, n, 6.5), back, add(mid, n, -6.5)]) };
      line = link.end === "a" ? [back, pB] : [pA, back];
    }
  }
  const along = (end) => (symbol && link.end === end ? 30 : 14);
  // Numbers beside a steep line start (or end) at the offset, so they don't sit on the line.
  const anchor = n.x > 0.5 ? "start" : n.x < -0.5 ? "end" : "middle";
  const middle = { x: (pA.x + pB.x) / 2, y: (pA.y + pB.y) / 2 };
  const t = link.badgeAt ?? 0.5;
  const badgePoint = { x: pA.x + (pB.x - pA.x) * t, y: pA.y + (pB.y - pA.y) * t };
  return {
    badgePoint,
    anchor,
    line,
    symbol,
    middle,
    ma: add(add(pA, u, along("a")), n, anchor === "middle" ? 11 : 7),
    mb: add(add(pB, u, -along("b")), n, anchor === "middle" ? 11 : 7),
    label: add(middle, n, -9),
  };
}

// Keeps a dragged box's centre inside the canvas.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export default function UmlDiagram({ w, h, classes, links, animate = false, onPick, onHover, onMoveClass, picked = null, title, members = false, sx = 1 }) {
  const boxes = Object.fromEntries(classes.map((c) => [c.id ?? c.name, boxOf(c, members, sx)]));
  const drawn = links.map((link, i) => ({ link, i, g: link && link.type !== "none" ? geometry(link, boxes) : null }));

  return (
    <svg className={`uml-diagram ${animate ? "is-anim" : ""}`} viewBox={`0 0 ${w * sx} ${h}`} role="img" aria-label={title ?? "Class diagram"}>
      {drawn.map(({ link, i, g }) => {
        if (!g) return null;
        const ghost = link.state === "ghost";
        const state = [link.state ? `is-${link.state}` : "", link.focus ? "is-focus" : "", picked === i ? "is-picked" : ""].join(" ");
        const delay = { "--d": `${0.35 + i * 0.45}s` };
        const badge = link.badge && (
          <g className={`uml-badge ${link.badgeState ? `is-${link.badgeState}` : ""}`}>
            <rect x={g.badgePoint.x - 11} y={g.badgePoint.y - 10} width={22} height={20} />
            <text x={g.badgePoint.x} y={g.badgePoint.y}>{link.badge}</text>
          </g>
        );
        const body = link.badgeOnly ? badge : (
          <>
            <line className="uml-line" x1={g.line[0].x} y1={g.line[0].y} x2={g.line[1].x} y2={g.line[1].y} pathLength={animate && !ghost ? 1 : undefined} />
            {g.symbol && <polygon className={`uml-symbol ${g.symbol.kind.includes("filled") ? "is-filled" : ""}`} points={g.symbol.points} />}
            {!ghost && link.ma && <text className="uml-mult" x={g.ma.x} y={g.ma.y} textAnchor={g.anchor}>{link.ma}</text>}
            {!ghost && link.mb && <text className="uml-mult" x={g.mb.x} y={g.mb.y} textAnchor={g.anchor}>{link.mb}</text>}
            {link.label && !ghost && <text className="uml-label" x={g.label.x} y={g.label.y}>{link.label}</text>}
            {badge}
          </>
        );
        if (!onPick || (ghost && !link.badge)) {
          return <g key={i} className={`uml-link ${state}`} style={delay}>{body}</g>;
        }
        return (
          <g
            key={i}
            className={`uml-link is-pickable ${state}`}
            style={delay}
            role="button"
            tabIndex={0}
            data-link={i}
            aria-label={link.ariaLabel ?? readLink(link)}
            aria-pressed={picked === i}
            onClick={() => onPick(i)}
            onMouseEnter={onHover && (() => onHover(i))}
            onMouseLeave={onHover && (() => onHover(null))}
            onFocus={onHover && (() => onHover(i))}
            onBlur={onHover && (() => onHover(null))}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onPick(i);
              }
            }}
          >
            {!link.badgeOnly && <line className="uml-hit" x1={g.line[0].x} y1={g.line[0].y} x2={g.line[1].x} y2={g.line[1].y} />}
            {body}
          </g>
        );
      })}

      {Object.values(boxes).map((c, k) => {
        const top = c.y - c.hh;
        const left = c.x - c.hw;
        // Move to a centre given in canvas units (x already spread by sx).
        const place = (x, y) => onMoveClass(c.name, clamp(x, c.hw + 2, w * sx - c.hw - 2) / sx, clamp(y, c.hh + 2, h - c.hh - 2));
        const drag = onMoveClass && {
          tabIndex: 0,
          role: "button",
          "aria-label": `${c.name} box. Drag, or use the arrow keys, to move it.`,
          onPointerDown: (event) => {
            const svg = event.currentTarget.ownerSVGElement;
            const matrix = svg?.getScreenCTM()?.inverse();
            if (!matrix) return;
            event.preventDefault();
            const toCanvas = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix);
            const start = toCanvas(event);
            const offset = { x: start.x - c.x, y: start.y - c.y };
            const target = event.currentTarget;
            try {
              target.setPointerCapture(event.pointerId);
            } catch {
              // Not every pointer can be captured; the drag still follows it while it stays on the element.
            }
            const move = (e) => {
              const at = toCanvas(e);
              place(at.x - offset.x, at.y - offset.y);
            };
            const stop = () => {
              target.removeEventListener("pointermove", move);
              target.removeEventListener("pointerup", stop);
              target.removeEventListener("pointercancel", stop);
            };
            target.addEventListener("pointermove", move);
            target.addEventListener("pointerup", stop);
            target.addEventListener("pointercancel", stop);
          },
          onKeyDown: (event) => {
            const step = event.shiftKey ? 30 : 10;
            const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
            if (!d) return;
            event.preventDefault();
            place(c.x + d[0], c.y + d[1]);
          },
        };
        return (
          <g key={c.id ?? c.name} className={`uml-class ${c.state ? `is-${c.state}` : ""} ${drag ? "is-draggable" : ""}`} data-class={c.name} style={{ "--d": `${0.08 * k}s` }} {...drag}>
            <rect x={left} y={top} width={c.width} height={c.height} />
            <line className="uml-divider" x1={left} y1={top + NAME_H} x2={left + c.width} y2={top + NAME_H} />
            <line className="uml-divider" x1={left} y1={top + NAME_H + c.attrH} x2={left + c.width} y2={top + NAME_H + c.attrH} />
            <text className="uml-name" x={c.x} y={top + NAME_H / 2}>{c.name}</text>
            {c.attrs.map((a, j) => (
              <text key={a} className="uml-attr" x={left + 8} y={top + NAME_H + 4 + LINE_H * j + LINE_H / 2}>{a}</text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
