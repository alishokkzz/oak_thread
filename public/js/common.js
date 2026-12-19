const burger = document.querySelector('.burger-btn');
const menu = document.getElementById('menu');

function toggleMenu(open) {
  menu.classList.toggle('nav-menu--open', open);
  burger.setAttribute('aria-expanded', String(open));
}

burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('nav-menu--open')));
menu.addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
});
document.addEventListener('click', event => {
  if (!event.target.closest('header')) toggleMenu(false);
});

const theme = document.getElementById('theme-toggle');
function setTheme(dark) {
  document.body.classList.toggle('dark-theme', dark);
  theme.setAttribute('aria-pressed', String(dark));
}
setTheme(localStorage.getItem('theme') === 'dark');
theme.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark-theme');
  setTheme(dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
});

const topButton = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
  topButton.classList.toggle('back-top--hidden', window.scrollY < 300);
});
topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Only the initial page text is translated. User data is never interpreted as markup.
const language = document.getElementById('language');
language.value = locale;
document.documentElement.lang = locale;
language.addEventListener('change', () => {
  localStorage.setItem('language', language.value);
  location.reload();
});

if (locale !== 'en') {
  for (const element of document.body.querySelectorAll('*')) {
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        const key = node.textContent.trim();
        node.textContent = node.textContent.replace(key, t(key));
      }
    }
    for (const attr of ['placeholder', 'aria-label', 'alt']) {
      if (element.hasAttribute(attr)) element.setAttribute(attr, t(element.getAttribute(attr)));
    }
  }
}

// Shared by account, bag and administration. A 204 response has no JSON body.
async function api(url, method = 'GET', body) {
  const options = { method };
  if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }
  const response = await fetch(url, options).catch(() => {
    throw new Error(t('Could not reach the server. Please try again.'));
  });
  if (response.status === 204) return;
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(t('Open the shop through the Node.js server.'));
  }
  const data = await response.json();
  if (!response.ok) throw new Error(t(data.error));
  return data;
}

// Insert dynamic data as plain text.
function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  if (tag === 'button') node.type = 'button';
  node.className = className;
  node.textContent = text;
  return node;
}

function orderRow(order, isAdmin = false) {
  const row = element('article', '', 'order-row');
  const detail = element('div');
  detail.append(element('strong', '#' + order.id + ' · $' + order.total));
  if (isAdmin) detail.append(element('p', order.email));
  for (const item of order.items) {
    detail.append(element('p', item.name + ' × ' + item.quantity + ' · $' + item.price * item.quantity));
  }
  detail.append(element('small', new Date(order.created_at).toLocaleString(locale)));
  row.append(detail);
  if (!isAdmin) row.append(element('strong', t(order.status)));
  return row;
}
