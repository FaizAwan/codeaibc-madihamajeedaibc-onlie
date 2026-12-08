<?php
// Saves a Contact Us message to the database.
require_once __DIR__ . '/../_bootstrap.php';

$data = body();
require_fields($data, ['name', 'email', 'message']);

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    json_error('Please enter a valid email.');
}

db()->prepare('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)')
    ->execute([clean($data['name']), clean($data['email']), clean($data['message'])]);

json_out(['ok' => true, 'message' => 'Thanks! Your message has been received.']);