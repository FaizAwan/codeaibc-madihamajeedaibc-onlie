# Online Marketplace SaaS (PHP + MySQL + StyleX)

## What is in this version (foundation)
- Public website: Home, About, Features, Services, Contact Us (saved to DB), Sign up, Login.
- Multi-tenant: every business table has tenant_id; the tenant guard checks it and blocks unpaid/expired tenants.
- Secure login with password_hash / password_verify and prepared statements (PDO).
- Subscription: sign up with a payment method (PKR 6,000/month), pending until a super admin approves.
- Role dashboards (admin, seller, buyer, delivery) with AJAX totals.
- Shared StyleX stylesheet (css/stylex.css) with print styles for reports.

## How to run on your computer (beginner steps)
1. Install XAMPP (or WAMP/MAMP). Start Apache and MySQL.
2. Copy this folder into `htdocs/marketplace/`.
3. Open phpMyAdmin, create database `marketplace_saas`.
4. Import `database/schema.sql`, then `database/seed.sql`.
5. Edit `config/config.php` if your MySQL user/password differ.
6. Open `http://localhost/marketplace/index.html`.
7. Super admin login: admin@marketplace.test / Admin@12345 (change it after the first login).

## Next modules to add (same pattern)
Each module is one PHP file in `api/<module>/` plus one HTML page in `app/<role>/`:
products, cart & checkout (order + stock + seller balance inside one transaction),
order tracking, reviews, returns, seller payouts, reports, and the super admin panel
(tenants, plans, approving subscription payments).