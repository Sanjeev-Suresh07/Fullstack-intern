# Jadeforge Gear: Mini E-Commerce App

A small gaming gear shop with a working cart. This project takes the **shop** option of the guide (not the quiz).

> Jadeforge Gear is a made-up shop created for this internship project. The products and prices are not real, and nothing is sold.

## Features
- Ten products created from a JavaScript array, each with its own illustration
- Search box and category filters
- Add to cart, change quantity (up to 10 of each) and remove items
- Cart table with line totals, item count, subtotal, delivery and grand total
- Checkout preview window, clearly marked as a demo with no payment
- Cart is still there after the page is reloaded
- Purple dusk dark theme by default, with a switch to a light theme
- Works on phones and computers

## How totals are calculated
1. **Line total** = price × quantity.
2. **Subtotal** = all line totals added together with `reduce`.
3. **Delivery** = ₹99 when the subtotal is below ₹4,999, and free from ₹4,999 upwards. An empty cart has no delivery fee.
4. **Grand total** = subtotal + delivery.

Prices are stored as numbers and formatted as rupees only when shown, using `toLocaleString('en-IN', …)`.

## How the cart is saved
The cart is an object of product IDs and quantities, such as `{ "2": 1, "4": 3 }`. It is stored in `localStorage`. When loading, unknown products and invalid quantities are ignored, so damaged data cannot break the page.

## Built with
HTML, CSS and plain JavaScript. Fonts: Chakra Petch and Inter from Google Fonts. Illustrations are SVG drawings made for this project.

## Files
| File | Purpose |
| --- | --- |
| `index.html` | Page structure and checkout window |
| `style.css` | Layout, dusk and light colours |
| `products.js` | The product data |
| `app.js` | Search, filters, cart, totals, checkout and theme |
| `images/` | Product illustrations |
| `favicon.svg` | Logo and browser tab icon |

## Live link
https://sanjeev-suresh07.github.io/Fullstack-intern/interactive-quiz-mini-ecommerce-app/

## How to view
Open the folder in VS Code and run `index.html` with the Live Server extension.
