document.querySelectorAll('input[name=billing]').forEach((r) => r.addEventListener('change', () => {
  const k = r.value === 'annual' ? 'a' : 'm';
  document.querySelectorAll('[data-m]').forEach((el) => { if (el.dataset[k]) el.textContent = el.dataset[k]; });
}));
