/* ===========================================================
   Currency — Cambodian weddings are commonly gifted in both
   US Dollars and Khmer Riel, so every guest amount is recorded
   with a currency, and totals are kept separate rather than
   force-converted at a made-up exchange rate.

   Backend note: this expects each guest record to include a
   `currency` field ("USD" or "KHR"). If your Google Sheet /
   Code.gs was set up before this change, add a "Currency"
   column to the sheet and pass it through in doGet/doPost —
   records without one are simply treated as USD.
   =========================================================== */

const Currency = (() => {
  // Exchange rate: 1 USD = 4000 KHR
  const EXCHANGE_RATE = 4000;

  const META = {
    USD: { code: "USD", label: "US Dollar", short: "USD", symbol: "$", decimals: 2, position: "prefix" },
    KHR: { code: "KHR", label: "Khmer Riel", short: "Riel", symbol: "\u17DB", decimals: 0, position: "suffix" },
  };

  function normalize(code) {
    return META[String(code || "").toUpperCase()] ? String(code).toUpperCase() : "USD";
  }

  function format(amount, code) {
    const meta = META[normalize(code)];
    const n = Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    });
    return meta.position === "prefix" ? `${meta.symbol}${n}` : `${n} ${meta.symbol}`;
  }

  function label(code) {
    return META[normalize(code)].label;
  }

  function short(code) {
    return META[normalize(code)].short;
  }

  function list() {
    return Object.values(META);
  }

  // Sum a list of guests grouped by currency, e.g. { USD: 1240, KHR: 3200000 }.
  function totals(guests) {
    return guests.reduce((acc, g) => {
      const c = normalize(g.currency);
      acc[c] = (acc[c] || 0) + Number(g.amount || 0);
      return acc;
    }, {});
  }

  // NEW: Convert amount from one currency to another
  function convert(amount, fromCurrency, toCurrency) {
    const from = normalize(fromCurrency);
    const to = normalize(toCurrency);
    
    if (from === to) return Number(amount);
    
    // Convert to USD first (as base currency)
    let usdAmount = Number(amount);
    if (from === "KHR") {
      usdAmount = Number(amount) / EXCHANGE_RATE;
    }
    // If from is USD, usdAmount is already correct
    
    // Convert from USD to target currency
    if (to === "KHR") {
      return usdAmount * EXCHANGE_RATE;
    }
    // If to is USD, return usdAmount
    return usdAmount;
  }

  // NEW: Format amount in a specific currency with proper symbol
  function formatInCurrency(amount, fromCurrency, toCurrency) {
    const converted = convert(amount, fromCurrency, toCurrency);
    return format(converted, toCurrency);
  }

  // NEW: Get exchange rate between currencies
  function getRate(fromCurrency, toCurrency) {
    const from = normalize(fromCurrency);
    const to = normalize(toCurrency);
    
    if (from === to) return 1;
    if (from === "USD" && to === "KHR") return EXCHANGE_RATE;
    if (from === "KHR" && to === "USD") return 1 / EXCHANGE_RATE;
    return 1;
  }

  // NEW: Get total in a specific currency
  function totalInCurrency(guests, targetCurrency) {
    const target = normalize(targetCurrency);
    let total = 0;
    
    guests.forEach(g => {
      const amount = Number(g.amount || 0);
      const currency = normalize(g.currency || "USD");
      total += convert(amount, currency, target);
    });
    
    return total;
  }

  return { 
    META, 
    normalize, 
    format, 
    label, 
    short, 
    list, 
    totals,
    convert,
    formatInCurrency,
    getRate,
    totalInCurrency,
    EXCHANGE_RATE
  };
})();