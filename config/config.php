<?php
// ----------------------------------------------------------------------------
// config/config.php
// Central configuration. Edit values here instead of inside page files.
// ----------------------------------------------------------------------------

// Database connection (MySQL / MariaDB).
define('DB_HOST', 'localhost');
define('DB_NAME', 'aibc_app');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

// Site identity.
define('SITE_NAME', 'AIBC');

// Single source of truth for the public contact email.
// Used by the contact form API and any mail / notification logic.
define('SITE_CONTACT_EMAIL', 'aibc1.madihamajeed@gmail.com');

// Session / security.
define('SESSION_NAME', 'aibc_session');