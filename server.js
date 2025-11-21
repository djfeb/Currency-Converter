const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const { startProgram, CODES } = require('./google');


const app = express();
const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;


// startChrome();

// Helpers to work with currency_rates.json
// async function loadRates() {
//   const filePath = path.join(ROOT_DIR, 'currency_rates.json');
//   const raw = await fs.readFile(filePath, 'utf8');
//   return JSON.parse(raw);
// }

// function parseAmountText(text) {
//   if (!text) return NaN;
//   const normalized = String(text).replace(/,/g, '').trim();
//   return parseFloat(normalized);
// }

// function computeRate(data, code) {
//   if (code === data.base) return 1;
//   const entry = data.rates[code];
//   if (!entry) return NaN;
//   return parseAmountText(entry.amount);
// }

// function convertBetween(data, amount, fromCode, toCode) {
//   let rateFrom = computeRate(data, fromCode);
//   let rateTo = computeRate(data, toCode);

//   if(amount === 1) {
//       rateFrom = Math.round(rateFrom);
//       rateTo = Math.round(rateTo);
//       console.log(`Rounded`);
//   }

//   if (!isFinite(rateFrom) || !isFinite(rateTo) || rateFrom <= 0 || rateTo <= 0) {
//     throw new Error('Invalid rate data for conversion');
//   }

//   const inUsd = amount / rateFrom;
//   const result = inUsd * rateTo;
//   return result;
// }

// Serve static assets from public
app.use(express.static(path.join(ROOT_DIR, 'public')));

// Serve the raw currency rates JSON from the project root
// app.get('/currency_rates.json', (req, res) => {
//   res.sendFile(path.join(ROOT_DIR, 'currency_rates.json'));
// });

// API: return parsed currency data
app.get('/api/currencies', async (req, res) => {
  try {
    const codes = Object.keys(CODES || {}).sort();
    const currencies = codes.map((code) => ({
      code,
      name: CODES[code],
    }));
    res.json({ currencies });
  } catch (err) {
    console.error('Error in /api/currencies:', err);
    res.status(500).json({ error: 'Failed to load currency codes' });
  }
});

// API: list available currency codes (including base)
// app.get('/api/codes', async (req, res) => {
//   try {
//     const data = JSON.parse(CODES);
//     const codes = Object.keys(data);
//     if (!codes.includes(data.base)) {
//       codes.unshift(data.base);
//     }
//     res.json({ codes: codes });
//   } catch (err) {
//     console.error('Error in /api/codes:', err);
//     res.status(500).json({ error: 'Failed to load codes' });
//   }
// });

// API: direct base -> code rate
// Example: /api/rate?code=GHS
// app.get('/api/rate', async (req, res) => {
//   const code = String(req.query.code || '').toUpperCase();

//   try {
//     const data = await loadRates();

//     if (!code || (!data.rates[code] && code !== data.base)) {
//       return res.status(400).json({ error: 'Unknown or missing code', code });
//     }

//     const rate = computeRate(data, code);

//     if (!isFinite(rate) || rate <= 0) {
//       return res.status(500).json({ error: 'Invalid rate data for requested code', code });
//     }

//     res.json({
//       base: data.base,
//       code,
//       rate,
//       timestamp: data.timestamp,
//     });
//   } catch (err) {
//     console.error('Error in /api/rate:', err);
//     res.status(500).json({ error: 'Failed to load rate' });
//   }
// });

// API: convert between currencies using live Google scraper (startProgram from google.js)
// Example: /api/convert?from=USD&to=GHS&amount=1
app.get('/api/convert', async (req, res) => {
  const from = String(req.query.from || '').toUpperCase();
  const to = String(req.query.to || '').toUpperCase();
  const amountRaw = req.query.amount ?? '1';

  const amount = parseFloat(amountRaw);
  if (!isFinite(amount) || amount < 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  try {
    const result = await startProgram(from, to, amount);
    // startProgram already normalizes codes, validates against CODES,
    // and returns an object like { from, to, amount, converted }
    res.json(result);
  } catch (err) {
    console.error('Error in /api/convert (startProgram):', err);
    res.status(500).json({ error: 'Conversion failed' });
  }
});

// Fallback to index.html for any other route (SPA-style)
app.get('*', (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Express server running at http://localhost:${PORT}`);
});
