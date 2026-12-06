const billingControl = document.querySelector("#billing-control");
const prices = document.querySelectorAll("[data-period]");
const billingStatus = document.querySelector("#billing-status");

function updateBilling(period) {
  for (const price of prices) {
    price.hidden = price.dataset.period !== period;
  }
}

billingControl.addEventListener("change", (event) => {
  const period = event.target.value;
  updateBilling(period);
  billingStatus.textContent = period === "annual"
    ? "Annual billing. Solo: $10 per month, billed $120 yearly. Studio: $24 per seat per month, billed $290 per seat yearly."
    : "Monthly billing. Solo: $12 per month. Studio: $29 per seat per month.";
});

window.addEventListener("pageshow", () => {
  updateBilling(billingControl.querySelector("input:checked").value);
});

billingControl.hidden = false;

const planDialog = document.querySelector("#plan-dialog");
const dialogDescription = document.querySelector("#dialog-description");
const planMessages = {
  solo: "The Solo trial will be available when Tallyroom launches.",
  studio: "The Studio trial will be available when Tallyroom launches.",
  agency: "Sales enquiries for Agency aren’t open yet."
};

if (typeof planDialog.showModal === "function") {
  for (const link of document.querySelectorAll("[data-plan]")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialogDescription.textContent = planMessages[link.dataset.plan];
      planDialog.showModal();
    });
  }
}
