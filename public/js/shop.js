const grid = document.getElementById('products-grid');
const filters = document.querySelectorAll('.filter-btn');
const search = document.getElementById('search-input');
const sort = document.getElementById('sort-select');
const statusLine = document.getElementById('catalog-status');
const dialog = document.getElementById('product-modal');
const addButton = document.getElementById('add-item');
const bagMessage = document.getElementById('bag-message');
const params = new URLSearchParams(location.search);
let products = [];
let selected;
let category = 'all';

async function loadProducts() {
  statusLine.textContent = t('Loading…');
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error();
    products = await response.json();
    statusLine.textContent = '';
    const fromHome = params.get('category');
    if ([...filters].some(button => button.dataset.category === fromHome)) category = fromHome;
    render();
    const item = products.find(product => product.id === Number(params.get('product')));
    if (item) openProduct(item);
  } catch {
    statusLine.textContent = t('Could not load products. Please try again.');
    document.getElementById('retry').hidden = false;
  }
}

function render() {
  const query = search.value.trim().toLowerCase();
  const shown = products.filter(product => {
    const matches = category === 'all' || product.category === category;
    return matches && product.name.toLowerCase().includes(query);
  });
  if (sort.value === 'price-asc') shown.sort((a, b) => a.price - b.price);
  if (sort.value === 'price-desc') shown.sort((a, b) => b.price - a.price);
  if (sort.value === 'name-asc') shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort.value === 'name-desc') shown.sort((a, b) => b.name.localeCompare(a.name));

  for (const button of filters) {
    const active = button.dataset.category === category;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  grid.replaceChildren();
  document.getElementById('empty-message').hidden = shown.length !== 0 || Boolean(statusLine.textContent);
  for (const item of shown) {
    const card = document.getElementById('product-template').content.cloneNode(true);
    const image = card.querySelector('img');
    image.src = item.image;
    image.alt = item.name;
    card.querySelector('.product-name').textContent = item.name;
    card.querySelector('.product-price').textContent = '$' + item.price;
    card.querySelector('button').addEventListener('click', () => openProduct(item));
    grid.append(card);
  }
}

function openProduct(item) {
  selected = item;
  const image = document.getElementById('modal-img');
  image.src = item.image;
  image.alt = item.name;
  document.getElementById('modal-name').textContent = item.name;
  document.getElementById('modal-category').textContent = t(item.category[0].toUpperCase() + item.category.slice(1));
  document.getElementById('modal-price').textContent = '$' + item.price;
  document.getElementById('modal-desc').textContent = item.description;
  bagMessage.textContent = '';
  dialog.showModal();
  document.body.classList.add('no-scroll');
}

for (const button of filters) {
  button.addEventListener('click', () => {
    category = button.dataset.category;
    render();
  });
}
search.addEventListener('input', render);
sort.addEventListener('change', render);
document.getElementById('retry').addEventListener('click', event => {
  event.target.hidden = true;
  loadProducts();
});
document.getElementById('modal-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => document.body.classList.remove('no-scroll'));

addButton.addEventListener('click', async () => {
  addButton.disabled = true;
  const item = selected;
  try {
    const user = await api('/api/me');
    if (!user) {
      location.href = 'account.html?product=' + item.id;
      return;
    }
    if (user.role !== 'customer') throw new Error(t('Use a customer account to shop.'));
    const row = await api('/api/cart', 'POST', { productId: item.id });
    if (selected === item) bagMessage.textContent = t('In your bag') + ' · ' + row.quantity;
  } catch (error) {
    if (selected === item) bagMessage.textContent = error.message;
  } finally {
    addButton.disabled = false;
  }
});
loadProducts();
