// Run locally after registering the intended administrator in the shop.
require('dotenv').config();
const { Pool } = require('pg');
const db = new Pool();
const email = (process.argv[2] || '').trim().toLowerCase();
db.query("UPDATE users SET role = 'admin' WHERE email = $1", [email])
  .then(result => {
    if (!result.rowCount) throw new Error('Register this account first.');
    console.log('Admin access granted. Refresh the account page.');
  })
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
