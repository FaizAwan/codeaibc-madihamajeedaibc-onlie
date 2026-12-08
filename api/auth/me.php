<?php
// Returns the logged-in user (used by app pages to show the name and guard screens).
require_once __DIR__ . '/../_bootstrap.php';
$user = require_login();
json_out(['ok' => true, 'user' => $user]);