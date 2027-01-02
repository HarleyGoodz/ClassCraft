/*
 * RelationshipsMultiplicityChallenge.jsx: "Relationships & Multiplicity" Challenge mode
 * (/skill-development/relationships-multiplicity/challenge).
 * Purpose: the harder version, for learners who got GUIDED_GOAL guided questions with Pip right
 * in a row (ChallengeGate checks that).
 * What it does: each scenario's classes sit on a UML diagram (the same drawing as Learn the
 * Basics, UmlDiagram.jsx) with no lines at all: the learner decides which classes are linked.
 * They pick a line kind on the left, then drag from one class box onto another: a diamond goes
 * at the class the drag starts from (the whole), a triangle where it ends (the parent). A
 * selected line has ⇄ (flip the symbol) and × (remove it); a kind dragged onto a line changes
 * it. Then they fill the box at each end with a multiplicity: drag a chip in, or click one (no
 * typing; lines with numbers only, Inheritance has none).
 * No highlights and no hints: one Check per scenario, then the board locks and the results box
 * says what is off in each line, never the answer: a line the story doesn't have is wrong, and
 * a link left out is only counted, never named. Next before checking asks first ("Skip this
 * scenario?"). Scored per link (line, end, each number), minus one per extra line, and saved
 * under RM_CHALLENGE_KEY.
 * Look: amber like Formation's Challenge mode: the scenario panel, the lines and numbers on the
 * left (the results box takes their place after Check), the diagram filling the rest, the
 * buttons along the bottom. Pip explains it once, the first time (pipTours.js).
 * Styles: formation_guided.css, relationships_guided.css, concept_breakdown.css (go3-*, uml-*).
 */
import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { multAnswer } from "../questionBank/linkCheck.js";
import { useLearningAttemptTracking } from "../hooks/useLearningAttemptTracking";
import { LINES } from "../questionBank/relationshipsMultiplicity.js";
import { RM_CHALLENGE_KEY, gradeLink, linkProblems } from "../questionBank/relationshipsMultiplicityChallenge.js";
import { CHALLENGES } from "../utils/challenges";
import ChallengeGate from "../components/challenge/ChallengeGate";
import ChallengeTopNav from "../components/challenge/ChallengeTopNav";
import ActivityTopBar from "../components/ActivityTopBar";
import PartyPop from "../components/PartyPop";
import { useStuckPrompt } from "../components/challenge/StuckPrompt";
import TestAnswerKey from "../components/TestAnswerKey";
import { SkipPrompt } from "../components/guided/GuidedParts";
import UmlDiagram from "../components/go1/UmlDiagram";
import LineGlyph from "../components/go1/LineGlyph";
import { dropAt, swallowNextClick, trackDrag } from "../components/go1/dragDrop";
import { playDropTing } from "../utils/practiceSounds";
import "../css/class_diagram_formation.css";
import "../css/pip_tutor.css";
import "../css/formation_guided.css";
import "../css/relationships_guided.css";
import "../css/concept_breakdown.css";

const CHALLENGE = CHALLENGES["relationships-multiplicity"];
const WIN_LINES = ["Perfect links!", "Well connected!", "Spot on!", "Nailed it!", "Clean connections!"];

// The diagram starts with the classes only: the learner draws every line. Three classes sit in a
// triangle and four in a 2 × 2 grid, so every pair is within reach and the layout gives no hint
// of which pairs the story links.
const CANVAS = { w: 450, h: 200 };
const SPOTS = { 3: [[78, 40], [372, 40], [225, 168]], 4: [[78, 33], [372, 33], [78, 167], [372, 167]] };

// A drawn line is { a, b, type, symbolAt, left, right }: a and b in the scenario's class order,
// symbolAt "left" (at a) | "right" (at b) | null, left / right the numbers next to a / b.
// The diagram calls the two ends "a" / "b".
const toEnd = (symbolAt) => (symbolAt === "left" ? "a" : symbolAt === "right" ? "b" : undefined);
const toSide = (end) => (end === "a" ? "left" : "right");
const kindOf = (type) => type.toLowerCase();
// The multiplicities to drag (there is no typing): the four basic ones, the same for every
// scenario, so the set never hints at one scenario's answer.
const CHALLENGE_MULTS = [
  ["1", "exactly one"], ["0..1", "zero or one"], ["0..*", "zero or more"], ["1..*", "at least one"],
];
const hasSymbol = (type) => type !== "Association";
const hasNumbers = (type) => type !== "Inheritance";

export default function RelationshipsMultiplicityChallenge() {
  return (
    <ChallengeGate challenge={CHALLENGE}>
      {(questions) => <RelationshipsMultiplicityChallengeActivity questions={questions} />}
    </ChallengeGate>
  );
}

export function RelationshipsMultiplicityChallengeActivity({ questions }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { recordAttempt, trackingError } = useLearningAttemptTracking(location.state?.learningAttempts);
  const stuck = useStuckPrompt(CHALLENGE);

  const [currentIndex, setCurrentIndex] = useState(0);
  const scenario = questions[currentIndex];
  const [lines, setLines] = useState([]); // the lines the learner drew
  const [drawKind, setDrawKind] = useState(null); // the kind the next drawn line gets (null: none picked)
  const [selected, setSelected] = useState(null); // the line a clicked number goes on
  const [multSide, setMultSide] = useState("left"); // the box a clicked number goes in
  const [kindDrag, setKindDrag] = useState(null);
  const [multDrag, setMultDrag] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const editorRef = useRef(null);
  const kindDragged = useRef(false);
  const multDragged = useRef(false);

  const names = scenario.classes;
  const isLink = (line, i) => line.a === names[i] && line.b === names[i + 1];
  // The story's links, each with the learner's line for that pair (or null), and the lines
  // the learner drew between classes the story never links.
  const placed = scenario.links.map((_, i) => lines.find((line) => isLink(line, i)) ?? null);
  const extras = lines.filter((line) => !scenario.links.some((_, i) => isLink(line, i)));
  const linkOf = (line) => scenario.links.findIndex((_, i) => isLink(line, i)); // -1: not in the story
  const anyPlaced = lines.length > 0;
  const grades = scenario.links.map((link, index) => gradeLink(link, placed[index]));
  const points = grades.reduce((sum, g) => sum + g.points, 0);
  const maxPoints = grades.reduce((sum, g) => sum + g.max, 0);
  const perfect = points === maxPoints && extras.length === 0;
  const won = isSubmitted && perfect;
  const isLast = currentIndex === questions.length - 1;
  const sel = selected !== null && selected < lines.length ? selected : null;

  function updateLine(k, change) {
    if (isSubmitted) return;
    setLines((current) => (change ? current.map((line, i) => (i === k ? { ...line, ...change } : line)) : current.filter((_, i) => i !== k)));
  }

  function removeLine(k) {
    updateLine(k, null);
    setSelected(null);
  }

  // A drag from one class box onto another draws a line of the picked kind: a diamond goes at
  // the class the drag starts from (the whole), a triangle where it ends (the parent). Drawn
  // again between the same two classes, the line takes the new kind and keeps its numbers.
  function connect(from, to) {
    if (isSubmitted || !drawKind) return;
    const [a, b] = names.indexOf(from) < names.indexOf(to) ? [from, to] : [to, from];
    const at = drawKind === "Inheritance" ? to : from;
    const symbolAt = hasSymbol(drawKind) ? (at === a ? "left" : "right") : null;
    const k = lines.findIndex((line) => line.a === a && line.b === b);
    if (k < 0) {
      playDropTing(lines.length + 1);
      setLines([...lines, { a, b, type: drawKind, symbolAt, left: "", right: "" }]);
      setSelected(lines.length);
    } else {
      updateLine(k, { type: drawKind, symbolAt });
      setSelected(k);
    }
    setMultSide("left");
  }

  // A kind dragged onto a drawn line changes it; side: the class its symbol touches (null:
  // keep the current end, or the first class).
  function retypeLine(k, type, side) {
    const current = lines[k];
    if (!current || isSubmitted) return;
    const keep = hasSymbol(current.type) ? current.symbolAt : null;
    updateLine(k, { type, symbolAt: hasSymbol(type) ? side ?? keep ?? "left" : null });
    setSelected(k);
  }

  function flipLine(k) {
    const line = lines[k];
    if (!line?.symbolAt) return;
    setSelected(k);
    updateLine(k, { symbolAt: line.symbolAt === "right" ? "left" : "right" });
  }

  function setMult(k, side, value) {
    updateLine(k, { [side]: value });
    setSelected(k);
  }

  // A clicked chip fills the box being edited, then moves on to the other box if it is empty.
  function fillMult(value) {
    if (multDragged.current) { multDragged.current = false; return; }
    const line = sel === null ? null : lines[sel];
    if (!line || !hasNumbers(line.type) || isSubmitted) return;
    setMult(sel, multSide, value);
    const other = multSide === "left" ? "right" : "left";
    if (!line[other]?.trim()) setMultSide(other);
  }

  // The class nearer the pointer, as a side of line k.
  function nearerSide(k, x, y) {
    const centre = (name) => {
      const box = editorRef.current?.querySelector(`[data-class="${name}"]`)?.getBoundingClientRect();
      return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
    };
    const a = centre(lines[k].a);
    const b = centre(lines[k].b);
    if (!a || !b) return null;
    return Math.hypot(x - a.x, y - a.y) <= Math.hypot(x - b.x, y - b.y) ? "left" : "right";
  }

  // The drawn line under the pointer.
  const lineAt = (e) => {
    const hit = dropAt(e.clientX, e.clientY, "data-link");
    return hit == null ? null : Number(hit);
  };

  function startKindDrag(event, type) {
    if (event.button > 0 || isSubmitted) return;
    trackDrag(event, {
      onMove: (e) => setKindDrag({ type, x: e.clientX, y: e.clientY, over: lineAt(e) }),
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(kindDragged);
        setKindDrag(null);
        const k = dropped ? lineAt(e) : null;
        if (k === null) return;
        retypeLine(k, type, hasSymbol(type) ? nearerSide(k, e.clientX, e.clientY) : null);
      },
    });
  }

  // A number goes into a box at a line's end, or onto a line, next to the nearer class.
  function startMultDrag(event, value) {
    if (event.button > 0 || isSubmitted) return;
    const target = (e) => {
      const slot = dropAt(e.clientX, e.clientY, "data-mult-slot");
      if (slot) {
        const [k, side] = slot.split(":");
        return { over: Number(k), side };
      }
      const k = lineAt(e);
      if (k === null || !lines[k] || !hasNumbers(lines[k].type)) return { over: null, side: null };
      return { over: k, side: nearerSide(k, e.clientX, e.clientY) };
    };
    trackDrag(event, {
      onMove: (e) => setMultDrag({ value, x: e.clientX, y: e.clientY, ...target(e) }),
      onEnd: (e, dragged, dropped) => {
        if (!dragged) return;
        swallowNextClick(multDragged);
        setMultDrag(null);
        if (!dropped) return;
        const { over, side } = target(e);
        if (over === null || !side) return;
        setMult(over, side, value);
        setMultSide(side === "left" ? "right" : "left");
      },
    });
  }

  // Each line between classes the story never links takes a point off.
  async function save() {
    await recordAttempt({
      activityKey: RM_CHALLENGE_KEY,
      scenarioKey: scenario.id,
      correctElements: Math.max(0, points - extras.length),
      requiredElements: maxPoints,
      completed: perfect,
      submittedResponse: { lines },
    });
  }

  async function handleCheck() {
    if (!anyPlaced || isSubmitted) return;
    setIsSubmitted(true);
    setSelected(null);
    if (perfect) setCelebrate(true);
    stuck.report(Math.max(0, points - extras.length), maxPoints);
    await save();
  }

  function clearBoard() {
    setLines([]);
    setSelected(null);
    setMultSide("left");
  }

  function goNext() {
    if (isLast) { navigate("/skill-development"); return; }
    setCurrentIndex(currentIndex + 1);
    clearBoard();
    setDrawKind("Association");
    setIsSubmitted(false);
  }
  // Next without checking asks first; skipping saves the lines as they are, unchecked.
  function handleNext() {
    if (!isSubmitted) { setConfirmSkip(true); return; }
    goNext();
  }
  async function skipScenario() {
    setConfirmSkip(false);
    if (anyPlaced) await save();
    goNext();
  }

  const lineState = (k) => {
    if (!isSubmitted) return undefined;
    const i = linkOf(lines[k]);
    return i >= 0 && grades[i].points === grades[i].max ? "right" : "wrong";
  };

  const spots = SPOTS[names.length] ?? SPOTS[4];
  const classes = names.map((name, i) => ({ name, x: spots[i][0], y: spots[i][1] }));
  const diagramLinks = lines.map((line, k) => {
    const live = k === sel && !isSubmitted;
    return {
      a: line.a, b: line.b, type: kindOf(line.type), end: toEnd(line.symbolAt), bare: true,
      slots: hasNumbers(line.type), removable: live, flippable: live && hasSymbol(line.type),
      state: lineState(k), focus: kindDrag?.over === k || multDrag?.over === k,
      ariaLabel: `${line.type} between ${line.a} and ${line.b}. Select it to edit it.`,
    };
  });

  // The box at one end of line k: drop (or click) a multiplicity in, or
  // clear it with ×. Checked, each box shows its own result once the line itself is right.
  function renderSlot(k, end, box) {
    const side = toSide(end);
    const line = lines[k];
    const value = (line?.[side] ?? "").trim();
    const cls = line[end === "a" ? "a" : "b"];
    const other = line[end === "a" ? "b" : "a"];
    const i = linkOf(line);
    const grade = isSubmitted && i >= 0 ? grades[i] : null;
    const st = grade && grade.typeOk ? ((side === "left" ? grade.leftOk : grade.rightOk) ? "right" : "wrong") : "";
    const active = sel === k && multSide === side && !isSubmitted;
    const target = multDrag?.over === k && multDrag.side === side;
    return (
      <foreignObject key={end} x={box.x} y={box.y} width={box.width} height={box.height}>
        <div
          className={`go3-dslot ${value ? "is-filled" : ""} ${active ? "is-active" : ""} ${target ? "is-target" : ""} ${st ? `is-${st}` : ""}`}
          data-mult-slot={`${k}:${side}`}
          title={`How many ${cls} one ${other} has. Drag a multiplicity here, or select this box and click one.`}
        >
          <input
            type="text"
            value={line?.[side] ?? ""}
            onFocus={() => { setSelected(k); setMultSide(side); }}
            onPointerDown={() => { setSelected(k); setMultSide(side); }}
            readOnly
            aria-label={`Multiplicity next to ${cls} on the line to ${other}: how many ${cls} one ${other} has`}
            spellCheck={false}
            autoComplete="off"
          />
          {value && !isSubmitted && (
            <button
              type="button"
              className="go3-dslot-x"
              onClick={() => { setMult(k, side, ""); setMultSide(side); }}
              aria-label={`Clear the multiplicity next to ${cls}`}
              title="Clear"
            >
              ×
            </button>
          )}
        </div>
      </foreignObject>
    );
  }

  const tip = multDrag
    ? multDrag.over === null ? `Drop ${multDrag.value} in a box at the end of a line.` : `It goes next to ${lines[multDrag.over][multDrag.side === "left" ? "a" : "b"]}.`
    : kindDrag
      ? kindDrag.over === null ? "Drop it on a line to change it." : hasSymbol(kindDrag.type) ? "The symbol goes at the class you drop it nearer." : "Drop it to make this an association."
      : !drawKind
        ? "Pick a line, then drag from one class onto another."
        : drawKind === "Inheritance"
        ? "Drag from the child class onto its parent to draw an inheritance line."
        : drawKind === "Association"
          ? "Drag from one class onto another to connect them."
          : `Drag from the whole onto the part to draw ${drawKind === "Aggregation" ? "an aggregation" : "a composition"}.`;
  const numbersOn = sel !== null && hasNumbers(lines[sel].type) && !isSubmitted;

  // What is off, line by line, without the answers: a missing link is only counted.
  const wrongLinks = [
    ...scenario.links
      .map((link, index) => ({ key: `l${index}`, pair: `${names[index]} — ${names[index + 1]}`, problems: placed[index] && grades[index].points < grades[index].max ? linkProblems(link, placed[index], names[index], names[index + 1]) : [] }))
      .filter((l) => l.problems.length),
    ...extras.map((line) => ({ key: `x${line.a}${line.b}`, pair: `${line.a} — ${line.b}`, problems: ["The story doesn't link these two."] })),
  ];
  const missing = placed.filter((line) => !line).length;

  return (
    <div className="app-shell">
      <ChallengeTopNav />
      <main className={`class-diagram-formation formation-guided rel-guided is-challenge rmx`}>
        <ActivityTopBar current={currentIndex + 1} total={questions.length} challenge showProgress={false} />

        <div className="gf-head">
          <h1 className="cdf-title">{scenario.title}</h1>
          <span className="gf-tag is-challenge">Challenge mode</span>
        </div>
        {trackingError && <p role="alert" style={{ color: "var(--cc-err)" }}>{trackingError}</p>}
        <p className="cdf-description gf-scenario ch-brief">
          <span className="ch-brief-chip" aria-hidden="true">The scenario</span>
          {scenario.story}
        </p>

        <div className={`gf-stage is-plain rmx-stage${kindDrag || multDrag ? " is-dragging" : ""}`}>
          <div className="rmx-side">
            {isSubmitted ? (
              <section className="gf-pip-panel rmx-result" aria-live="polite">
                {isSubmitted && (
                  <div className={`pip-dialog gf-dialog ${won ? "is-happy is-win" : "is-thinking"}`} key={scenario.id}>
                    <div className="pip-dialog-head">
                      <span className="pip-name">RESULT</span>
                    </div>
                    <div className="gf-pip-bubble">
                      {won ? (
                        <span className="gf-win">
                          <span className="gf-win-title">{WIN_LINES[currentIndex % WIN_LINES.length]}</span>
                          <span className="gf-win-line">Every link and number, with no help. Press <strong>Next</strong> for the next scenario.</span>
                        </span>
                      ) : (
                        <div className="gf-pip-line is-wrong">
                          <p>Not quite.</p>
                          <ul className="gf-problems">
                            {wrongLinks.map((l) => (
                              <li key={l.key}>
                                <strong>{l.pair}:</strong> {l.problems.join(" ")}
                              </li>
                            ))}
                            {missing > 0 && <li>{missing === 1 ? "One link from the story is missing." : `${missing} links from the story are missing.`}</li>}
                          </ul>
                          <p className="gf-locked-note">One check per scenario: press <strong>Next</strong> to go on.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            ) : (
              <aside className="rmx-palette" aria-label="Lines and numbers">
                <div className="rmx-group" role="group" aria-label="Line kinds: pick one, then drag from one class onto another">
                  <span className="go3-tray-label">Lines</span>
                  {LINES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`go3-piece is-pick${drawKind === type ? " is-on" : ""}${kindDrag?.type === type ? " is-dragging" : ""}`}
                      onPointerDown={(event) => startKindDrag(event, type)}
                      onClick={() => {
                        if (kindDragged.current) { kindDragged.current = false; return; }
                        setDrawKind(drawKind === type ? null : type); // click it again to put it down
                      }}
                      aria-pressed={drawKind === type}
                      disabled={isSubmitted}
                      title={drawKind === type ? `Stop drawing ${type.toLowerCase()} lines` : `Draw the next line as ${type.toLowerCase()} (or drag it onto a line to change that line)`}
                    >
                      <span className="go3-kind-grip" aria-hidden="true">⋮⋮</span>
                      <LineGlyph type={kindOf(type)} end={type === "Inheritance" ? "b" : "a"} len={40} />
                      <span className="go3-piece-name">{type}</span>
                    </button>
                  ))}
                </div>
                <div className="rmx-group" role="group" aria-label="Multiplicities: drag one into a box at the end of a line">
                  <span className="go3-tray-label">Multiplicity</span>
                  <div className="rmx-chips">
                    {CHALLENGE_MULTS.map(([value, words]) => (
                      <button
                        key={value}
                        type="button"
                        className={`go3-mchip ${multDrag?.value === value ? "is-dragging" : ""}`}
                        onPointerDown={(event) => startMultDrag(event, value)}
                        onClick={() => fillMult(value)}
                        disabled={isSubmitted}
                        aria-disabled={!numbersOn}
                        title={`${words}. Drag it into a box at the end of a line, or click to fill the highlighted box`}
                      >
                        <code>{value}</code>
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
            )}
          </div>

          <div className="gf-centre">
            <div className="gf-box-wrap">
              {won && <span key={`stamp-${scenario.id}`} className="gf-stamp" aria-hidden="true">★ Connected ★</span>}
              <div className={`gf-box rmx-board${won ? " is-complete" : ""}`} key={scenario.id}>
                <figure className="go3-canvas" ref={editorRef}>
                  <figcaption className="go3-canvas-bar">
                    <span className="go3-canvas-tip" aria-live="polite">{tip}</span>
                  </figcaption>
                  <UmlDiagram
                    w={CANVAS.w}
                    h={CANVAS.h}
                    sx={1.35}
                    sy={1.5}
                    members
                    classes={classes}
                    links={diagramLinks}
                    onPick={(k) => { setSelected(k); setMultSide("left"); }}
                    picked={isSubmitted ? null : sel}
                    onConnect={isSubmitted ? undefined : connect}
                    renderSlot={renderSlot}
                    onRemove={removeLine}
                    onFlip={flipLine}
                    title="Your diagram"
                  />
                </figure>
              </div>
            </div>
          </div>
        </div>

        {kindDrag && (
          <div className="go3-kind-float" style={{ left: kindDrag.x + 14, top: kindDrag.y + 10 }} aria-hidden="true">
            <LineGlyph type={kindOf(kindDrag.type)} end={kindDrag.type === "Inheritance" ? "b" : "a"} len={44} />
            <span>{kindDrag.type}</span>
          </div>
        )}
        {multDrag && (
          <div className="go3-kind-float go3-mult-float" style={{ left: multDrag.x + 14, top: multDrag.y + 10 }} aria-hidden="true">
            <code>{multDrag.value}</code>
          </div>
        )}

        <TestAnswerKey
          answers={scenario.links.map((link, i) => `${names[i]} — ${names[i + 1]}: ${link.type}${link.symbolAt ? `, symbol at ${names[link.symbolAt === "left" ? i : i + 1]}` : ""}${link.left ? `, ${multAnswer(link.left)} | ${multAnswer(link.right)}` : ""}`)}
          tools={isSubmitted && <button type="button" onClick={() => setIsSubmitted(false)} className="gf-answer-toggle">Retry (testing)</button>}
        />

        <div className="cdf-action-bar gf-actions">
          <div className="cdf-action-left">
            <button type="button" onClick={handleNext} className="cdf-btn cdf-btn-next">
              {isLast ? "Finish" : "Next →"}
            </button>
          </div>
          <div className="cdf-action-right">
            <button type="button" onClick={clearBoard} className="cdf-btn cdf-btn-reset" disabled={isSubmitted || !anyPlaced}>Reset</button>
            <button type="button" className="cdf-btn cdf-btn-check" onClick={handleCheck} disabled={!anyPlaced || isSubmitted}>
              Check Answer
            </button>
          </div>
        </div>

        <PartyPop active={celebrate} message={null} onDone={() => setCelebrate(false)} />
        {stuck.prompt}
        {confirmSkip && (
          <SkipPrompt
            empty={!anyPlaced}
            last={isLast}
            emptyText="You haven't placed any lines yet. It will count as not done, and you can't come back to it."
            savedText="You haven't checked it yet. Your links are saved as they are, unchecked, and you can't come back to it."
            onStay={() => setConfirmSkip(false)}
            onSkip={skipScenario}
          />
        )}
      </main>
    </div>
  );
}
