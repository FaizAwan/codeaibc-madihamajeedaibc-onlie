# Online Marketplace SaaS (PHP + MySQL)

A beginner-friendly, multi-tenant marketplace. Each business (tenant) has its own
isolated data. The public website is in the project root; the app screens are in `app/`.

## Requirements
- PHP 8.1+ with PDO MySQL (XAMPP, WAMP or MAMP is easiest)
- MySQL 8 or MariaDB 10.5+
- A modern browser

## Folder structure
- `index.html`, `about.html`, `features.html`, `services.html`, `contact.html` - public website
- `login.html`, `signup.html` - authentication screens
- `app/buyer/` - buyer screens (dashboard, shop, orders, returns)
- `api/` - PHP JSON endpoints (fetch calls from the pages)
- `api/_bootstrap.php` - shared helpers: database, JSON replies, login check, tenant check
- `config/config.php` - database settings and app constants (edit this)
- `css/stylex.css` - the single stylesheet (StyleX) for every page
- `js/common.js` - shared AJAX helper (`api()`), alerts, modal, escaping, printing
- `js/app.js`, `js/shop.js`, `js/orders.js`, `js/returns.js` - page logic
- `database/schema.sql` - creates all tables (re-runnable)
- `database/seed.sql` - demo plan, demo tenant and demo users

## Setup
1. Copy the project into `htdocs` (XAMPP) so it runs at `http://localhost/onlie/`.
2. Open phpMyAdmin, import `database/schema.sql`, then `database/seed.sql`.
3. Edit `config/config.php` with your database name, user and password.
4. Open `http://localhost/onlie/` and click **Sign up**.

## Demo logins (after seed.sql)
Password for all demo users: `Demo@1234`
- Buyer: `buyer@demo.pk`

## How the multi-tenant check works
Every request reads the logged-in user from the session. That user row holds a
`tenant_id`. `tenant_guard()` loads the tenant's latest subscription. If it is
`unpaid` or `expired`, the API returns an error and the screen shows a renewal
message. Every SQL query also adds `WHERE tenant_id = ?`, so one tenant can
never read another tenant's rows.

## How stock and seller payments work (PKR example)
A buyer orders 2 units of a product priced PKR 1,500 (stock 10):
1. Line total = 2 x 1,500 = PKR 3,000. Order total = PKR 3,000.
2. Inside one transaction, stock drops from 10 to 8. If anything fails, the
   transaction rolls back and stock stays at 10.
3. Seller earns PKR 3,000 minus 10% commission = PKR 2,700 (the commission
   of PKR 300 goes to the platform).
4. If the order is returned and approved, stock returns to 10 and the seller's
   credit is reversed.

## Testing each role
- Buyer: log in, open Shop, add products to the cart, place an order,
  open Orders, and request a return on a delivered order.
- Seller, admin, delivery and super admin screens follow the same pattern
  (see `api/` for the endpoints added so far).

## Going live
Use HTTPS, set a strong database password, set `APP_DEBUG` to `false` in
`config/config.php`, and remove demo accounts before launch.