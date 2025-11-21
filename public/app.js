const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('from-currency');
const toSelect = document.getElementById('to-currency');
const form = document.getElementById('convert-form');
const resultBox = document.getElementById('result');
const rateInfo = document.getElementById('rate-info');
const timestampInfo = document.getElementById('timestamp-info');
const statusEl = document.getElementById('status');
const swapBtn = document.getElementById('swap-btn');
const convertBtn = document.querySelector('.primary-btn');

function setStatus(message, isError = false) {
  statusEl.textContent = message || '';
  statusEl.classList.toggle('status--error', !!isError);
}

function parseAmountText(text) {
  if (!text) return NaN;
  // Remove commas and spaces, then parse float
  const normalized = String(text).replace(/,/g, '').trim();
  return parseFloat(normalized);
}

function formatNumber(num) {
  if (!isFinite(num)) return 'NaN';
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(num);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  const fromCode = fromSelect.value;
  const toCode = toSelect.value;

  if (!isFinite(amount) || amount < 0) {
    setStatus('Please enter a valid, non-negative amount.', true);
    return;
  }

  try {
    // Disable convert button while request is in-flight
    if (convertBtn) {
      convertBtn.disabled = true;
      convertBtn.textContent = 'Converting...';
    }
    setStatus('Converting via /api/convert...');

    const params = new URLSearchParams({
      from: fromCode,
      to: toCode,
      amount: String(amount),
    });

    const res = await fetch(`/api/convert?${params.toString()}`);
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      const msg = errJson.error || `HTTP ${res.status}`;
      setStatus(`Conversion failed: ${msg}`, true);
      return;
    }

    const data = await res.json();

    if (!data || data.converted === false) {
      setStatus('Conversion not available for this pair.', true);
      return;
    }

    const converted = parseAmountText(data.amount);

    resultBox.querySelector('.result-main').textContent = `${formatNumber(amount)} ${fromCode} = ${formatNumber(converted)} ${toCode}`;
    rateInfo.textContent = '';
    timestampInfo.textContent = '';
    setStatus('');
  } catch (err) {
    console.error('Conversion error via /api/convert:', err);
    setStatus('Conversion failed. Check console for details.', true);
  } finally {
    if (convertBtn) {
      convertBtn.disabled = false;
      convertBtn.textContent = 'Convert';
    }
  }
});

swapBtn.addEventListener('click', () => {
  const from = fromSelect.value;
  const to = toSelect.value;
  fromSelect.value = to;
  toSelect.value = from;
});

// Initial load: fetch available codes from API
(async function init() {
  try {
    setStatus('Loading currency codes from /api/currencies...');
    const res = await fetch('/api/currencies');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const currencies = (data.currencies || []).slice();

    const createOptions = () =>
      currencies
        .map((c) => {
          const label = c.name ? `${c.code} - ${c.name}` : c.code;
          return `<option value="${c.code}">${label}</option>`;
        })
        .join('');

    fromSelect.innerHTML = createOptions();
    toSelect.innerHTML = createOptions();

    const codes = currencies.map((c) => c.code);
    if (codes.includes('USD')) fromSelect.value = 'USD';
    if (codes.includes('GHS')) toSelect.value = 'GHS';

    setStatus('Currency codes loaded.');
  } catch (err) {
    console.error('Failed to load /api/currencies:', err);
    setStatus('Failed to load currency codes from /api/currencies.', true);
  }
})();
