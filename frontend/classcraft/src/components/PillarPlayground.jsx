/*
 * PillarPlayground.jsx: hands-on demos for the Four OOP Pillars lesson.
 * Purpose: lets learners see each pillar happen with real things instead of only reading
 * about it.
 * What it does: shows one demo at a time (picked with the pillar chips):
 * - Encapsulation: a bank account whose private balance can't be changed directly, only
 *   through its deposit() and withdraw() methods, which check the amount first.
 * - Abstraction: a car you drive with start() and stop(). "Peek under the hood" shows the
 *   hidden steps that start() runs for you.
 * - Inheritance: create a Dog, Cat or Bird and watch it receive everything Animal has, plus
 *   its own methods.
 * - Polymorphism: call makeSound() on every animal in a list; each one answers in its own way.
 */
import { useState } from "react";
import LessonFeedback from "./LessonFeedback";
import { AnimalArt, CarWithHood, SafeArt } from "./pillarArt";

const peso = (n) => `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

/* ---------- Encapsulation ---------- */
function EncapsulationDemo() {
  const [balance, setBalance] = useState(5000);
  const [result, setResult] = useState(null); // { tone, text, kind, n }

  function act(kind) {
    const n = (result?.n ?? 0) + 1;
    if (kind === "direct") {
      setResult({
        n,
        kind,
        event: "blocked",
        tone: "warn",
        text: "Blocked! balance is private (-), so code outside BankAccount can't change it. That's why it can never be set to -1000 by mistake.",
      });
    } else if (kind === "deposit") {
      setBalance((b) => b + 500);
      setResult({
        n,
        kind,
        event: "deposit",
        tone: "ok",
        text: "deposit() is public (+). It checks that the amount is positive, then updates balance for you.",
      });
    } else if (balance >= 2000) {
      setBalance((b) => b - 2000);
      setResult({ n, kind, event: "withdraw", tone: "ok", text: "withdraw() is public (+). It checked there was enough money, then took 2,000.00 out." });
    } else {
      setResult({
        n,
        kind,
        event: "blocked",
        tone: "warn",
        text: `withdraw() refused: balance is only ${peso(balance)}. The method protects the data from becoming wrong.`,
      });
    }
  }

  return (
    <div className="pillar-demo">
      <div className="encap-stage">
        <div className="encap-object">
          <span className="encap-title">account1 : BankAccount</span>
          <SafeArt balanceText={peso(balance)} event={result?.event} eventKey={result?.n ?? 0} />
          <div className="encap-doors">
            <span className="encap-private-tag">- balance (private, locked inside)</span>
            <span>+ deposit(amount)</span>
            <span>+ withdraw(amount)</span>
          </div>
        </div>
      </div>
      <p className="pillar-demo-prompt">Try to change the balance from outside the class:</p>
      <div className="pillar-demo-actions">
        <button type="button" className="lesson-chip" onClick={() => act("direct")}>
          <code>account1.balance = -1000;</code>
        </button>
        <button type="button" className="lesson-chip" onClick={() => act("deposit")}>
          <code>account1.deposit(500);</code>
        </button>
        <button type="button" className="lesson-chip" onClick={() => act("withdraw")}>
          <code>account1.withdraw(2000);</code>
        </button>
      </div>
      {result && (
        <LessonFeedback tone={result.tone} key={result.n}>
          {result.text}
        </LessonFeedback>
      )}
    </div>
  );
}

/* ---------- Abstraction ---------- */
const HIDDEN_STEPS = [
  "checkBattery()",
  "pumpFuel()",
  "fireSparkPlugs()",
  "spinEngine()",
];

function AbstractionDemo() {
  const [running, setRunning] = useState(false);
  const [hoodOpen, setHoodOpen] = useState(false);
  const [startCount, setStartCount] = useState(0);

  return (
    <div className="pillar-demo">
      <div className="abs-stage">
        <div className="abs-car">
          <CarWithHood running={running} hoodOpen={hoodOpen} startKey={startCount} />
          <span className={`abs-status${running ? " is-running" : ""}`}>{running ? "Running" : "Parked"}</span>
        </div>
        <div className={`abs-hood${hoodOpen ? " is-open" : ""}`}>
          <span className="abs-hood-title">Inside start()</span>
          {hoodOpen ? (
            <ol className="abs-steps" key={startCount}>
              {HIDDEN_STEPS.map((step, i) => (
                <li
                  key={step}
                  className={startCount > 0 && running ? "is-running" : ""}
                  style={{ animationDelay: `${i * 0.4}s` }}
                >
                  <code>{step}</code>
                </li>
              ))}
            </ol>
          ) : (
            <p className="abs-hidden-note">
              {HIDDEN_STEPS.length} steps happen under the hood. The driver never needs to see them.
            </p>
          )}
        </div>
      </div>
      <p className="pillar-demo-prompt">Drive the car using only its simple controls:</p>
      <div className="pillar-demo-actions">
        <button
          type="button"
          className="lesson-chip"
          onClick={() => {
            setRunning(true);
            setStartCount((c) => c + 1);
          }}
        >
          <code>car.start();</code>
        </button>
        <button type="button" className="lesson-chip" onClick={() => setRunning(false)}>
          <code>car.stop();</code>
        </button>
        <button type="button" className="lesson-btn lesson-btn--secondary" onClick={() => setHoodOpen((o) => !o)}>
          {hoodOpen ? "Close the hood" : "Peek under the hood"}
        </button>
      </div>
      {startCount > 0 && (
        <LessonFeedback tone="ok" key={`${startCount}-${hoodOpen}`}>
          {hoodOpen
            ? "start() ran all of these steps for you. Abstraction hides them behind one simple method."
            : "You only called start(). Peek under the hood to see what it did for you."}
        </LessonFeedback>
      )}
    </div>
  );
}

/* ---------- Inheritance ---------- */
const PARENT_MEMBERS = ["- name: String", "- age: int", "+ eat(): void", "+ sleep(): void"];
const CHILDREN = {
  Dog: { own: ["+ bark(): void", "+ fetch(): void"] },
  Cat: { own: ["+ meow(): void", "+ climb(): void"] },
  Bird: { own: ["- wingSpan: double", "+ fly(): void"] },
};

function InheritanceDemo() {
  const [child, setChild] = useState(null);
  const [count, setCount] = useState(0);

  return (
    <div className="pillar-demo">
      <div className="inh-stage">
        <div className="inh-class inh-class--parent">
          <AnimalArt kind="Animal" className="inh-art" />
          <strong>Animal</strong>
          <ul>
            {PARENT_MEMBERS.map((m) => (
              <li key={m}><code>{m}</code></li>
            ))}
          </ul>
        </div>
        {child ? (
          <>
            <div className="inh-arrow" aria-hidden="true">
              <span>is an</span>
              <span className="inh-arrow-head">▲</span>
            </div>
            <div className="inh-class inh-class--child" key={count}>
              <AnimalArt kind={child} className="inh-art" />
              <strong>{child}</strong>
              <ul>
                {PARENT_MEMBERS.map((m, i) => (
                  <li key={m} className="is-inherited" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
                    <code>{m}</code> <small>from Animal</small>
                  </li>
                ))}
                {CHILDREN[child].own.map((m, i) => (
                  <li key={m} className="is-own" style={{ animationDelay: `${0.9 + i * 0.15}s` }}>
                    <code>{m}</code> <small>its own</small>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <p className="inh-empty">Create an animal below to see what it inherits.</p>
        )}
      </div>
      <p className="pillar-demo-prompt">Create a new class that extends Animal:</p>
      <div className="pillar-demo-actions">
        {Object.keys(CHILDREN).map((name) => (
          <button
            key={name}
            type="button"
            className={`lesson-chip${child === name ? " is-active" : ""}`}
            onClick={() => {
              setChild(name);
              setCount((c) => c + 1);
            }}
          >
            <code>class {name} extends Animal</code>
          </button>
        ))}
      </div>
      {child && (
        <LessonFeedback tone="ok" key={count}>
          {child} didn&apos;t have to rewrite name, age, eat() or sleep(). It inherited them from
          Animal and only added what makes a {child.toLowerCase()} different.
        </LessonFeedback>
      )}
    </div>
  );
}

/* ---------- Polymorphism ---------- */
const SOUNDS = {
  Dog: "Woof!",
  Cat: "Meow!",
  Cow: "Moo!",
  Duck: "Quack!",
  Sheep: "Baa!",
};

function PolymorphismDemo() {
  const [animals, setAnimals] = useState(["Dog", "Cat", "Cow"]);
  const [calls, setCalls] = useState(0);

  return (
    <div className="pillar-demo">
      <pre className="poly-code">
        <code>
          {"for (Animal a : animals) {\n    a.makeSound();\n}"}
        </code>
      </pre>
      <div className="poly-stage" key={calls}>
        {animals.map((name, i) => (
          <div key={`${name}-${i}`} className="poly-animal">
            {calls > 0 && (
              <span className="poly-bubble" style={{ animationDelay: `${i * 0.35}s` }}>
                {SOUNDS[name]}
              </span>
            )}
            <span className="poly-icon" style={{ animationDelay: `${i * 0.35}s` }}>
              <AnimalArt kind={name} talking={calls > 0} />
            </span>
            <span className="poly-name">{name}</span>
            <button
              type="button"
              className="poly-remove"
              onClick={() => setAnimals((list) => list.filter((_, j) => j !== i))}
              aria-label={`Remove ${name}`}
            >
              ×
            </button>
          </div>
        ))}
        {animals.length === 0 && <p className="inh-empty">The list is empty. Add some animals.</p>}
      </div>
      <p className="pillar-demo-prompt">Add animals to the list, then make the same call on all of them:</p>
      <div className="pillar-demo-actions">
        {Object.keys(SOUNDS).map((name) => (
          <button
            key={name}
            type="button"
            className="lesson-chip"
            disabled={animals.length >= 6}
            onClick={() => setAnimals((list) => [...list, name])}
          >
            + {name}
          </button>
        ))}
        <button
          type="button"
          className="lesson-btn lesson-btn--primary"
          disabled={animals.length === 0}
          onClick={() => setCalls((c) => c + 1)}
        >
          Call makeSound() on all
        </button>
      </div>
      {calls > 0 && animals.length > 0 && (
        <LessonFeedback tone="ok" key={calls}>
          One line of code, {animals.length} {animals.length === 1 ? "animal" : "animals"},{" "}
          {new Set(animals).size} different {new Set(animals).size === 1 ? "sound" : "sounds"}. The loop
          only knows it has Animals, but each object runs its own version of makeSound().
        </LessonFeedback>
      )}
    </div>
  );
}

const DEMOS = {
  Encapsulation: EncapsulationDemo,
  Abstraction: AbstractionDemo,
  Inheritance: InheritanceDemo,
  Polymorphism: PolymorphismDemo,
};

export default function PillarPlayground({ pillar, onPillarChange, tried }) {
  const Demo = DEMOS[pillar];
  return (
    <section className="pillar-playground" id="pillar-playground" aria-labelledby="pillar-playground-title">
      <div className="lesson-section-top">
        <h2 id="pillar-playground-title">See each pillar in action</h2>
      </div>
      <div className="pillar-tabs" role="tablist" aria-label="Pillars">
        {Object.keys(DEMOS).map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={pillar === name}
            className={`lesson-chip pillar-tab${pillar === name ? " is-active" : ""}`}
            onClick={() => onPillarChange(name)}
          >
            {name}
            {tried.has(name) && pillar !== name && <span className="pillar-tab-done"> ✓</span>}
          </button>
        ))}
      </div>
      <Demo key={pillar} />
    </section>
  );
}
