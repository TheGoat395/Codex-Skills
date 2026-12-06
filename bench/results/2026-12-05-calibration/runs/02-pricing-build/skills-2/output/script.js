const billing = document.querySelector('.billing');
const prices = document.querySelectorAll('[data-monthly][data-annual]');
const status = document.querySelector('#billing-status');

function updateBilling(period) {
  for (const price of prices) {
    price.textContent = price.dataset[period];
  }
}

billing.addEventListener('change', (event) => {
  const period = event.target.value;
  updateBilling(period);
  status.textContent = period === 'annual'
    ? 'Annual billing selected. Solo is $10 per month, billed $120 yearly. Studio is $24 per seat per month, billed $290 per seat yearly.'
    : 'Monthly billing selected. Solo is $12 per month. Studio is $29 per seat per month.';
});

updateBilling(billing.querySelector(':checked').value);
billing.hidden = false;
