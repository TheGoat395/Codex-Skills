const billingOptions = document.querySelector('.billing-options');
const billingStatus = document.querySelector('#billing-status');
const soloPrice = document.querySelector('#solo-price');
const soloDetail = document.querySelector('#solo-detail');
const studioPrice = document.querySelector('#studio-price');
const studioDetail = document.querySelector('#studio-detail');

function showPrices(annual) {
  soloPrice.textContent = annual ? '$10' : '$12';
  soloDetail.textContent = annual ? 'Billed $120 yearly' : 'Billed monthly';
  studioPrice.textContent = annual ? '$24' : '$29';
  studioDetail.textContent = annual ? 'Billed $290 per seat yearly' : 'Billed monthly';
}

billingOptions.addEventListener('change', (event) => {
  const annual = event.target.value === 'annual';
  showPrices(annual);
  billingStatus.textContent = annual
    ? 'Annual billing. Solo: $10 per month, billed $120 yearly. Studio: $24 per seat per month, billed $290 per seat yearly. Agency pricing is custom.'
    : 'Monthly billing. Solo: $12 per month. Studio: $29 per seat per month. Agency pricing is custom.';
});

function syncPrices() {
  showPrices(billingOptions.querySelector('input:checked').value === 'annual');
}

syncPrices();
billingOptions.hidden = false;
window.addEventListener('pageshow', syncPrices);

const planDialog = document.querySelector('#plan-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogCopy = document.querySelector('#dialog-copy');

if (typeof planDialog.showModal === 'function') {
  for (const action of document.querySelectorAll('[data-plan]')) {
    action.setAttribute('aria-haspopup', 'dialog');
    action.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      const plan = action.dataset.plan;
      dialogTitle.textContent = plan === 'Agency' ? 'Talk to Agency sales' : `Start a ${plan} trial`;
      dialogCopy.textContent = plan === 'Agency'
        ? 'Tallyroom is pre-launch. Sales inquiries will be available at launch.'
        : 'Tallyroom is pre-launch. The 14-day trial will be available at launch, with no credit card needed.';
      action.focus();
      planDialog.showModal();
    });
  }
}
