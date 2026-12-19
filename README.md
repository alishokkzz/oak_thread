# Oak & Thread

We built Oak & Thread for people who want to browse everyday clothing and find our stores in Almaty and Astana. Visitors can search the collection and join the newsletter. Customers can save items in a bag, place a demo order and check its status. Our admin panel lets staff update the catalog, view subscriptions and manage orders. The shop stores orders and email addresses in PostgreSQL. It does not charge cards or send emails.

[Project slides](docs/presentation.pdf) · [Original Midterm 2 website](https://github.com/alishokkzz/oak_thread/tree/8b7e584e84806e4e8d0d9b0c406814dbc1e8c094)

## Team

| GitHub | Main contribution |
| --- | --- |
| [alishokkzz](https://github.com/alishokkzz) | Express server, PostgreSQL setup, sign-in, newsletter and shared navigation |
| [sholpansarsenbekova](https://github.com/sholpansarsenbekova) | Catalog, search, filters, sorting, product details and new arrivals |
| [lunarakudaibergenkyzy](https://github.com/lunarakudaibergenkyzy) | Shopping bag, quantity changes, checkout and order history |
| [Rubickstealer](https://github.com/Rubickstealer) | Admin panel, product management, subscription list and order status |

## Features

- The home page shows the three newest products. Each card opens that product in the shop.
- Search, category filters and sorting work together. Customers can change quantities before checkout.
- Each order keeps the product names and prices from checkout, even if staff remove a product later.
- Visitors can switch between English, Russian and Kazakh and choose a light or dark theme.

## Technologies and structure

We use HTML, CSS and plain JavaScript in the browser, Node.js with Express 5 on the server, and PostgreSQL through the `pg` package.

| Location | What it contains |
| --- | --- |
| [public](public/) | The six pages, styles and browser scripts |
| [server.js](server.js) | Static files, product and newsletter routes, error handling |
| [auth.js](auth.js) | Registration, sign-in, sessions and role checks |
| [orders.js](orders.js) | Bag, checkout, order history and status changes |
| [database](database/) | Table definitions, ten sample products, setup and admin access |

## Local setup

1. Install Git, Node.js 22 or 24 with npm, and PostgreSQL. Start PostgreSQL.
2. In pgAdmin, connect to the local server. Right-click **Databases**, select **Create → Database** and name it `oak_thread`. Skip this step if the database already exists.
3. Open a terminal and run the following commands. On Windows PowerShell you can use `npm.cmd` in place of `npm`.

   ```sh
   git clone https://github.com/alishokkzz/oak_thread.git
   cd oak_thread
   npm ci
   ```

4. Copy [.env.example](.env.example) to `.env` in the project root. In PowerShell use `Copy-Item .env.example .env`. On macOS or Linux use `cp .env.example .env`. Keep your existing `.env` if you already have one.
5. Set `PGUSER` and `PGPASSWORD` to your local PostgreSQL credentials. Check `PGHOST`, `PGPORT` and `PGDATABASE=oak_thread`. Use double quotes around a password containing a # character. Keep `.env` private.
6. Create the tables and start the shop.

   ```sh
   npm run setup
   npm start
   ```

   Setup runs [schema.sql](database/schema.sql) and loads [seed.sql](database/seed.sql) only when the catalog is empty. On later visits, run just `npm start`.
7. Open [the shop](http://localhost:3000/) using the running Node.js server. [The catalog API](http://localhost:3000/api/products) returns ten products on a fresh database. Product photos load from Unsplash and need internet access.

### Customer and admin accounts

Open [My account](http://localhost:3000/account.html) and choose **Create an account**. Use an email and a password of 8 to 128 characters. New accounts start as customers.

To manage the shop, register a separate account. In a second terminal in the project root, replace the example email with the registered address and run this command.

```sh
node database/make-admin.js owner@example.com
```

Sign in with that account or refresh its profile. Choose **My account → Admin panel**. Only admins see this button. To test both roles at once, open the customer account in a private window.

Stop the server with Ctrl+C. After a restart, sign in again. Products, subscriptions, bags and orders stay in the database.

## Fixes

| Feedback or issue | What we changed | Files |
| --- | --- | --- |
| The theme switch looked out of place in the middle of the header. | We moved it to the right beside language and account controls. The theme stays the same across pages. | `public/*.html`, `public/style.css`, `public/js/common.js` |
| Some links led to the top of the page. | We linked the stores to maps and added footer links to the newsletter and opening hours. | `public/stores.html`, `public/*.html` |
| The product dialog started with an empty image source. | We set an initial image and update it when a visitor selects a product. | `public/shop.html`, `public/js/shop.js` |
| The newsletter form showed success before saving the address. | We wait for the server and show an error for a duplicate email. | `public/js/index.js`, `public/js/common.js`, `server.js` |
| The menu and forms could overflow on small screens. | We added a collapsible menu and stacked fields on narrow screens. | `public/style.css`, `public/js/common.js` |

## API

The browser sends JSON. Errors return an `error` message. A successful delete has no response body. Protected routes return 401 for a guest and 403 for the wrong role.

| Method | Route | Action | Success | Input error |
| --- | --- | --- | --- | --- |
| GET | `/api/products` | List products, newest first | 200 | — |
| POST | `/api/products` | Add a product as an admin | 201 | 400 |
| DELETE | `/api/products/:id` | Remove a product as an admin | 204 | 404 |
| POST | `/api/subscriptions` | Save a newsletter email | 201 | 400 |
| GET | `/api/subscriptions` | List sign-ups as an admin | 200 | — |

A product needs a name, category, positive whole-dollar price, HTTPS image URL and description. A subscription needs one valid email address.

| Method | Route | Action |
| --- | --- | --- |
| POST | `/api/register`, `/api/login`, `/api/logout` | Create an account, start or end a session |
| GET | `/api/me` | Read the current account or return null |
| GET, POST | `/api/cart` | Read the bag or add a product |
| PUT, DELETE | `/api/cart/:id` | Change the quantity or remove a product |
| GET, POST | `/api/orders` | Read order history or check out |
| GET | `/api/admin/orders` | View all orders with customer emails |
| PATCH | `/api/admin/orders/:id` | Set the status to New, Ready, Completed or Cancelled |

## Database

| Table | Fields and rules |
| --- | --- |
| `products` | `id SERIAL` primary key, `name VARCHAR(120)`, `category VARCHAR(30)`, `price INTEGER` above zero, `image TEXT`, `description TEXT` |
| `subscriptions` | `id SERIAL` primary key, unique `email VARCHAR(254)`, `created_at TIMESTAMPTZ` |
| `users` | `id SERIAL` primary key, unique `email VARCHAR(254)`, `password_hash TEXT`, `role VARCHAR(10)` (customer or admin), `created_at TIMESTAMPTZ` |
| `cart_items` | `user_id` and `product_id` reference users and products and form the primary key. `quantity` ranges from 1 to 99. |
| `orders` | `id SERIAL` primary key, `user_id` references users, `items JSONB`, `total BIGINT`, `status VARCHAR(12)`, `created_at TIMESTAMPTZ` |
