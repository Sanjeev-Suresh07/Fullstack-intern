// Weather Forecast app: live weather from the free Open-Meteo APIs (no API key needed).

// ---------- API addresses, kept in one place ----------
const SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// ---------- Weather codes -> [description, icon] ----------
const WEATHER = {
  0: ["Clear sky", "clear"], 1: ["Mainly clear", "clear"], 2: ["Partly cloudy", "partly"], 3: ["Cloudy", "cloudy"],
  45: ["Fog", "fog"], 48: ["Freezing fog", "fog"],
  51: ["Light drizzle", "drizzle"], 53: ["Drizzle", "drizzle"], 55: ["Heavy drizzle", "drizzle"],
  56: ["Freezing drizzle", "drizzle"], 57: ["Freezing drizzle", "drizzle"],
  61: ["Light rain", "rain"], 63: ["Rain", "rain"], 65: ["Heavy rain", "rain"],
  66: ["Freezing rain", "rain"], 67: ["Freezing rain", "rain"],
  71: ["Light snow", "snow"], 73: ["Snow", "snow"], 75: ["Heavy snow", "snow"], 77: ["Snow grains", "snow"],
  80: ["Light showers", "rain"], 81: ["Showers", "rain"], 82: ["Heavy showers", "rain"],
  85: ["Snow showers", "snow"], 86: ["Heavy snow showers", "snow"],
  95: ["Thunderstorm", "storm"], 96: ["Thunderstorm with hail", "storm"], 99: ["Thunderstorm with hail", "storm"],
};

// ---------- Elements ----------
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchButton = document.getElementById("search-button");
const suggestions = document.getElementById("suggestions");
const statusText = document.getElementById("status");
const results = document.getElementById("results");
const forecastList = document.getElementById("forecast");
const unitButtons = document.querySelectorAll("[data-unit]");
const themeSwitch = document.getElementById("theme-switch");

// ---------- State ----------
let unit = readStorage("weatherUnit") === "f" ? "f" : "c";
let latest = null;   // { place, weather } currently on screen
let busy = false;

// ---------- localStorage (it can be blocked, so always use try/catch) ----------
function readStorage(key) {
  try { return localStorage.getItem(key); } catch (error) { return null; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch (error) { /* just not remembered */ }
}
function loadLastPlace() {
  try {
    const place = JSON.parse(readStorage("weatherPlace"));
    const valid = place && typeof place.name === "string" &&
      Number.isFinite(place.latitude) && Number.isFinite(place.longitude);
    return valid ? place : null;
  } catch (error) {
    return null;
  }
}

// ---------- Fetching ----------
// An error whose message is safe and friendly enough to show to the visitor
class FriendlyError extends Error {}

async function getJSON(url, signal) {
  let response;
  try {
    response = await fetch(url, { signal: signal || AbortSignal.timeout(10000) });
  } catch (error) {
    if (error.name === "TimeoutError") throw new FriendlyError("The weather service is taking too long. Please try again.");
    throw new FriendlyError("Network problem. Check your internet connection and try again.");
  }
  if (response.status === 429) throw new FriendlyError("Too many requests. Please wait a minute and try again.");
  if (!response.ok) throw new FriendlyError("The weather service is not responding. Please try again later.");
  return response.json();
}

async function searchPlaces(name, signal) {
  const url = `${SEARCH_URL}?count=10&language=en&name=${encodeURIComponent(name)}`;
  const data = await getJSON(url, signal);
  return data.results || [];
}

// Accepts "Pune" or "Pune, India" or "Paris, Texas"
async function findCity(query) {
  const [name, ...extras] = query.split(",").map((part) => part.trim()).filter(Boolean);
  const places = await searchPlaces(name || "");
  const match = places.find((place) =>
    extras.every((extra) =>
      [place.admin1, place.country, place.country_code]
        .some((value) => value && value.toLowerCase() === extra.toLowerCase())
    )
  );
  if (!match) throw new FriendlyError(`City not found: “${query}”. Check the spelling and try again.`);
  return match;
}

function getWeather(place) {
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: 5,
    timezone: "auto", // days and times in the city's own time zone
  });
  return getJSON(`${FORECAST_URL}?${params}`);
}

// ---------- Units: data arrives in °C and km/h and is converted here ----------
function temperature(celsius) {
  return `${Math.round(unit === "f" ? celsius * 9 / 5 + 32 : celsius)}°${unit.toUpperCase()}`;
}
function windSpeed(kmh) {
  return unit === "f" ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;
}

// ---------- Drawing the results ----------
function describe(code, isDay = true) {
  const [text, kind] = WEATHER[code] || ["Unknown", "cloudy"];
  const timed = kind === "clear" || kind === "partly";
  return { text, icon: timed ? `#i-${kind}-${isDay ? "day" : "night"}` : `#i-${kind}` };
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text; // textContent never runs HTML
  return element;
}

function makeIcon(href) {
  const SVG = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG, "use");
  use.setAttribute("href", href);
  svg.append(use);
  return svg;
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function render() {
  if (!latest) return;
  const { place, weather } = latest;
  const now = weather.current;
  const today = describe(now.weather_code, now.is_day === 1);

  const region = place.admin1 !== place.name ? place.admin1 : "";
  setText("place", [place.name, region, place.country].filter(Boolean).join(", "));
  setText("updated", `As of ${now.time.slice(11)} local time`);
  setText("temperature", temperature(now.temperature_2m));
  setText("condition", today.text);
  setText("feels", temperature(now.apparent_temperature));
  setText("humidity", `${now.relative_humidity_2m}%`);
  setText("wind", windSpeed(now.wind_speed_10m));
  document.getElementById("current-icon").setAttribute("href", today.icon);

  const days = weather.daily.time.map((date, index) => {
    const day = new Date(`${date}T00:00`);
    const info = describe(weather.daily.weather_code[index]);
    const item = make("li", "card day", "");
    item.append(
      make("span", "day-name", index === 0 ? "Today" : day.toLocaleDateString("en-IN", { weekday: "short" })),
      make("span", "day-date", day.toLocaleDateString("en-IN", { day: "numeric", month: "short" })),
      makeIcon(info.icon),
      make("span", "day-text", info.text),
      make("span", "high", temperature(weather.daily.temperature_2m_max[index])),
      make("span", "low", `Low ${temperature(weather.daily.temperature_2m_min[index])}`)
    );
    return item;
  });
  forecastList.replaceChildren(...days);
  results.hidden = false;
}

// ---------- The four states: loading, empty input, error, success ----------
function showStatus(message, type = "") {
  statusText.textContent = message;
  statusText.className = `status ${type}`;
}

// getPlace is a function that returns the city to show
async function showWeather(getPlace) {
  if (busy) return;
  busy = true;
  searchButton.disabled = true;
  results.hidden = true;
  showStatus("Loading the weather…", "loading");

  try {
    const place = await getPlace();
    const weather = await getWeather(place);
    latest = { place, weather };
    render();
    showStatus("");
    const { name, admin1, country, latitude, longitude } = place;
    writeStorage("weatherPlace", JSON.stringify({ name, admin1, country, latitude, longitude }));
  } catch (error) {
    latest = null;
    results.hidden = true;
    showStatus(
      error instanceof FriendlyError ? error.message : "Something went wrong while reading the weather. Please try again.",
      "error"
    );
  } finally {
    busy = false;
    searchButton.disabled = false;
  }
}

// ---------- Searching (button or Enter key) ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearTimeout(suggestTimer);
  const query = cityInput.value.trim();

  if (query.length < 2) {
    showStatus(query ? "Type at least 2 letters of a city name." : "Please type a city name first.", "error");
    cityInput.focus();
    return;
  }
  showWeather(() => findCity(query));
});

// ---------- Suggestions, "debounced": wait until typing pauses before asking ----------
let suggestTimer;
let suggestRequest;

cityInput.addEventListener("input", (event) => {
  clearTimeout(suggestTimer);
  if (suggestRequest) suggestRequest.abort(); // an older answer is no longer wanted
  if (statusText.classList.contains("error")) showStatus("");

  const query = cityInput.value.trim();
  // Picking a suggestion also fires "input" (without an inputType): no new request needed
  if (!event.inputType || event.inputType === "insertReplacementText") return;
  if (query.length < 3 || query.includes(",")) return;

  suggestTimer = setTimeout(async () => {
    suggestRequest = new AbortController();
    try {
      const places = await searchPlaces(query, suggestRequest.signal);
      const names = places.slice(0, 5).map((p) => [p.name, p.admin1, p.country].filter(Boolean).join(", "));
      suggestions.replaceChildren(...[...new Set(names)].map((name) => {
        const option = document.createElement("option");
        option.value = name;
        return option;
      }));
    } catch (error) {
      // Suggestions are only a helper, so stay quiet if they fail
    }
  }, 400);
});

// ---------- °C / °F ----------
function setUnit(newUnit) {
  unit = newUnit;
  unitButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.unit === unit)));
  render(); // no new request: the numbers are converted on the page
}

unitButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setUnit(button.dataset.unit);
    writeStorage("weatherUnit", unit);
  });
});

// ---------- Light and storm themes ----------
function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeSwitch.setAttribute("aria-checked", String(theme === "dark"));
}

themeSwitch.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  showTheme(theme);
  writeStorage("weatherTheme", theme);
});

// ---------- Start ----------
showTheme(document.documentElement.dataset.theme);
setUnit(unit);

const lastPlace = loadLastPlace();
if (lastPlace) showWeather(async () => lastPlace);
else showStatus("Search for a city to see its weather.");
