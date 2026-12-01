// Jadeforge AI pricing page: billing switch, plan buttons and theme switch.

const billingButtons = document.querySelectorAll("[data-period]");
const plans = document.querySelectorAll(".plan");
const billingStatus = document.getElementById("billing-status");
const message = document.getElementById("message");
const themeSwitch = document.getElementById("theme-switch");

let period = "monthly";

// ---------- Monthly / Yearly ----------
// All prices come from the data- attributes in the HTML, so no price is written here.
function setPeriod(newPeriod) {
  period = newPeriod;
  const yearly = period === "yearly";

  plans.forEach((plan) => {
    const price = plan.querySelector(".price");
    const monthlyPrice = Number(price.dataset.monthly);
    const yearlyPrice = Number(price.dataset.yearly);

    price.textContent = `$${price.dataset[period]}`;
    plan.querySelector(".unit").textContent = yearly ? "per year" : "per month";

    // Small line under the price
    let note = "No payment needed";
    if (monthlyPrice > 0) {
      const saving = monthlyPrice * 12 - yearlyPrice;
      note = yearly ? `You save $${saving} a year` : "Billed every month";
    }
    plan.querySelector(".note").textContent = note;

    // Restart the little pop animation
    price.classList.remove("changed");
    void price.offsetWidth;
    price.classList.add("changed");
  });

  billingButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.period === period));
  });
  message.textContent = "";
}

billingButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setPeriod(button.dataset.period);
    billingStatus.textContent = `Showing ${period} prices`; // read out by screen readers
  });
});

// A link ending in #yearly opens the page on yearly prices
if (location.hash === "#yearly") setPeriod("yearly");

// ---------- Plan buttons (demo only) ----------
document.querySelectorAll("[data-plan]").forEach((button) => {
  button.addEventListener("click", () => {
    message.textContent = `You picked the ${button.dataset.plan} plan (${period} billing). This is a demo, so nothing is charged.`;
    message.scrollIntoView({ block: "nearest" });
  });
});

// ---------- Light and dark theme ----------
function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeSwitch.setAttribute("aria-checked", String(theme === "dark"));
}

themeSwitch.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  showTheme(theme);
  try { localStorage.setItem("jadeforgeTheme", theme); } catch (error) { /* just not remembered */ }
});

showTheme(document.documentElement.dataset.theme);
