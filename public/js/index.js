const subscribeForm    = document.getElementById('subscribe-form');
const subEmailInput    = document.getElementById('sub-email');
const emailError       = document.getElementById('email-error');
const subscribeSuccess = document.getElementById('subscribe-success');

if (subscribeForm) {
  subscribeForm.addEventListener('submit', (e) => {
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

    subscribeSuccess.classList.remove('hidden');
    subscribeForm.reset();
  });
}

function showError(element, message) {
  element.textContent = message;
  element.classList.remove('hidden');
}
