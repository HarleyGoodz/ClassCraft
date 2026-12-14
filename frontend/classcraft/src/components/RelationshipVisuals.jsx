/*
 * RelationshipVisuals.jsx: the interactive pictures in the Relationships and Multiplicity lesson.
 * Purpose: shows relationships and multiplicity as actual things instead of only notation.
 * What it does:
 * - MultiplicityPlayground: five real-life scenarios (team and players, person and passport...).
 *   Pick a multiplicity, add or remove parts, and see whether that number is allowed (extra
 *   parts turn red, missing ones show as empty slots). Then check which multiplicity fits real life.
 * - RelationshipThings: after a scenario is answered, draws real objects linked together
 *   (one team and its players), and lets the learner delete the "whole" to see what happens
 *   to the parts. For inheritance it shows what the child class gets from its parent.
 */
import { useState } from "react";
import AnotherScenarioButton from "./AnotherScenarioButton";
import LessonFeedback from "./LessonFeedback";
import StableStack from "./StableStack";
import { PLAYGROUND, PLAYGROUND_SCENARIOS } from "../questionBank/multiplicityPlayground.js";

const MAX_PARTS = 6;

const question = (sc) => `Try it: how many ${sc.parts} can one ${sc.whole.toLowerCase()} have?`;

// onSolve(solvedCount, total) tells the lesson how many playground scenarios are solved.
export function MultiplicityPlayground({ onSolve }) {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [choice, setChoice] = useState(0);
  const [count, setCount] = useState(1);
  const [checkedChoice, setCheckedChoice] = useState(null);
  const [solved, setSolved] = useState(() => new Set());
  const scenario = PLAYGROUND_SCENARIOS[scenarioIndex];
  const rule = PLAYGROUND[choice];
  const allowed = count >= rule.min && count <= rule.max;
  const missing = Math.max(0, rule.min - count);

  let verdict;
  if (allowed) {
    verdict = `Allowed. ${rule.notation} means ${rule.meaning}, and ${count} fits.`;
  } else if (count < rule.min) {
    verdict = `Not allowed. ${rule.notation} means ${rule.meaning}, so one ${scenario.whole} needs at least ${rule.min} ${rule.min === 1 ? scenario.part : scenario.parts}.`;
  } else {
    verdict = `Not allowed. ${rule.notation} means ${rule.meaning}, so one ${scenario.whole} can have at most ${rule.max}. The red ones are too many.`;
  }

  function goToScenario(index) {
    setScenarioIndex(index);
    setChoice(0);
    setCount(1);
    setCheckedChoice(null);
  }

  function showAnotherScenario() {
    goToScenario((scenarioIndex + 1) % PLAYGROUND_SCENARIOS.length);
  }

  function checkRealLife() {
    setCheckedChoice(choice);
    if (choice === scenario.answer) {
      const next = new Set(solved).add(scenarioIndex);
      setSolved(next);
      onSolve?.(next.size, PLAYGROUND_SCENARIOS.length);
    }
  }

  const checked = checkedChoice === choice;
  const right = checked && choice === scenario.answer;

  return (
    <div className="mult-playground">
      <div className="mult-top lesson-section-top">
        <StableStack
          ghosts={PLAYGROUND_SCENARIOS.map((sc, i) => (i === scenarioIndex ? null : <h3 key={sc.whole}>{question(sc)}</h3>))}
        >
          <h3>{question(scenario)}</h3>
        </StableStack>
      </div>
      <div className="mult-diagram" aria-hidden="true">
        <span className="mult-class">{scenario.whole}</span>
        <span className="mult-line" />
        <code className="mult-notation" key={rule.notation}>{rule.notation}</code>
        <span className="mult-class">{scenario.part}</span>
      </div>

      <div className="mult-choices" role="radiogroup" aria-label={`Multiplicity next to ${scenario.part}`}>
        {PLAYGROUND.map((option, i) => (
          <button
            key={option.notation}
            type="button"
            role="radio"
            aria-checked={i === choice}
            className={`lesson-chip${i === choice ? " is-active" : ""}`}
            onClick={() => setChoice(i)}
          >
            <code>{option.notation}</code>
          </button>
        ))}
      </div>

      <div className={`mult-stage${allowed ? " is-allowed" : " is-blocked"}`}>
        {/* One whole at the top, linked to each of its parts below */}
        <div className="mult-tree">
          <div className={`mult-whole${allowed ? "" : " is-shaking"}`} key={`${count}-${choice}`}>
            <span className="mult-icon" aria-hidden="true">{scenario.wholeIcon}</span>
            <span>{scenario.wholeName}</span>
          </div>
          {count + missing > 0 ? (
            <>
              <span className="mult-trunk" />
              <div className="mult-branch">
                {scenario.names.slice(0, count).map((name, i) => {
                  const extra = i >= rule.max;
                  return (
                    <div key={name} className={`mult-leaf${extra ? " is-extra" : ""}`}>
                      <span className="mult-icon" aria-hidden="true">{scenario.partIcon}</span>
                      <span>{name}</span>
                      {extra && <span className="mult-badge" aria-label="too many">✗</span>}
                    </div>
                  );
                })}
                {Array.from({ length: missing }, (_, i) => (
                  <div key={`missing-${i}`} className="mult-leaf is-missing">
                    <span className="mult-icon" aria-hidden="true">?</span>
                    <span>needed</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <span className="mult-empty">no {scenario.parts}</span>
          )}
        </div>
        <div className="mult-counter">
          <button
            type="button"
            onClick={() => setCount((c) => Math.max(0, c - 1))}
            disabled={count === 0}
            aria-label={`Remove a ${scenario.part}`}
          >
            −
          </button>
          <span aria-live="polite">{count}</span>
          <button
            type="button"
            onClick={() => setCount((c) => Math.min(MAX_PARTS, c + 1))}
            disabled={count === MAX_PARTS}
            aria-label={`Add a ${scenario.part}`}
          >
            +
          </button>
        </div>
      </div>
      <LessonFeedback tone={allowed ? "ok" : "warn"} key={`${count}-${choice}-${scenarioIndex}`}>
        {verdict}
      </LessonFeedback>

      <div className="mult-real-life">
        <p>
          <strong>Real-life check:</strong> which multiplicity fits a real {scenario.whole.toLowerCase()}?
          Pick one above, then check.
        </p>
        <div className="lesson-btn-row">
          <button type="button" className="lesson-btn lesson-btn--primary" onClick={checkRealLife}>
            Check {rule.notation}
          </button>
          <AnotherScenarioButton onClick={showAnotherScenario} ready={solved.has(scenarioIndex)} />
        </div>
        {/* Space for the longest possible answer is kept, so the box doesn't grow or shrink. */}
        <StableStack
          ghosts={PLAYGROUND_SCENARIOS.flatMap((sc) => [
            <LessonFeedback key="ok" tone="ok"><strong>Right!</strong> {PLAYGROUND[sc.answer].notation} fits. {sc.why}</LessonFeedback>,
            <LessonFeedback key="warn" tone="warn"><strong>Not quite for a real {sc.whole.toLowerCase()}.</strong> {sc.hint}</LessonFeedback>,
          ])}
        >
          {checked && (
            <LessonFeedback tone={right ? "ok" : "warn"} key={checkedChoice}>
              {right ? (
                <><strong>Right!</strong> {rule.notation} fits. {scenario.why}</>
              ) : (
                <><strong>Not quite for a real {scenario.whole.toLowerCase()}.</strong> {scenario.hint}</>
              )}
            </LessonFeedback>
          )}
        </StableStack>
      </div>
    </div>
  );
}

// "a Team", "an Order"
const withArticle = (word) => (/^[AEIOU]/i.test(word) ? `an ${word}` : `a ${word}`);

// What happens to the other side when the left object is deleted.
const REMOVE_TEXT = {
  Association: (ex) =>
    `${ex.things.left.name} is gone, but the ${ex.rightClass} objects are still there. Only the link between them disappeared.`,
  Aggregation: (ex) =>
    `The ${ex.leftClass} is gone, but every ${ex.rightClass} still exists. Parts in an aggregation can live on their own.`,
  Composition: (ex) =>
    `The ${ex.leftClass} is gone, and its ${ex.rightClass} objects went with it. Parts in a composition can't exist without their whole.`,
};

export function RelationshipThings({ example }) {
  const [removed, setRemoved] = useState(false);
  const { left, right } = example.things;
  const type = example.correctRelationship;

  if (type === "Inheritance") {
    return (
      <div className="rel-things">
        <h3>See it as real things</h3>
        <div className="rel-inherit">
          <div className="rel-object">
            <span className="rel-icon" aria-hidden="true">{left.icon}</span>
            <strong>{left.name}</strong>
            <span className="rel-type">{withArticle(example.leftClass)}</span>
            <ul className="rel-members">
              {example.inherit.parent.map((m) => (
                <li key={m} className="is-inherited">
                  <code>{m}</code> <small>from {example.rightClass}</small>
                </li>
              ))}
              {example.inherit.child.map((m) => (
                <li key={m}>
                  <code>{m}</code> <small>its own</small>
                </li>
              ))}
            </ul>
          </div>
          <div className="rel-is-a" aria-hidden="true">
            <span>is a</span>
            <span className="rel-arrow">→</span>
          </div>
          <div className="rel-object rel-object--parent">
            <span className="rel-icon" aria-hidden="true">{right.icon}</span>
            <strong>{example.rightClass}</strong>
            <span className="rel-type">the parent class</span>
            <ul className="rel-members">
              {example.inherit.parent.map((m) => (
                <li key={m}><code>{m}</code></li>
              ))}
            </ul>
          </div>
        </div>
        <p className="rel-things-note">
          {left.name} gets everything {example.rightClass} has, then adds its own. You can say
          &ldquo;{withArticle(example.leftClass)} is {withArticle(example.rightClass)}&rdquo;, which is the test for
          inheritance.
        </p>
      </div>
    );
  }

  const isComposition = type === "Composition";
  const rows = right.names.length;
  return (
    <div className="rel-things">
      <h3>See it as real things</h3>
      <div className={`rel-fan${removed ? " is-removed" : ""}${isComposition ? " is-composition" : ""}`}>
        <div className="rel-object rel-object--whole">
          <span className="rel-icon" aria-hidden="true">{left.icon}</span>
          <strong>{left.name}</strong>
          <span className="rel-type">{withArticle(example.leftClass)}</span>
        </div>
        <svg className="rel-links" viewBox={`0 0 100 ${rows * 50}`} preserveAspectRatio="none" aria-hidden="true">
          {right.names.map((name, i) => (
            <line key={name} x1="0" y1={(rows * 50) / 2} x2="100" y2={i * 50 + 25} />
          ))}
        </svg>
        <div className="rel-parts">
          {right.names.map((name, i) => (
            <div key={name} className="rel-object rel-object--part" style={{ animationDelay: `${i * 0.12}s` }}>
              <span className="rel-icon" aria-hidden="true">{right.icon}</span>
              <strong>{name}</strong>
              <span className="rel-type">{withArticle(example.rightClass)}</span>
            </div>
          ))}
        </div>
      </div>
      <ul className="rel-reads">
        {example.readsAs.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <div className="rel-remove-row">
        <button type="button" className="lesson-btn lesson-btn--secondary" onClick={() => setRemoved((r) => !r)}>
          {removed ? `Bring back ${left.name}` : `Delete ${left.name}`}
        </button>
        {removed && <p className="rel-things-note" role="status">{REMOVE_TEXT[type](example)}</p>}
      </div>
    </div>
  );
}
