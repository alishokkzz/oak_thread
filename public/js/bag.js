const bag = document.getElementById('bag-items');
const bagStatus = document.getElementById('bag-status');
const buy = document.getElementById('buy');
const historyList = document.getElementById('history');

async function loadBag(confirmation = '') {
  try {
    const items = await api('/api/cart');
    bag.replaceChildren();
    let total = 0;
    for (const item of items) {
      bag.append(bagRow(item));
      total += item.price * item.quantity;
    }
    if (!items.length) bag.textContent = t('Your bag is empty.');
    document.getElementById('total').textContent = t('Total') + ' · $' + total;
    document.getElementById('checkout').hidden = !items.length;

    const orders = await api('/api/orders');
    historyList.replaceChildren();
    if (!orders.length) historyList.textContent = t('No orders yet.');
    for (const order of orders) historyList.append(orderRow(order));
  } catch (error) {
    bagStatus.textContent = confirmation
      ? confirmation + ' · ' + t('Refresh the page to see updated orders and bag.')
      : error.message;
  }
}

function bagRow(item) {
  const row = element('article', '', 'bag-row');
  const photo = element('img');
  photo.src = item.image;
  photo.alt = item.name;
  const details = element('div');
  details.append(element('strong', item.name), element('p', '$' + item.price * item.quantity));
  row.append(photo, details);

  function action(label, quantity) {
    const button = element('button', label);
    button.disabled = quantity > 99;
    button.setAttribute('aria-label', label + ' ' + item.name);
    button.addEventListener('click', () => changeBag(item.id, quantity));
    return button;
  }
  const minus = action('−', item.quantity - 1);
  minus.disabled = item.quantity === 1;
  row.append(minus, element('span', item.quantity), action('+', item.quantity + 1), action(t('Remove'), 0));
  return row;
}

async function changeBag(id, quantity) {
  bagStatus.textContent = '';
  bag.inert = true;
  buy.disabled = true;
  try {
    if (quantity === 0) await api('/api/cart/' + id, 'DELETE');
    else await api('/api/cart/' + id, 'PUT', { quantity });
    await loadBag();
  } catch (error) {
    bagStatus.textContent = error.message;
  } finally {
    bag.inert = false;
    buy.disabled = false;
  }
}

buy.addEventListener('click', async () => {
  buy.disabled = true;
  bag.inert = true;
  try {
    const order = await api('/api/orders', 'POST');
    const confirmation = t('Order placed') + ' #' + order.id;
    bagStatus.textContent = confirmation;
    bag.replaceChildren();
    document.getElementById('checkout').hidden = true;
    await loadBag(confirmation);
  } catch (error) {
    bagStatus.textContent = error.message;
  } finally {
    buy.disabled = false;
    bag.inert = false;
  }
});
