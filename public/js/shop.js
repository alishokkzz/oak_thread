const productsGrid  = document.getElementById('products-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput   = document.getElementById('search-input');
const sortSelect    = document.getElementById('sort-select');
const emptyMessage  = document.getElementById('empty-message');

const modal         = document.getElementById('product-modal');
const modalImg      = document.getElementById('modal-img');
const modalName     = document.getElementById('modal-name');
const modalCategory = document.getElementById('modal-category');
const modalPrice    = document.getElementById('modal-price');
const modalDesc     = document.getElementById('modal-desc');
const modalClose    = document.getElementById('modal-close');

const params = new URLSearchParams(location.search);
let activeCategory = 'all';

function renderCards(items) {
  productsGrid.textContent = '';

  if (items.length === 0) {
    emptyMessage.classList.remove('hidden');
    return;
  }
  emptyMessage.classList.add('hidden');

  items.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'product-img-wrap';

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    img.className = 'cover-image';
    img.loading = 'lazy';
    imgWrap.appendChild(img);

    const name = document.createElement('h3');
    name.className = 'product-name';
    name.textContent = product.name;

    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = '$' + product.price;

    card.appendChild(imgWrap);
    card.appendChild(name);
    card.appendChild(price);

    card.addEventListener('click', () => openModal(product));

    productsGrid.appendChild(card);
  });
}

function filterAndRender() {
  const query = searchInput.value.trim().toLowerCase();

  let result = products.filter((p) => {
    const matchCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });

  result = sortItems(result);
  renderCards(result);
}

function sortItems(items) {
  const value = sortSelect.value;
  const copy = [...items];

  if (value === 'price-asc') {
    copy.sort((a, b) => a.price - b.price);
  } else if (value === 'price-desc') {
    copy.sort((a, b) => b.price - a.price);
  } else if (value === 'name-asc') {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  } else if (value === 'name-desc') {
    copy.sort((a, b) => b.name.localeCompare(a.name));
  }

  return copy;
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.category;
    filterAndRender();
  });
});

searchInput.addEventListener('input', filterAndRender);
sortSelect.addEventListener('change', filterAndRender);

function openModal(product) {
  modalImg.src = product.image;
  modalImg.alt = product.name;
  modalName.textContent = product.name;
  modalCategory.textContent = product.category.charAt(0).toUpperCase() + product.category.slice(1);
  modalPrice.textContent = '$' + product.price;
  modalDesc.textContent = product.description;

  modal.classList.remove('modal--hidden');
  document.body.classList.add('no-scroll');
}

function closeModal() {
  modal.classList.add('modal--hidden');
  document.body.classList.remove('no-scroll');
}

modalClose.addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeModal();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('modal--hidden')) {
    closeModal();
  }
});

const statusLine = document.getElementById('catalog-status');
let products = [];

async function loadProducts() {
  statusLine.textContent = t('Loading…');
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error();
    products = await response.json();
    statusLine.textContent = '';
    const fromHome = params.get('category');
    if ([...filterButtons].some(button => button.dataset.category === fromHome)) {
      activeCategory = fromHome;
      for (const button of filterButtons) {
        button.classList.toggle('active', button.dataset.category === activeCategory);
      }
    }
    filterAndRender();
    const item = products.find(product => product.id === Number(params.get('product')));
    if (item) openModal(item);
  } catch {
    statusLine.textContent = t('Could not load products. Please try again.');
    document.getElementById('retry').hidden = false;
  }
}

document.getElementById('retry').addEventListener('click', event => {
  event.target.hidden = true;
  loadProducts();
});
loadProducts();
