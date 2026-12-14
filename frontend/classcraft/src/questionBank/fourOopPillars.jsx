// Learning examples and their structured content for this lesson.
export const PILLARS = [
  {
    name: "Encapsulation",
    summary: "Keep an object's data and the methods that use it together.",
    example:
      "A BankAccount keeps its balance private and provides deposit() and withdraw() methods to update it safely.",
  },
  {
    name: "Abstraction",
    summary: "Show the important operations while hiding implementation details.",
    example:
      "A user calls pay() without needing to know the internal steps used to process the payment.",
  },
  {
    name: "Inheritance",
    summary: "Create a specialized class from a more general parent class.",
    example:
      "GraduateStudent inherits common identity and enrollment behavior from Student, then adds graduate-specific details.",
  },
  {
    name: "Polymorphism",
    summary: "Use one common operation with different behavior for different object types.",
    example:
      "Different Shape classes can implement area() in their own way, while the program calls area() on any Shape.",
  }
];

export const SCENARIOS = [
  {
    title: "Online learning platform",
    intro:
      "A platform offers video lessons and quizzes. Both are learning resources, but opening each one behaves differently.",
    parent: "LearningResource",
    parentStereotype: "«abstract»",
    attributes: ["- title: String", "- completed: boolean"],
    parentMethods: ["+ open()", "+ markComplete()"],
    childOne: "VideoLesson",
    childOneMethod: "+ open() plays video",
    childTwo: "Quiz",
    childTwoMethod: "+ open() starts quiz",
    pillars: [
      {
        pillar: "Abstraction",
        description:
          "LearningResource defines what every resource can do without specifying how it opens.",
      },
      {
        pillar: "Encapsulation",
        description:
          "Resource details, such as title and completion state, belong inside the class.",
      },
      {
        pillar: "Inheritance",
        description:
          "VideoLesson and Quiz are specialized LearningResource classes.",
      },
      {
        pillar: "Polymorphism",
        description:
          "Calling open() plays a video or starts a quiz depending on the resource.",
      },
    ],
  },
  {
    title: "Smart home system",
    intro:
      "A smart home controls different devices. A Light and Thermostat share common device behavior, but respond to commands in their own way.",
    parent: "SmartDevice",
    parentStereotype: "«abstract»",
    attributes: ["- deviceId: String", "- isOn: boolean"],
    parentMethods: ["+ turnOn()", "+ turnOff()"],
    childOne: "Light",
    childOneMethod: "+ turnOn() lights room",
    childTwo: "Thermostat",
    childTwoMethod: "+ turnOn() starts heating",
    pillars: [
      {
        pillar: "Abstraction",
        description:
          "SmartDevice describes shared controls without exposing each device's inner workings.",
      },
      {
        pillar: "Encapsulation",
        description:
          "Each device manages its own state, such as whether it is on.",
      },
      {
        pillar: "Inheritance",
        description:
          "Light and Thermostat reuse common SmartDevice behavior.",
      },
      {
        pillar: "Polymorphism",
        description:
          "turnOn() lights a room or starts heating, depending on the device.",
      },
    ],
  },
  {
    title: "Payment app",
    intro:
      "A checkout page accepts different ways to pay. A credit card and GCash are both payment methods, but each one pays in its own way.",
    parent: "PaymentMethod",
    parentStereotype: "«abstract»",
    attributes: ["- accountName: String", "- balance: double"],
    parentMethods: ["+ pay(amount)", "+ getBalance()"],
    childOne: "CreditCard",
    childOneMethod: "+ pay() charges the card",
    childTwo: "GCash",
    childTwoMethod: "+ pay() sends from the wallet",
    pillars: [
      {
        pillar: "Abstraction",
        description:
          "The checkout only calls pay(). It never sees how a card is charged or how a wallet transfer works.",
      },
      {
        pillar: "Encapsulation",
        description:
          "balance is private, so the only way to spend it is through pay(), which checks there is enough money first.",
      },
      {
        pillar: "Inheritance",
        description:
          "CreditCard and GCash both get accountName, balance and getBalance() from PaymentMethod.",
      },
      {
        pillar: "Polymorphism",
        description:
          "The same pay() call charges a card or sends from a wallet, depending on which method the customer picked.",
      },
    ],
  },
  {
    title: "Adventure game",
    intro:
      "A game has different characters. A Warrior and a Mage are both characters with health, but they attack in their own way.",
    parent: "Character",
    parentStereotype: "«abstract»",
    attributes: ["- name: String", "- health: int"],
    parentMethods: ["+ attack()", "+ takeDamage(amount)"],
    childOne: "Warrior",
    childOneMethod: "+ attack() swings a sword",
    childTwo: "Mage",
    childTwoMethod: "+ attack() casts a spell",
    pillars: [
      {
        pillar: "Abstraction",
        description:
          "The game loop just tells a character to attack(). The details of the animation and damage are hidden inside.",
      },
      {
        pillar: "Encapsulation",
        description:
          "health is private. Other code calls takeDamage(), which makes sure health never drops below zero.",
      },
      {
        pillar: "Inheritance",
        description:
          "Warrior and Mage reuse name, health and takeDamage() from Character instead of writing them twice.",
      },
      {
        pillar: "Polymorphism",
        description:
          "Calling attack() swings a sword for a Warrior and casts a spell for a Mage.",
      },
    ],
  },
  {
    title: "Transport system",
    intro:
      "A city app tracks ways to get around. A Bus and a Bicycle are both vehicles, but they move differently.",
    parent: "Vehicle",
    parentStereotype: "«abstract»",
    attributes: ["- speed: int", "- passengers: int"],
    parentMethods: ["+ move()", "+ stop()"],
    childOne: "Bus",
    childOneMethod: "+ move() drives the route",
    childTwo: "Bicycle",
    childTwoMethod: "+ move() pedals forward",
    pillars: [
      {
        pillar: "Abstraction",
        description:
          "The app calls move() and stop() without knowing about engines, gears or pedals.",
      },
      {
        pillar: "Encapsulation",
        description:
          "speed and passengers are private, so they can only change through the vehicle's own methods.",
      },
      {
        pillar: "Inheritance",
        description:
          "Bus and Bicycle both inherit speed, passengers and stop() from Vehicle.",
      },
      {
        pillar: "Polymorphism",
        description:
          "move() drives a bus along its route, or pedals a bicycle forward, from the same call.",
      },
    ],
  }
];
