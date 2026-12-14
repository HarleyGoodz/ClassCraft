/*
 * objectMethods.js: what happens when a learner presses a method button on an object in the
 * Classes and Objects lesson.
 * Purpose: shows that calling a method on one object changes only that object's values.
 * What it does: callMethod(scenario, method, values) returns the object's new values (as
 * strings, in attribute order) and a short line describing what happened.
 */

// Arguments used when the lesson "calls" a method that needs one.
const ARGUMENTS = {
  eat: '"dog food"',
  call: '"09171234567"',
  deposit: "500.00",
  withdraw: "2000.00",
  accelerate: "20",
  updateName: '"Ana Cruz"',
};

// The code shown on the button, e.g. myCar.start() or account1.deposit(500.00)
export function methodCallText(objectName, method) {
  return `${objectName}.${method.name}(${method.params ? ARGUMENTS[method.name] ?? "" : ""})`;
}

const money = (amount) => amount.toFixed(2);

// Turns the values array into { attributeName: value } and back again.
function toRecord(scenario, values) {
  return Object.fromEntries(scenario.attributes.map((a, i) => [a.name, values[i]]));
}

function toValues(scenario, record) {
  return scenario.attributes.map((a) => String(record[a.name]));
}

export function callMethod(scenario, method, values) {
  const obj = toRecord(scenario, values);
  let say = "";

  switch (`${scenario.className}.${method.name}`) {
    case "Car.start":
      if (obj.isRunning === "true") {
        say = "The engine is already running.";
      } else if (scenario.methods.some((m) => m.name === "accelerate")) {
        obj.isRunning = "true";
        say = "Vroom! isRunning is now true. Call accelerate() to start moving.";
      } else {
        obj.isRunning = "true";
        obj.speed = "40";
        say = "Vroom! isRunning is now true and speed is 40.";
      }
      break;
    case "Car.accelerate":
      if (obj.isRunning !== "true") {
        say = "The engine is off (isRunning is false). Call start() first.";
      } else {
        obj.speed = String(Number(obj.speed) + 20);
        say = `Zoom! speed is now ${obj.speed}.`;
      }
      break;
    case "Car.brake":
      if (obj.speed === "0") {
        say = "Already stopped. speed is still 0.";
      } else {
        obj.speed = "0";
        say = "Screech! speed is now 0.";
      }
      break;
    case "Dog.bark":
      say = `${obj.name} says "Woof! Woof!"`;
      break;
    case "Dog.eat":
      say = `${obj.name} eats the dog food. Yum!`;
      break;
    case "Dog.getAge":
      say = `Returns ${obj.age}`;
      break;
    case "Phone.call":
      if (obj.isOn !== "true") {
        say = "The phone is off (isOn is false), so the call can't go through.";
      } else {
        obj.batteryLevel = String(Math.max(0, Number(obj.batteryLevel) - 15));
        say = `Ring ring... The call used battery. batteryLevel is now ${obj.batteryLevel}.`;
        if (obj.batteryLevel === "0") {
          obj.isOn = "false";
          say = "The battery ran out, so the phone turned off.";
        }
      }
      break;
    case "Phone.charge":
      obj.batteryLevel = String(Math.min(100, Number(obj.batteryLevel) + 25));
      obj.isOn = "true";
      say = `Charging! batteryLevel is now ${obj.batteryLevel} and the phone is on.`;
      break;
    case "Book.open":
      say = `"${obj.title}" opens to page 1 of ${obj.pages}.`;
      break;
    case "Book.getTitle":
      say = `Returns "${obj.title}"`;
      break;
    case "Book.borrow":
      if (obj.isBorrowed === "true") {
        say = "Returns false. Someone already borrowed this book.";
      } else {
        obj.isBorrowed = "true";
        say = "Returns true. isBorrowed is now true.";
      }
      break;
    case "BankAccount.getBalance":
      say = `Returns ${obj.balance}`;
      break;
    case "BankAccount.deposit":
      obj.balance = money(Number(obj.balance) + 500);
      say = `${obj.owner} deposits 500.00. balance is now ${obj.balance}.`;
      break;
    case "BankAccount.withdraw":
      if (Number(obj.balance) >= 2000) {
        obj.balance = money(Number(obj.balance) - 2000);
        say = `Returns true. balance is now ${obj.balance}.`;
      } else {
        say = `Returns false. There isn't enough money, so balance stays ${obj.balance}.`;
      }
      break;
    case "Student.submitAssignment":
      say = `${obj.fullName} hands in the assignment.`;
      break;
    case "Student.getIdNumber":
      say = `Returns ${obj.idNumber}`;
      break;
    case "Student.promoteYearLevel":
      if (Number(obj.yearLevel) >= 4) {
        say = "Already in the last year, so yearLevel stays 4.";
      } else {
        obj.yearLevel = String(Number(obj.yearLevel) + 1);
        say = `Moving up! yearLevel is now ${obj.yearLevel}.`;
      }
      break;
    case "Student.updateName":
      if (obj.fullName === "Ana Cruz") {
        say = "The name is already Ana Cruz, so nothing changes.";
      } else {
        obj.fullName = "Ana Cruz";
        say = 'fullName is now "Ana Cruz".';
      }
      break;
    default:
      say = `${method.name}() was called.`;
  }

  return { values: toValues(scenario, obj), say };
}
