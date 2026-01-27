function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function reduceFraction(n, d) {
  const g = gcd(n, d);
  return { n: n / g, d: d / g, g };
}

function makeReducibleProperFraction(difficulty) {
  // Always make something that can be simplified (gcd > 1)
  // and keep it kid-friendly.
  const ranges = difficulty === "medium"
    ? { baseMax: 12, multMin: 2, multMax: 8 }
    : { baseMax: 10, multMin: 2, multMax: 6 };

  // Pick a reduced base fraction a/b
  let b = randInt(2, ranges.baseMax);
  let a = randInt(1, b - 1);
  while (gcd(a, b) !== 1) a = randInt(1, b - 1);

  // Multiply by k > 1 to make it reducible
  const k = randInt(ranges.multMin, ranges.multMax);
  const n = a * k;
  const d = b * k;

  return { n, d, baseA: a, baseB: b, k };
}

function parseIntSafe(text) {
  const t = String(text).trim();
  if (!/^\d+$/.test(t)) return null;
  return parseInt(t, 10);
}

function buildProblemRow(index, prob) {
  const reduced = reduceFraction(prob.n, prob.d);

  const row = document.createElement("div");
  row.className = "problem";
  row.dataset.originalN = String(prob.n);
  row.dataset.originalD = String(prob.d);
  row.dataset.reducedN = String(reduced.n);
  row.dataset.reducedD = String(reduced.d);

  const left = document.createElement("div");
  left.className = "left";

  const qnum = document.createElement("div");
  qnum.className = "qnum";
  qnum.textContent = `${index}.`;
  left.appendChild(qnum);

  const frac = document.createElement("div");
  frac.className = "frac";
  frac.textContent = `${prob.n}/${prob.d}`;
  left.appendChild(frac);

  const arrow = document.createElement("div");
  arrow.className = "arrow";
  arrow.textContent = "→";
  left.appendChild(arrow);

  const answer = document.createElement("div");
  answer.className = "answer";

  const inN = document.createElement("input");
  inN.type = "text";
  inN.inputMode = "numeric";
  inN.placeholder = "top";
  inN.className = "ansN";
  inN.addEventListener("input", () => {
    inN.classList.remove("correct", "wrong");
    inD.classList.remove("correct", "wrong");
    fb.textContent = "";
  });

  const slash = document.createElement("div");
  slash.className = "slash";
  slash.textContent = "/";

  const inD = document.createElement("input");
  inD.type = "text";
  inD.inputMode = "numeric";
  inD.placeholder = "bottom";
  inD.className = "ansD";
  inD.addEventListener("input", () => {
    inN.classList.remove("correct", "wrong");
    inD.classList.remove("correct", "wrong");
    fb.textContent = "";
  });

  const hintBtn = document.createElement("button");
  hintBtn.className = "hint";
  hintBtn.type = "button";
  hintBtn.textContent = "Hint";
  hintBtn.addEventListener("click", () => {
    fb.textContent = `Common factor: ${reduced.g}`;
    fb.style.color = "#6b7280";
  });

  const fb = document.createElement("div");
  fb.className = "small qfeedback";
  fb.textContent = "";

  answer.appendChild(inN);
  answer.appendChild(slash);
  answer.appendChild(inD);
  answer.appendChild(hintBtn);

  left.appendChild(answer);

  row.appendChild(left);
  row.appendChild(fb);

  return row;
}

function newSet() {
  const quiz = document.getElementById("quiz");
  const globalFeedback = document.getElementById("globalFeedback");
  quiz.innerHTML = "";
  globalFeedback.textContent = "";
  globalFeedback.style.color = "";

  const count = parseInt(document.getElementById("count").value, 10);
  const difficulty = document.getElementById("difficulty").value;

  for (let i = 1; i <= count; i++) {
    const prob = makeReducibleProperFraction(difficulty);
    quiz.appendChild(buildProblemRow(i, prob));
  }
}

function checkAll() {
  const rows = document.querySelectorAll(".problem");
  const globalFeedback = document.getElementById("globalFeedback");
  let allCorrect = true;

  rows.forEach(row => {
    const originalN = parseInt(row.dataset.originalN, 10);
    const originalD = parseInt(row.dataset.originalD, 10);
    const reducedN = parseInt(row.dataset.reducedN, 10);
    const reducedD = parseInt(row.dataset.reducedD, 10);

    const inN = row.querySelector(".ansN");
    const inD = row.querySelector(".ansD");
    const fb = row.querySelector(".qfeedback");

    const userN = parseIntSafe(inN.value);
    const userD = parseIntSafe(inD.value);

    // Basic valid input
    if (userN === null || userD === null || userD === 0) {
      inN.classList.add("wrong");
      inD.classList.add("wrong");
      fb.textContent = "Fix inputs";
      fb.style.color = "#e74c3c";
      allCorrect = false;
      return;
    }

    // Check equivalence: userN/userD == originalN/originalD
    const equivalent = (userN * originalD === originalN * userD);

    // Check simplest form: gcd(userN, userD) === 1
    const simplest = (gcd(userN, userD) === 1);

    // Also require it matches the fully reduced form (keeps it clean for kids)
    const matchesReduced = (userN === reducedN && userD === reducedD);

    if (equivalent && simplest && matchesReduced) {
      inN.classList.remove("wrong");
      inD.classList.remove("wrong");
      inN.classList.add("correct");
      inD.classList.add("correct");
      fb.textContent = "✅";
      fb.style.color = "#27ae60";
    } else {
      inN.classList.remove("correct");
      inD.classList.remove("correct");
      inN.classList.add("wrong");
      inD.classList.add("wrong");

      if (!equivalent) {
        fb.textContent = "Not equal";
      } else if (!simplest) {
        fb.textContent = "Not simplest";
      } else {
        fb.textContent = "Try again";
      }
      fb.style.color = "#e74c3c";
      allCorrect = false;
    }
  });

  if (allCorrect) {
    globalFeedback.textContent = "🌟 Nailed it. Everything is simplified correctly.";
    globalFeedback.style.color = "#27ae60";
  } else {
    globalFeedback.textContent = "Some are off. Fix the red ones and check again.";
    globalFeedback.style.color = "#e74c3c";
  }
}

document.getElementById("btnNew").addEventListener("click", newSet);
document.getElementById("btnCheck").addEventListener("click", checkAll);

// First load
newSet();
