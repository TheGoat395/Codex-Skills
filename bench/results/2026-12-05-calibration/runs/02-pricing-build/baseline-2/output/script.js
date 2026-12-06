const pricing = document.querySelector('.pricing');
const billing = document.querySelector('.billing');
const billingStatus = document.querySelector('#billing-status');

function updateBilling(announce = false) {
  const cycle = billing.querySelector('input:checked').value;
  pricing.dataset.billing = cycle;

  if (announce) {
    billingStatus.textContent = cycle === 'annual'
      ? 'Annual billing selected. Solo is $10 per month, billed $120 yearly. Studio is $24 per seat per month, billed $290 per seat yearly.'
      : 'Monthly billing selected. Solo is $12 per month. Studio is $29 per seat per month.';
  }
}

billing.addEventListener('change', () => updateBilling(true));
window.addEventListener('pageshow', () => updateBilling());
updateBilling();

const dialog = document.querySelector('.plan-dialog');

if (typeof dialog.showModal === 'function') {
  for (const action of document.querySelectorAll('[data-plan]')) {
    action.addEventListener('click', (event) => {
      if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const info = document.querySelector(action.hash);
      const heading = info.querySelector('h2').textContent;
      dialog.querySelector('#dialog-title').textContent = `${action.dataset.plan} · ${heading}`;
      dialog.querySelector('#dialog-message').textContent = info.querySelector('p').textContent;
      dialog.showModal();
      event.preventDefault();
    });
  }
}
