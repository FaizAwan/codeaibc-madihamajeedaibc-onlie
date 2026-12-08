<?php
// Global application settings.
// Keep this file small and easy to read.

// The public name of the site. Shown in page titles, headers and emails.
const APP_NAME = 'Madi Mart';

// Base settings (add more as your project grows).
const APP_ENV = 'local';        // 'local' or 'production'
const APP_DEBUG = true;          // show error details only while developing

// Set the default timezone for dates and times.
date_default_timezone_set('Asia/Karachi');

// Show errors only in local development. Never expose them in production.
if (APP_DEBUG) {
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
} else {
    ini_set('display_errors', '0');
    error_reporting(0);
}