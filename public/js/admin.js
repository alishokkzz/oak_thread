const adminStatus = document.getElementById('admin-status');
const refreshButton = document.getElementById('refresh');
const productForm = document.getElementById('product-form');

async function openPanel() {
  const user = await api('/api/me');
  if (user?.role !== 'admin') {
    location.replace('account.html');
    return;
  }
  document.getElementById('admin-area').hidden = false;
  refreshButton.hidden = false;
  await refresh();
}

async function refresh() {
  adminStatus.textContent = t('Loading…');
  refreshButton.disabled = true;
  try {
    await Promise.all([showProducts(), showSubscriptions(), showOrders()]);
    adminStatus.textContent = '';
  } finally {
    refreshButton.disabled = false;
  }
}

function showError(error) {
  adminStatus.textContent = error.message;
}

async function showSubscriptions() {
  const list = document.getElementById('subscriptions');
  const rows = await api('/api/subscriptions');
  list.textContent = rows.length ? '' : t('No subscriptions yet.');
  for (const entry of rows) {
    const row = element('div', '', 'admin-row');
    const date = new Date(entry.created_at).toLocaleString(locale);
    row.append(element('span', entry.email), element('small', date));
    list.append(row);
  }
}

async function showProducts() {
  const list = document.getElementById('admin-products');
  const items = await api('/api/products');
  list.textContent = items.length ? '' : t('No products yet.');
  for (const item of items) {
    const row = element('div', '', 'admin-row');
    const remove = element('button', t('Delete'), 'text-link');
    remove.addEventListener('click', async () => {
      if (!confirm(t('Delete product?') + ' ' + item.name)) return;
      remove.disabled = true;
      try {
        await api('/api/products/' + item.id, 'DELETE');
        row.remove();
        if (!list.children.length) list.textContent = t('No products yet.');
        adminStatus.textContent = t('Product deleted.');
      } catch (error) {
        showError(error);
        remove.disabled = false;
        showProducts().catch(showError);
      }
    });
    row.append(element('span', item.name + ' · $' + item.price), remove);
    list.append(row);
  }
}

productForm.addEventListener('submit', async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(productForm));
  data.price = Number(data.price);
  const button = productForm.querySelector('button');
  button.disabled = true;
  try {
    await api('/api/products', 'POST', data);
    productForm.reset();
    adminStatus.textContent = t('Product added.');
    await showProducts().catch(() => {
      adminStatus.textContent = t('Product added. Refresh the list to see it.');
    });
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
});

async function showOrders() {
  const list = document.getElementById('admin-orders');
  const orders = await api('/api/admin/orders');
  list.textContent = orders.length ? '' : t('No orders yet.');
  for (const order of orders) {
    const row = orderRow(order, true);
    const select = element('select');
    select.setAttribute('aria-label', t('Order status') + ' #' + order.id);
    for (const status of ['New', 'Ready', 'Completed', 'Cancelled']) {
      select.add(new Option(t(status), status));
    }
    select.value = order.status;
    select.addEventListener('change', async () => {
      select.disabled = true;
      try {
        await api('/api/admin/orders/' + order.id, 'PATCH', { status: select.value });
        order.status = select.value;
        adminStatus.textContent = t('Status updated.');
      } catch (error) {
        select.value = order.status;
        showError(error);
      } finally {
        select.disabled = false;
      }
    });
    row.append(select);
    list.append(row);
  }
}

refreshButton.addEventListener('click', () => refresh().catch(showError));
openPanel().catch(showError);
