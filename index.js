"use strict";

(() => {
  const FRANKFURTER = "https://api.frankfurter.dev/v1";
  const FX_PROVIDER = "https://open.er-api.com/v6/latest/USD";
  const COINGECKO = "https://api.coingecko.com/api/v3";
  const CALENDAR_API = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
  const NEWS_FEEDS = [
    { name: "European Central Bank", url: "https://www.ecb.europa.eu/rss/press.html", filter: true },
    { name: "Federal Reserve", url: "https://www.federalreserve.gov/feeds/press_monetary.xml", filter: false },
    { name: "Bank of England", url: "https://www.bankofengland.co.uk/rss/news", filter: true }
  ];
  const CHART_CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CHF", "CAD", "AUD", "NZD", "CNY", "SEK", "NOK"];
  const GLOBAL_RATE_CODES = ["EUR", "GBP", "JPY", "CHF", "CAD", "AUD", "CNY", "INR", "NGN", "ZAR", "BRL", "MXN"];
  const cache = new Map();
  const CACHE_TTL = 5 * 60 * 1000;
  const COIN_TTL = 90 * 1000;
  const PAGE_SIZE = 20;

  const countryByCode = {
    AED: ["AE", "United Arab Emirates"], AFN: ["AF", "Afghanistan"], ALL: ["AL", "Albania"],
    AMD: ["AM", "Armenia"], ANG: ["CW", "Caribbean Netherlands"], AOA: ["AO", "Angola"],
    CLF: ["CL", "Chile"], CNH: ["CN", "China"], FOK: ["FO", "Faroe Islands"],
    GGP: ["GG", "Guernsey"], IMP: ["IM", "Isle of Man"], JEP: ["JE", "Jersey"],
    KYD: ["KY", "Cayman Islands"], KID: ["KI", "Kiribati"], PYG: ["PY", "Paraguay"],
    SLE: ["SL", "Sierra Leone"], SHP: ["SH", "Saint Helena"], TVD: ["TV", "Tuvalu"],
    ARS: ["AR", "Argentina"], AUD: ["AU", "Australia"], AWG: ["AW", "Aruba"],
    AZN: ["AZ", "Azerbaijan"], BAM: ["BA", "Bosnia and Herzegovina"], BBD: ["BB", "Barbados"],
    BDT: ["BD", "Bangladesh"], BGN: ["BG", "Bulgaria"], BHD: ["BH", "Bahrain"],
    BIF: ["BI", "Burundi"], BMD: ["BM", "Bermuda"], BND: ["BN", "Brunei"],
    BOB: ["BO", "Bolivia"], BRL: ["BR", "Brazil"], BSD: ["BS", "Bahamas"],
    BTN: ["BT", "Bhutan"], BWP: ["BW", "Botswana"], BYN: ["BY", "Belarus"],
    BZD: ["BZ", "Belize"], CAD: ["CA", "Canada"], CDF: ["CD", "DR Congo"],
    CHF: ["CH", "Switzerland"], CLP: ["CL", "Chile"], CNY: ["CN", "China"],
    CLF: ["CL", "Chile"], CNH: ["CN", "China"],
    COP: ["CO", "Colombia"], CRC: ["CR", "Costa Rica"], CUP: ["CU", "Cuba"],
    CVE: ["CV", "Cape Verde"], CZK: ["CZ", "Czechia"], DJF: ["DJ", "Djibouti"],
    DKK: ["DK", "Denmark"], DOP: ["DO", "Dominican Republic"], DZD: ["DZ", "Algeria"],
    EGP: ["EG", "Egypt"], ERN: ["ER", "Eritrea"], ETB: ["ET", "Ethiopia"],
    EUR: ["EU", "Euro area"], FJD: ["FJ", "Fiji"], FKP: ["FK", "Falkland Islands"],
    GBP: ["GB", "United Kingdom"], GEL: ["GE", "Georgia"], GHS: ["GH", "Ghana"],
    FOK: ["FO", "Faroe Islands"], GGP: ["GG", "Guernsey"],
    GIP: ["GI", "Gibraltar"], GMD: ["GM", "Gambia"], GNF: ["GN", "Guinea"],
    GTQ: ["GT", "Guatemala"], GYD: ["GY", "Guyana"], HKD: ["HK", "Hong Kong"],
    HNL: ["HN", "Honduras"], HUF: ["HU", "Hungary"], IDR: ["ID", "Indonesia"],
    HRK: ["HR", "Croatia"], HTG: ["HT", "Haiti"],
    ILS: ["IL", "Israel"], INR: ["IN", "India"], IQD: ["IQ", "Iraq"],
    IMP: ["IM", "Isle of Man"],
    IRR: ["IR", "Iran"], ISK: ["IS", "Iceland"], JMD: ["JM", "Jamaica"],
    JOD: ["JO", "Jordan"], JPY: ["JP", "Japan"], KES: ["KE", "Kenya"],
    JEP: ["JE", "Jersey"],
    KGS: ["KG", "Kyrgyzstan"], KHR: ["KH", "Cambodia"], KMF: ["KM", "Comoros"],
    KID: ["KI", "Kiribati"], KRW: ["KR", "South Korea"], KWD: ["KW", "Kuwait"], KZT: ["KZ", "Kazakhstan"],
    LAK: ["LA", "Laos"], LBP: ["LB", "Lebanon"], LKR: ["LK", "Sri Lanka"],
    LRD: ["LR", "Liberia"], LSL: ["LS", "Lesotho"], LYD: ["LY", "Libya"],
    MAD: ["MA", "Morocco"], MDL: ["MD", "Moldova"], MGA: ["MG", "Madagascar"],
    MKD: ["MK", "North Macedonia"], MMK: ["MM", "Myanmar"], MNT: ["MN", "Mongolia"],
    MOP: ["MO", "Macao"], MRU: ["MR", "Mauritania"], MUR: ["MU", "Mauritius"],
    MVR: ["MV", "Maldives"], MWK: ["MW", "Malawi"], MXN: ["MX", "Mexico"],
    MYR: ["MY", "Malaysia"], MZN: ["MZ", "Mozambique"], NAD: ["NA", "Namibia"],
    NGN: ["NG", "Nigeria"], NIO: ["NI", "Nicaragua"], NOK: ["NO", "Norway"],
    NPR: ["NP", "Nepal"], NZD: ["NZ", "New Zealand"], OMR: ["OM", "Oman"],
    PAB: ["PA", "Panama"], PEN: ["PE", "Peru"], PGK: ["PG", "Papua New Guinea"],
    PHP: ["PH", "Philippines"], PKR: ["PK", "Pakistan"], PLN: ["PL", "Poland"],
    QAR: ["QA", "Qatar"], RON: ["RO", "Romania"], RSD: ["RS", "Serbia"],
    RUB: ["RU", "Russia"], RWF: ["RW", "Rwanda"], SAR: ["SA", "Saudi Arabia"],
    SBD: ["SB", "Solomon Islands"], SCR: ["SC", "Seychelles"], SDG: ["SD", "Sudan"],
    SEK: ["SE", "Sweden"], SGD: ["SG", "Singapore"], SLL: ["SL", "Sierra Leone"],
    SOS: ["SO", "Somalia"], SRD: ["SR", "Suriname"], SSP: ["SS", "South Sudan"],
    STN: ["ST", "São Tomé and Príncipe"], SLE: ["SL", "Sierra Leone"], SYP: ["SY", "Syria"], SZL: ["SZ", "Eswatini"],
    THB: ["TH", "Thailand"], TJS: ["TJ", "Tajikistan"], TMT: ["TM", "Turkmenistan"],
    TND: ["TN", "Tunisia"], TOP: ["TO", "Tonga"], TRY: ["TR", "Türkiye"],
    TTD: ["TT", "Trinidad and Tobago"], TVD: ["TV", "Tuvalu"], TWD: ["TW", "Taiwan"], TZS: ["TZ", "Tanzania"],
    UAH: ["UA", "Ukraine"], UGX: ["UG", "Uganda"], USD: ["US", "United States"],
    UYU: ["UY", "Uruguay"], UZS: ["UZ", "Uzbekistan"], VES: ["VE", "Venezuela"],
    VND: ["VN", "Vietnam"], VUV: ["VU", "Vanuatu"], WST: ["WS", "Samoa"],
    XAF: ["CM", "Central Africa"], XCD: ["AG", "Eastern Caribbean"], XCG: ["CW", "Curaçao and Sint Maarten"], XOF: ["SN", "West Africa"],
    XPF: ["PF", "French Pacific"], XDR: ["UN", "International Monetary Fund"], YER: ["YE", "Yemen"], ZAR: ["ZA", "South Africa"],
    ZMW: ["ZM", "Zambia"], ZWG: ["ZW", "Zimbabwe"], ZWL: ["ZW", "Zimbabwe"]
  };
  const state = {
    currencies: [],
    fxPayload: null,
    historicalCodes: [],
    coins: [],
    from: null,
    to: null,
    conversionSide: "from",
    pickerSide: "from",
    pickerFilter: "all",
    assetFilter: "all",
    fiatPage: 1,
    cryptoPage: 1,
    fiatSearch: "",
    cryptoSearch: "",
    fiatSort: "name",
    cryptoSort: "market_cap_desc",
    conversionRequest: 0,
    conversionTimer: null,
    historyRequest: 0,
    chartRequest: 0,
    chartDays: 30,
    detailRequest: 0,
    detailBase: "USD",
    detailTarget: "EUR"
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const text = (element, value) => { if (element) element.textContent = value; };
  const iconPaths = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    coin: '<ellipse cx="12" cy="12" rx="8" ry="10"/><path d="M9 8h4.5a2 2 0 0 1 0 4H9m0 0h5a2 2 0 0 1 0 4H9m1-11v14m4-14v2m0 10v2"/>',
    arrow: '<path d="M4 10h12m-5-5 5 5-5 5"/>',
    upRight: '<path d="M5 15 15 5M6 5h9v9"/>',
    swap: '<path d="M7 4v16m0 0-4-4m4 4 4-4M17 20V4m0 0-4 4m4-4 4 4"/>',
    down: '<path d="m5 7 5 5 5-5"/>',
    search: '<circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/>',
    close: '<path d="m5 5 10 10M15 5 5 15"/>',
    clock: '<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 1.5"/>',
    chart: '<path d="M4 18V6m0 12h16M7 15l4-4 3 2 5-6M16 7h3v3"/>',
    trendUp: '<path d="M4 16 10 10l4 4 6-7m-5 0h5v5"/>',
    trendDown: '<path d="m4 8 6 6 4-4 6 7m-5 0h5v-5"/>',
    previous: '<path d="M16 12H4m5 5-5-5 5-5"/>',
    next: '<path d="M4 12h12m-5-5 5 5-5 5"/>'
  };

  function svgIcon(name, className = "icon") {
    const path = iconPaths[name] || iconPaths.globe;
    return `<svg class="${className}" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  }

  async function getJson(url, ttl = CACHE_TTL) {
    const saved = cache.get(url);
    if (saved && Date.now() - saved.time < ttl) return saved.data;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("The data provider took too long to respond. Please try again.");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`Data provider returned ${response.status}. Please try again shortly.`);
    const data = await response.json();
    if (!data || typeof data !== "object") throw new Error("The data provider returned an unexpected response.");
    cache.set(url, { data, time: Date.now() });
    return data;
  }

  async function getText(url, ttl = CACHE_TTL) {
    const saved = cache.get(url);
    if (saved && Date.now() - saved.time < ttl) return saved.data;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/rss+xml, application/xml, text/xml;q=0.9" } });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("The news source took too long to respond. Please try again.");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`News source returned ${response.status}. Please try again shortly.`);
    const data = await response.text();
    if (!data.trim()) throw new Error("The news source returned an empty feed.");
    cache.set(url, { data, time: Date.now() });
    return data;
  }

  function numberFormat(value, maximumFractionDigits = 2) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat(undefined, { maximumFractionDigits, minimumFractionDigits: 0 }).format(value);
  }

  function money(value, currency = "USD", maximumFractionDigits) {
    if (!Number.isFinite(value)) return "—";
    try {
      const options = { style: "currency", currency, maximumFractionDigits: maximumFractionDigits ?? (Math.abs(value) < 1 ? 6 : 2) };
      return new Intl.NumberFormat(undefined, options).format(value);
    } catch {
      return `${numberFormat(value, maximumFractionDigits ?? 4)} ${currency}`;
    }
  }

  function dateLabel(date, options = { year: "numeric", month: "short", day: "numeric" }) {
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(String(date))
      ? new Date(`${date}T00:00:00Z`)
      : new Date(date);
    return Number.isNaN(parsed.getTime()) ? String(date || "") : new Intl.DateTimeFormat(undefined, { ...options, timeZone: "UTC" }).format(parsed);
  }

  function flagFor(code) {
    const region = countryByCode[code]?.[0];
    return region && /^[A-Z]{2}$/.test(region) ? region.toLowerCase() : null;
  }

  function flagMarkup(code, label) {
    const region = flagFor(code);
    if (!region) return svgIcon("globe", "icon flag-fallback");
    const title = escapeAttribute(label || countryFor(code));
    const src = `https://flagcdn.com/w40/${region}.png`;
    return `<img class="flag-image" src="${src}" alt="" title="${title}" loading="lazy" decoding="async">`;
  }

  document.addEventListener("error", event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.classList.contains("flag-image")) return;
    const fallback = document.createElement("span");
    fallback.className = "flag-fallback";
    fallback.innerHTML = svgIcon("globe", "icon");
    image.replaceWith(fallback.firstElementChild);
  }, true);

  function countryFor(code) {
    return countryByCode[code]?.[1] || "International";
  }

  function currencySymbol(code) {
    try {
      const parts = new Intl.NumberFormat("en", {
        style: "currency",
        currency: code,
        currencyDisplay: "narrowSymbol",
        maximumFractionDigits: 0
      }).formatToParts(0);
      return parts.find(part => part.type === "currency")?.value || code;
    } catch {
      return code;
    }
  }

  function currencyAsset(code, name) {
    return { type: "fiat", id: code, code, name, country: countryFor(code), symbol: currencySymbol(code) };
  }

  function coinAsset(coin) {
    return { type: "crypto", id: coin.id, code: coin.symbol.toUpperCase(), name: coin.name, icon: coin.image || "", coin };
  }

  async function loadCurrencies() {
    const payload = await loadUsdRates();
    const names = new Intl.DisplayNames(["en"], { type: "currency" });
    state.currencies = Object.keys(payload.rates).map(code => {
      let name = code;
      try { name = names.of(code) || code; } catch { name = code; }
      return currencyAsset(code, name);
    })
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!state.currencies.some(item => item.code === "USD")) throw new Error("The provider's currency list does not include USD.");
    state.from = state.from || state.currencies.find(item => item.code === "USD");
    state.to = state.to || state.currencies.find(item => item.code === "EUR") || state.currencies[0];
    updateConverterLabels();
    return state.currencies;
  }

  async function loadCoins(page = 1) {
    const url = `${COINGECKO}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=${page}&sparkline=false&price_change_percentage=24h`;
    const payload = await getJson(url, COIN_TTL);
    if (!Array.isArray(payload)) throw new Error("The crypto provider returned an invalid market list.");
    if (page === 1) state.coins = payload.filter(coin => coin && typeof coin.id === "string" && typeof coin.symbol === "string" && Number.isFinite(coin.current_price));
    else state.coins = state.coins.concat(payload.filter(coin => coin && typeof coin.id === "string" && typeof coin.symbol === "string" && Number.isFinite(coin.current_price)));
    state.coinError = "";
    renderPicker();
    return state.coins;
  }

  async function getFiatRate(base, target) {
    const payload = await loadUsdRates();
    const basePerUsd = base === "USD" ? 1 : payload.rates[base];
    const targetPerUsd = target === "USD" ? 1 : payload.rates[target];
    if (!Number.isFinite(basePerUsd) || !Number.isFinite(targetPerUsd)) {
      throw new Error(`No current reference rate is available for ${base}/${target}.`);
    }
    return { rate: targetPerUsd / basePerUsd, date: payload.time_last_update_utc, day: isoDay(new Date(payload.time_last_update_utc)) };
  }

  async function loadUsdRates() {
    const payload = await getJson(FX_PROVIDER, 30 * 60 * 1000);
    if (payload.result !== "success" || !payload.rates || typeof payload.rates !== "object" || !Number.isFinite(payload.rates.USD) || typeof payload.time_last_update_utc !== "string") {
      throw new Error("The exchange-rate provider returned an invalid or unsuccessful response.");
    }
    state.fxPayload = payload;
    return payload;
  }

  async function loadHistoricalCodes() {
    if (state.historicalCodes.length) return state.historicalCodes;
    const payload = await getJson(`${FRANKFURTER}/currencies`, 60 * 60 * 1000);
    if (!payload || Array.isArray(payload) || typeof payload !== "object") {
      throw new Error("The historical-rate provider returned an invalid currency list.");
    }
    state.historicalCodes = Object.keys(payload);
    return state.historicalCodes;
  }

  async function getFxSeries(base, targets, start, end, ttl = CACHE_TTL) {
    const supported = await loadHistoricalCodes();
    const missing = [base, ...targets].filter(code => !supported.includes(code));
    if (missing.length) {
      throw new Error(`Historical data for ${missing.join(", ")} is not supported by Frankfurter. Current reference rates may still be available from the exchange-rate provider.`);
    }
    const uniqueTargets = Array.from(new Set(targets.filter(code => code !== base)));
    const params = new URLSearchParams({ base });
    if (uniqueTargets.length) params.set("symbols", uniqueTargets.join(","));
    const payload = await getJson(`${FRANKFURTER}/${encodeURIComponent(start)}..${encodeURIComponent(end)}?${params}`, ttl);
    if (!payload || !payload.rates || typeof payload.rates !== "object") {
      throw new Error("The provider did not return historical rates for this period.");
    }
    return payload;
  }

  function updateConverterLabels() {
    for (const [side, asset] of [["from", state.from], ["to", state.to]]) {
      if (!asset) continue;
      const icon = $(`#${side}Icon`);
      if (asset.type === "crypto" && asset.icon) {
        icon.innerHTML = "";
        const image = document.createElement("img");
        image.src = asset.icon;
        image.alt = "";
        image.className = "coin-asset-image";
        icon.append(image);
      } else if (asset.type === "fiat") {
        icon.innerHTML = flagMarkup(asset.code, asset.country);
      } else {
        icon.innerHTML = svgIcon("coin", "icon coin-fallback-icon");
      }
      text($(`#${side}Code`), asset.code);
      text($(`#${side}Name`), asset.name);
    }
    text($("#amountPrefix"), state.from?.type === "fiat" ? state.from.symbol : "");
    text($("#amountSuffix"), state.from?.type === "crypto" ? state.from.code : "");
    text($("#convertedPrefix"), state.to?.type === "fiat" ? state.to.symbol : "");
    text($("#convertedSuffix"), state.to?.type === "crypto" ? state.to.code : "");
    $("#amountInput").setAttribute("aria-label", state.from ? `Amount in ${state.from.code}` : "Amount to convert");
    $("#convertedInput").setAttribute("aria-label", state.to ? `Amount in ${state.to.code}` : "Amount to convert");
  }

  function amountInputFor(side) {
    return side === "to" ? $("#convertedInput") : $("#amountInput");
  }

  function resizeAmountInput(input = $("#amountInput")) {
    input.style.width = `${Math.max(2, input.value.length + 0.5)}ch`;
  }

  function setConversionLoading(loading) {
    const button = $("#convertButton");
    button.disabled = loading;
    text($("span", button), loading ? "Converting…" : "Get exchange rate");
  }

  function setConverterError(message) {
    const error = $("#converterError");
    error.hidden = !message;
    text(error, message || "");
  }

  function clearConversionResult() {
    state.conversionRequest++;
    setConverterError("");
    setConversionLoading(false);
    $("#conversionSummary").hidden = true;
    text($("#conversionSummaryRate"), "");
    const resultInput = amountInputFor(state.conversionSide === "from" ? "to" : "from");
    resultInput.value = "";
    resizeAmountInput(resultInput);
    scheduleConversion();
  }

  function scheduleConversion() {
    if (state.conversionTimer !== null) clearTimeout(state.conversionTimer);
    state.conversionTimer = null;
    const sourceInput = amountInputFor(state.conversionSide);
    const amount = Number(sourceInput.value);
    if (!sourceInput.value.trim() || !Number.isFinite(amount) || amount < 0) return;
    state.conversionTimer = setTimeout(() => {
      state.conversionTimer = null;
      convert();
    }, 350);
  }

  async function convert() {
    if (!state.from || !state.to) return;
    const requestId = ++state.conversionRequest;
    const sourceInput = amountInputFor(state.conversionSide);
    const resultInput = amountInputFor(state.conversionSide === "from" ? "to" : "from");
    const amount = Number(sourceInput.value);
    setConverterError("");
    $("#conversionSummary").hidden = true;
    text($("#conversionSummaryRate"), "");
    setConversionLoading(true);
    try {
      if (!sourceInput.value.trim() || !Number.isFinite(amount) || amount < 0) {
        throw new Error("Enter a valid amount greater than or equal to zero.");
      }
      const from = state.conversionSide === "from" ? state.from : state.to;
      const to = state.conversionSide === "from" ? state.to : state.from;
      let rate;
      if (from.type === "fiat" && to.type === "fiat" && from.code === to.code) {
        rate = 1;
      } else if (from.type === "fiat" && to.type === "fiat") {
        const result = await getFiatRate(from.code, to.code);
        rate = result.rate;
      } else {
        if (!state.coins.length) await loadCoins();
        const fromCoin = from.type === "crypto" ? (from.coin || state.coins.find(coin => coin.id === from.id)) : null;
        const toCoin = to.type === "crypto" ? (to.coin || state.coins.find(coin => coin.id === to.id)) : null;
        if ((from.type === "crypto" && !fromCoin) || (to.type === "crypto" && !toCoin)) {
          throw new Error("This asset is not in the provider's currently loaded market list. Try searching a different asset.");
        }
        let usdToFrom = 1;
        let usdToTo = 1;
        if (from.type === "fiat" && from.code !== "USD") {
          const result = await getFiatRate("USD", from.code);
          usdToFrom = result.rate;
        }
        if (to.type === "fiat" && to.code !== "USD") {
          const result = await getFiatRate("USD", to.code);
          usdToTo = result.rate;
        }
        const fromUsdPrice = fromCoin ? fromCoin.current_price : 1 / usdToFrom;
        const toUsdPrice = toCoin ? toCoin.current_price : 1 / usdToTo;
        rate = fromUsdPrice / toUsdPrice;
      }
      if (requestId !== state.conversionRequest) return;
      if (!Number.isFinite(rate) || rate <= 0) throw new Error("A valid conversion rate is not available for this pair.");
      const value = amount * rate;
      const precision = to.type === "crypto" ? (Math.abs(value) < 0.0001 ? 10 : 8) : 2;
      resultInput.value = value < 1e21 ? value.toFixed(precision) : value.toString();
      resizeAmountInput(resultInput);
      const ratePrecision = rate < 0.0001 ? 10 : rate < 1 ? 6 : 4;
      text($("#conversionSummaryRate"), `1 ${from.code} = ${numberFormat(rate, ratePrecision)} ${to.code}`);
      $("#conversionSummary").hidden = false;
    } catch (errorValue) {
      if (requestId !== state.conversionRequest) return;
      setConverterError(errorValue instanceof Error ? errorValue.message : "The exchange-rate request failed.");
    } finally {
      if (requestId === state.conversionRequest) setConversionLoading(false);
    }
  }

  function assetMatches(asset, query) {
    const search = query.toLowerCase().trim();
    if (!search) return true;
    return `${asset.name} ${asset.code} ${asset.symbol || ""} ${asset.country || ""}`.toLowerCase().includes(search);
  }

  function allAssets() {
    return [...state.currencies, ...state.coins.map(coinAsset)];
  }

  function openPicker(side) {
    state.pickerSide = side;
    state.pickerFilter = state.assetFilter;
    $("#pickerSearch").value = "";
    $("#pickerBackdrop").hidden = false;
    updatePickerTabs();
    renderPicker();
    $("#pickerSearch").focus();
    document.body.classList.add("modal-open");
  }

  function closePicker() {
    $("#pickerBackdrop").hidden = true;
    document.body.classList.remove("modal-open");
  }

  function updatePickerTabs() {
    $$("[data-picker-filter]").forEach(button => button.classList.toggle("active", button.dataset.pickerFilter === state.pickerFilter));
  }

  function optionIcon(asset) {
    if (asset.type === "crypto" && asset.icon) return `<img src="${escapeAttribute(asset.icon)}" alt="" loading="lazy">`;
    if (asset.type === "crypto") return svgIcon("coin", "icon coin-fallback-icon");
    return flagMarkup(asset.code, asset.country);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function escapeAttribute(value) { return escapeHtml(value); }

  function renderPicker() {
    const list = $("#pickerList");
    if (!list) return;
    const query = $("#pickerSearch").value;
    const filter = state.pickerFilter;
    let assets = allAssets().filter(asset => (filter === "all" || asset.type === filter) && assetMatches(asset, query));
    if (filter !== "crypto") assets.sort((a, b) => a.name.localeCompare(b.name));
    list.replaceChildren();
    if (!assets.length) {
      const empty = document.createElement("div");
      empty.className = "picker-empty";
      empty.textContent = state.coinError || (state.coins.length ? "No matching assets found." : "No matching currencies. Crypto market list is still loading.");
      list.append(empty);
      return;
    }
    assets.forEach(asset => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "picker-option";
      const country = asset.type === "fiat" ? asset.country : "Cryptocurrency";
      option.innerHTML = `<span class="asset-icon">${optionIcon(asset)}</span><span class="asset-text"><strong>${escapeHtml(asset.code)} <span class="picker-asset-name">${escapeHtml(asset.name)}</span></strong><small>${escapeHtml(country)} · ${asset.type === "fiat" ? "Currency" : "Crypto"}</small></span>`;
      option.addEventListener("click", () => {
        state[state.pickerSide] = asset;
        state.assetFilter = state.pickerFilter;
        updateConverterLabels();
        clearConversionResult();
        closePicker();
      });
      list.append(option);
    });
  }

  function renderCryptoPreview() {
    const container = $("#cryptoPreview");
    if (!container) return;
    const coins = state.coins.slice(0, 5);
    if (!coins.length) return;
    container.replaceChildren();
    coins.forEach(coin => {
      const row = document.createElement("div");
      row.className = "preview-row";
      const change = coin.price_change_percentage_24h;
      row.innerHTML = `<span class="coin-identity">${coin.image ? `<img src="${escapeAttribute(coin.image)}" alt="" loading="lazy">` : `<span class="coin-logo coin-fallback">${svgIcon("coin")}</span>`}<span><strong>${escapeHtml(coin.name)}</strong><small>${escapeHtml(coin.symbol.toUpperCase())}</small></span></span><strong class="preview-price">${money(coin.current_price, "USD", coin.current_price < 1 ? 6 : 2)}</strong><span class="preview-change ${change >= 0 ? "positive" : "negative"}">${Number.isFinite(change) ? `${change >= 0 ? "+" : ""}${change.toFixed(2)}%` : "—"}</span>`;
      container.append(row);
    });
  }

  async function ensureFiatRates() {
    if (!state.currencies.length) await loadCurrencies();
    return loadUsdRates();
  }

  function filteredFiat() {
    const search = state.fiatSearch.toLowerCase().trim();
    let assets = state.currencies.filter(asset => assetMatches(asset, search));
    if (state.fiatSort === "code") assets.sort((a, b) => a.code.localeCompare(b.code));
    else if (state.fiatSort === "rate") assets.sort((a, b) => (b.rateAgainstUsd || 0) - (a.rateAgainstUsd || 0));
    else assets.sort((a, b) => a.name.localeCompare(b.name));
    return assets;
  }

  function renderPagination(target, current, total, onPage) {
    const container = $(target);
    container.replaceChildren();
    if (total <= 1) return;
    const prev = document.createElement("button");
    prev.type = "button";
    prev.innerHTML = svgIcon("previous");
    prev.setAttribute("aria-label", "Previous page");
    prev.disabled = current <= 1;
    prev.addEventListener("click", () => onPage(current - 1));
    container.append(prev);
    const start = Math.max(1, Math.min(current - 2, total - 4));
    const end = Math.min(total, start + 4);
    for (let page = start; page <= end; page++) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(page);
      button.classList.toggle("active", page === current);
      button.setAttribute("aria-current", page === current ? "page" : "false");
      button.addEventListener("click", () => onPage(page));
      container.append(button);
    }
    const next = document.createElement("button");
    next.type = "button";
    next.innerHTML = svgIcon("next");
    next.setAttribute("aria-label", "Next page");
    next.disabled = current >= total;
    next.addEventListener("click", () => onPage(current + 1));
    container.append(next);
  }

  async function renderFiatPage() {
    if (!state.currencies.length) return;
    const body = $("#fiatTable");
    if (!body) return;
    try {
      const payload = await ensureFiatRates();
      state.currencies.forEach(asset => {
        const againstUsd = asset.code === "USD" ? 1 : payload.rates[asset.code] ? 1 / payload.rates[asset.code] : null;
        asset.rateAgainstUsd = againstUsd;
        asset.rateDate = payload.time_last_update_utc;
      });
      const all = filteredFiat();
      const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
      state.fiatPage = Math.min(state.fiatPage, totalPages);
      const visible = all.slice((state.fiatPage - 1) * PAGE_SIZE, state.fiatPage * PAGE_SIZE);
      body.replaceChildren();
      if (!visible.length) {
        body.innerHTML = '<tr><td colspan="6" class="loading-cell">No currencies match your search.</td></tr>';
      } else visible.forEach(asset => {
        const row = document.createElement("tr");
        row.className = "fiat-row";
        row.tabIndex = 0;
        row.setAttribute("aria-label", `View ${asset.name} exchange rate details`);
        row.innerHTML = `<td><span class="currency-cell"><span class="currency-flag">${flagMarkup(asset.code, asset.country)}</span><span><strong>${escapeHtml(asset.name)}</strong><small>${escapeHtml(asset.country)}</small></span></span></td><td><span class="code-pill">${escapeHtml(asset.code)}</span></td><td>${escapeHtml(asset.symbol)}</td><td>${Number.isFinite(asset.rateAgainstUsd) ? numberFormat(asset.rateAgainstUsd, asset.rateAgainstUsd < 1 ? 6 : 4) : "—"}</td><td>${dateLabel(asset.rateDate, { month: "short", day: "numeric", year: "numeric" })}</td><td><span class="text-link">Details ${svgIcon("arrow")}</span></td>`;
        row.addEventListener("click", () => openCurrencyDetail("USD", asset.code));
        row.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") openCurrencyDetail("USD", asset.code); });
        body.append(row);
      });
      text($("#fiatCount"), `${all.length} currencies available · Provider update ${dateLabel(payload.time_last_update_utc, { month: "short", day: "numeric", year: "numeric" })}`);
      renderPagination("#fiatPagination", state.fiatPage, totalPages, page => { state.fiatPage = page; renderFiatPage(); });
    } catch (error) {
      body.innerHTML = `<tr><td colspan="6" class="loading-cell">${escapeHtml(error.message)}</td></tr>`;
      text($("#fiatCount"), "Exchange-rate data could not be loaded.");
    }
  }

  function cryptoSortList(coins) {
    const key = state.cryptoSort;
    const sorted = [...coins];
    if (key === "current_price_desc") sorted.sort((a, b) => b.current_price - a.current_price);
    else if (key === "current_price_asc") sorted.sort((a, b) => a.current_price - b.current_price);
    else if (key === "price_change_percentage_24h_desc") sorted.sort((a, b) => {
      const aChange = Number.isFinite(a.price_change_percentage_24h) ? a.price_change_percentage_24h : -Infinity;
      const bChange = Number.isFinite(b.price_change_percentage_24h) ? b.price_change_percentage_24h : -Infinity;
      return bChange - aChange;
    });
    else if (key === "price_change_percentage_24h_asc") sorted.sort((a, b) => {
      const aChange = Number.isFinite(a.price_change_percentage_24h) ? a.price_change_percentage_24h : Infinity;
      const bChange = Number.isFinite(b.price_change_percentage_24h) ? b.price_change_percentage_24h : Infinity;
      return aChange - bChange;
    });
    else sorted.sort((a, b) => (b.market_cap || 0) - (a.market_cap || 0));
    return sorted;
  }

  function compactMoney(value) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(value);
  }

  function renderCryptoPage() {
    const body = $("#cryptoTable");
    if (!body || !state.coins.length) return;
    const query = state.cryptoSearch.toLowerCase().trim();
    let coins = state.coins.filter(coin => `${coin.name} ${coin.symbol}`.toLowerCase().includes(query));
    coins = cryptoSortList(coins);
    const totalPages = Math.max(1, Math.ceil(coins.length / PAGE_SIZE));
    state.cryptoPage = Math.min(state.cryptoPage, totalPages);
    const visible = coins.slice((state.cryptoPage - 1) * PAGE_SIZE, state.cryptoPage * PAGE_SIZE);
    body.replaceChildren();
    if (!visible.length) body.innerHTML = '<tr><td colspan="6" class="loading-cell">No coins match your search.</td></tr>';
    visible.forEach(coin => {
      const change = coin.price_change_percentage_24h;
      const row = document.createElement("tr");
      row.className = "crypto-row";
      row.tabIndex = 0;
      row.setAttribute("aria-label", `View ${coin.name} market details`);
      row.innerHTML = `<td>${coin.market_cap_rank || "—"}</td><td><span class="crypto-name-cell">${coin.image ? `<img src="${escapeAttribute(coin.image)}" alt="" loading="lazy">` : `<span class="coin-logo coin-fallback">${svgIcon("coin")}</span>`}<span><strong>${escapeHtml(coin.name)}</strong><small>${escapeHtml(coin.symbol)}</small></span></span></td><td>${money(coin.current_price, "USD", coin.current_price < 0.01 ? 8 : coin.current_price < 1 ? 5 : 2)}</td><td class="${change >= 0 ? "positive" : "negative"}">${Number.isFinite(change) ? `${change >= 0 ? "+" : ""}${change.toFixed(2)}%` : "—"}</td><td>${compactMoney(coin.market_cap)}</td><td>${compactMoney(coin.total_volume)}</td>`;
      row.addEventListener("click", () => showCoinDetail(coin));
      row.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") showCoinDetail(coin); });
      body.append(row);
    });
    text($("#cryptoCount"), `${coins.length} assets in the currently loaded CoinGecko market list · Updated ${new Date(state.coins[0].last_updated).toLocaleString()}`);
    renderPagination("#cryptoPagination", state.cryptoPage, totalPages, page => {
      const neededProviderPage = Math.ceil(page * PAGE_SIZE / 100);
      if (neededProviderPage > Math.ceil(state.coins.length / 100)) {
        loadCoins(neededProviderPage).catch(error => text($("#cryptoCount"), error.message));
      }
      state.cryptoPage = page;
      renderCryptoPage();
    });
    if (!query && coins.length > 0 && coins.length % 100 === 0 && state.cryptoPage === totalPages) {
      const more = document.createElement("button");
      more.type = "button";
      more.textContent = "More coins";
      more.setAttribute("aria-label", "Load more coins from CoinGecko");
      more.addEventListener("click", async () => {
        more.disabled = true;
        more.textContent = "Loading…";
        const nextPage = Math.floor(state.coins.length / 100) + 1;
        try {
          await loadCoins(nextPage);
          state.cryptoPage = totalPages + 1;
          renderCryptoPage();
        } catch (error) {
          more.textContent = "Try again";
          more.disabled = false;
          text($("#cryptoCount"), error.message);
        }
      });
      $("#cryptoPagination").append(more);
    }
  }

  function formatCryptoPrice(value) {
    return money(value, "USD", value < 0.0001 ? 10 : value < 1 ? 7 : 2);
  }

  function showCoinDetail(coin) {
    const backdrop = $("#pickerBackdrop");
    const dialog = $(".asset-picker", backdrop);
    dialog.innerHTML = `<div class="picker-heading"><div><p class="section-kicker">CRYPTO MARKET DETAIL</p><h2 id="pickerTitle">${escapeHtml(coin.name)}</h2></div><button id="pickerClose" class="icon-close" type="button" aria-label="Close asset details">${svgIcon("close")}</button></div><div class="coin-detail-modal"><span class="coin-identity modal-coin">${coin.image ? `<img src="${escapeAttribute(coin.image)}" alt="">` : `<span class="coin-logo coin-fallback">${svgIcon("coin")}</span>`}<span><strong>${escapeHtml(coin.name)}</strong><small>${escapeHtml(coin.symbol.toUpperCase())} · Rank ${coin.market_cap_rank || "—"}</small></span></span><strong class="modal-coin-price">${escapeHtml(formatCryptoPrice(coin.current_price))}</strong><span class="modal-coin-change ${coin.price_change_percentage_24h >= 0 ? "positive" : "negative"}">${Number.isFinite(coin.price_change_percentage_24h) ? `${coin.price_change_percentage_24h >= 0 ? "+" : ""}${coin.price_change_percentage_24h.toFixed(2)}% in 24 hours` : "24-hour change unavailable"}</span><div class="coin-modal-stats"><div><span>Market capitalization</span><strong>${escapeHtml(compactMoney(coin.market_cap))}</strong></div><div><span>24-hour volume</span><strong>${escapeHtml(compactMoney(coin.total_volume))}</strong></div><div><span>Last updated</span><strong>${escapeHtml(new Date(coin.last_updated).toLocaleString())}</strong></div></div><button class="button button-primary modal-convert" id="modalConvert">Convert ${escapeHtml(coin.symbol.toUpperCase())} ${svgIcon("arrow")}</button></div>`;
    backdrop.hidden = false;
    document.body.classList.add("modal-open");
    $("#pickerClose").addEventListener("click", closePicker);
    $("#modalConvert").addEventListener("click", () => {
      state.from = coinAsset(coin);
      state.to = state.currencies.find(item => item.code === "USD") || state.to;
      state.conversionSide = "from";
      state.assetFilter = "all";
      updateConverterLabels();
      clearConversionResult();
      closePicker();
      if (location.hash !== "#home") location.hash = "home";
      else navigate("home");
      $("#converter").scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function populateCurrencySelects() {
    if (!state.currencies.length) return;
    ["historyBase", "historyTarget", "detailBase", "detailTarget"].forEach(id => {
      const select = $(`#${id}`);
      if (!select) return;
      const previous = select.value;
      const defaults = {
        historyBase: "USD",
        historyTarget: "EUR",
        detailBase: state.detailBase,
        detailTarget: state.detailTarget
      };
      select.replaceChildren();
      state.currencies.forEach(asset => {
        const option = document.createElement("option");
        option.value = asset.code;
        option.textContent = `${asset.code} — ${asset.name}`;
        select.append(option);
      });
      const preferred = state.currencies.some(asset => asset.code === previous) ? previous : defaults[id];
      if (state.currencies.some(asset => asset.code === preferred)) select.value = preferred;
    });
  }

  function addDays(date, days) {
    const result = new Date(date);
    result.setUTCDate(result.getUTCDate() + days);
    return result;
  }

  function isoDay(date) {
    return date.toISOString().slice(0, 10);
  }

  function chartDraw(container, points, base, target, axisIds = ["chartStart", "chartEnd"]) {
    if (!points.length) throw new Error("No historical observations are available for this pair and period.");
    const values = points.map(point => point.value).filter(Number.isFinite);
    if (!values.length) throw new Error("The provider returned no usable historical values for this period.");
    const width = 900;
    const height = 250;
    const left = 56;
    const right = 12;
    const top = 14;
    const bottom = 25;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const spread = max - min || Math.max(Math.abs(max) * .02, .000001);
    const pad = spread * .12;
    const low = min - pad;
    const high = max + pad;
    const fillId = `chartFill-${container.id || "rate-chart"}`;
    const x = index => left + (points.length <= 1 ? .5 : index / (points.length - 1)) * (width - left - right);
    const y = value => top + (1 - (value - low) / (high - low)) * (height - top - bottom);
    const coordinates = points.map((point, index) => ({ ...point, x: x(index), y: y(point.value) }));
    const path = coordinates.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(" ");
    const areaPath = `${path} L${coordinates[coordinates.length - 1].x},${height - bottom} L${coordinates[0].x},${height - bottom} Z`;
    const grid = Array.from({ length: 4 }, (_, index) => {
      const gridY = top + index * ((height - top - bottom) / 3);
      const gridValue = high - index * ((high - low) / 3);
      return `<line x1="${left}" y1="${gridY}" x2="${width - right}" y2="${gridY}" stroke="#edf1f6" stroke-width="1"/><text x="0" y="${gridY + 3}" fill="#8290a4" font-size="10">${escapeHtml(numberFormat(gridValue, 5))}</text>`;
    }).join("");
    container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeAttribute(base)} to ${escapeAttribute(target)} historical exchange rate line chart" preserveAspectRatio="none"><defs><linearGradient id="${escapeAttribute(fillId)}" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#1257d8" stop-opacity=".16"/><stop offset="100%" stop-color="#1257d8" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${areaPath}" fill="url(#${escapeAttribute(fillId)})"/><path d="${path}" fill="none" stroke="#1257d8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${coordinates.map(point => `<circle cx="${point.x}" cy="${point.y}" r="2" fill="#1257d8" data-date="${escapeAttribute(point.date)}" data-value="${point.value}"/>`).join("")}<line class="hover-line" x1="${left}" x2="${left}" y1="${top}" y2="${height - bottom}" stroke="#9eb9e9" stroke-dasharray="3 4" visibility="hidden"/><circle class="hover-dot" cx="0" cy="0" r="5" fill="#fff" stroke="#1257d8" stroke-width="2" visibility="hidden"/></svg><div class="chart-tooltip" hidden></div>`;
    const svg = $("svg", container);
    const tooltip = $(".chart-tooltip", container);
    const hoverLine = $(".hover-line", svg);
    const dot = $(".hover-dot", svg);
    svg.addEventListener("pointermove", event => {
      const rect = svg.getBoundingClientRect();
      const localX = (event.clientX - rect.left) / rect.width * width;
      const nearest = coordinates.reduce((best, point) => Math.abs(point.x - localX) < Math.abs(best.x - localX) ? point : best, coordinates[0]);
      hoverLine.setAttribute("x1", nearest.x);
      hoverLine.setAttribute("x2", nearest.x);
      hoverLine.setAttribute("visibility", "visible");
      dot.setAttribute("cx", nearest.x);
      dot.setAttribute("cy", nearest.y);
      dot.setAttribute("visibility", "visible");
      tooltip.hidden = false;
      tooltip.innerHTML = `<strong>${escapeHtml(numberFormat(nearest.value, 7))} ${escapeHtml(target)}</strong><span>${escapeHtml(dateLabel(nearest.date))}</span>`;
      const xPercent = nearest.x / width * rect.width;
      const yPercent = nearest.y / height * rect.height;
      tooltip.style.left = `${xPercent}px`;
      tooltip.style.top = `${yPercent}px`;
    });
    svg.addEventListener("pointerleave", () => {
      tooltip.hidden = true;
      hoverLine.setAttribute("visibility", "hidden");
      dot.setAttribute("visibility", "hidden");
    });
    text($(`#${axisIds[0]}`), dateLabel(points[0].date));
    text($(`#${axisIds[1]}`), dateLabel(points[points.length - 1].date));
    return { min, max, average: values.reduce((sum, value) => sum + value, 0) / values.length, first: points[0].value, last: points[points.length - 1].value };
  }

  function normalizeHistory(payload, target) {
    const entries = Object.entries(payload.rates).sort(([a], [b]) => a.localeCompare(b));
    return entries.map(([date, rates]) => ({ date, value: rates[target] })).filter(point => Number.isFinite(point.value));
  }

  async function updateHistory() {
    if (!state.currencies.length) {
      $("#historyChart").innerHTML = '<div class="chart-placeholder"><span class="mini-spinner"></span> Loading currency options…</div>';
      return;
    }
    const base = $("#historyBase").value;
    const target = $("#historyTarget").value;
    const period = $("#historyPeriod").value;
    const requestId = ++state.historyRequest;
    text($("#historyPairLabel"), `${base} / ${target}`);
    $("#historyChart").innerHTML = '<div class="chart-placeholder"><span class="mini-spinner"></span> Loading historical rates…</div>';
    try {
      const end = new Date();
      let start;
      if (period === "custom") {
        const startValue = $("#historyStart").value;
        const endValue = $("#historyEnd").value;
        if (!startValue || !endValue) throw new Error("Choose both a start and end date for your custom range.");
        start = new Date(`${startValue}T00:00:00Z`);
        const customEnd = new Date(`${endValue}T00:00:00Z`);
        if (Number.isNaN(start.getTime()) || Number.isNaN(customEnd.getTime()) || start > customEnd || customEnd > end) {
          throw new Error("Enter a valid date range. The end date must be today or earlier.");
        }
        if (Math.ceil((customEnd - start) / 86400000) > 1825) throw new Error("The selected custom range exceeds this provider's five-year history window.");
      } else {
        start = addDays(end, -Number(period));
      }
      const endString = period === "custom" ? $("#historyEnd").value : isoDay(end);
      if (base === target) {
        const points = [{ date: isoDay(start), value: 1 }, { date: endString, value: 1 }];
        const stats = chartDraw($("#historyChart"), points, base, target);
        updateHistoryStats(stats);
        return;
      }
      const payload = await getFxSeries(base, [target], isoDay(start), endString);
      if (requestId !== state.historyRequest) return;
      const points = normalizeHistory(payload, target);
      const stats = chartDraw($("#historyChart"), points, base, target);
      updateHistoryStats(stats);
    } catch (error) {
      if (requestId !== state.historyRequest) return;
      $("#historyChart").innerHTML = `<div class="chart-placeholder">${escapeHtml(error.message)}</div>`;
      text($("#historyLatest"), "Unavailable");
      text($("#historyChange"), "Try a different pair or period.");
      ["historyHigh", "historyLow", "historyAverage", "historyOpen"].forEach(id => text($(`#${id}`), "—"));
    }
  }

  function updateHistoryStats(stats) {
    text($("#historyLatest"), `${numberFormat(stats.last, 6)} ${$("#historyTarget").value}`);
    const change = stats.first ? ((stats.last - stats.first) / stats.first) * 100 : 0;
    const sign = change >= 0 ? "+" : "";
    text($("#historyChange"), `${sign}${change.toFixed(2)}% over this period`);
    $("#historyChange").className = change >= 0 ? "positive" : "negative";
    text($("#historyHigh"), numberFormat(stats.max, 6));
    text($("#historyLow"), numberFormat(stats.min, 6));
    text($("#historyAverage"), numberFormat(stats.average, 6));
    text($("#historyOpen"), numberFormat(stats.first, 6));
  }

  async function updateDetail() {
    const requestId = ++state.detailRequest;
    const base = $("#detailBase").value;
    const target = $("#detailTarget").value;
    state.detailBase = base;
    state.detailTarget = target;
    text($("#detailTitle"), `${base} / ${target}`);
    const baseAsset = state.currencies.find(asset => asset.code === base);
    const targetAsset = state.currencies.find(asset => asset.code === target);
    text($("#detailSubtitle"), `${baseAsset?.name || base} to ${targetAsset?.name || target}`);
    text($("#detailFromCode"), base);
    $("#detailChart").innerHTML = '<div class="chart-placeholder"><span class="mini-spinner"></span> Loading historical rates…</div>';
    ["detailDailyChange", "detailPeriodRate", "detailYearChange", "detailChartRate"].forEach(id => text($(`#${id}`), "—"));
    const results = await Promise.allSettled([
      getFiatRate(base, target),
      getFxSeries(base, [target], isoDay(addDays(new Date(), -365)), isoDay(new Date()))
    ]);
    if (requestId !== state.detailRequest) return;
    const currentResult = results[0];
    const historyResult = results[1];
    if (currentResult.status === "fulfilled") {
      const current = currentResult.value;
      text($("#detailRate"), `${numberFormat(current.rate, current.rate < 1 ? 6 : 4)} ${target}`);
      const examples = $("#detailExamples");
      examples.replaceChildren();
      [1, 100, 1000].forEach(amount => {
        const cell = document.createElement("div");
        cell.className = "example-cell";
        cell.innerHTML = `<span>${numberFormat(amount)} ${escapeHtml(base)}</span><strong>${escapeHtml(numberFormat(amount * current.rate, 4))} ${escapeHtml(target)}</strong>`;
        examples.append(cell);
      });
    } else {
      text($("#detailRate"), "Unavailable");
      $("#detailChart").innerHTML = `<div class="chart-placeholder">${escapeHtml(currentResult.reason instanceof Error ? currentResult.reason.message : "The current exchange rate is unavailable.")}</div>`;
    }
    if (historyResult.status === "fulfilled") {
      const series = historyResult.value;
      const yearPoints = normalizeHistory(series, target);
      const monthStart = isoDay(addDays(new Date(), -30));
      const monthPoints = yearPoints.filter(point => point.date >= monthStart);
      const points = monthPoints.length ? monthPoints : yearPoints;
      const stats = chartDraw($("#detailChart"), points, base, target, ["detailChartStart", "detailChartEnd"]);
      const percent = first => first && stats.last ? ((stats.last - first) / first) * 100 : null;
      const dayChange = yearPoints.length > 1 ? percent(yearPoints[yearPoints.length - 2].value) : null;
      const monthChange = percent(points[0]?.value);
      const yearChange = percent(yearPoints[0]?.value);
      const setMovement = (id, value) => {
        const element = $(`#${id}`);
        text(element, value === null ? "Unavailable" : `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`);
        element.className = value === null ? "" : value >= 0 ? "positive" : "negative";
      };
      setMovement("detailDailyChange", dayChange);
      setMovement("detailPeriodRate", monthChange);
      setMovement("detailYearChange", yearChange);
      text($("#detailChartRate"), `${numberFormat(stats.last, 6)} ${target}`);
    } else {
      const error = historyResult.reason;
      $("#detailChart").innerHTML = `<div class="chart-placeholder">${escapeHtml(error instanceof Error ? error.message : "Historical data is unavailable for this pair.")}</div>`;
      ["detailDailyChange", "detailPeriodRate", "detailYearChange", "detailChartRate"].forEach(id => text($(`#${id}`), "—"));
    }
  }

  function timestampLabel(value, timeZone = "UTC") {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "Timestamp unavailable";
    const formatted = new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone
    }).format(date);
    return timeZone === "UTC" ? `${formatted} UTC` : formatted;
  }

  function savePersistentData(key, data, savedAt) {
    try {
      localStorage.setItem(`currenxchange:${key}`, JSON.stringify({ data, savedAt: savedAt.toISOString() }));
    } catch (error) {
      console.warn(`Could not cache ${key} data for offline use.`, error);
    }
  }

  function readPersistentData(key, maxAge) {
    try {
      const raw = localStorage.getItem(`currenxchange:${key}`);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      const savedAt = new Date(saved.savedAt);
      if (!Array.isArray(saved.data) || Number.isNaN(savedAt.getTime()) || Date.now() - savedAt.getTime() > maxAge) {
        console.warn(`Ignoring invalid or expired cached ${key} data.`);
        return null;
      }
      return { data: saved.data, savedAt };
    } catch (error) {
      console.warn(`Could not read cached ${key} data.`, error);
      return null;
    }
  }

  function safeExternalUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function renderCurrencyDirectory() {
    const body = $("#directoryRows");
    if (!body || !state.currencies.length) return;
    const query = $("#directorySearch").value.trim().toLowerCase();
    const currencies = state.currencies.filter(asset =>
      `${asset.code} ${asset.name} ${asset.symbol} ${asset.country}`.toLowerCase().includes(query)
    );
    body.replaceChildren();
    if (!currencies.length) {
      const empty = document.createElement("li");
      empty.className = "directory-empty";
      empty.textContent = "No currencies match your search.";
      body.append(empty);
    } else {
      currencies.forEach(asset => {
        const item = document.createElement("li");
        item.className = "directory-item";
        item.innerHTML = `<span class="directory-item-flag">${flagMarkup(asset.code, asset.country)}</span><span class="directory-item-name"><strong>${escapeHtml(asset.name)}</strong><small>${escapeHtml(asset.code)} · ${escapeHtml(asset.symbol)}</small></span><span class="directory-item-country">${escapeHtml(asset.country)}</span>`;
        body.append(item);
      });
    }
    const providerDate = state.fxPayload?.time_last_update_utc;
    text($("#directoryCount"), `${currencies.length} of ${state.currencies.length} covered currencies${providerDate ? ` · Rates updated ${timestampLabel(providerDate)}` : ""}`);
    text($("#directorySummaryCount"), `${state.currencies.length} currencies`);
  }

  function populateGlobalBase() {
    const select = $("#globalBase");
    if (!select || !state.currencies.length) return;
    const previous = select.value || "USD";
    select.replaceChildren();
    state.currencies.forEach(asset => {
      const option = document.createElement("option");
      option.value = asset.code;
      option.textContent = `${asset.code} — ${asset.name}`;
      select.append(option);
    });
    select.value = state.currencies.some(asset => asset.code === previous) ? previous : "USD";
  }

  function renderGlobalRates() {
    const body = $("#globalRatesRows");
    const payload = state.fxPayload;
    if (!body || !payload || !state.currencies.length) return;
    const base = $("#globalBase").value || "USD";
    const basePerUsd = base === "USD" ? 1 : payload.rates[base];
    if (!Number.isFinite(basePerUsd) || basePerUsd <= 0) {
      body.innerHTML = `<li class="feed-message error">${escapeHtml(`No current reference rate is available for ${base}.`)}</li>`;
      return;
    }
    text($("#globalBaseHeading"), base);
    const assetByCode = new Map(state.currencies.map(asset => [asset.code, asset]));
    const rows = GLOBAL_RATE_CODES
      .filter(code => code !== base && assetByCode.has(code) && Number.isFinite(payload.rates[code]))
      .map(code => {
        const asset = assetByCode.get(code);
        const rate = payload.rates[code] / basePerUsd;
        const precision = rate >= 100 ? 2 : rate >= 1 ? 4 : 6;
        return `<li class="global-rate-item"><span class="global-rate-identity"><span class="currency-flag">${flagMarkup(code, asset.country)}</span><span class="global-rate-name"><strong>${escapeHtml(asset.name)}</strong><small>${escapeHtml(code)} · ${escapeHtml(asset.country)}</small></span></span><strong class="global-rate-value">${numberFormat(rate, precision)} ${escapeHtml(code)}</strong></li>`;
      });
    body.innerHTML = rows.length ? rows.join("") : '<li class="feed-message">No cross-rates are available for this selection.</li>';
    text($("#globalRatesUpdated"), `Provider snapshot: ${timestampLabel(payload.time_last_update_utc)}`);
  }

  function populateChartCurrencies() {
    const supported = CHART_CURRENCIES.filter(code => state.historicalCodes.includes(code));
    if (!supported.includes("USD") || !supported.includes("EUR")) {
      throw new Error("The historical provider does not currently support the default USD/EUR chart pair.");
    }
    for (const [id, preferred] of [["chartBase", "USD"], ["chartTarget", "EUR"]]) {
      const select = $(`#${id}`);
      const previous = select.value || preferred;
      select.replaceChildren();
      supported.forEach(code => {
        const asset = state.currencies.find(item => item.code === code);
        const option = document.createElement("option");
        option.value = code;
        option.textContent = `${code} — ${asset?.name || code}`;
        select.append(option);
      });
      select.value = supported.includes(previous) ? previous : supported.includes(preferred) ? preferred : supported[0];
    }
  }

  async function updateRateChart() {
    const requestId = ++state.chartRequest;
    const chart = $("#rateChart");
    const base = $("#chartBase").value;
    const target = $("#chartTarget").value;
    if (!base || !target) return;
    if (base === target) {
      chart.innerHTML = '<div class="chart-placeholder">Select two different currencies to compare their history.</div>';
      text($("#chartLatestRate"), "—");
      text($("#chartChange"), "A currency compared with itself has no useful movement series.");
      text($("#chartUpdate"), "No chart generated");
      return;
    }
    chart.innerHTML = '<div class="chart-placeholder"><span class="mini-spinner"></span> Loading daily reference observations…</div>';
    text($("#chartUpdate"), "Requesting historical observations…");
    try {
      const end = new Date();
      const start = addDays(end, -state.chartDays);
      const payload = await getFxSeries(base, [target], isoDay(start), isoDay(end), 0);
      if (requestId !== state.chartRequest) return;
      const points = normalizeHistory(payload, target);
      if (!points.length) throw new Error("No published observations were returned for this pair and period.");
      const stats = chartDraw(chart, points, base, target);
      const latest = points[points.length - 1];
      const ratePrecision = latest.value < 0.0001 ? 10 : latest.value < 1 ? 6 : 4;
      const change = stats.first ? ((stats.last - stats.first) / stats.first) * 100 : 0;
      text($("#chartLatestRate"), `1 ${base} = ${numberFormat(latest.value, ratePrecision)} ${target}`);
      text($("#chartChange"), `Period movement: ${change >= 0 ? "+" : ""}${change.toFixed(2)}% · latest observation ${dateLabel(latest.date)}`);
      $("#chartChange").className = change >= 0 ? "positive" : "negative";
      text($("#chartHigh"), numberFormat(stats.max, ratePrecision));
      text($("#chartLow"), numberFormat(stats.min, ratePrecision));
      text($("#chartCount"), String(points.length));
      text($("#chartPeriodChange"), `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`);
      $("#chartPeriodChange").className = change >= 0 ? "positive" : "negative";
      text($("#chartUpdate"), `Latest observation: ${dateLabel(latest.date)} · retrieved ${timestampLabel(new Date())}`);
    } catch (error) {
      if (requestId !== state.chartRequest) return;
      chart.innerHTML = `<div class="chart-placeholder">${escapeHtml(error instanceof Error ? error.message : "Historical rates could not be loaded.")}</div>`;
      text($("#chartLatestRate"), "Unavailable");
      text($("#chartChange"), "The source did not return a usable historical series.");
      text($("#chartUpdate"), `Request checked ${timestampLabel(new Date())}`);
      text($("#chartHigh"), "—");
      text($("#chartLow"), "—");
      text($("#chartCount"), "—");
      text($("#chartPeriodChange"), "—");
    }
  }

  async function loadNewsFeed(feed) {
    const xmlText = await getText(feed.url, 0);
    const xml = new DOMParser().parseFromString(xmlText, "application/xml");
    if (xml.querySelector("parsererror")) throw new Error("The RSS response is not valid XML.");
    const relevance = /\b(exchange|forex|currency|monetary|interest rate|inflation|euro|sterling|pound|dollar|yen|financial stability|economic policy|price stability|digital euro|central bank)\b/i;
    const items = Array.from(xml.querySelectorAll("item")).map(item => {
      const title = item.querySelector("title")?.textContent.trim() || "";
      const url = safeExternalUrl(item.querySelector("link")?.textContent.trim());
      const description = item.querySelector("description")?.textContent.trim() || "";
      const parsedDescription = description
        ? new DOMParser().parseFromString(description, "text/html").body.textContent.trim()
        : "";
      const date = new Date(item.querySelector("pubDate")?.textContent.trim() || "");
      const category = item.querySelector("category")?.textContent.trim() || "";
      if (!title || !url || Number.isNaN(date.getTime())) return null;
      if (feed.filter && !relevance.test(`${title} ${parsedDescription} ${category}`)) return null;
      return { title, url, description: parsedDescription, category, date, source: feed.name };
    }).filter(item => item && item.date.getTime() >= Date.now() - 30 * 86400000);
    return { source: feed.name, checkedAt: new Date(), items };
  }

  async function loadCurrencyNews() {
    const feeds = await Promise.all(NEWS_FEEDS.map(async feed => {
      try {
        return await loadNewsFeed(feed);
      } catch (error) {
        return { source: feed.name, checkedAt: new Date(), items: [], error };
      }
    }));
    const available = feeds.filter(feed => !feed.error);
    if (!available.length) {
      const errors = feeds.map(feed => `${feed.source}: ${feed.error instanceof Error ? feed.error.message : "unavailable"}`);
      throw new Error(`All central-bank news feeds are unavailable (${errors.join("; ")}).`);
    }
    const articles = available.flatMap(feed => feed.items)
      .sort((a, b) => b.date - a.date)
      .slice(0, 10);
    const list = $("#newsList");
    if (!articles.length) {
      list.innerHTML = '<p class="feed-message">No currency-relevant releases were found in the connected feeds from the past 30 days.</p>';
    } else {
      list.innerHTML = articles.map(article => {
        const distinctSummary = article.description && article.description.toLowerCase() !== article.title.toLowerCase();
        const summary = distinctSummary
          ? `<p class="news-item-summary">${escapeHtml(article.description.length > 220 ? `${article.description.slice(0, 217)}…` : article.description)}</p>`
          : "";
        const detail = article.category ? `${article.source} · ${article.category}` : article.source;
        return `<article class="news-item"><a href="${escapeAttribute(article.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(article.title)}</a>${summary}<div class="news-item-meta"><span>${escapeHtml(detail)}</span><span>Published ${timestampLabel(article.date)}</span></div></article>`;
      }).join("");
    }
    const feedStatus = feeds.map(feed => `${feed.source}: ${timestampLabel(feed.checkedAt)}`).join(" · ");
    const failed = feeds.filter(feed => feed.error).map(feed => feed.source);
    text($("#newsUpdated"), `Feeds checked · ${feedStatus}${failed.length ? ` · Unavailable: ${failed.join(", ")}` : ""}`);
  }

  function calendarDateTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Time unavailable";
    return new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(date);
  }

  async function loadEconomicCalendar() {
    let payload;
    let checkedAt;
    let usingSavedData = false;
    let liveError = null;
    try {
      payload = await getJson(CALENDAR_API, 15 * 60 * 1000);
      checkedAt = new Date(cache.get(CALENDAR_API)?.time || Date.now());
      savePersistentData("economic-calendar", payload, checkedAt);
    } catch (error) {
      liveError = error;
      const saved = readPersistentData("economic-calendar", 24 * 60 * 60 * 1000);
      if (!saved) throw error;
      payload = saved.data;
      checkedAt = saved.savedAt;
      usingSavedData = true;
    }
    if (!Array.isArray(payload)) throw new Error("The economic calendar feed returned an unexpected event list.");
    const now = Date.now();
    const events = payload.map(event => {
      if (!event || typeof event !== "object" || typeof event.title !== "string") return null;
      const date = new Date(event.date);
      if (Number.isNaN(date.getTime())) return null;
      return { ...event, parsedDate: date };
    }).filter(event => event && event.parsedDate.getTime() >= now && event.parsedDate.getTime() <= now + 7 * 86400000)
      .sort((a, b) => a.parsedDate - b.parsedDate)
      .slice(0, 12);
    const list = $("#calendarList");
    if (!events.length) {
      list.innerHTML = '<p class="feed-message">The feed has no remaining scheduled events in the next seven days. Check the source calendar for the latest schedule.</p>';
    } else {
      list.innerHTML = events.map(event => {
        const impact = ["High", "Medium", "Low"].includes(event.impact) ? event.impact : "Unrated";
        const impactClass = impact === "Unrated" ? "low" : impact.toLowerCase();
        const region = event.country === "All" ? "Global" : countryFor(event.country);
        const displayValue = value => value === null || value === undefined || value === "" ? "—" : String(value);
        const actual = displayValue(event.actual);
        const forecast = displayValue(event.forecast);
        const previous = displayValue(event.previous);
        return `<article class="calendar-event"><div class="calendar-event-time"><strong>${escapeHtml(calendarDateTime(event.date))}</strong><span>${escapeHtml(event.country || "—")}</span></div><div class="calendar-event-name"><strong>${escapeHtml(event.title)}</strong><small>${escapeHtml(region)} <span class="impact-badge impact-${impactClass}">${escapeHtml(impact)} impact</span></small></div><div class="calendar-event-data"><span>Actual<strong>${escapeHtml(actual)}</strong></span><span>Forecast<strong>${escapeHtml(forecast)}</strong></span><span>Previous<strong>${escapeHtml(previous)}</strong></span></div></article>`;
      }).join("");
    }
    text($("#calendarUpdated"), usingSavedData
      ? `Live feed unavailable (${liveError instanceof Error ? liveError.message : "request failed"}); showing saved data from ${timestampLabel(checkedAt)} (cached and may be stale).`
      : `Feed retrieved ${timestampLabel(checkedAt)}`);
  }

  function showFeedError(listSelector, updatedSelector, error, sourceName) {
    const message = error instanceof Error ? error.message : "The data feed could not be loaded.";
    const punctuation = /[.!?]$/.test(message) ? "" : ".";
    $(listSelector).innerHTML = `<p class="feed-message error">${escapeHtml(message)}${punctuation} Use the linked ${escapeHtml(sourceName)} source to check its current status.</p>`;
    text($(updatedSelector), `Feed unavailable · checked ${timestampLabel(new Date())}`);
  }

  function showCurrencyDataError(error) {
    const message = error instanceof Error ? error.message : "The currency reference feed could not be loaded.";
    $("#globalRatesRows").innerHTML = `<li class="feed-message error">${escapeHtml(message)}</li>`;
    $("#directoryRows").innerHTML = `<li class="directory-empty">${escapeHtml(message)}</li>`;
    text($("#globalRatesUpdated"), "Rate snapshot unavailable");
    text($("#directoryCount"), "Currency coverage unavailable");
    text($("#directorySummaryCount"), "Unavailable");
  }

  function initializeMarketInsights() {
    $("#directorySearch").addEventListener("input", () => {
      $("#directoryDisclosure").open = true;
      renderCurrencyDirectory();
    });
    $("#globalBase").addEventListener("change", renderGlobalRates);
    $("#chartBase").addEventListener("change", updateRateChart);
    $("#chartTarget").addEventListener("change", updateRateChart);
    $$(".period-button").forEach(button => button.addEventListener("click", () => {
      state.chartDays = Number(button.dataset.chartDays);
      $$(".period-button").forEach(period => {
        const active = period === button;
        period.classList.toggle("active", active);
        period.setAttribute("aria-pressed", String(active));
      });
      updateRateChart();
    }));
    loadCurrencyNews().catch(error => showFeedError("#newsList", "#newsUpdated", error, "central-bank news feeds"));
    loadEconomicCalendar().catch(error => showFeedError("#calendarList", "#calendarUpdated", error, "calendar"));
    loadHistoricalCodes().then(() => {
      populateChartCurrencies();
      return updateRateChart();
    }).catch(error => {
      $("#rateChart").innerHTML = `<div class="chart-placeholder">${escapeHtml(error instanceof Error ? error.message : "Historical rates could not be loaded.")}</div>`;
      text($("#chartUpdate"), `Historical source checked ${timestampLabel(new Date())}`);
    });
  }

  function navigate(page) {
    if (page === "home") $("#converter").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function init() {
    resizeAmountInput();
    resizeAmountInput($("#convertedInput"));
    $("#fromSelect").addEventListener("click", () => openPicker("from"));
    $("#toSelect").addEventListener("click", () => openPicker("to"));
    $("#swapButton").addEventListener("click", () => {
      const fromAmount = $("#amountInput").value;
      const toAmount = $("#convertedInput").value;
      [state.from, state.to] = [state.to, state.from];
      $("#amountInput").value = toAmount;
      $("#convertedInput").value = fromAmount;
      state.conversionSide = "from";
      resizeAmountInput();
      resizeAmountInput($("#convertedInput"));
      updateConverterLabels();
      clearConversionResult();
    });
    $("#convertButton").addEventListener("click", () => {
      if (state.conversionTimer !== null) clearTimeout(state.conversionTimer);
      state.conversionTimer = null;
      convert();
    });
    $("#amountInput").addEventListener("input", () => {
      state.conversionSide = "from";
      resizeAmountInput();
      clearConversionResult();
    });
    $("#convertedInput").addEventListener("input", () => {
      state.conversionSide = "to";
      resizeAmountInput($("#convertedInput"));
      clearConversionResult();
    });
    $$(".asset-tab").forEach(button => button.addEventListener("click", () => {
      state.assetFilter = button.dataset.asset;
      state.pickerFilter = state.assetFilter;
      $$(".asset-tab").forEach(tab => tab.classList.toggle("active", tab === button));
    }));
    $$("[data-picker-filter]").forEach(button => button.addEventListener("click", () => {
      state.pickerFilter = button.dataset.pickerFilter;
      updatePickerTabs();
      renderPicker();
    }));
    $("#pickerSearch").addEventListener("input", renderPicker);
    $("#pickerClose").addEventListener("click", closePicker);
    $("#pickerBackdrop").addEventListener("click", event => { if (event.target === $("#pickerBackdrop")) closePicker(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("#pickerBackdrop").hidden) closePicker(); });
    initializeMarketInsights();
    loadCurrencies().then(() => {
      scheduleConversion();
      if (state.historicalCodes.length) populateChartCurrencies();
      populateGlobalBase();
      renderGlobalRates();
      renderCurrencyDirectory();
    }).catch(error => {
      setConverterError(error.message);
      showCurrencyDataError(error);
    });
    loadCoins().catch(error => {
      state.coinError = error.message;
      renderPicker();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();