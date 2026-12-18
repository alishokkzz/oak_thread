const { requireRole } = require('./auth');

function validId(id) {
  return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

module.exports = function orders(app, db) {
  const customer = requireRole('customer');
  const admin = requireRole('admin');

  app.get('/api/cart', customer, async (req, res) => {
    const result = await db.query(
      `SELECT p.id, p.name, p.price, p.image, c.quantity
       FROM cart_items c JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1 ORDER BY p.id`, [req.user.id]
    );
    res.json(result.rows);
  });

  app.post('/api/cart', customer, async (req, res) => {
    const id = req.body?.productId;
    if (!validId(id)) return res.status(400).json({ error: 'Invalid product.' });
    const result = await db.query(
      `INSERT INTO cart_items (user_id, product_id)
       SELECT $1, id FROM products WHERE id = $2
       ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart_items.quantity + 1
       WHERE cart_items.quantity < 99 RETURNING quantity`, [req.user.id, id]
    );
    if (!result.rowCount) return res.status(400).json({ error: 'Unavailable product or limit reached.' });
    res.status(201).json(result.rows[0]);
  });

  app.put('/api/cart/:id', customer, async (req, res) => {
    const id = Number(req.params.id);
    const quantity = req.body?.quantity;
    if (!validId(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ error: 'Choose a quantity from 1 to 99.' });
    }
    const result = await db.query(
      'UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3',
      [quantity, req.user.id, id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Product not found.' });
    res.status(204).end();
  });

  app.delete('/api/cart/:id', customer, async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid product.' });
    const result = await db.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [req.user.id, id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Product not found.' });
    res.status(204).end();
  });

  // One statement: move only this buyer's items into a dated price snapshot.
  app.post('/api/orders', customer, async (req, res) => {
    const result = await db.query(
      `WITH bag AS (
          DELETE FROM cart_items WHERE user_id = $1 RETURNING product_id, quantity
       )
       INSERT INTO orders (user_id, items, total)
       SELECT $1, jsonb_agg(jsonb_build_object('name', p.name, 'price', p.price, 'quantity', b.quantity)),
              SUM(p.price::bigint * b.quantity)
       FROM bag b JOIN products p ON p.id = b.product_id
       HAVING COUNT(*) > 0 RETURNING *`, [req.user.id]
    );
    if (!result.rowCount) return res.status(400).json({ error: 'Your bag is empty.' });
    res.status(201).json(result.rows[0]);
  });

  app.get('/api/orders', customer, async (req, res) => {
    const result = await db.query('SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC', [req.user.id]);
    res.json(result.rows);
  });

  app.get('/api/admin/orders', admin, async (req, res) => {
    const result = await db.query(
      'SELECT o.*, u.email FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC'
    );
    res.json(result.rows);
  });

  app.patch('/api/admin/orders/:id', admin, async (req, res) => {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!validId(id) || !['New', 'Ready', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    const result = await db.query('UPDATE orders SET status = $1 WHERE id = $2', [status, id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Order not found.' });
    res.status(204).end();
  });
};
