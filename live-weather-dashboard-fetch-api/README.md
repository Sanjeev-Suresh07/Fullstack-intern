# Weather Forecast: Live Weather Dashboard

Search for any city to see its current weather and a five-day forecast. Data comes live from the free [Open-Meteo](https://open-meteo.com/) APIs, which need no API key.

## Features
- City search with the button or the Enter key, plus suggestions while typing
- Current temperature, condition, weather icon, "feels like", humidity and wind speed
- Five-day forecast with high and low temperatures
- Switch between °C (wind in km/h) and °F (wind in mph)
- Light sky-blue theme by default, with a dark navy "Storm mode"
- Remembers the last city, unit and theme
- Works on phones and computers

## Built with
HTML, CSS and plain JavaScript (`fetch`, `async`/`await`, `localStorage`). Icons are drawn as SVG. Font: Outfit from Google Fonts.

## How it works
1. The geocoding API turns the city name into latitude and longitude.
2. The forecast API returns the weather for that location.
3. The script converts the weather code into a description and an icon, then builds the page.

Suggestions are "debounced": the page waits until typing pauses before asking the API. Switching units makes no new request.

## How errors are handled
| Situation | What the visitor sees |
| --- | --- |
| Waiting for data | A loading message; the Search button is disabled |
| Empty search | "Please type a city name first." |
| One letter | "Type at least 2 letters of a city name." |
| Unknown city | "City not found" with advice to check the spelling |
| No internet or blocked request | "Network problem. Check your internet connection and try again." |
| No reply within 10 seconds | "The weather service is taking too long." |
| Too many requests | "Please wait a minute and try again." |
| Service error | "The weather service is not responding." |
| Unreadable reply | "Something went wrong while reading the weather." |
| Damaged saved data | It is ignored and the page starts fresh |

Every request is inside `try`/`catch`, `response.ok` is checked before reading the reply, user text is encoded in URLs and shown only with `textContent`.

## Files
| File | Purpose |
| --- | --- |
| `index.html` | Page structure and weather icons |
| `style.css` | Layout, sky and storm colours |
| `script.js` | API requests, states, units and theme |
| `favicon.svg` | Logo and browser tab icon |

## Live link
https://sanjeev-suresh07.github.io/Fullstack-intern/live-weather-dashboard-fetch-api/

## How to view
Open the folder in VS Code and run `index.html` with the Live Server extension. An internet connection is needed.

## Credits
Weather data by [Open-Meteo.com](https://open-meteo.com/) (free for non-commercial use).
