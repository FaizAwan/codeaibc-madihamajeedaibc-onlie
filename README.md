# Madi Mart

Madi Mart is a multi-tenant online marketplace SaaS for Pakistan. Each business
gets its own private marketplace with seller shops, products, cart, checkout,
order tracking, reviews, returns and seller payouts. Pricing: PKR 6,000 per month.

## Folder structure

- `index.html`, `about.html`, `features.html`, `services.html`, `contact.html`: public website pages.
- `login.html`, `signup.html`: account pages.
- `app/buyer/`: buyer screens (dashboard, shop, orders, returns).
- `css/stylex.css`: the single stylesheet. All colours are CSS variables, so the theme is changed in one place.
- `js/common.js`: shared helpers (fetch wrapper, alerts, modal, search, escaping, printing).
- `js/public.js`, `js/shop.js`, `js/orders.js`, `js/returns.js`, `js/app.js`: page scripts.
- `api/`: PHP JSON endpoints (run on a PHP server).
- `config/config.php`: database settings.
- `database/schema.sql`, `database/seed.sql`: database tables and demo data.

## Theme

Madi Mart uses a pink palette. To change colours, edit the `:root` block at the top of `css/stylex.css`:

- `--primary` main pink for buttons and links
- `--primary-hover`, `--primary-active` darker pinks for states
- `--primary-soft` light pink tint for backgrounds
- `--background`, `--surface`, `--text`, `--text-muted`, `--border` neutral tones

## Running locally

1. Install XAMPP, WAMP or PHP 8 with MySQL.
2. Create a database named `madi_mart` and import `database/schema.sql`, then `database/seed.sql`.
3. Set your database user and password in `config/config.php`.
4. Put the folder in your web root and open `http://localhost/madi-mart/`.

## Notes

- Passwords are hashed with `password_hash`.
- Every table has a `tenant_id`, and every API query filters by it.
- Replace `https://example.com/` in the canonical and Open Graph tags with your real domain before publishing.