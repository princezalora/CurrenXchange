"use strict";

(() => {
  const FRANKFURTER = "https://api.frankfurter.dev/v1";
  const FX_PROVIDER = "https://open.er-api.com/v6/latest/USD";
  const COINGECKO = "https://api.coingecko.com/api/v3";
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
  const majorPairs = [
    ["EUR", "USD"], ["GBP", "USD"], ["USD", "JPY"], ["USD", "CHF"], ["AUD", "USD"],
    ["USD", "CAD"], ["USD", "NGN"], ["EUR", "GBP"], ["USD", "CNY"], ["USD", "ZAR"]
  ];
  const state = {
    currencies: [],
    fxPayload: null,
    historicalCodes: [],
    coins: [],
    from: null,
    to: null,
    pickerSide: "from",
    pickerFilter: "all",
    assetFilter: "all",
    currentPage: "home",
    fiatPage: 1,
    cryptoPage: 1,
    fiatSearch: "",
    cryptoSearch: "",
    fiatSort: "name",
    cryptoSort: "market_cap_desc",
    conversionRequest: 0,
    historyRequest: 0,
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
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`Data provider returned ${response.status}. Please try again shortly.`);
    const data = await response.json();
    if (!data || typeof data !== "object") throw new Error("The data provider returned an unexpected response.");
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
      const parts = new Intl.NumberFormat("en", { style: "currency", currency: code, maximumFractionDigits: 0 }).formatToParts(0);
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
    populateCurrencySelects();
    return state.currencies;
  }

  async function loadCoins(page = 1) {
    const url = `${COINGECKO}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=${page}&sparkline=false&price_change_percentage=24h`;
    const payload = await getJson(url, COIN_TTL);
    if (!Array.isArray(payload)) throw new Error("The crypto provider returned an invalid market list.");
    if (page === 1) state.coins = payload.filter(coin => coin && typeof coin.id === "string" && typeof coin.symbol === "string" && Number.isFinite(coin.current_price));
    else state.coins = state.coins.concat(payload.filter(coin => coin && typeof coin.id === "string" && typeof coin.symbol === "string" && Number.isFinite(coin.current_price)));
    renderCryptoPage();
    renderCryptoPreview();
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

  async function getFxSeries(base, targets, start, end) {
    const supported = await loadHistoricalCodes();
    const missing = [base, ...targets].filter(code => !supported.includes(code));
    if (missing.length) {
      throw new Error(`Historical data for ${missing.join(", ")} is not supported by Frankfurter. Current reference rates may still be available from the exchange-rate provider.`);
    }
    const uniqueTargets = Array.from(new Set(targets.filter(code => code !== base)));
    const params = new URLSearchParams({ base });
    if (uniqueTargets.length) params.set("symbols", uniqueTargets.join(","));
    const payload = await getJson(`${FRANKFURTER}/${encodeURIComponent(start)}..${encodeURIComponent(end)}?${params}`);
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
    text($("#amountPrefix"), state.from?.type === "fiat" ? state.from.symbol : "CRYPTO");
  }

  function setConverterError(message) {
    const error = $("#converterError");
    error.hidden = !message;
    text(error, message || "");
  }

  function clearConversionResult() {
    state.conversionRequest++;
    setConverterError("");
    $("#resultValue").classList.remove("result-loading");
    text($("#resultLabel"), "Your conversion");
    text($("#resultValue"), "Ready when you are");
    text($("#rateLine"), "Choose your amount and assets, then get the exchange rate.");
    text($("#updatedAt"), "Rates update when you convert");
    text($("#rateSource"), "Fiat: ExchangeRate-API · Crypto: CoinGecko");
  }

  async function convert() {
    if (!state.from || !state.to) return;
    const requestId = ++state.conversionRequest;
    const amount = Number($("#amountInput").value);
    const error = $("#converterError");
    setConverterError("");
    text($("#resultLabel"), `${Number.isFinite(amount) ? numberFormat(amount, 8) : "—"} ${state.from.code} converts to`);
    text($("#resultValue"), "Loading…");
    $("#resultValue").classList.add("result-loading");
    text($("#rateLine"), "Getting the latest available rate…");
    $("#updatedAt").innerHTML = `${svgIcon("clock")} Fetching latest available rate`;
    try {
      if (!Number.isFinite(amount) || amount < 0) throw new Error("Enter a valid amount greater than or equal to zero.");
      const from = state.from;
      const to = state.to;
      let rate;
      let date;
      let source;
      if (from.type === "fiat" && to.type === "fiat" && from.code === to.code) {
        rate = 1;
        date = "No provider request needed";
        source = "Identity conversion";
      } else if (from.type === "fiat" && to.type === "fiat") {
        const result = await getFiatRate(from.code, to.code);
        rate = result.rate;
        date = result.date;
        source = "ExchangeRate-API · open access";
      } else {
        if (!state.coins.length) await loadCoins();
        const fromCoin = from.type === "crypto" ? (from.coin || state.coins.find(coin => coin.id === from.id)) : null;
        const toCoin = to.type === "crypto" ? (to.coin || state.coins.find(coin => coin.id === to.id)) : null;
        if ((from.type === "crypto" && !fromCoin) || (to.type === "crypto" && !toCoin)) {
          throw new Error("This asset is not in the provider's currently loaded market list. Try searching a different asset.");
        }
        let usdToFrom = 1;
        let usdToTo = 1;
        let fiatDate = "";
        if (from.type === "fiat" && from.code !== "USD") {
          const result = await getFiatRate("USD", from.code);
          usdToFrom = result.rate;
          fiatDate = result.date;
        }
        if (to.type === "fiat" && to.code !== "USD") {
          const result = await getFiatRate("USD", to.code);
          usdToTo = result.rate;
          fiatDate = result.date;
        }
        const fromUsdPrice = fromCoin ? fromCoin.current_price : 1 / usdToFrom;
        const toUsdPrice = toCoin ? toCoin.current_price : 1 / usdToTo;
        rate = fromUsdPrice / toUsdPrice;
        date = [fromCoin?.last_updated, toCoin?.last_updated].filter(Boolean).map(value => new Date(value).toLocaleString()).join(" · ") || fiatDate;
        if (from.type === "fiat" || to.type === "fiat") date = `${fiatDate || "Latest available"}${fromCoin?.last_updated ? ` · CoinGecko ${new Date(fromCoin.last_updated).toLocaleString()}` : ""}${toCoin?.last_updated ? ` · CoinGecko ${new Date(toCoin.last_updated).toLocaleString()}` : ""}`;
        source = "CoinGecko market price" + (from.type === "fiat" || to.type === "fiat" ? " · ExchangeRate-API FX" : "");
      }
      if (requestId !== state.conversionRequest) return;
      if (!Number.isFinite(rate) || rate <= 0) throw new Error("A valid conversion rate is not available for this pair.");
      const value = amount * rate;
      const precision = to.type === "crypto" ? (Math.abs(value) < 0.0001 ? 10 : 8) : (Math.abs(value) < 1 ? 6 : 2);
      text($("#resultValue"), `${numberFormat(value, precision)} ${to.code}`);
      $("#resultValue").classList.remove("result-loading");
      text($("#rateLine"), `1 ${from.code} = ${numberFormat(rate, to.type === "crypto" ? 8 : 6)} ${to.code}`);
      text($("#updatedAt"), date === "No provider request needed" ? date : `Provider update: ${date || "not supplied"}`);
      text($("#rateSource"), source);
    } catch (errorValue) {
      if (requestId !== state.conversionRequest) return;
      $("#resultValue").classList.remove("result-loading");
      text($("#resultValue"), "Rate unavailable");
      text($("#rateLine"), "No live value is shown until the provider responds.");
      text($("#updatedAt"), "Could not update");
      setConverterError(errorValue instanceof Error ? errorValue.message : "The exchange-rate request failed.");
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
      empty.textContent = state.coins.length ? "No matching assets found." : "No matching currencies. Crypto market list is still loading.";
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

  function pairFlag(code) {
    return flagMarkup(code);
  }

  async function renderPopularPairs() {
    const container = $("#popularPairs");
    if (!container) return;
    container.innerHTML = '<div class="pair-loading"><span class="mini-spinner"></span> Loading current reference rates…</div>';
    try {
      const allCodes = Array.from(new Set(majorPairs.flat()));
      const today = new Date();
      const end = today.toISOString().slice(0, 10);
      const startDate = new Date(today.getTime() - 10 * 86400000).toISOString().slice(0, 10);
      const currentRates = await loadUsdRates();
      let historicalCodes = [];
      let history = { rates: {} };
      let historyUnavailable = false;
      try {
        historicalCodes = await loadHistoricalCodes();
        const supportedCodes = allCodes.filter(code => code !== "USD" && historicalCodes.includes(code));
        if (supportedCodes.length) history = await getFxSeries("USD", supportedCodes, startDate, end);
      } catch (error) {
        historyUnavailable = error instanceof Error;
        historicalCodes = [];
        history = { rates: {} };
      }
      const dates = Object.keys(history.rates).sort();
      const latestDate = dates[dates.length - 1];
      const previousDate = dates.length > 1 ? dates[dates.length - 2] : null;
      const latestRates = history.rates[latestDate] || {};
      const previousRates = previousDate ? history.rates[previousDate] : {};
      container.replaceChildren();
      majorPairs.forEach(([base, target]) => {
        const baseLatest = base === "USD" ? 1 : currentRates.rates[base];
        const targetLatest = target === "USD" ? 1 : currentRates.rates[target];
        const basePrevious = base === "USD" ? 1 : previousRates[base];
        const targetPrevious = target === "USD" ? 1 : previousRates[target];
        const current = Number.isFinite(baseLatest) && Number.isFinite(targetLatest) ? targetLatest / baseLatest : NaN;
        const previous = historicalCodes.includes(base) && historicalCodes.includes(target) && Number.isFinite(basePrevious) && Number.isFinite(targetPrevious) ? targetPrevious / basePrevious : NaN;
        const change = Number.isFinite(previous) && previous ? ((current - previous) / previous) * 100 : null;
        const card = document.createElement("button");
        card.className = "pair-card";
        card.type = "button";
        card.setAttribute("aria-label", `Convert ${base} to ${target}`);
        card.innerHTML = `<span class="pair-title"><span class="pair-flags">${pairFlag(base)} ${pairFlag(target)}</span>${base} / ${target}</span><strong class="pair-rate">${Number.isFinite(current) ? numberFormat(current, current < 1 ? 5 : 4) : "—"}</strong><span class="pair-change ${change === null ? "" : change >= 0 ? "positive" : "negative"}">${change === null ? (historyUnavailable ? "Historical data unavailable" : "Historical change unavailable") : `${svgIcon(change >= 0 ? "trendUp" : "trendDown", "icon trend-icon")} ${Math.abs(change).toFixed(2)}%`}</span><span class="pair-updated">${currentRates.time_last_update_utc ? `Updated ${dateLabel(currentRates.time_last_update_utc, { month: "short", day: "numeric", year: "numeric" })}` : "Rate unavailable"}</span>`;
        card.addEventListener("click", () => {
          const from = state.currencies.find(item => item.code === base);
          const to = state.currencies.find(item => item.code === target);
          if (from && to) {
            state.from = from;
            state.to = to;
            updateConverterLabels();
            clearConversionResult();
            navigate("home");
            $("#converter").scrollIntoView({ behavior: "smooth", block: "center" });
          }
        });
        container.append(card);
      });
    } catch (error) {
      container.innerHTML = `<div class="pair-loading">${escapeHtml(error.message)} Popular pair rates will appear when the provider is available.</div>`;
    }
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
    if (period === "unavailable") {
      $("#historyChart").innerHTML = '<div class="chart-placeholder">Intraday reference data is not available from this provider.</div>';
      return;
    }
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
      $("#historyChart").innerHTML = `<div class="chart-placeholder">${escapeHtml(error.message)} Historical data is not fabricated.</div>`;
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

  async function openCurrencyDetail(base, target) {
    state.detailBase = base;
    state.detailTarget = target;
    const route = `#detail/${encodeURIComponent(base)}/${encodeURIComponent(target)}`;
    if (location.hash !== route) location.hash = route;
    else navigate("detail");
    if (!state.currencies.length) await loadCurrencies();
    $("#detailBase").value = base;
    $("#detailTarget").value = target;
    await updateDetail();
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

  function navigate(page) {
    const allowed = ["home", "currencies", "crypto", "history", "detail"];
    const destination = allowed.includes(page) ? page : "home";
    state.currentPage = destination;
    $$("[data-view]").forEach(view => { view.hidden = view.dataset.view !== destination; });
    $$("[data-page]").forEach(link => {
      const current = link.dataset.page === destination || (destination === "detail" && link.dataset.page === "currencies");
      link.toggleAttribute("aria-current", current);
      if (current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    $("#mainNav").classList.remove("open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
    const titles = {
      home: "CurrenXchange — Global currency & crypto rates",
      currencies: "All currencies — CurrenXchange",
      crypto: "Crypto markets — CurrenXchange",
      history: "Historical exchange rates — CurrenXchange",
      detail: `${state.detailBase} / ${state.detailTarget} exchange rate — CurrenXchange`
    };
    document.title = titles[destination];
    const description = destination === "home"
      ? "Convert world currencies and cryptocurrencies, explore live exchange rates, and track historical market movements with CurrenXchange."
      : `Explore ${destination === "detail" ? `${state.detailBase} to ${state.detailTarget} exchange rate details` : destination === "crypto" ? "live cryptocurrency market prices" : destination === "history" ? "historical currency exchange rates" : "world currency reference rates"} with CurrenXchange.`;
    $('meta[name="description"]').setAttribute("content", description);
    if (destination === "currencies") renderFiatPage();
    if (destination === "crypto") {
      if (state.coins.length) renderCryptoPage();
      else loadCoins().catch(error => { $("#cryptoTable").innerHTML = `<tr><td colspan="6" class="loading-cell">${escapeHtml(error.message)}</td></tr>`; });
    }
    if (destination === "history") updateHistory();
    if (destination === "detail" && state.currencies.length) {
      $("#detailBase").value = state.detailBase;
      $("#detailTarget").value = state.detailTarget;
      updateDetail();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleRoute() {
    const parts = (location.hash.slice(1) || "home").split("/");
    if (parts[0] === "detail") {
      const base = parts[1] ? parts[1].toUpperCase() : "";
      const target = parts[2] ? parts[2].toUpperCase() : "";
      if (/^[A-Z]{3}$/.test(base) && /^[A-Z]{3}$/.test(target)) {
        state.detailBase = base;
        state.detailTarget = target;
      }
      navigate("detail");
      return;
    }
    navigate(parts[0]);
  }

  function init() {
    $("#fromSelect").addEventListener("click", () => openPicker("from"));
    $("#toSelect").addEventListener("click", () => openPicker("to"));
    $("#swapButton").addEventListener("click", () => {
      [state.from, state.to] = [state.to, state.from];
      updateConverterLabels();
      clearConversionResult();
    });
    $("#convertButton").addEventListener("click", convert);
    $("#amountInput").addEventListener("input", () => {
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
    $("#menuToggle").addEventListener("click", () => {
      const open = $("#menuToggle").getAttribute("aria-expanded") !== "true";
      $("#menuToggle").setAttribute("aria-expanded", String(open));
      $("#mainNav").classList.toggle("open", open);
    });
    $("#fiatSearch").addEventListener("input", event => { state.fiatSearch = event.target.value; state.fiatPage = 1; renderFiatPage(); });
    $("#fiatSort").addEventListener("change", event => { state.fiatSort = event.target.value; renderFiatPage(); });
    $("#cryptoSearch").addEventListener("input", event => { state.cryptoSearch = event.target.value; state.cryptoPage = 1; renderCryptoPage(); });
    $("#cryptoSort").addEventListener("change", event => { state.cryptoSort = event.target.value; state.cryptoPage = 1; renderCryptoPage(); });
    $("#historyApply").addEventListener("click", updateHistory);
    $("#historyPeriod").addEventListener("change", event => {
      const custom = event.target.value === "custom";
      $("#customDates").hidden = !custom;
      if (!custom) updateHistory();
    });
    $("#historyBase").addEventListener("change", updateHistory);
    $("#historyTarget").addEventListener("change", updateHistory);
    $("#detailUpdate").addEventListener("click", updateDetail);
    $("#detailBase").addEventListener("change", updateDetail);
    $("#detailTarget").addEventListener("change", updateDetail);
    window.addEventListener("hashchange", handleRoute);
    handleRoute();

    loadCurrencies().then(() => {
      renderPopularPairs();
      if (state.currentPage === "currencies") renderFiatPage();
      if (state.currentPage === "history") updateHistory();
      if (state.currentPage === "detail") {
        $("#detailBase").value = state.detailBase;
        $("#detailTarget").value = state.detailTarget;
        updateDetail();
      }
    }).catch(error => {
      setConverterError(error.message);
      text($("#resultValue"), "Rates unavailable");
      text($("#rateLine"), "Check your connection and try again.");
      $("#popularPairs").innerHTML = `<div class="pair-loading">${escapeHtml(error.message)}</div>`;
    });
    loadCoins().catch(error => {
      const preview = $("#cryptoPreview");
      if (preview) preview.innerHTML = `<div class="loading-row">${escapeHtml(error.message)}</div>`;
      const body = $("#cryptoTable");
      if (body && state.currentPage === "crypto") body.innerHTML = `<tr><td colspan="6" class="loading-cell">${escapeHtml(error.message)}</td></tr>`;
    });
    const today = isoDay(new Date());
    $("#historyEnd").max = today;
    $("#historyEnd").value = today;
    $("#historyStart").value = isoDay(addDays(new Date(), -30));
    $("#historyStart").max = today;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();