const plans = document.querySelector(".plans");
const billingStatus = document.querySelector("#billing-status");

function updateBilling(announce = false) {
  const billing = plans.elements.billing.value;
  plans.dataset.billing = billing;

  if (announce) {
    const selector = ".price-" + billing;
    const priceSummary = ["solo", "studio"].map((plan) => {
      const title = document.getElementById(plan + "-title");
      const price = title.parentElement.querySelector(selector);
      const amount = price.querySelector(".price").textContent.replace(/\s*\/\s*/g, " per ").trim();
      const charge = price.querySelector(".charge").textContent;
      return `${title.textContent} ${amount}, ${charge}`;
    });

    billingStatus.textContent = priceSummary.join(". ") + ". Agency pricing is custom.";
  }
}

plans.addEventListener("change", (event) => {
  if (event.target.name === "billing") updateBilling(true);
});

window.addEventListener("pageshow", () => updateBilling());
updateBilling();
