const NAV = ".topnav-links";

// A lesson taught as a concept breakdown: its intro, its map, then the steps they all share.
// Targets list both views (the concept list, or one open concept); Pip lights the one shown.
function lessonTour(title, [intro, map]) {
  return {
    title,
    steps: [
      { mood: "normal", text: intro },
      { target: ".go1-map, .go1-story", mood: "happy", text: map },
      { target: ".go1-list, .go1-story", mood: "normal", text: "Each concept starts with a short scenario. Press Next to go step by step, or switch to the simple view to see it all at once." },
      { target: ".go1-check, .go1-list", mood: "thinking", text: "Then check yourself: sort, drag, fix or draw. Wrong answers get a hint, not the answer, so you can fix them and check again." },
      { target: ".go1-progress, .go1-check", mood: "surprised", text: "Each set gets one check. Get three different sets all right on the first try to unlock harder sets. Your checks and first-try success are saved!" },
      { target: ".lesson-topbar", mood: "happy", text: "Lost? This bar takes you back to all the concepts or all the topics. Hoo!" },
    ],
  };
}

export const PIP_TOURS = {
  "/dashboard": {
    title: "Dashboard",
    steps: [
      { mood: "happy", text: "Hoo! Hi there! I'm Pip, the owl mage of ClassCraft. I'll show you around." },
      { mood: "normal", text: "ClassCraft teaches you to design UML class diagrams, one step at a time." },
      { target: NAV, mood: "normal", text: "These tabs are your map. You'll mostly go left to right: learn, practice, then build on your own." },
      { target: `${NAV} a[href="/learn-basics"]`, mood: "happy", text: "Learn the Basics comes first. Short topics on classes, relationships, and the OOP pillars." },
      { target: `${NAV} a[href="/skill-development"]`, mood: "normal", text: "Skill Development is where you practice each skill with guided activities and instant feedback." },
      { target: `${NAV} a[href="/class-diagram-construction"]`, mood: "surprised", text: "Class Diagram Construction is the big one. You build whole diagrams from a scenario, with no hints!" },
      { target: ".summary-grid", mood: "normal", text: "This is your Dashboard. These cards sum up how you're doing. Hover over a number to see where it comes from." },
      { target: ".summary-grid", mood: "thinking", text: "The magic number is 80%. Score at least that on your first try at a scenario and it counts as on target." },
      { target: ".progress-tabs", mood: "normal", text: "Switch these tabs to see each Skill Development activity or each construction scenario." },
      { target: ".badges-panel", mood: "surprised", text: "And these are your badges! Finish topics and hit your targets to unlock them. Can you collect them all?" },
      { mood: "happy", text: "That's the tour! Click the owl button in the corner any time and I'll explain whatever page you're on." },
    ],
  },

  "/learn-basics": {
    title: "Learn the Basics",
    steps: [
      { mood: "happy", text: "Welcome to Learn the Basics! This is where every mage starts." },
      { target: ".topic-grid", mood: "normal", text: "Each card is a topic, drawn like a UML class. Sneaky, right? Hoo hoo!" },
      { target: ".topic-grid > :first-child .topic-covers", mood: "thinking", text: "Inside, every concept gets a mark: a check when you pass it, and an arrow on the one up next." },
      { mood: "normal", text: "Every concept works the same way: watch a short scenario, then check yourself by hand. No multiple choice here!" },
      { target: ".topic-grid", mood: "surprised", text: "Your checks are saved. Get three sets right on the first try and harder sets unlock, with tricky distractors!" },
      { mood: "happy", text: "Go in order if you can, but any topic opens. When you finish all four, Skill Development is next. Off you go!" },
    ],
  },

  "/learn-basics/classes-objects": lessonTour("The Parts of a Class", [
    "First topic: a class is the blueprint, and an object is one real thing made from it.",
    "This class box fills in as you pass concepts. Press a number on it to open that concept.",
  ]),

  "/learn-basics/class-construction": lessonTour("Writing a Class in UML", [
    "Now you write classes in real UML: attribute lines, method lines, then a whole box from a story.",
    "This class fills in line by line as you pass concepts. Even the broken line gets fixed!",
  ]),

  "/learn-basics/relationships-multiplicity": lessonTour("Connecting Classes", [
    "Classes don't live alone. Here you connect them: plain lines, diamonds, triangles, and the numbers at each end.",
    "Each line in this diagram is a concept. Dashed means not passed yet. Press a number to open it.",
  ]),

  "/learn-basics/four-oop-pillars": lessonTour("OOP Pillars in a Diagram", [
    "The four pillars hold up object-oriented design. Here, each one is something you do to a class diagram.",
    "Watch this Shape diagram change as you pass: color gets hidden, extra lines go, and each subclass gets its own area().",
  ]),

  "/skill-development": {
    title: "Skill Development",
    steps: [
      { mood: "happy", text: "Skill Development! Time to practice what you learned." },
      { target: ".experience-grid", mood: "normal", text: "There are four activities, roughly from easiest to hardest. Each card shows how many questions are left." },
      { target: ".experience-grid > :first-child .practice-mode-options", mood: "thinking", text: "Practice focus picks your questions: new ones, all of them, or the ones you scored under 80% on." },
      { target: ".experience-grid > :first-child .practice-button", mood: "normal", text: "Press Practice to start. Every answer is saved, so you can see your progress on the Dashboard." },
      { mood: "happy", text: "Your first try at each scenario is the one that counts toward the 80% target. Take your time!" },
    ],
  },

  "/skill-development/class-diagram-formation": {
    title: "Class Diagram Formation",
    steps: [
      { target: ".cdf-top-header", mood: "normal", text: "Read the scenario first. It tells you what belongs in this class." },
      { target: ".cdf-workspace-layout", mood: "thinking", text: "Drag each piece from the bank into the right compartment. Watch the + and - visibility symbols!" },
      { target: ".cdf-action-bar", mood: "happy", text: "Press Check to get feedback, then move on to the next scenario." },
    ],
  },

  "/skill-development/class-relationships": {
    title: "Class Relationships",
    steps: [
      { target: ".cdf-top-header", mood: "normal", text: "Read how these two classes are connected in the scenario." },
      { target: ".connector-bank", mood: "thinking", text: "Pick a relationship here and drag or tap it into the gap between the classes." },
      { target: ".cdf-action-bar", mood: "happy", text: "Check your answer when you're ready. Hoo!" },
    ],
  },

  "/skill-development/multiplicity": {
    title: "Multiplicity",
    steps: [
      { target: ".cdf-top-header", mood: "normal", text: "Look for words like 'one', 'many', or 'at least one' in the scenario." },
      { target: ".multiplicity-bank", mood: "thinking", text: "Drag the right notation onto each end of the line. Each end gets its own." },
      { target: ".cdf-action-bar", mood: "happy", text: "Then press Check. I believe in you!" },
    ],
  },

  "/skill-development/oop-class-modeling": {
    title: "OOP-Based Class Modeling",
    steps: [
      { target: ".cdf-top-header", mood: "surprised", text: "This one puts it all together! Read the scenario carefully." },
      { target: ".oop-workspace", mood: "thinking", text: "Drag pieces into the classes, connect them with a relationship, and click a visibility symbol to change it." },
      { target: ".cdf-action-bar", mood: "happy", text: "Check when you're done. I'll show you exactly what to fix." },
    ],
  },

  "/class-diagram-construction": {
    title: "Class Diagram Construction",
    steps: [
      { mood: "surprised", text: "The final trial: building class diagrams on your own!" },
      { target: ".cdc-hero-intro", mood: "normal", text: "You get an unfamiliar scenario and model the whole diagram. No hints this time." },
      { target: ".cdc-hint", mood: "thinking", text: "Your diagram is compared with the elements the scenario needs. Aim to model 80% or more of them." },
      { target: ".cdc-practice-modes", mood: "normal", text: "Choose which scenarios to practice, same as in Skill Development." },
      { target: ".cdc-start-button", mood: "happy", text: "Press Start when you're ready. Good luck, mage!" },
    ],
  },

  "/class-diagram-construction/scenario": {
    title: "Construction Scenario",
    steps: [
      { target: ".cds-scenario", mood: "normal", text: "Read the scenario. Every noun could be a class, and every verb could be a method or a relationship." },
      { target: ".cds-bank-col", mood: "thinking", text: "Your pieces and tools are here. Place classes, attributes, methods, lines, and multiplicity." },
      { target: ".cds-diagram-col", mood: "normal", text: "Build your diagram here. You can rearrange things as much as you like." },
      { target: ".cds-action-bar", mood: "happy", text: "Ask for feedback when you're ready. I'll point out what is missing or needs another look, and you can keep revising." },
    ],
  },
};

export function getPipTour(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return PIP_TOURS[path] ?? null;
}
