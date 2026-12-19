const authForm = document.getElementById('auth-form');
const profile = document.getElementById('profile');
const accountMessage = document.getElementById('account-message');
const switchAuth = document.getElementById('switch-auth');
const submit = authForm.querySelector('[type=submit]');
let registering = false;

function showProfile(user) {
  accountMessage.textContent = '';
  authForm.hidden = Boolean(user);
  profile.hidden = !user;
  if (!user) return;
  const productId = Number(new URLSearchParams(location.search).get('product'));
  if (user.role === 'customer' && Number.isInteger(productId) && productId > 0) {
    location.replace('shop.html?product=' + productId);
    return;
  }
  document.getElementById('admin-tools').hidden = user.role !== 'admin';
  document.getElementById('customer-area').hidden = user.role !== 'customer';
  if (user.role === 'customer') loadBag();
  document.getElementById('identity').textContent = user.email + ' · ' + t(user.role);
}

switchAuth.addEventListener('click', () => {
  registering = !registering;
  submit.textContent = t(registering ? 'Create an account' : 'Sign in');
  switchAuth.textContent = t(registering ? 'Sign in' : 'Create an account');
  authForm.elements.password.autocomplete = registering ? 'new-password' : 'current-password';
  accountMessage.textContent = '';
});

authForm.addEventListener('submit', async event => {
  event.preventDefault();
  submit.disabled = true;
  try {
    const fields = Object.fromEntries(new FormData(authForm));
    const url = registering ? '/api/register' : '/api/login';
    const user = await api(url, 'POST', fields);
    authForm.reset();
    showProfile(user);
  } catch (error) {
    accountMessage.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('logout').addEventListener('click', async () => {
  try {
    await api('/api/logout', 'POST');
    location.replace('account.html');
  } catch (error) {
    accountMessage.textContent = error.message;
  }
});

api('/api/me').then(showProfile).catch(error => {
  accountMessage.textContent = error.message;
});
