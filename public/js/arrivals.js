async function loadArrivals() {
  const grid = document.getElementById('arrivals');
  const status = document.getElementById('arrivals-status');
  const template = document.getElementById('arrival-template');
  try {
    const products = await api('/api/products');
    status.textContent = products.length ? '' : t('No new arrivals yet.');
    for (const product of products.slice(0, 3)) {
      const card = template.content.cloneNode(true);
      const image = card.querySelector('img');
      image.src = product.image;
      image.alt = product.name;
      card.querySelector('a').href = 'shop.html?product=' + product.id;
      card.querySelector('.product-name').textContent = product.name;
      card.querySelector('.product-price').textContent = '$' + product.price;
      grid.append(card);
    }
  } catch (error) {
    status.textContent = error.message;
  }
}
loadArrivals();
