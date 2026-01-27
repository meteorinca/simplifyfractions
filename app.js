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

function parseIntSafe(text) {
  const t = String(text).trim();
  if (!/^\d+$/.test(t)) return null;
  return parseInt(t, 10);
}

function chooseGridCols(total) {
  // Make the grid look like a neat rectangle.
  // Prefer factors; otherwise choose something close to sqrt(total).
  let best = 1;
  for (let c = 1; c <= total; c++) {
    if (total % c === 0) {
      const r = total / c;
      if (Math.abs(c - r) < Math.abs(best - (total / best))) best = c;
    }
  }
  const sqrt = Math.floor(Math.sqrt(total));
  if (best === 1) {
    for (let c = sqrt; c >= 1; c--) {
      if (total % c === 0) { best = total / c; break; }
    }
  }
  // Keep it from getting too skinny
  if (best > 10) best = 10;
  return best;
}

function createGrid(total, shadedCount, interactive, onToggle) {
  const grid = document.createElement("div");
  grid.className = "grid";

  const cols = chooseGridCols(total);
  grid.style.gridTemplateColumns = `repeat(${cols}, 20px)`;

  for (let i = 0; i < total; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";

    if (!interactive) cell.classList.add("fixed");
    if (i < shadedCount) cell.classList.add("active");
    if (!interactive) cell.classList.add("fixed");

    if (interactive) {
      cell.addEventListener("click", () => {
        cell.classList.toggle("active");
        if (onToggle) onToggle();
      });
    }

    grid.appendChild(cell);
  }

  return grid;
}

function makeReducibleFraction(difficulty) {
  // Always reducible (g > 1), and denominators that look good as grids.
  // Easy: smaller totals. Medium: a bit larger.
  const config = difficulty === "medium"
    ? { baseDen: [3, 4, 5, 6, 8, 9, 10, 12], kMin: 2, kMax: 6 }
    : { baseDen: [2, 3, 4, 5, 6, 8, 10, 12], kMin: 2, kMax: 5 };

  const b = config.baseDen[randInt(0, config.baseDen.length - 1)];
  let a = randInt(1, b - 1);
  while (gcd(a, b) !== 1) a = randInt(1, b - 1);

  const k = randInt(config.kMin, config.kMax);
  const n = a * k;
  const d = b * k;

  // Cap total squares so it stays clickable
  if (d > 24) return makeReducibleFraction(difficulty);

  return { n, d };
}

function buildProblem(index, prob) {
  const reduced = reduceFraction(prob.n, prob.d);

  const wrapper = document.createElement("div");
  wrapper.className = "problem";
  wrapper.dataset.originalN = String(prob.n);
  wrapper.dataset.originalD = String(prob.d);
  wrapper.dataset.reducedN = String(reduced.n);
  wrapper.dataset.reducedD = String(reduced.d);

  const top = document.createElement("div");
  top.className = "problem-top";

  const qnum = document.createElement("div");
  qnum.className = "qnum";
  qnum.textContent = `${index}.`;

  const prompt = document.createElement("div");
  prompt.className = "prompt";
  prompt.textContent = `Simplify ${prob.n}/${prob.d}`;

  top.appendChild(qnum);
  top.appendChild(prompt);

  const main = document.createElement("div");
  main.className = "problem-main";

  // Left panel: original (fixed shading)
  const left = document.createElement("div");
  left.className = "panel";
  const leftTitle = document.createElement("h3");
  leftTitle.textContent = `Original: ${prob.n}/${prob.d}`;
  const leftWrap = document.createElement("div");
  leftWrap.className = "gridWrap";
  leftWrap.appendChild(createGrid(prob.d, prob.n, false));

  left.appendChild(leftTitle);
  left.appendChild(leftWrap);

  // Middle arrow
  const arrow = document.createElement("div");
  arrow.className = "arrow";
  arrow.textContent = "=";

  // Right panel: simplified (click to shade + type)
  const right = document.createElement("div");
  right.className = "panel";
  const rightTitle = document.createElement("h3");
  rightTitle.textContent = `Simplified (click squares): ? / ${reduced.d}`;

  const rightWrap = document.createElement("div");
  rightWrap.className = "gridWrap";

  const qfb = document.createElement("div");
  qfb.className = "qfeedback";

  const inN = document.createElement("input");
  inN.type = "text";
  inN.inputMode = "numeric";
  inN.placeholder = "top";
  inN.className = "ansN";

  const slash = document.createElement("div");
  slash.className = "slash";
  slash.textContent = "/";

  const inD = document.createElement("input");
  inD.type = "text";
  inD.inputMode = "numeric";
  inD.placeholder = "bottom";
  inD.className = "ansD";

  const btnHint = document.createElement("button");
  btnHint.type = "button";
  btnHint.className = "smallBtn";
  btnHint.textContent = "Hint";
  btnHint.addEventListener("click", () => {
    qfb.textContent = `Common factor: ${reduced.g}`;
    qfb.style.color = "#6b7280";
  });

  const btnReset = document.createElement("button");
  btnReset.type = "button";
  btnReset.className = "smallBtn";
  btnReset.textContent = "Reset shading";
  btnReset.addEventListener("click", () => {
    rightGrid.querySelectorAll(".cell").forEach(c => c.classList.remove("active"));
    clearMarks();
  });

  const clearMarks = () => {
    inN.classList.remove("correct", "wrong");
    inD.classList.remove("correct", "wrong");
    qfb.textContent = "";
    qfb.style.color = "";
  };

  inN.addEventListener("input", clearMarks);
  inD.addEventListener("input", clearMarks);

  const rightGrid = createGrid(reduced.d, 0, true, clearMarks);
  rightWrap.appendChild(rightGrid);

  const answerRow = document.createElement("div");
  answerRow.className = "answerRow";

  const fracLabel = document.createElement("div");
  fracLabel.className = "fracLabel";
  fracLabel.textContent = "Answer:";

  answerRow.appendChild(fracLabel);
  answerRow.appendChild(inN);
  answerRow.appendChild(slash);
  answerRow.appendChild(inD);
  answerRow.appendChild(btnHint);
  answerRow.appendChild(btnReset);

  right.appendChild(rightTitle);
  right.appendChild(rightWrap);
  right.appendChild(answerRow);
  right.appendChild(qfb);

  main.appendChild(left);
  main.appendChild(arrow);
  main.appendChild(right);

  wrapper.appendChild(top);
  wrapper.appendChild(main);

  return wrapper;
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
    quiz.appendChild(buildProblem(i, makeReducibleFraction(difficulty)));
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
    const qfb = row.querySelector(".qfeedback");

    const userN = parseIntSafe(inN.value);
    const userD = parseIntSafe(inD.value);

    const rightPanel = row.querySelectorAll(".panel")[1];
    const activeSquares = rightPanel.querySelectorAll(".cell.active").length;
    const totalSquares = rightPanel.querySelectorAll(".cell").length;

    // Must have correct grid size (it is fixed, but still verify)
    const gridOk = (totalSquares === reducedD);

    if (userN === null || userD === null || userD === 0 || !gridOk) {
      inN.classList.add("wrong");
      inD.classList.add("wrong");
      qfb.textContent = "Fix inputs";
      qfb.style.color = "#e74c3c";
      allCorrect = false;
      return;
    }

    // Check equivalence with original
    const equivalent = (userN * originalD === originalN * userD);

    // Must be simplest form and match reduced exactly
    const simplest = (gcd(userN, userD) === 1);
    const matchesReduced = (userN === reducedN && userD === reducedD);

    // Visual check: shaded squares must match numerator
    const visualOk = (activeSquares === userN);

    if (equivalent && simplest && matchesReduced && visualOk) {
      inN.classList.remove("wrong");
      inD.classList.remove("wrong");
      inN.classList.add("correct");
      inD.classList.add("correct");
      qfb.textContent = "✅ Correct";
      qfb.style.color = "#27ae60";
    } else {
      inN.classList.remove("correct");
      inD.classList.remove("correct");
      inN.classList.add("wrong");
      inD.classList.add("wrong");

      if (!equivalent) qfb.textContent = "Not equal";
      else if (!simplest) qfb.textContent = "Not simplest";
      else if (!visualOk) qfb.textContent = "Shading does not match";
      else qfb.textContent = "Try again";

      qfb.style.color = "#e74c3c";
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

newSet();
