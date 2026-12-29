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
 *   sy:      spreads them up and down (y and the height), for longer lines.
 *   animate: lines draw themselves one after another. onPick(i): lines become buttons
 *            (data-link={i}: a drop place for dragged line kinds);
 *   onHover(i | null): told when one is hovered or focused.
 *   renderSlot(i, side, box): with link.slots, draws a box at each end of line i (side "a" or "b"),
 *            box = { x, y, width, height } in canvas units, on top of everything else.
 *   onRemove(i): with link.removable, a small × bubble on the badge's corner clears line i.
 *   onFlip(i): with link.flippable, a ⇄ bubble on the badge's other corner moves its symbol to the other end.
 *   onMoveClass(name, x, y): boxes can be dragged (or moved with the arrow keys when focused);
 *            x and y are the new centre, in the same units as the classes' own x and y.
 *   onConnect(a, b): instead of moving, a box is a start for a new line: drag from one box onto
 *            another (a wire follows the pointer), or select one box and then the other
 *            (Enter works too). link.bare: a line with no badge that still gets its × bubble.
 */
import { useState } from "react";
import { readLink } from "../../questionBank/linkCheck";
import { CLASS_ATTRS } from "../../questionBank/umlMembers";

const NAME_H = 24;
const LINE_H = 15;
const EMPTY_H = 8;

function boxOf(c, members, sx, sy) {
  const attrs = c.attrs ?? (members ? CLASS_ATTRS[c.name] ?? [] : []);
  const width = Math.round(Math.max(76, c.name.length * 7.6 + 24, ...attrs.map((a) => a.length * 6.6 + 18)));
  const attrH = attrs.length ? attrs.length * LINE_H + 8 : EMPTY_H;
  const height = NAME_H + attrH + EMPTY_H;
  return { ...c, x: c.x * sx, y: c.y * sy, attrs, width, height, attrH, hw: width / 2, hh: height / 2 };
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
  // A slot beside each end: against the class box, on the face the line leaves from, just beside
  // the line. Both sides of the line are offered, the one the line leans away from first;
  // placeSlots keeps the one clear of the other lines.
  const slotAt = (p, box, dir) => {
    const rect = (x, y) => ({ x, y, width: SLOT_W, height: SLOT_H });
    if (Math.abs(Math.abs(p.y - box.y) - box.hh) < 0.5) {
      // Top or bottom face: the slot sits above (or under) the box, left or right of the line.
      const y = p.y < box.y ? p.y - SLOT_GAP - SLOT_H : p.y + SLOT_GAP;
      const right = rect(p.x + SLOT_SIDE, y);
      const left = rect(p.x - SLOT_SIDE - SLOT_VIS, y);
      return dir.x > 0.15 ? [left, right] : [right, left];
    }
    // Left or right face: the slot sits beside the box, above or under the line. On the left
    // face its × bubble room goes between it and the box.
    const x = p.x > box.x ? p.x + SLOT_GAP : p.x - SLOT_GAP - SLOT_W;
    const above = rect(x, p.y - SLOT_SIDE - SLOT_H);
    const below = rect(x, p.y + SLOT_SIDE);
    return dir.y < -0.15 ? [below, above] : [above, below];
  };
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
    slots: { a: slotAt(pA, A, u), b: slotAt(pB, B, { x: -u.x, y: -u.y }) },
  };
}

const SLOT_W = 63; // a 50-wide box plus room for its × bubble on the right
const SLOT_H = 24;
const SLOT_VIS = 50; // the box itself, without the bubble room
const SLOT_GAP = 4; // between the slot and its class box
const SLOT_SIDE = 9; // between the slot and its line (clear of a diamond or triangle)

// Distance from point p to the segment a–b.
function toSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

// How far a slot is from trouble: the other lines, their numbered badges, the class boxes and the
// slots already placed (bigger is better).
function clearance(r, i, drawn, boxes, placed) {
  const c = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  const reach = Math.hypot(r.width, r.height) / 2;
  let best = Infinity;
  for (const { g, i: k } of drawn) {
    if (!g || k === i) continue;
    best = Math.min(best, toSegment(c, g.line[0], g.line[1]) - reach);
  }
  // The numbered badges, its own line's too: kept a few units clear of the slot's edges.
  for (const { g } of drawn) {
    if (!g) continue;
    const ox = Math.abs(c.x - g.badgePoint.x) - (11 + r.width / 2);
    const oy = Math.abs(c.y - g.badgePoint.y) - (10 + r.height / 2);
    best = Math.min(best, Math.max(ox, oy) - 2);
  }
  for (const b of Object.values(boxes)) {
    const ox = Math.abs(c.x - b.x) - (b.hw + r.width / 2);
    const oy = Math.abs(c.y - b.y) - (b.hh + r.height / 2);
    best = Math.min(best, Math.max(ox, oy) + 4);
  }
  for (const p of placed) {
    const ox = Math.abs(c.x - (p.x + p.width / 2)) - r.width;
    const oy = Math.abs(c.y - (p.y + p.height / 2)) - r.height;
    best = Math.min(best, Math.max(ox, oy));
  }
  return best;
}

// For every line with slots, the side of each end that stays clear (the first side wins a tie).
function placeSlots(drawn, boxes) {
  const placed = [];
  const out = {};
  for (const { link, g, i } of drawn) {
    if (!g || !link.slots || link.state === "ghost") continue;
    out[i] = {};
    for (const end of ["a", "b"]) {
      const [first, second] = g.slots[end];
      // The first side unless it is cramped and the other side is clearly roomier.
      const c1 = clearance(first, i, drawn, boxes, placed);
      const c2 = clearance(second, i, drawn, boxes, placed);
      const pick = c1 < 6 && c2 > c1 + 2 ? second : first;
      placed.push(pick);
      out[i][end] = pick;
    }
  }
  return out;
}

// Keeps a dragged box's centre inside the canvas.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export default function UmlDiagram({ w, h, classes, links, animate = false, known = null, onPick, onHover, onMoveClass, onConnect, renderSlot, onRemove, onFlip, picked = null, title, members = false, sx = 1, sy = 1 }) {
  const boxes = Object.fromEntries(classes.map((c) => [c.id ?? c.name, boxOf(c, members, sx, sy)]));
  // onConnect: the box a line starts from (selected, waiting for the second box), and the wire
  // drawn from it to the pointer while dragging.
  const [armed, setArmed] = useState(null);
  const [wire, setWire] = useState(null);
  const tapBox = (name) => {
    if (armed && armed !== name) onConnect(armed, name);
    setArmed(armed === name || armed ? null : name);
  };
  const drawn = links.map((link, i) => ({ link, i, g: link && link.type !== "none" ? geometry(link, boxes) : null }));
  // known: { classes, links, key } from the step before. Those stay still; the new lines draw
  // one after another from the start, without waiting for boxes that are already there.
  const isKnownLink = (link) => Boolean(known && link && known.links.has(known.key(link)));
  const freshOrder = new Map(drawn.filter(({ link }) => link && !isKnownLink(link)).map(({ i }, n) => [i, n]));
  const slots = renderSlot ? placeSlots(drawn, boxes) : {};
  // The × and ⇄ bubbles sit on the badge's top corners, or the bottom ones when this line's
  // number boxes are above it.
  const bubbleY = (i, g) => {
    const at = slots[i];
    const above = at && [at.a, at.b].some((b) => b.y + b.height / 2 < g.badgePoint.y && Math.abs(b.x + b.width / 2 - g.badgePoint.x) < b.width / 2 + 30);
    return above ? g.badgePoint.y + 2 : g.badgePoint.y - 26;
  };

  return (
    <svg className={`uml-diagram ${animate ? "is-anim" : ""}`} viewBox={`0 0 ${w * sx} ${h * sy}`} role="img" aria-label={title ?? "Class diagram"}>
      {drawn.map(({ link, i, g }) => {
        if (!g) return null;
        const ghost = link.state === "ghost";
        const state = [link.state ? `is-${link.state}` : "", link.focus ? "is-focus" : "", picked === i ? "is-picked" : "", isKnownLink(link) ? "is-known" : ""].join(" ");
        const delay = { "--d": known ? `${0.1 + (freshOrder.get(i) ?? 0) * 0.45}s` : `${0.35 + i * 0.45}s` };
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
            {!ghost && link.ma && !link.slots && <text className="uml-mult" x={g.ma.x} y={g.ma.y} textAnchor={g.anchor}>{link.ma}</text>}
            {!ghost && link.mb && !link.slots && <text className="uml-mult" x={g.mb.x} y={g.mb.y} textAnchor={g.anchor}>{link.mb}</text>}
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

      {wire && boxes[wire.from] && (() => {
        const from = edge(boxes[wire.from], wire);
        return <line className="uml-wire" x1={from.x} y1={from.y} x2={wire.x} y2={wire.y} />;
      })()}

      {Object.values(boxes).map((c, k) => {
        const top = c.y - c.hh;
        const left = c.x - c.hw;
        // Move to a centre given in canvas units (x and y already spread by sx and sy).
        const place = (x, y) => onMoveClass(c.name, clamp(x, c.hw + 2, w * sx - c.hw - 2) / sx, clamp(y, c.hh + 2, h * sy - c.hh - 2) / sy);
        const connect = onConnect && {
          tabIndex: 0,
          role: "button",
          "aria-label": armed && armed !== c.name ? `${c.name} box. Select it to draw a line from ${armed} to it.` : `${c.name} box. Drag it onto another class, or select it and then the other class, to draw a line.`,
          "aria-pressed": armed === c.name,
          onPointerDown: (event) => {
            const svg = event.currentTarget.ownerSVGElement;
            const matrix = svg?.getScreenCTM()?.inverse();
            if (!matrix) return;
            event.preventDefault();
            const toCanvas = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix);
            const start = { x: event.clientX, y: event.clientY };
            const target = event.currentTarget;
            let moved = false;
            try {
              target.setPointerCapture(event.pointerId);
            } catch {
              // Not every pointer can be captured; the wire still follows it while it stays on the element.
            }
            const under = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-class]")?.getAttribute("data-class") ?? null;
            const move = (e) => {
              if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
              moved = true;
              const at = toCanvas(e);
              const over = under(e);
              setWire({ from: c.name, x: at.x, y: at.y, over: over !== c.name ? over : null });
            };
            const stop = (e) => {
              target.removeEventListener("pointermove", move);
              target.removeEventListener("pointerup", stop);
              target.removeEventListener("pointercancel", stop);
              setWire(null);
              if (!moved) { tapBox(c.name); return; }
              const over = e.type === "pointerup" ? under(e) : null;
              setArmed(null);
              if (over && over !== c.name) onConnect(c.name, over);
            };
            target.addEventListener("pointermove", move);
            target.addEventListener("pointerup", stop);
            target.addEventListener("pointercancel", stop);
          },
          onKeyDown: (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              tapBox(c.name);
            } else if (event.key === "Escape") {
              setArmed(null);
            }
          },
        };
        const drag = !connect && onMoveClass && {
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
          <g key={c.id ?? c.name} className={`uml-class ${c.state ? `is-${c.state}` : ""} ${drag ? "is-draggable" : ""} ${connect ? "is-connectable" : ""} ${armed === c.name || wire?.from === c.name ? "is-armed" : ""} ${wire?.over === c.name ? "is-target" : ""} ${known?.classes.has(c.id ?? c.name) ? "is-known" : ""}`} data-class={c.name} style={{ "--d": `${0.08 * k}s` }} {...(connect ?? drag)}>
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

      {Object.entries(slots).map(([i, at]) => (
        <g key={`slot-${i}`} className="uml-slots">
          {renderSlot(Number(i), "a", at.a)}
          {renderSlot(Number(i), "b", at.b)}
        </g>
      ))}

      {onRemove && drawn.map(({ link, i, g }) => (g && link.removable && (link.badge || link.bare) && link.state !== "ghost" ? (
        <foreignObject key={`x-${i}`} x={g.badgePoint.x + 4} y={bubbleY(i, g)} width={24} height={24}>
          <button
            type="button"
            className="go3-line-x"
            onClick={() => onRemove(i)}
            aria-label={link.badge ? `Remove line ${link.badge}` : `Remove the line between ${link.a} and ${link.b}`}
            title="Remove this line"
          >
            ×
          </button>
        </foreignObject>
      ) : null))}

      {onFlip && drawn.map(({ link, i, g }) => (g && link.flippable && (link.badge || link.bare) && link.state !== "ghost" ? (
        <foreignObject key={`f-${i}`} x={g.badgePoint.x - 28} y={bubbleY(i, g)} width={24} height={24}>
          <button
            type="button"
            className="go3-line-x is-flip"
            onClick={() => onFlip(i)}
            aria-label={`Flip line ${link.badge}: move the ${link.type === "inheritance" ? "triangle" : "diamond"} to the other class`}
            title={`Flip: move the ${link.type === "inheritance" ? "triangle" : "diamond"} to the other class`}
          >
            ⇄
          </button>
        </foreignObject>
      ) : null))}
    </svg>
  );
}
