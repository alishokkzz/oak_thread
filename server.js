require('dotenv').config();
const express = require('express');
const path = require('node:path');
const { Pool } = require('pg');

const { auth, requireRole } = require('./auth');
const app = express();
const db = new Pool();
const port = Number(process.env.PORT || 3000);
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));

auth(app, db);
require('./orders')(app, db);
const admin = requireRole('admin');

app.get('/api/products', async (req, res) => {
  const result = await db.query('SELECT * FROM products ORDER BY id DESC');
  res.json(result.rows);
});

// Без этой проверки вызов trim() мог бы сломаться на числе или пустом поле.
function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// 2. Администратор добавляет товар.
app.post('/api/products', admin, async (req, res) => {
  const data = req.body || {};
  const name = clean(data.name);
  const category = clean(data.category);
  const price = data.price;
  const image = clean(data.image);
  const description = clean(data.description);

  if (!name || name.length > 120 || !description || description.length > 600) {
    return res.status(400).json({ error: 'Enter a name (1–120 characters) and a description.' });
  }
  if (!['women', 'men', 'outerwear', 'accessories'].includes(category)) {
    return res.status(400).json({ error: 'Select a valid category.' });
  }
  if (!Number.isInteger(price) || price <= 0 || price > 2147483647) {
    return res.status(400).json({ error: 'Enter a positive whole price in dollars.' });
  }
  if (image.length > 2048 || !URL.canParse(image) || new URL(image).protocol !== 'https:') {
    return res.status(400).json({ error: 'Use an HTTPS image URL.' });
  }

  // Значения передаются отдельным массивом. $1 соответствует name, $2 — category.
  const result = await db.query(
    `INSERT INTO products (name, category, price, image, description)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [name, category, price, image, description]
  );
  res.status(201).json(result.rows[0]);
});

// 3. Номер товара берём из адреса. Успешный ответ 204 не содержит тела.
app.delete('/api/products/:id', admin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  const result = await db.query('DELETE FROM products WHERE id = $1', [id]);
  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  res.status(204).end();
});

// 4. Подписка с главной страницы. Повторяем проверку даже после проверки в браузере.
app.post('/api/subscriptions', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Please enter a valid email.' });
  }
  const result = await db.query(
    `INSERT INTO subscriptions (email) VALUES ($1)
     ON CONFLICT (email) DO NOTHING RETURNING id`,
    [email]
  );
  if (result.rowCount === 0) {
    return res.status(400).json({ error: 'This email is already subscribed.' });
  }
  res.status(201).json({ message: 'Subscription saved.' });
});

// 5. Список для администратора.
app.get('/api/subscriptions', admin, async (req, res) => {
  const result = await db.query('SELECT * FROM subscriptions ORDER BY id DESC');
  res.json(result.rows);
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Page not found.' }));

app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  console.error(err.code, err.message);
  res.status(500).json({ error: 'Service unavailable. Please try again.' });
});

app.listen(port, '127.0.0.1', () => console.log('Oak & Thread · http://localhost:' + port));
