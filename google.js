const puppeteer = require('puppeteer');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Allowed currency codes (must match google_currency CODES)
const CODES = {
    "AFN": "Afghan Afghani",
    "ALL": "Albanian Lek",
    "DZD": "Algerian Dinar",
    "AOA": "Angolan Kwanza",
    "ARS": "Argentine Peso",
    "AMD": "Armenian Dram",
    "AWG": "Aruban Florin",
    "AUD": "Australian Dollar",
    "AZN": "Azerbaijani Manat",
    "BSD": "Bahamian Dollar",
    "BHD": "Bahraini Dinar",
    "BBD": "Bajan dollar",
    "BDT": "Bangladeshi Taka",
    "BYR": "Belarusian Ruble",
    "BYN": "Belarusian Ruble",
    "BZD": "Belize Dollar",
    "BMD": "Bermudan Dollar",
    "BTN": "Bhutan currency",
    "BTC": "Bitcoin",
    "BCH": "Bitcoin Cash",
    "BOB": "Bolivian Boliviano",
    "BAM": "Bosnia-Herzegovina Convertible Mark",
    "BWP": "Botswanan Pula",
    "BRL": "Brazilian Real",
    "BND": "Brunei Dollar",
    "BGN": "Bulgarian Lev",
    "BIF": "Burundian Franc",
    "XPF": "CFP Franc",
    "KHR": "Cambodian riel",
    "CAD": "Canadian Dollar",
    "CVE": "Cape Verdean Escudo",
    "KYD": "Cayman Islands Dollar",
    "XAF": "Central African CFA franc",
    "CLP": "Chilean Peso",
    "CLF": "Chilean Unit of Account (UF)",
    "CNY": "Chinese Yuan",
    "CNH": "Chinese Yuan (offshore)",
    "COP": "Colombian Peso",
    "KMF": "Comorian franc",
    "CDF": "Congolese Franc",
    "CRC": "Costa Rican Colón",
    "HRK": "Croatian Kuna",
    "CUP": "Cuban Peso",
    "CZK": "Czech Koruna",
    "DKK": "Danish Krone",
    "DJF": "Djiboutian Franc",
    "DOP": "Dominican Peso",
    "XCD": "East Caribbean Dollar",
    "EGP": "Egyptian Pound",
    "ETH": "Ether",
    "ETB": "Ethiopian Birr",
    "EUR": "Euro",
    "FJD": "Fijian Dollar",
    "GMD": "Gambian dalasi",
    "GEL": "Georgian Lari",
    "GHC": "Ghanaian Cedi",
    "GIP": "Gibraltar Pound",
    "GTQ": "Guatemalan Quetzal",
    "GNF": "Guinean Franc",
    "GYD": "Guyanaese Dollar",
    "HTG": "Haitian Gourde",
    "HNL": "Honduran Lempira",
    "HKD": "Hong Kong Dollar",
    "HUF": "Hungarian Forint",
    "ISK": "Icelandic Króna",
    "INR": "Indian Rupee",
    "IDR": "Indonesian Rupiah",
    "IRR": "Iranian Rial",
    "IQD": "Iraqi Dinar",
    "ILS": "Israeli New Shekel",
    "JMD": "Jamaican Dollar",
    "JPY": "Japanese Yen",
    "JOD": "Jordanian Dinar",
    "KZT": "Kazakhstani Tenge",
    "KES": "Kenyan Shilling",
    "KWD": "Kuwaiti Dinar",
    "KGS": "Kyrgystani Som",
    "LAK": "Laotian Kip",
    "LBP": "Lebanese pound",
    "LSL": "Lesotho loti",
    "LRD": "Liberian Dollar",
    "LYD": "Libyan Dinar",
    "LTC": "Litecoin",
    "MOP": "Macanese Pataca",
    "MKD": "Macedonian Denar",
    "MGA": "Malagasy Ariary",
    "MWK": "Malawian Kwacha",
    "MYR": "Malaysian Ringgit",
    "MVR": "Maldivian Rufiyaa",
    "MRO": "Mauritanian Ouguiya (1973–2017)",
    "MUR": "Mauritian Rupee",
    "MXN": "Mexican Peso",
    "MDL": "Moldovan Leu",
    "MAD": "Moroccan Dirham",
    "MZM": "Mozambican metical",
    "MZN": "Mozambican metical",
    "MMK": "Myanmar Kyat",
    "TWD": "New Taiwan dollar",
    "NAD": "Namibian dollar",
    "NPR": "Nepalese Rupee",
    "ANG": "Netherlands Antillean Guilder",
    "NZD": "New Zealand Dollar",
    "NIO": "Nicaraguan Córdoba",
    "NGN": "Nigerian Naira",
    "NOK": "Norwegian Krone",
    "OMR": "Omani Rial",
    "PKR": "Pakistani Rupee",
    "PAB": "Panamanian Balboa",
    "PGK": "Papua New Guinean Kina",
    "PYG": "Paraguayan Guarani",
    "PHP": "Philippine Piso",
    "PLN": "Poland złoty",
    "GBP": "Pound sterling",
    "QAR": "Qatari Rial",
    "ROL": "Romanian Leu",
    "RON": "Romanian Leu",
    "RUR": "Russian Ruble",
    "RUB": "Russian Ruble",
    "RWF": "Rwandan franc",
    "SVC": "Salvadoran Colón",
    "SAR": "Saudi Riyal",
    "CSD": "Serbian Dinar",
    "RSD": "Serbian Dinar",
    "SCR": "Seychellois Rupee",
    "SLL": "Sierra Leonean Leone",
    "SGD": "Singapore Dollar",
    "PEN": "Sol",
    "SBD": "Solomon Islands Dollar",
    "SOS": "Somali Shilling",
    "ZAR": "South African Rand",
    "KRW": "South Korean won",
    "VEF": "Sovereign Bolivar",
    "XDR": "Special Drawing Rights",
    "LKR": "Sri Lankan Rupee",
    "SSP": "Sudanese pound",
    "SDG": "Sudanese pound",
    "SRD": "Surinamese Dollar",
    "SZL": "Swazi Lilangeni",
    "SEK": "Swedish Krona",
    "CHF": "Swiss Franc",
    "TJS": "Tajikistani Somoni",
    "TZS": "Tanzanian Shilling",
    "THB": "Thai Baht",
    "TOP": "Tongan Paʻanga",
    "TTD": "Trinidad & Tobago Dollar",
    "TND": "Tunisian Dinar",
    "TRY": "Turkish lira",
    "TMM": "Turkmenistan manat",
    "TMT": "Turkmenistan manat",
    "UGX": "Ugandan Shilling",
    "UAH": "Ukrainian hryvnia",
    "AED": "United Arab Emirates Dirham",
    "USD": "United States Dollar",
    "UYU": "Uruguayan Peso",
    "UZS": "Uzbekistani Som",
    "VND": "Vietnamese dong",
    "XOF": "West African CFA franc",
    "YER": "Yemeni Rial",
    "ZMW": "Zambian Kwacha"
};

let timeoutForelem = 8000;  // 90000

const userAgents = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.5993.70 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; rv:118.0) Gecko/20100101 Firefox/118.0",
];

// simple sleep
const delay = (ms) => new Promise(res => setTimeout(res, ms));

// Wait for Chrome DevTools endpoint to be ready and return WebSocket URL
const waitForWSEndpoint = (port, timeoutMs = 30000, chrome) => {
    const start = Date.now();

    return new Promise((resolve, reject) => {
        const check = () => {
            if (Date.now() - start > timeoutMs) {
                return reject(new Error('Timed out waiting for DevTools endpoint'));
            }

            const options = {
                host: '127.0.0.1',
                port,
                path: '/json/version',
                method: 'GET'
            };

            const req = http.request(options, (res) => {
                let data = '';
                res.on('data', chunk => { data += chunk; });
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data);
                        if (json.webSocketDebuggerUrl) {
                            resolve(json.webSocketDebuggerUrl);
                        } else {
                            console.log('got 1')
                            setTimeout(check, 500);
                        }
                    } catch {
                        console.log('got 2')
                        setTimeout(check, 500);
                    }
                });
            });

            req.on('error', () => {
                console.log('got 3')
                chrome()
                setTimeout(check, 500);
            });

            req.end();
        };

        check();
    });
};



// Search Google for currency using Puppeteer (reuse page)
const searchGoogle = async (currency_from, currency_to, amount = 1, page) => {
    if (!currency_from || !currency_to || !amount) {
        console.error('❌ Missing parameters');
        return '';
    }
    const googleUrl = `https://www.google.com/search?q=convert+${amount}+${currency_from}+to+${currency_to}&hl=en&lr=lang_en`;

    console.log(`🔍 Searching: ${googleUrl}`);



    try {
        // Rotate User-Agent + viewport
        const ua = userAgents[Math.floor(Math.random() * userAgents.length)];
        await page.setUserAgent(ua);
        await page.setViewport({
            width: 1200 + Math.floor(Math.random() * 200),
            height: 700 + Math.floor(Math.random() * 200),
        });

        // Navigate
        await page.goto(googleUrl, { waitUntil: 'domcontentloaded', timeout: 90000 }); // 20000 90000

        // Simulate human: move mouse + scroll
        await page.mouse.move(
            100 + Math.random() * 400,
            200 + Math.random() * 200
        );
        await page.mouse.wheel({ deltaY: 200 + Math.random() * 400 });
        console.log('timeoutForelem Now:', timeoutForelem);
        // Wait for result selectors or fallback (either standard or crypto layout)
        try {
            await page.waitForSelector('.I4v0Kc, .vrG0ub.EyBRub.yf', { timeout: timeoutForelem }); //15000
        } catch {
            console.log('⚠️ Currency container not found immediately, checking full page...');
        }

        // Human-like delay
        await delay(2000 + Math.random() * 3000);

        // ✅ Extract with paragraph & line breaks preserved
        let getCurrency = await page.$eval('.SwHCTb, .pclqee', element => element.innerText);


        return getCurrency.trim();

    } catch (err) {
        console.error(`❌ Error for: `, err.message);
        return '';
    }
};




const DEFAULT_CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_USER_DATA_DIR = process.env.USERPROFILE
    ? path.join(process.env.USERPROFILE, 'AppData', 'Local', 'Google', 'Chrome', 'User Data', 'Default')
    : '';

let chromePath = (process.env.CHROME_PATH || DEFAULT_CHROME_PATH).trim();
let userDataDir = (process.env.CHROME_USER_DATA_DIR || DEFAULT_USER_DATA_DIR).trim();
const debugPort = Number(process.env.CHROME_DEBUG_PORT) || 9222;
const headlessMode = String(process.env.CHROME_HEADLESS || 'false').toLowerCase() === 'true';

if (!fs.existsSync(chromePath)) {
    console.log('Chrome Path Not Found, using Puppeteer default');
    chromePath = puppeteer.executablePath();
}

// if (!userDataDir || !fs.existsSync(userDataDir)) {
//     console.log('User Data Dir Not Found, setting to null');
//     userDataDir = null;
// }

// 🔥 Launch system Chrome manually with remote debugging, similar to browser-use
const args = [
    `--remote-debugging-port=${debugPort}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-component-extensions-with-background-pages',
    '--disable-default-apps',
];

if (userDataDir) {
    console.log('Adding User Data Dir:', userDataDir);
    args.push(`--user-data-dir=${userDataDir}`);
}

if (headlessMode) {
    console.log('Launching Chrome in headless mode');
    args.push('--headless=new');
}

function startChrome() {
    console.log('🚀 Starting Chrome with remote debugging...');
   spawn(chromePath, args, {
        stdio: 'ignore',
        detached: true,
    });
}



// Main scraping function
const startProgram = async (currency_from, currency_to, amount = 1) => {
    // Normalize and validate currency codes against allowed CODES
    const fromCode = String(currency_from || '').toUpperCase();
    const toCode = String(currency_to || '').toUpperCase();

    // Default response, similar to python convert()
    const defaultResponse = {
        from: fromCode,
        to: toCode,
        amount: '0',
        converted: false,
    };

    if (!CODES[fromCode] || !CODES[toCode]) {
        console.error('❌ Invalid currency code(s) provided:', { from: fromCode, to: toCode });
        console.log(JSON.stringify(defaultResponse));
        return defaultResponse;
    }




 
    let browser;

    try {


        // Give Chrome a moment to start listening on the DevTools port
        const wsEndpoint = await waitForWSEndpoint(debugPort, 30000, startChrome);



        console.log('existing: ', wsEndpoint)

        // Connect Puppeteer to the already-running Chrome instance
        browser = await puppeteer.connect({
            browserWSEndpoint: wsEndpoint,
        });

        //close page
        await browser.pages().then(pages => {
            console.log('Closing pages...');
            pages.forEach(page => {
                page.close();
            });
        });

        const page = await browser.newPage();
        await page.setUserAgent(
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
            '(KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        );

        const scrapedAmount = await searchGoogle(fromCode, toCode, amount, page);
        console.log(scrapedAmount)
        const result = {
            from: fromCode,
            to: toCode,
            amount: scrapedAmount.replace(/,/g, '') || '0',
            converted: Boolean(scrapedAmount),
        };

        console.log(JSON.stringify(result));
        return result;

    } catch (err) {
        console.error('❌ Error during scraping:', err);
        console.log(JSON.stringify(defaultResponse));
        return defaultResponse;
     } 
    //finally {
    //     if (browser) {
    //         try { await browser.close(); } catch {}
    //     }
    //     if (chromeProcess && !chromeProcess.killed) {
    //         try { process.kill(chromeProcess.pid); } catch {}
    //     }
    // }
};


module.exports = {
    startChrome,
    startProgram,
    CODES,
};



// Run the scraper
if (require.main === module) {
    console.log('🚀 Starting Converter with Puppeteer Extra...');
    
    const [, , cliFrom, cliTo, cliAmount] = process.argv;
    const from = cliFrom || 'usd';
    const to = cliTo || 'ghs';
    const amount = cliAmount ? Number(cliAmount) : 1;

    startProgram(from, to, amount);
}

