# Jadeforge AI: Responsive Product Pricing Cards

A landing page with pricing cards for Jadeforge AI, an AI assistant that helps game developers from early prototype to launch.

> Jadeforge AI is a made-up product created for this internship project. The prices are not real and nothing is sold.

## Plans
| Plan | Monthly | Yearly (20% cheaper) | Highlights |
| --- | --- | --- | --- |
| Free | $0 | $0 | Chatbot and limited tools |
| Pro (Popular) | $20 | $192 | All creation tools and higher limits |
| Max (Best Value) | $100 | $960 | Elite templates from other creators and the highest limits |

## Features
- Monthly / Yearly switch that updates every price, label and saving
- "Popular" and "Best Value" ribbons, with the Pro card highlighted
- Cards pop out on hover or keyboard focus with a smooth transition
- Dark emerald theme by default, with a switch to a light theme that is remembered
- Three columns on wide screens; one column with Pro first below 800px
- Real buttons, visible keyboard focus, readable contrast and a "Skip to pricing" link
- Movement is switched off for people who prefer reduced motion
- Add `#yearly` to the end of the link to open the page on yearly prices

## Built with
HTML, CSS (Grid, transitions, transforms) and a little JavaScript. Fonts: Space Grotesk and Inter from Google Fonts.

## Files
| File | Purpose |
| --- | --- |
| `index.html` | Page text, plans and prices (stored in `data-monthly` and `data-yearly`) |
| `style.css` | Colours, layout and hover effects |
| `script.js` | Billing switch, plan buttons and theme switch |
| `favicon.svg` | Logo and browser tab icon |
| `screenshots/` | Monthly and yearly views |

## Screenshots
**Monthly view**

![Pricing page with monthly prices](screenshots/monthly-view.png)

**Yearly view**

![Pricing page with yearly prices](screenshots/yearly-view.png)

## Live link
https://sanjeev-suresh07.github.io/Fullstack-intern/responsive-product-pricing-cards/

## How to view
Open the folder in VS Code and run `index.html` with the Live Server extension.
