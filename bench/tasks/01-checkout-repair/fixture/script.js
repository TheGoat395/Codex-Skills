var selectedPlan = { name: 'Starter', price: 19 };

function selectPlan(el) {
  document.querySelectorAll('.plan').forEach(function (p) { p.classList.remove('selected'); });
  el.classList.add('selected');
  selectedPlan = { name: el.querySelector('.plan-name').firstChild.textContent.trim(), price: Number(el.dataset.price) };
  document.getElementById('summary-plan').textContent = selectedPlan.name;
  document.getElementById('summary-total').textContent = '$' + selectedPlan.price;
  document.getElementById('pay-amount').textContent = '$' + selectedPlan.price;
}

function openTerms(e) {
  e.preventDefault();
  document.getElementById('terms').hidden = false;
}

function closeTerms() {
  document.getElementById('terms').hidden = true;
}

function submitForm() {
  var email = document.getElementById('email').value.trim();
  var card = document.getElementById('card').value.trim();
  var agree = document.getElementById('agree').checked;
  var error = document.getElementById('form-error');

  if (!email || email.indexOf('@') === -1) {
    error.textContent = 'Enter a valid work email.';
    return;
  }
  if (!card) {
    error.textContent = 'Enter a card number.';
    return;
  }
  if (!agree) {
    error.textContent = 'Please accept the terms of service.';
    return;
  }

  error.textContent = '';
  document.getElementById('checkout').hidden = true;
  document.getElementById('receipt-email').textContent = email;
  document.getElementById('success').hidden = false;
}

document.getElementById('open-terms').addEventListener('click', openTerms);
document.getElementById('promo').addEventListener('input', function () {});
