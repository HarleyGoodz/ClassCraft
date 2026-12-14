/*
 * LiveObject.jsx: one object card that learners can play with (Classes and Objects and
 * Class Construction lessons).
 * Purpose: shows an object as an actual thing, with its values and buttons for its methods.
 * What it does: keeps the object's own values in state. Pressing a method button runs the
 * method (utils/objectMethods.js), updates only this object's values, highlights what changed,
 * and plays that method's animation on the drawing. When `locked` is set, the object is still
 * being built: only the parts in `build` are drawn (see ObjectThing.jsx), parts in `broken`
 * show as wrong, and `lockedText` replaces the values and buttons.
 */
import { useState } from "react";
import ObjectThing from "./ObjectThing";
import { callMethod, methodCallText } from "../utils/objectMethods";

// Text values are shown in quotes, numbers and true/false are not.
const formatValue = (attr, value) => (attr.type === "String" ? `"${value}"` : value);

const toRecord = (scenario, values) =>
  Object.fromEntries(scenario.attributes.map((a, i) => [a.name, values[i]]));

export default function LiveObject({
  scenario,
  obj,
  variant = 0,
  locked = false,
  lockedText = "",
  build = null,
  broken = null,
  className = "",
  style,
}) {
  const [state, setState] = useState({
    values: obj.values,
    previous: obj.values,
    say: "",
    action: "",
    count: 0,
  });

  function run(method) {
    const result = callMethod(scenario, method, state.values);
    setState((current) => ({
      values: result.values,
      previous: current.values,
      say: result.say,
      action: method.name,
      count: current.count + 1,
    }));
  }

  return (
    <div
      className={`scenario-card scenario-card--object${locked ? " is-locked" : ""} ${className}`}
      style={style}
    >
      <span className="scenario-tag">Object (real thing)</span>
      <h3>{obj.name}</h3>
      <div className="object-stage">
        <ObjectThing
          className={scenario.className}
          values={toRecord(scenario, state.values)}
          previous={toRecord(scenario, state.previous)}
          action={state.action}
          actionKey={state.count}
          variant={variant}
          build={locked ? build ?? new Set() : null}
          broken={locked ? broken : null}
        />
        {locked && !build?.size && (
          <p className="object-empty">Drag a piece into the class box to start building.</p>
        )}
        {state.say && !locked && (
          <p className="object-bubble" key={`say-${state.count}`} role="status">
            {state.say}
          </p>
        )}
      </div>

      {locked ? (
        <p className="object-locked-note">{lockedText}</p>
      ) : (
        <>
          <ul>
            {scenario.attributes.map((attr, i) => {
              const changed = state.values[i] !== obj.values[i];
              return (
                <li
                  key={`${attr.name}-${state.values[i]}`}
                  className={changed ? "object-value-changed" : ""}
                >
                  <code>{attr.name}</code> = <strong>{formatValue(attr, state.values[i])}</strong>
                </li>
              );
            })}
          </ul>
          <div className="object-methods" aria-label={`Methods ${obj.name} can run`}>
            {scenario.methods.map((method) => (
              <button
                key={method.name}
                type="button"
                className="lesson-chip"
                onClick={() => run(method)}
              >
                <code>{methodCallText(obj.name, method)}</code>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
