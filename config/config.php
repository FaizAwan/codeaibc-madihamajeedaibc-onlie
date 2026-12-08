<?php
/* ==========================================================================
   Madi Mart - application configuration
   Credentials should be provided through environment variables in production.
   ========================================================================== */

declare(strict_types=1);

define('SITE_NAME', 'Madi Mart');
define('SITE_TAGLINE', 'Shop smarter with Madi Mart');
define('SITE_URL', getenv('SITE_URL') ?: 'http://localhost:8000');
define('SITE_LOGO', 'favicon.svg');
define('SUPPORT_EMAIL', getenv('SUPPORT_EMAIL') ?: 'support@madimart.local');

define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'madi_mart');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_CHARSET', 'utf8mb4');

define('MAIL_FROM_NAME', SITE_NAME);
define('MAIL_FROM_EMAIL', SUPPORT_EMAIL);