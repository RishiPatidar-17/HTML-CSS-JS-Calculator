const currentEl = document.getElementById('current');
const historyEl = document.getElementById('history');

let current = '0';          // screen par abhi jo number hai
let previous = null;        // pehla number
let operator = null;        // chuna hua operator
let justEvaluated = false;  // "=" ke baad naya number likhne ke liye

function updateDisplay() {
  currentEl.textContent = formatNumber(current);
  currentEl.style.fontSize =
    current.length > 12 ? '1.7rem' : current.length > 8 ? '2.2rem' : '2.6rem';
  historyEl.textContent =
    previous !== null && operator ? `${formatNumber(previous)} ${operator}` : '';
}

function formatNumber(str) {
  if (str === 'Error') return str;
  const [intPart, decPart] = str.split('.');
  const sign = intPart.startsWith('-') ? '-' : '';
  const digits = intPart.replace('-', '');
  const formatted = Number(digits).toLocaleString('en-IN');
  return sign + formatted + (decPart !== undefined ? '.' + decPart : '');
}

function inputNumber(n) {
  if (current === 'Error') current = '0';
  if (justEvaluated) { current = '0'; justEvaluated = false; }
  if (current === '0') current = n;
  else if (current.replace(/[-.]/g, '').length < 15) current += n;
  updateDisplay();
}

function inputDecimal() {
  if (current === 'Error' || justEvaluated) { current = '0'; justEvaluated = false; }
  if (!current.includes('.')) current += '.';
  updateDisplay();
}

function chooseOperator(op) {
  if (current === 'Error') return;
  if (operator && previous !== null && !justEvaluated) {
    // chain calculation: 2 + 3 + ...
    const result = calculate();
    if (result === null) return;
    previous = result;
  } else {
    previous = current;
  }
  operator = op;
  justEvaluated = false;
  current = '0';
  updateDisplay();
}

function calculate() {
  const a = parseFloat(previous);
  const b = parseFloat(current);
  let res;
  switch (operator) {
    case '+': res = a + b; break;
    case '−': res = a - b; break;
    case '×': res = a * b; break;
    case '÷':
      if (b === 0) { showError(); return null; }
      res = a / b; break;
    default: return current;
  }
  // floating point error fix (0.1 + 0.2)
  return String(parseFloat(res.toPrecision(12)));
}

function equals() {
  if (!operator || previous === null) return;
  const expr = `${formatNumber(previous)} ${operator} ${formatNumber(current)} =`;
  const result = calculate();
  if (result === null) return;
  current = result;
  previous = null;
  operator = null;
  justEvaluated = true;
  updateDisplay();
  historyEl.textContent = expr;
}

function showError() {
  current = 'Error';
  previous = null;
  operator = null;
  justEvaluated = true;
  updateDisplay();
}

function clearAll() {
  current = '0'; previous = null; operator = null; justEvaluated = false;
  updateDisplay();
}

function deleteLast() {
  if (current === 'Error' || justEvaluated) { clearAll(); return; }
  current = current.length > 1 && !(current.length === 2 && current.startsWith('-'))
    ? current.slice(0, -1) : '0';
  updateDisplay();
}

function percent() {
  if (current === 'Error') return;
  current = String(parseFloat((parseFloat(current) / 100).toPrecision(12)));
  updateDisplay();
}

// Button clicks
document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { action, value } = btn.dataset;
  switch (action) {
    case 'number':   inputNumber(value); break;
    case 'decimal':  inputDecimal(); break;
    case 'operator': chooseOperator(value); break;
    case 'equals':   equals(); break;
    case 'clear':    clearAll(); break;
    case 'delete':   deleteLast(); break;
    case 'percent':  percent(); break;
  }
});

// Keyboard support
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') inputNumber(e.key);
  else if (e.key === '.') inputDecimal();
  else if (e.key === '+') chooseOperator('+');
  else if (e.key === '-') chooseOperator('−');
  else if (e.key === '*') chooseOperator('×');
  else if (e.key === '/') { e.preventDefault(); chooseOperator('÷'); }
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); }
  else if (e.key === 'Backspace') deleteLast();
  else if (e.key === 'Escape') clearAll();
  else if (e.key === '%') percent();
});

updateDisplay();