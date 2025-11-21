# google-scrape

Node.js tools for scraping Google FX rates and exposing them via:

- **`google.js`** – one-off conversion via your own Chrome browser (Puppeteer + CDP).
- **Express web UI** – a browser-based converter that calls JSON APIs.
- **`currency_rates.js` (optional)** – background script that can maintain a local `currency_rates.json` snapshot.

**Author:** Eric Owusu

---

## Requirements

- Node.js (18+ recommended)
- Google Chrome installed at:
  - `C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe`
- The Chrome profile directory you want to use is set in `google.js`:
  - Default in this project:
    - `C:\\Users\\{username}\\AppData\\Local\\Google\\Chrome\\User Data\\Default`

`google.js` now reads the Chrome executable, profile directory, and debug port from environment variables. Drop a `.env` file (or set them in your shell) to override the defaults:

```
CHROME_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe
CHROME_USER_DATA_DIR=C:\Users\{username}\AppData\Local\Google\Chrome\User Data\Default
CHROME_DEBUG_PORT=9222
```

If any of these values are missing or invalid, the scraper falls back to Puppeteer’s bundled Chromium and skips the profile. Chrome launches with flags like `--disable-extensions`, `--disable-component-extensions-with-background-pages`, and `--disable-default-apps` to keep automation clean.

Install dependencies from `google-scrape`:

```bash
npm install
```

This installs:

- `puppeteer` – connects to your local Chrome over CDP and drives the scraper.
- `express` – serves the web UI and JSON APIs.

---

## 1. Single conversion CLI (`google.js`)

`google.js` launches your local Chrome (with your profile), scrapes Google for a query like

```text
convert 1 USD to GHS
```

and prints a JSON object compatible with the Python library:

```json
{
  "from": "USD",
  "to": "GHS",
  "amount": "11.08",
  "converted": true
}
```

Run from `google-scrape`:

```bash
node google.js
```

Defaults:

- `from`: `usd`
- `to`: `ghs`
- `amount`: `1`

CLI overrides:

```bash
node google.js usd ghs 1
node google.js eur usd 100
node google.js ngn zar 5000
```

Arguments:

1. `from` – currency code (case-insensitive), must be in `CODES`.
2. `to` – currency code (case-insensitive), must be in `CODES`.
3. `amount` – number (int or float).

If either code is invalid, `startProgram` returns:

```json
{
  "from": "XXX",
  "to": "YYY",
  "amount": "0",
  "converted": false
}
```

### Allowed currencies

The allowed currency codes are the same as in the Python `google-currency` package.
They are defined in the `CODES` object at the top of `google.js` and include codes like:

- USD – United States Dollar
- EUR – Euro
- GHS – Ghanaian Cedi
- NGN – Nigerian Naira
- GBP – Pound sterling
- ZAR – South African Rand

---

## 2. Web GUI (Express + public/)

There is a small web app served via Express that lets you convert currencies in your browser using
**live Google results** through the API. The frontend does **not** read `currency_rates.json` – it only
talks to the server.

Files:

- `server.js` – Express server and JSON APIs.
- `public/index.html` – main UI.
- `public/styles.css` – styling.
- `public/app.js` – frontend logic (calls APIs, populates dropdowns, performs conversions).

### Start the server

From `google-scrape`:

```bash
npm start
```

This runs `node server.js` and serves the app at:

```text
http://localhost:3000
```

`server.js`:

- Serves static assets from `public/`.
- Exposes JSON APIs under `/api/*` (documented below).

### Use the browser UI

1. Start the Express server:

   ```bash
   npm start
   ```

2. Open `http://localhost:3000` in your browser.

In the UI you can:

- Enter an amount.
- Choose `From` and `To` currencies.
- Swap currencies.
- See the converted result based on the latest Google response.

---

## 3. JSON APIs

The Express server exposes JSON endpoints backed by **live Google scraping** via `startProgram` from
`google.js` and the in-memory `CODES` map for currency names.

Base URL (when running locally):

```text
http://localhost:3000
```

### 3.1 `GET /api/currencies`

Returns the list of supported currencies from the in-memory `CODES` map in `google.js`:

```json
{
  "currencies": [
    { "code": "USD", "name": "United States Dollar" },
    { "code": "GHS", "name": "Ghanaian Cedi" },
    { "code": "EUR", "name": "Euro" }
    // ...
  ]
}
```

The frontend uses this endpoint to populate the dropdowns with labels like
`"USD - United States Dollar"`.

### 3.2 `GET /api/convert?from=USD&to=GHS&amount=1`

Performs a **live conversion** using Google search, via `startProgram(from, to, amount)` from
`google.js`.

Example request:

```text
GET /api/convert?from=USD&to=GHS&amount=1
```

Example response (shape):

```json
{
  "from": "USD",
  "to": "GHS",
  "amount": "11.08",
  "converted": true
}
```

Errors:

- Invalid `amount` → `{ "error": "Invalid amount" }`
- Invalid or unsupported `from`/`to` codes → a JSON body where `converted` is `false`.

---

This folder is independent from the Python package itself and is meant as a helper toolbox
and reference implementation in Node.js for scraping Google FX rates and exposing them via
CLI, a web UI, and JSON APIs.

`currency_rates.js` is kept as an **optional** helper if you want to maintain a JSON snapshot,
but the main UI and APIs work entirely from live Google conversions.
