const API_URL = window.CALCULATOR_API_URL || 'http://localhost:8080/api/calculate';

const form = document.querySelector('#calculator-form');
const leftInput = document.querySelector('#left');
const rightInput = document.querySelector('#right');
const button = document.querySelector('#calculate-button');
const statusPanel = document.querySelector('#status-panel');
const resultOutput = document.querySelector('#result-output');
const errorOutput = document.querySelector('#error-output');

function selectedOperator() {
  return form.elements.operator.value;
}

function parseFiniteNumber(input, label) {
  const value = Number(input.value);
  if (input.value.trim() === '' || !Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
  return value;
}

function setLoading(isLoading) {
  button.disabled = isLoading;
  button.classList.toggle('loading', isLoading);
  button.querySelector('.button-label').textContent = isLoading ? 'Calculating...' : 'Calculate';
}

function showIdle(message = 'Ready when you are.') {
  statusPanel.className = 'status-panel idle';
  resultOutput.textContent = message;
  errorOutput.hidden = true;
  errorOutput.textContent = '';
}

function showResult(result) {
  statusPanel.className = 'status-panel success';
  resultOutput.textContent = formatResult(result);
  errorOutput.hidden = true;
  errorOutput.textContent = '';
}

function showError(message) {
  statusPanel.className = 'status-panel error';
  resultOutput.textContent = 'Could not calculate';
  errorOutput.textContent = message;
  errorOutput.hidden = false;
}

function formatResult(value) {
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  return Number(value).toLocaleString(undefined, {
    maximumFractionDigits: 12,
    useGrouping: false,
  });
}

function errorMessageFromResponse(payload, fallback) {
  if (payload?.error?.message) {
    return payload.error.message;
  }
  if (payload?.error?.code) {
    return payload.error.code;
  }
  return fallback;
}

async function calculate(payload) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error('The calculator API returned an invalid response.');
  }

  if (!response.ok || data.success === false) {
    throw new Error(errorMessageFromResponse(data, `Calculator API failed with status ${response.status}.`));
  }

  if (data.success !== true || !Number.isFinite(Number(data.result))) {
    throw new Error('The calculator API response did not include a valid result.');
  }

  return Number(data.result);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  let payload;
  try {
    payload = {
      left: parseFiniteNumber(leftInput, 'First number'),
      operator: selectedOperator(),
      right: parseFiniteNumber(rightInput, 'Second number'),
    };
  } catch (error) {
    showError(error.message);
    return;
  }

  setLoading(true);
  showIdle('Contacting calculator API...');

  try {
    const result = await calculate(payload);
    showResult(result);
  } catch (error) {
    showError(error.message || 'Unexpected calculator error.');
  } finally {
    setLoading(false);
  }
});
