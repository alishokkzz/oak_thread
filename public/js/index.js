const subscribeForm = document.getElementById('subscribe-form');
const emailInput = document.getElementById('sub-email');
const emailError = document.getElementById('email-error');
const subscribeSuccess = document.getElementById('subscribe-success');
const subscribeButton = subscribeForm.querySelector('button');

function showEmailError(message) {
  emailError.textContent = message;
  emailError.classList.remove('hidden');
  emailInput.focus();
}

subscribeForm.addEventListener('submit', async event => {
  event.preventDefault();
  emailError.classList.add('hidden');
  subscribeSuccess.classList.add('hidden');

  const email = emailInput.value.trim();
  if (!email) {
    showEmailError(t('Please enter your email address.'));
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    showEmailError(t('Please enter a valid email (e.g. you@example.com).'));
    return;
  }

  subscribeButton.disabled = true;
  try {
    await api('/api/subscriptions', 'POST', { email });
    subscribeForm.reset();
    subscribeSuccess.classList.remove('hidden');
  } catch (error) {
    showEmailError(error.message);
  } finally {
    subscribeButton.disabled = false;
  }
});
