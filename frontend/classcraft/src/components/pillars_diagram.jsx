function UmlClass({
  x,
  y,
  width,
  title,
  stereotype,
  attributes = [],
  methods = [],
  highlighted = false,
  highlightAttributes = false,
  highlightMethods = false,
}) {
  const titleHeight = stereotype ? 58 : 42;
  const attributeHeight = attributes.length ? attributes.length * 25 + 12 : 0;
  const methodHeight = methods.length ? methods.length * 25 + 12 : 0;
  const height = titleHeight + attributeHeight + methodHeight;
  const attributeDivider = y + titleHeight + attributeHeight;

  return (
    <g>
      <rect
        className={`uml-class-outline${highlighted ? " is-highlighted" : ""}`}
        x={x}
        y={y}
        width={width}
        height={height}
        rx="4"
      />
      {stereotype && (
        <text className="uml-stereotype" x={x + width / 2} y={y + 17}>
          {stereotype}
        </text>
      )}
      <text
        className="uml-class-title"
        x={x + width / 2}
        y={y + (stereotype ? 40 : 27)}
      >
        {title}
      </text>
      {attributes.length > 0 && (
        <>
          <line
            className="uml-divider"
            x1={x}
            y1={y + titleHeight}
            x2={x + width}
            y2={y + titleHeight}
          />
          {attributes.map((attribute, index) => (
            <text
              className={`uml-member${highlightAttributes ? " is-highlighted" : ""}`}
              key={attribute}
              x={x + 12}
              y={y + titleHeight + 24 + index * 25}
            >
              {attribute}
            </text>
          ))}
        </>
      )}
      {methods.length > 0 && (
        <>
          {(attributes.length > 0 || stereotype) && (
            <line
              className="uml-divider"
              x1={x}
              y1={attributeDivider}
              x2={x + width}
              y2={attributeDivider}
            />
          )}
          {methods.map((method, index) => (
            <text
              className={`uml-member${highlightMethods ? " is-highlighted" : ""}`}
              key={method}
              x={x + 12}
              y={attributeDivider + 24 + index * 25}
            >
              {method}
            </text>
          ))}
        </>
      )}
    </g>
  );
}

export function PillarDiagram({ type }) {
  return (
    <svg
      className="four-oop-diagram"
      viewBox="0 0 420 220"
      role="img"
      aria-label={`${type} UML class diagram`}
    >
      {type === "Encapsulation" && (
        <UmlClass
          x={65}
          y={28}
          width={290}
          title="BankAccount"
          attributes={["- balance: double"]}
          methods={["+ deposit(amount)", "+ withdraw(amount)"]}
        />
      )}
      {type === "Abstraction" && (
        <>
          <UmlClass
            x={80}
            y={24}
            width={260}
            title="PaymentMethod"
            stereotype="«interface»"
            methods={["+ pay(amount)"]}
          />
          <text className="uml-note" x="210" y="158">
            Payment details are hidden
          </text>
        </>
      )}
      {type === "Inheritance" && (
        <>
          <UmlClass
            x={130}
            y={12}
            width={160}
            title="Student"
            methods={["+ enroll()"]}
          />
          <line className="uml-connector" x1="210" y1="110" x2="210" y2="122" />
          <polygon
            className="uml-generalization"
            points="210,92 198,110 222,110"
          />
          <UmlClass
            x={110}
            y={122}
            width={200}
            title="GraduateStudent"
            methods={["+ submitThesis()"]}
          />
        </>
      )}
      {type === "Polymorphism" && (
        <>
          <UmlClass
            x={140}
            y={8}
            width={140}
            title="Shape"
            methods={["+ area()"]}
          />
          <line className="uml-connector" x1="105" y1="120" x2="105" y2="112" />
          <line className="uml-connector" x1="315" y1="120" x2="315" y2="112" />
          <line className="uml-connector" x1="105" y1="112" x2="315" y2="112" />
          <line className="uml-connector" x1="210" y1="108" x2="210" y2="112" />
          <polygon
            className="uml-generalization"
            points="210,88 198,108 222,108"
          />
          <UmlClass
            x={30}
            y={120}
            width={150}
            title="Circle"
            methods={["+ area()"]}
          />
          <UmlClass
            x={240}
            y={120}
            width={150}
            title="Rectangle"
            methods={["+ area()"]}
          />
        </>
      )}
    </svg>
  );
}

// Small padlock drawn next to a private attribute.
function Padlock({ x, y }) {
  return (
    <g className="annot-lock" transform={`translate(${x} ${y})`}>
      <path d="M2 6 V3.5 a4 4 0 0 1 8 0 V6" />
      <rect x="0" y="6" width="12" height="9" rx="1.5" />
    </g>
  );
}

// Strips the sign, type and description: "- title: String" -> "title", "+ open() plays video" -> "open()"
const memberName = (text) => text.replace(/^[-+#~]\s*/, "").split(/[:\s]/)[0];

// Extra drawing that explains the selected pillar, placed in the empty space around the classes.
function PillarAnnotation({ scenario, selectedPillar }) {
  if (selectedPillar === "Encapsulation") {
    return (
      <g className="pillar-annot">
        {scenario.attributes.map((attribute, i) => (
          <Padlock key={attribute} x={404} y={y0Attr(i) - 12} />
        ))}
        <path className="annot-pointer" d="M432 96 L452 96" />
        <text className="annot-text" x="458" y="86">Private data:</text>
        <text className="annot-text" x="458" y="102">only this class&apos;s</text>
        <text className="annot-text" x="458" y="118">methods can change it</text>
      </g>
    );
  }
  if (selectedPillar === "Abstraction") {
    return (
      <g className="pillar-annot">
        <path className="annot-pointer" d="M432 160 L452 160" />
        <text className="annot-text" x="458" y="150">What it can do,</text>
        <text className="annot-text" x="458" y="166">not how it does it</text>
        <path className="annot-pointer" d="M188 22 L168 22" />
        <text className="annot-text annot-text--end" x="162" y="18">«abstract»: you never</text>
        <text className="annot-text annot-text--end" x="162" y="34">make one directly</text>
      </g>
    );
  }
  if (selectedPillar === "Inheritance") {
    const inherited = [...scenario.attributes, ...scenario.parentMethods].map(memberName);
    return (
      <g className="pillar-annot">
        <path className="annot-flow" d="M130 255 V235 H310 V214" />
        <path className="annot-flow" d="M490 255 V235 H310 V214" />
        <text className="annot-text annot-text--middle annot-text--strong" x="310" y="272">Both children get:</text>
        {inherited.map((name, i) => (
          <text key={name} className="annot-text annot-text--middle" x="310" y={290 + i * 15}>
            {name}
          </text>
        ))}
      </g>
    );
  }
  if (selectedPillar === "Polymorphism") {
    const call = memberName(scenario.childOneMethod);
    return (
      <g className="pillar-annot">
        <text className="annot-text annot-text--middle" x="310" y="274">same call,</text>
        <text className="annot-text annot-text--middle" x="310" y="289">different result</text>
        <rect className="annot-pill" x="262" y="303" width="96" height="26" rx="13" />
        <text className="annot-text annot-text--middle annot-text--strong" x="310" y="321">{call}</text>
        <path className="annot-flow" d="M262 316 H232" />
        <path className="annot-flow" d="M358 316 H388" />
      </g>
    );
  }
  return null;
}

// y of the n-th attribute line in the parent class (matches UmlClass's layout).
const y0Attr = (i) => 12 + 58 + 24 + i * 25;

export function ScenarioDiagram({ scenario, selectedPillar }) {
  const childrenHighlighted = ["Inheritance", "Polymorphism"].includes(
    selectedPillar,
  );

  return (
    <svg
      className="scenario-diagram"
      viewBox="0 0 620 345"
      role="img"
      aria-label={`${scenario.parent} abstract class inherited by ${scenario.childOne} and ${scenario.childTwo}`}
    >
      <UmlClass
        x={190}
        y={12}
        width={240}
        title={scenario.parent}
        stereotype={scenario.parentStereotype}
        attributes={scenario.attributes}
        methods={scenario.parentMethods}
        highlighted={selectedPillar === "Inheritance"}
        highlightAttributes={selectedPillar === "Encapsulation"}
        highlightMethods={selectedPillar === "Abstraction"}
      />
      <line
        className={`uml-connector${selectedPillar === "Inheritance" ? " is-highlighted" : ""}`}
        x1="310"
        y1="214"
        x2="310"
        y2="235"
      />
      <polygon
        className={`uml-generalization${selectedPillar === "Inheritance" ? " is-highlighted" : ""}`}
        points="310,194 298,214 322,214"
      />
      <line
        className={`uml-connector${childrenHighlighted ? " is-highlighted" : ""}`}
        x1="130"
        y1="235"
        x2="490"
        y2="235"
      />
      <line
        className={`uml-connector${childrenHighlighted ? " is-highlighted" : ""}`}
        x1="130"
        y1="235"
        x2="130"
        y2="255"
      />
      <line
        className={`uml-connector${childrenHighlighted ? " is-highlighted" : ""}`}
        x1="490"
        y1="235"
        x2="490"
        y2="255"
      />
      <UmlClass
        x={30}
        y={255}
        width={200}
        title={scenario.childOne}
        methods={[scenario.childOneMethod]}
        highlighted={selectedPillar === "Inheritance"}
        highlightMethods={selectedPillar === "Polymorphism"}
      />
      <UmlClass
        x={390}
        y={255}
        width={200}
        title={scenario.childTwo}
        methods={[scenario.childTwoMethod]}
        highlighted={selectedPillar === "Inheritance"}
        highlightMethods={selectedPillar === "Polymorphism"}
      />
      <PillarAnnotation key={selectedPillar} scenario={scenario} selectedPillar={selectedPillar} />
    </svg>
  );
}
