// Jadeforge Gear: product list, search, filters, cart and checkout preview.
// The product data comes from products.js.

const CART_KEY = "jadeGearCart";
const THEME_KEY = "jadeGearTheme";
const MAX_QUANTITY = 10;
const DELIVERY_FEE = 99;
const FREE_DELIVERY_FROM = 4999;

// ---------- Elements ----------
const productList = document.getElementById("products");
const searchInput = document.getElementById("search");
const filterBar = document.getElementById("filters");
const resultCount = document.getElementById("result-count");
const cartRows = document.getElementById("cart-rows");
const cartContent = document.getElementById("cart-content");
const cartEmpty = document.getElementById("cart-empty");
const cartTitle = document.getElementById("cart-title");
const toast = document.getElementById("toast");
const preview = document.getElementById("preview");
const themeSwitch = document.getElementById("theme-switch");

// ---------- Helpers ----------
const money = (amount) =>
  amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const findProduct = (id) => products.find((product) => product.id === id);

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makeButton(text, className, action, id, label) {
  const button = make("button", className, text);
  button.type = "button";
  button.dataset.action = action;
  button.dataset.id = id;
  if (label) button.setAttribute("aria-label", label);
  return button;
}

// ---------- State (set up after the helpers, because loading the cart uses them) ----------
let cart = loadCart();   // { productId: quantity }
let category = "All";

// ---------- Saving and loading ----------
function loadCart() {
  const clean = {};
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    // Keep only real products with a sensible quantity
    Object.entries(saved && !Array.isArray(saved) ? saved : {}).forEach(([id, quantity]) => {
      if (findProduct(Number(id)) && Number.isInteger(quantity) && quantity > 0) {
        clean[id] = Math.min(quantity, MAX_QUANTITY);
      }
    });
  } catch (error) {
    // damaged or blocked storage: start with an empty cart
  }
  return clean;
}

function save() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (error) { /* just not remembered */ }
}

// ---------- Cart changes ----------
function changeQuantity(id, delta) {
  const quantity = Math.min((cart[id] || 0) + delta, MAX_QUANTITY);
  if (quantity <= 0) delete cart[id];
  else cart[id] = quantity;
  save();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  save();
  renderCart();
}

// ---------- Totals ----------
function cartLines() {
  return Object.entries(cart).map(([id, quantity]) => {
    const product = findProduct(Number(id));
    return { product, quantity, lineTotal: product.price * quantity };
  });
}

function totals() {
  const lines = cartLines();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
  return { lines, count, subtotal, delivery, total: subtotal + delivery };
}

// ---------- Drawing the products ----------
function productCard(product) {
  const card = make("li", "product");

  const image = make("img");
  image.src = `images/${product.image}.svg`;
  image.alt = product.imageText;
  image.width = 240;
  image.height = 160;

  const body = make("div", "product-body");
  const inCart = make("p", "in-cart");
  inCart.dataset.inCart = product.id;
  body.append(
    make("p", "category", product.category),
    make("h3", "", product.name),
    make("p", "description", product.description),
    make("p", "price", money(product.price)),
    makeButton("Add to cart", "button primary", "add", product.id, `Add to cart: ${product.name}`),
    inCart
  );

  card.append(image, body);
  return card;
}

function renderProducts() {
  const words = searchInput.value.trim().toLowerCase();
  const visible = products.filter((product) => {
    const text = `${product.name} ${product.category} ${product.description}`.toLowerCase();
    return (category === "All" || product.category === category) && text.includes(words);
  });

  productList.replaceChildren(...visible.map(productCard));
  resultCount.textContent = visible.length
    ? `Showing ${visible.length} of ${products.length} products`
    : "No products match your search. Try another word or choose All.";
  showQuantitiesOnCards();
}

function showQuantitiesOnCards() {
  productList.querySelectorAll("[data-in-cart]").forEach((label) => {
    const quantity = cart[label.dataset.inCart];
    label.textContent = quantity ? `In your cart: ${quantity}` : "";
  });
}

function renderFilters() {
  const names = ["All", ...new Set(products.map((product) => product.category))];
  filterBar.replaceChildren(...names.map((name) => {
    const button = make("button", "", name);
    button.type = "button";
    button.dataset.category = name;
    button.setAttribute("aria-pressed", String(name === category));
    return button;
  }));
}

// ---------- Drawing the cart ----------
function cartRow({ product, quantity, lineTotal }) {
  const row = make("tr");

  const nameCell = make("td");
  nameCell.append(make("span", "item-name", product.name), make("small", "", `${money(product.price)} each`));

  const quantityCell = make("td");
  const stepper = make("div", "quantity");
  const less = makeButton("−", "", "less", product.id, `One fewer ${product.name}`);
  const more = makeButton("+", "", "more", product.id, `One more ${product.name}`);
  less.disabled = quantity === 1; // use Remove to take the item out
  more.disabled = quantity === MAX_QUANTITY;
  stepper.append(less, make("span", "", quantity), more);
  quantityCell.append(stepper);

  const removeCell = make("td");
  removeCell.append(makeButton("Remove", "remove", "remove", product.id, `Remove ${product.name}`));

  row.append(nameCell, quantityCell, make("td", "line-total", money(lineTotal)), removeCell);
  return row;
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function renderCart() {
  const order = totals();

  setText("cart-count", order.count);
  cartEmpty.hidden = order.count > 0;
  cartContent.hidden = order.count === 0;
  cartRows.replaceChildren(...order.lines.map(cartRow));

  setText("subtotal", money(order.subtotal));
  setText("delivery", order.delivery ? money(order.delivery) : "Free");
  setText("total", money(order.total));
  setText("delivery-hint", order.delivery
    ? `Add ${money(FREE_DELIVERY_FROM - order.subtotal)} more for free delivery.`
    : "You get free delivery.");

  showQuantitiesOnCards();
}

// ---------- Short message at the bottom of the screen ----------
let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 2500);
}

// ---------- Events ----------
productList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="add"]');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (cart[id] === MAX_QUANTITY) {
    showToast(`You can add up to ${MAX_QUANTITY} of each item.`);
    return;
  }
  changeQuantity(id, 1);
  showToast(`${findProduct(id).name} added to your cart`);
});

cartRows.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;

  if (action === "remove") {
    removeItem(id);
    showToast(`${findProduct(Number(id)).name} removed`);
    cartTitle.focus({ preventScroll: true });
    return;
  }

  changeQuantity(id, action === "more" ? 1 : -1);
  // The row was redrawn, so put the keyboard focus back on the same button
  const again = cartRows.querySelector(`[data-action="${action}"][data-id="${id}"]`);
  if (again && !again.disabled) again.focus();
  else cartRows.querySelector(`[data-id="${id}"]:not(:disabled)`).focus();
});

searchInput.addEventListener("input", renderProducts);

filterBar.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  category = button.dataset.category;
  filterBar.querySelectorAll("button").forEach((other) => {
    other.setAttribute("aria-pressed", String(other === button));
  });
  renderProducts();
});

// ---------- Checkout preview (demo) ----------
document.getElementById("checkout").addEventListener("click", () => {
  const order = totals();
  if (order.count === 0) return;

  document.getElementById("preview-items").replaceChildren(...order.lines.map((line) => {
    const item = make("li");
    item.append(
      make("span", "", `${line.quantity} × ${line.product.name}`),
      make("span", "line-total", money(line.lineTotal))
    );
    return item;
  }));
  setText("preview-subtotal", money(order.subtotal));
  setText("preview-delivery", order.delivery ? money(order.delivery) : "Free");
  setText("preview-total", money(order.total));
  preview.showModal(); // Escape also closes it
});

document.getElementById("preview-close").addEventListener("click", () => preview.close());

document.getElementById("preview-finish").addEventListener("click", () => {
  preview.close();
  cart = {};
  save();
  renderCart();
  showToast("Demo complete. Nothing was ordered or charged.");
  cartTitle.focus({ preventScroll: true });
});

// ---------- Dark and light theme ----------
function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeSwitch.setAttribute("aria-checked", String(theme === "dark"));
}

themeSwitch.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  showTheme(theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* just not remembered */ }
});

// Keep two open tabs showing the same cart
window.addEventListener("storage", (event) => {
  if (event.key === CART_KEY) {
    cart = loadCart();
    renderCart();
  }
});

// ---------- Start ----------
showTheme(document.documentElement.dataset.theme);
renderFilters();
renderProducts();
renderCart();
