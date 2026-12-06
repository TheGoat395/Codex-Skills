const billing = document.querySelector('.billing');
const prices = document.querySelectorAll('[data-monthly][data-annual]');
const billingStatus = document.querySelector('#billing-status');

function updateBilling(announce) {
  const frequency = billing.querySelector('input:checked').value;
  for (const price of prices) {
    price.textContent = price.dataset[frequency];
  }

  if (announce) {
    billingStatus.textContent = frequency === 'annual'
      ? 'Annual billing. Solo: $10 per month, billed $120 yearly. Studio: $24 per seat per month, billed $290 per seat yearly. Agency: Custom.'
      : 'Monthly billing. Solo: $12 per month. Studio: $29 per seat per month. Agency: Custom.';
  }
}

updateBilling(false);
billing.addEventListener('change', () => updateBilling(true));
window.addEventListener('pageshow', () => updateBilling(false));
billing.hidden = false;

const dialog = document.querySelector('.availability-dialog');

if (typeof dialog.showModal === 'function') {
  for (const link of document.querySelectorAll('.plan > a[href$="-availability"]')) {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      const availability = document.querySelector(link.hash);
      dialog.querySelector('h2').textContent = availability.querySelector('h3').textContent;
      dialog.querySelector('p').textContent = availability.querySelector('p').textContent;
      dialog.showModal();
      dialog.addEventListener('close', () => link.focus(), { once: true });
    });
  }
}
