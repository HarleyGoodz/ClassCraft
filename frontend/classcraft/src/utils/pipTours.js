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
      { target: ".experience-grid", mood: "normal", text: "There are three activities, from one class, to connecting classes, to a whole diagram." },
      { target: ".experience-grid > :first-child", mood: "thinking", text: "All three are guided: I walk you through each part. Get three right in a row to open their Challenge mode." },
      { target: ".experience-grid .practice-mode-options", mood: "thinking", text: "On the other cards, Practice focus picks your questions: new ones, all of them, or the ones you scored under 80% on." },
      { target: ".experience-grid > :first-child .practice-button", mood: "normal", text: "Press Practice to start. Every answer is saved, so you can see your progress on the Dashboard." },
      { mood: "happy", text: "Your first try at each scenario is the one that counts toward the 80% target. Take your time!" },
    ],
  },

  "/skill-development/class-diagram-formation": {
    title: "Class Diagram Formation",
    steps: [
      { target: ".gf-scenario", mood: "normal", text: "Read the scenario first. I'll highlight the words you need, one part at a time." },
      { target: ".gf-box", mood: "thinking", text: "Type each part into the class box: the class name, then each attribute, then each method." },
      { target: ".gf-pip-panel", mood: "happy", text: "You get one Check per box, so take your time. If it's off, I'll tell you which rule it broke." },
    ],
  },

  // Shown once, the first time a learner opens Challenge mode; the page itself has no Pip.
  "/skill-development/class-diagram-formation/challenge": {
    title: "Challenge mode",
    steps: [
      { mood: "surprised", text: "Welcome to Challenge mode! This time I won't guide you. You build the whole class yourself." },
      { target: ".gf-scenario", mood: "normal", text: "Read the scenario. There are no highlights here: find the class, its attributes and its methods on your own." },
      { target: ".gf-box", mood: "thinking", text: "Type the class name, then press + Attribute or + Method for each line. Only add what the class really has: extra lines cost points." },
      { target: ".cdf-btn-check", mood: "normal", text: "You get one Check per scenario. After it the class locks, so read it over before you check." },
      { mood: "happy", text: "I'll only point out what's wrong, never the answer. Good luck, mage! Hoo!" },
    ],
  },

  "/skill-development/relationships-multiplicity": {
    title: "Relationships & Multiplicity",
    steps: [
      { target: ".gf-scenario", mood: "normal", text: "Read the scenario first. I'll highlight the words for each part: the line, its symbol, then the numbers." },
      { target: ".rg-tray", mood: "thinking", text: "Drag a line onto the dashed line. Next you'll place its diamond or triangle, then a number at each end." },
      { target: ".gf-pip-panel", mood: "happy", text: "You get one Check per part. If it's off, I'll ask you a question about your choice. Hoo!" },
    ],
  },

  // Shown once, the first time a learner opens Challenge mode; the page itself has no Pip.
  "/skill-development/relationships-multiplicity/challenge": {
    title: "Challenge mode",
    steps: [
      { mood: "surprised", text: "Welcome to Challenge mode! This time I won't guide you. Three or four classes, every link on your own." },
      { target: ".gf-scenario", mood: "normal", text: "Read the scenario. There are no highlights here: find how each pair of classes is linked yourself." },
      { target: ".rmx-palette", mood: "thinking", text: "Pick a line, then drag from one class onto another to draw it. Only link the classes the story links. Then fill the box at each end." },
      { target: ".cdf-btn-check", mood: "normal", text: "You get one Check per scenario. After it the links lock, so look them over first." },
      { mood: "happy", text: "I'll only point out what's wrong, never the answer. Good luck, mage! Hoo!" },
    ],
  },

  "/skill-development/oop-class-modeling": {
    title: "OOP-Based Class Modeling",
    steps: [
      { target: ".gf-scenario", mood: "normal", text: "This one puts the pillars together. I'll highlight the words for each part." },
      { target: ".og-diagram", mood: "thinking", text: "Drag each member into its class and pick + - or #. Then the line, and last «abstract» or a number." },
      { target: ".og-steps", mood: "normal", text: "When a part shows an OOP pillar, I'll ask which one it is before we go on." },
      { target: ".gf-pip-panel", mood: "happy", text: "You get one Check per part. If it's off, I'll ask you a question about your choice. Hoo!" },
    ],
  },

  // Shown once, the first time a learner opens Challenge mode; the page itself has no Pip.
  "/skill-development/oop-class-modeling/challenge": {
    title: "Challenge mode",
    steps: [
      { mood: "surprised", text: "Welcome to Challenge mode! No highlights this time. You model both classes on your own." },
      { target: ".oc-tray", mood: "thinking", text: "Not every member belongs. Drag the ones that do into their class, then click ? to set + - #." },
      { target: ".og-diagram", mood: "normal", text: "Tick «abstract» on a class that is only a general idea. Drag a line onto the gap, and type the number if it needs one." },
      { target: ".oc-pillars", mood: "thinking", text: "Then pick the OOP pillar each part shows. Some parts aren't a pillar at all." },
      { target: ".cdf-btn-check", mood: "normal", text: "You get one Check per scenario. After it the board locks, so look it over first." },
      { mood: "happy", text: "I'll only point out what's wrong, never the answer. Good luck, mage! Hoo!" },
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
