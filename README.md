# CodeAIBC Project: Run Guide

## Requirements
- PHP 8.0 or newer (with the `pdo_mysql` extension enabled)
- MySQL 8 or MariaDB 10.4 or newer
- A local server: XAMPP, WAMP, MAMP, or the PHP built-in server

## 1. Create the database
1. Open phpMyAdmin (or the MySQL command line).
2. Create an empty database, for example `codeaibc`.
3. Import `database/schema.sql` first.
4. Then import `database/seed.sql` (it adds the sample data and test accounts).

Both files are safe to re-run because the schema drops and recreates tables.

## 2. Configure credentials
Open `config/config.php` and set the database host, name, user and password to match your local MySQL. Do not put real passwords in front-end files.

## 3. Start the server
Option A (XAMPP/WAMP/MAMP): copy the project folder into `htdocs` (or `www`), then open:
`http://localhost/<your-folder-name>/`

Option B (PHP built-in server): from the project folder run:
```
php -S localhost:8000
```
Then open `http://localhost:8000/`.

## 4. Check the setup
Open `http://localhost:8000/diagnostic.php` (or the matching URL on XAMPP). It reports:
- PHP version and whether `pdo_mysql` is loaded
- Whether `config/config.php` loads
- Whether the database connection works

Remove `diagnostic.php` before you publish the site.

## 5. Test accounts
Use the accounts listed at the top of `database/seed.sql`.

## Troubleshooting
- **"Could not connect to the database"**: check the credentials in `config/config.php`, and make sure MySQL is running.
- **Blank page or PHP error**: turn on `display_errors` locally, then read the first error line.
- **`pdo_mysql` missing**: enable `extension=pdo_mysql` in `php.ini` and restart the server.
- **404 on API calls**: open the site from the project root so the relative `api/` paths resolve.
- **Logged-in pages redirect to login**: log in first; sessions are required for the buyer pages.