const subscribeForm    = document.getElementById('subscribe-form');
const subEmailInput    = document.getElementById('sub-email');
const emailError       = document.getElementById('email-error');
const subscribeSuccess = document.getElementById('subscribe-success');

if (subscribeForm) {
  subscribeForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    emailError.textContent = '';
    emailError.classList.add('hidden');
    subscribeSuccess.classList.add('hidden');

    const emailValue = subEmailInput.value.trim();

    if (emailValue === '') {
      showError(emailError, 'Please enter your email address.');
      subEmailInput.focus();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(emailValue)) {
      showError(emailError, 'Please enter a valid email (e.g. you@example.com).');
      subEmailInput.focus();
      return;
    }

    // R4. Проверки выше остались теми же. Теперь ждём записи в базу.
    const submit = subscribeForm.querySelector('button');
    submit.disabled = true;
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailValue })
      });
      const data = await response.json();

      if (!response.ok) {
        showError(emailError, data.error);
        return;
      }

      subscribeSuccess.classList.remove('hidden');
      subscribeForm.reset();
    } catch (error) {
      showError(emailError, 'Could not reach the server. Please try again.');
    } finally {
      submit.disabled = false;
    }
  });
}

function showError(element, message) {
  element.textContent = t(message);
  element.classList.remove('hidden');
}
