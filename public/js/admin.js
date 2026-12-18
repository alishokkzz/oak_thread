const adminStatus = document.getElementById('admin-status');

async function openPanel() {
  const user = await api('/api/me');
  if (user?.role !== 'admin') {
    location.replace('account.html');
    return;
  }
  document.getElementById('admin-area').hidden = false;
  await refresh();
}

async function refresh() {
  adminStatus.textContent = t('Loading…');
  await showSubscriptions();
  adminStatus.textContent = '';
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

document.getElementById('refresh').addEventListener('click', () => refresh().catch(showError));
openPanel().catch(showError);
