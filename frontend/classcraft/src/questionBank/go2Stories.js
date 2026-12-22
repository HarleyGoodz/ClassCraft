/*
 * go2Stories.js: the animated scenarios of the Class Construction concepts (GO2).
 * Purpose: like go1Stories.js, each concept is shown as a short real-world scenario before
 * its check, so learners see the idea happen instead of reading about it.
 * What it does: GO2_STORIES[conceptId] = [{ scenario, steps }, …], two scenarios per concept.
 * The scenes are the same ones GO1 uses (components/go1/ConceptScenes.jsx).
 */

const t = (text, tag, tone) => ({ text, tag, tone });

export const GO2_STORIES = {
  "attribute-notation": [
    {
      scenario: "The enrollment form",
      steps: [
        {
          say: "Every blank on the form becomes one attribute line.",
          scene: { type: "form", fields: ["fullName", "yearLevel", "gpa", "isEnrolled"], records: [
            ["Maria Santos", "10", "1.75", "true"], ["Leo Cruz", "9", "2.25", "false"],
          ] },
        },
        {
          say: "An attribute line has three parts.",
          scene: { type: "tag", segments: [
            t("-", "visibility", "not"), " ", t("fullName", "name", "attribute"), " : ", t("String", "type", "class"),
          ] },
        },
        {
          say: "The type says what kind of value fits.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "\"Maria Santos\"", to: "String", note: "text" },
            { from: "10", to: "int", note: "whole number" },
            { from: "1.75", to: "double", note: "has decimals" },
            { from: "true", to: "boolean", note: "yes or no" },
          ] },
        },
        {
          say: "Careful: digits aren't always numbers.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "\"2024-001\"", to: "String", note: "has a dash" },
            { from: "\"09171234567\"", to: "String", note: "keeps its 0, never added up" },
          ] },
        },
        {
          say: "All four lines in the attribute compartment:",
          scene: { type: "box", thing: { look: "card", tone: "orange", title: "Student ID", values: { fullName: "Ana Cruz", yearLevel: 2, gpa: 1.75, isEnrolled: false }, labels: { gpa: "GPA", isEnrolled: "Enrolled" }, actions: { enroll: { field: "isEnrolled", to: true, say: "Enrolled in CS 101 ✓" } } }, name: "Student", attrs: ["- fullName : String", "- yearLevel : int", "- gpa : double", "- isEnrolled : boolean"], methods: ["+ enroll(course : Course) : void"], focus: "attrs" },
        },
      ],
    },
    {
      scenario: "The online shop",
      steps: [
        {
          say: "Each product in the shop is described the same way.",
          scene: { type: "form", fields: ["name", "price", "stock", "isOnSale"], records: [
            ["Iced coffee", "125.50", "48", "false"], ["Ube cake", "380.00", "6", "true"],
          ] },
        },
        {
          say: "Ask: what would you do with the value?",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "price: 125.50", to: "double", note: "money has centavos" },
            { from: "stock: 48", to: "int", note: "counted in pieces" },
            { from: "isOnSale: false", to: "boolean", note: "yes or no" },
            { from: "barcode: 48000166", to: "String", note: "a code, not an amount" },
          ] },
        },
        {
          say: "Name in camelCase, colon, then the type.",
          scene: { type: "pairs", pairs: [
            { from: "is on sale", to: "- isOnSale : boolean", note: "one word, camelCase" },
            { from: "price", to: "- price : double", note: "private: -" },
          ] },
        },
        {
          say: "Written in the class box:",
          scene: { type: "box", thing: { look: "phone", title: "Shop item", values: { name: "Mug", price: 250, stock: 8, isOnSale: false }, units: { price: "peso", stock: " left" }, labels: { isOnSale: "On sale" }, actions: { restock: { field: "stock", by: 10 } } }, name: "Product", attrs: ["- name : String", "- price : double", "- stock : int", "- isOnSale : boolean"], methods: ["+ restock(qty : int) : void"], focus: "attrs" },
        },
      ],
    },
  ],

  "method-notation": [
    {
      scenario: "The bank app",
      steps: [
        {
          say: "A method line: visibility, name, inputs, what it gives back.",
          scene: { type: "tag", segments: [
            t("+", "visibility", "not"), " ", t("deposit", "name", "method"), "(", t("amount : double", "inputs", "attribute"), ") : ", t("void", "gives back", "class"),
          ] },
        },
        {
          say: "Try it: the number you pass in fills the input.",
          try: true,
          scene: { type: "call", thing: { look: "card", title: "Bank account", units: { balance: "peso" } }, objects: [
            { id: "maria", values: { owner: "Maria", balance: 3000 } },
            { id: "leo", values: { owner: "Leo", balance: 500 } },
          ], calls: [
            { object: "maria", call: "deposit(500)", field: "balance", by: 500 },
            { object: "leo", call: "deposit(250)", field: "balance", by: 250 },
          ] },
        },
        {
          say: "After the last colon: what comes back. void means nothing.",
          scene: { type: "pairs", pairs: [
            { from: "getBalance()", to: "+ getBalance() : double", note: "3000.50 comes back" },
            { from: "withdraw(9000)", to: "+ withdraw(amount : double) : boolean", note: "false: not enough" },
            { from: "deposit(500)", to: "+ deposit(amount : double) : void", note: "nothing comes back" },
          ] },
        },
        {
          say: "Java writes the type first. UML writes the name first.",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "Java: double amount", to: "UML: amount : double", note: "name, colon, type" },
            { from: "Java: void deposit()", to: "UML: + deposit() : void", note: "type at the end" },
          ] },
        },
        {
          say: "Together in the method compartment:",
          scene: { type: "box", thing: { look: "card", title: "Bank account", values: { balance: 3000 }, units: { balance: "peso" }, actions: { deposit: { field: "balance", by: 500 }, withdraw: { field: "balance", by: -200 }, getBalance: { read: "balance" } } }, name: "BankAccount", attrs: ["- balance : double"], methods: ["+ deposit(amount : double) : void", "+ withdraw(amount : double) : boolean", "+ getBalance() : double"], focus: "methods" },
        },
      ],
    },
    {
      scenario: "The shopping cart",
      steps: [
        {
          say: "Empty () means the method needs nothing. Several inputs take commas.",
          scene: { type: "pairs", pairs: [
            { from: "getTotal()", to: "+ getTotal() : double", note: "needs nothing" },
            { from: "add 2 of an item", to: "+ addItem(item : Product, qty : int) : void", note: "two, with a comma" },
          ] },
        },
        {
          say: "Ask: what does the caller receive?",
          scene: { type: "pairs", plain: true, pairs: [
            { from: "getTotal()", to: "double", note: "₱549.75" },
            { from: "countItems()", to: "int", note: "4" },
            { from: "isEmpty()", to: "boolean", note: "false" },
            { from: "clear()", to: "void", note: "empties it, returns nothing" },
          ] },
        },
        {
          say: "Showing or printing is not giving back.",
          scene: { type: "pairs", pairs: [
            { from: "printReceipt()", to: ": void", note: "paper, not a value" },
            { from: "getReceiptText()", to: ": String", note: "the text comes back" },
          ] },
        },
        {
          say: "The cart's class box:",
          scene: { type: "box", thing: { look: "phone", title: "Cart", values: { items: 2 }, units: { items: " items" }, actions: { addItem: { field: "items", by: 1 }, getTotal: { say: (v) => `Gives back ₱${(v.items * 250).toLocaleString()}` }, isEmpty: { say: (v) => `Gives back ${v.items === 0}` }, clear: { field: "items", to: 0, say: "Cart cleared" } } }, name: "Cart", attrs: ["- items : List"], methods: ["+ addItem(item : Product, qty : int) : void", "+ getTotal() : double", "+ isEmpty() : boolean", "+ clear() : void"], focus: "methods" },
        },
      ],
    },
  ],

  "fix-line": [
    {
      scenario: "Reading the pattern",
      steps: [
        {
          say: "An attribute line: sign, name, colon, type.",
          scene: { type: "tag", segments: [
            t("-", "sign", "not"), " ", t("balance", "name", "attribute"), " : ", t("double", "type", "class"),
          ] },
        },
        {
          say: "A method line adds parentheses with the inputs.",
          scene: { type: "tag", segments: [
            t("+", "sign", "not"), " ", t("deposit", "name", "method"), "(", t("amount : double", "inputs", "attribute"), ") : ", t("void", "type", "class"),
          ] },
        },
        {
          say: "Spot what's missing.",
          scene: { type: "pairs", pairs: [
            { from: "- age int", to: "- age : int", note: "the colon" },
            { from: "+ getName : String", to: "+ getName() : String", note: "the ()" },
            { from: "enroll(c : Course) : void", to: "+ enroll(c : Course) : void", note: "the sign" },
          ] },
        },
      ],
    },
    {
      scenario: "From Java to UML",
      steps: [
        {
          say: "If you know Java, the order is the trap.",
          scene: { type: "pairs", pairs: [
            { from: "double amount", to: "amount : double", note: "name first" },
            { from: "void print()", to: "+ print() : void", note: "type at the end" },
            { from: "private int count", to: "- count : int", note: "private is -" },
          ] },
        },
        {
          say: "Spelling counts too.",
          scene: { type: "pairs", pairs: [
            { from: "- status : string", to: "- status : String", note: "capital S" },
            { from: "+ Deposit() : void", to: "+ deposit() : void", note: "methods start lowercase" },
          ] },
        },
      ],
    },
  ],

  "build-class": [
    {
      scenario: "The café menu",
      steps: [
        {
          say: "Read the story and mark what the app needs.",
          scene: { type: "tag", segments: [
            "Each ", t("drink", "class", "class"), " has a ", t("name", "attribute", "attribute"), " and a ",
            t("price", "attribute", "attribute"), ". Staff ", t("change the price", "method", "method"), ". Customers ",
            t("chat", "left out", "not"), ".",
          ] },
        },
        {
          say: "Then write each part properly.",
          scene: { type: "pairs", pairs: [
            { from: "drink", to: "Drink", note: "singular, PascalCase" },
            { from: "price", to: "- price : double", note: "money: double" },
            { from: "change the price", to: "+ setPrice(price : double) : void", note: "new price goes in" },
          ] },
        },
        {
          say: "The finished class:",
          scene: { type: "box", thing: { look: "paper", title: "Menu", values: { name: "Latte", price: 120, isAvailable: true }, units: { price: "peso" }, labels: { isAvailable: "Available" }, actions: { getPrice: { read: "price" }, setPrice: { field: "price", to: 130 } } }, name: "Drink", attrs: ["- name : String", "- price : double", "- isAvailable : boolean"], methods: ["+ getPrice() : double", "+ setPrice(price : double) : void"], focus: "name" },
        },
      ],
    },
    {
      scenario: "The library loan",
      steps: [
        {
          say: "Same steps, new story.",
          scene: { type: "tag", segments: [
            "Each ", t("loan", "class", "class"), " has a ", t("due date", "attribute", "attribute"), ". Members can ",
            t("renew", "method", "method"), " it for some days, then ", t("read", "left out", "not"), " at home.",
          ] },
        },
        {
          say: "Types and inputs come from the story too.",
          scene: { type: "pairs", pairs: [
            { from: "for some days", to: "+ renew(days : int) : void", note: "days: int input" },
            { from: "is it overdue?", to: "+ isOverdue() : boolean", note: "yes or no back" },
          ] },
        },
        {
          say: "The finished class:",
          scene: { type: "box", thing: { look: "paper", title: "Loan slip", values: { dueDate: "Jun 30", isReturned: false }, labels: { isReturned: "Returned" }, actions: { renew: { field: "dueDate", to: "Jul 7", say: "renew(7): due Jul 7" }, isOverdue: { say: "Gives back false" } } }, name: "Loan", attrs: ["- dueDate : String", "- isReturned : boolean"], methods: ["+ renew(days : int) : void", "+ isOverdue() : boolean"], focus: "name" },
        },
      ],
    },
  ],
};
