# Madi Mart

Madi Mart is a pink-themed e-commerce web app with a public website and a buyer dashboard. Customers can browse products, place orders, track order status, request returns, and contact support.

## Features

- Public pages: home, about, features, services and contact
- Signup, login and logout with a sidebar Login/Logout item
- Buyer dashboard, shop, orders and returns
- PHP API with prepared MySQL statements

## Setup

1. Import `database/schema.sql` and optionally `database/seed.sql` into MySQL.
2. Update `config/config.php` with your database credentials. The brand name is set once in `SITE_NAME`.
3. Serve the project folder with a local PHP server, for example `php -S localhost:8000`.
4. Open `http://localhost:8000/index.html`.

## Theme

Colours are defined as design tokens in `css/stylex.css` (the `--pink-*` scale and the semantic `--primary` colour).