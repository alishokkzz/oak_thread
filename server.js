require('dotenv').config();
const express = require('express');
const path = require('node:path');
const { Pool } = require('pg');

const app = express();
const db = new Pool();
const port = Number(process.env.PORT || 3000);
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/products', async (req, res) => {
  const result = await db.query('SELECT * FROM products ORDER BY id DESC');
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
