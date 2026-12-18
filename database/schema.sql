-- Oak & Thread | PostgreSQL
-- Run this file first in a new database, then run seed.sql once.
-- The column names match the fields used by shop.js.

CREATE TABLE IF NOT EXISTS products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL CHECK (TRIM(name) <> ''),
    category    VARCHAR(30) NOT NULL
                CHECK (category IN ('women', 'men', 'outerwear', 'accessories')),
    price       INTEGER NOT NULL CHECK (price > 0),  -- whole US dollars
    image       TEXT NOT NULL CHECK (TRIM(image) <> ''),
    description TEXT NOT NULL CHECK (TRIM(description) <> '')
);

-- The server validates and lowercases the email before inserting it.
CREATE TABLE IF NOT EXISTS subscriptions (
    id         SERIAL PRIMARY KEY,
    email      VARCHAR(254) NOT NULL UNIQUE CHECK (TRIM(email) <> ''),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Accounts are an extension. Public registration always uses the default role.
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(254) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cart_items (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 99),
    PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    items JSONB NOT NULL CHECK (jsonb_array_length(items) > 0),
    total BIGINT NOT NULL CHECK (total > 0),
    status VARCHAR(12) NOT NULL DEFAULT 'New' CHECK (status IN ('New','Ready','Completed','Cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
