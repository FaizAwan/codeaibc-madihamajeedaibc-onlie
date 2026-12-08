# Madi Mart

Madi Mart is an online marketplace web application built with plain HTML, StyleX CSS, JavaScript (fetch with JSON) and PHP with MySQL.

## Setup

1. Create the database and import `database/schema.sql` (and optionally `database/seed.sql`).
2. Copy `config/.env.example` to `config/.env` and set your database details.
3. Run locally with `php -S localhost:8000` and open `http://localhost:8000/index.html`.

## Structure

- `api/` - PHP endpoints that return JSON
- `app/buyer/` - buyer screens (dashboard, shop, orders, returns)
- `js/` - page scripts that call the API with fetch
- `css/stylex.css` - the shared stylesheet
- `database/` - schema and seed data