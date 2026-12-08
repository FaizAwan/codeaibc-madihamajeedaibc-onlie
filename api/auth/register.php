<?php
// Sign up: creates a tenant (business), its admin user, and a pending
// subscription payment. The tenant stays blocked until a super admin
// approves the payment (or a gateway confirms it).

require_once __DIR__ . '/../_bootstrap.php';

$data = body();
require_fields($data, ['business_name', 'name', 'email', 'password', 'payment_method']);

$email = strtolower(clean($data['email']));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_error('Please enter a valid email.');
}
if (strlen($data['password']) < 8) {
    json_error('Password must be at least 8 characters.');
}
$allowedMethods = ['jazzcash', 'easypaisa', 'card', 'bank_transfer'];
if (!in_array($data['payment_method'], $allowedMethods, true)) {
    json_error('Invalid payment method.');
}

$pdo = db();
$check = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$check->execute([$email]);
if ($check->fetch()) {
    json_error('This email is already registered.', 409);
}

$config = require __DIR__ . '/../../config/config.php';
$price  = (float)$config['app']['plan_price'];

try {
    $pdo->beginTransaction();

    // 1. Tenant (business) starts blocked until payment is approved
    $pdo->prepare('INSERT INTO tenants (name, email, status) VALUES (?, ?, ?)')
        ->execute([clean($data['business_name']), $email, 'blocked']);
    $tenantId = (int)$pdo->lastInsertId();

    // 2. Admin user for this tenant
    $pdo->prepare('INSERT INTO users (tenant_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)')
        ->execute([$tenantId, clean($data['name']), $email,
                   password_hash($data['password'], PASSWORD_DEFAULT), 'admin']);

    // 3. Pending subscription payment (PKR 6,000)
    $pdo->prepare('INSERT INTO subscription_payments (tenant_id, amount, method, reference, status)
                   VALUES (?, ?, ?, ?, ?)')
        ->execute([$tenantId, $price, $data['payment_method'],
                   clean($data['payment_reference'] ?? ''), 'pending']);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    json_error('Could not create account. Please try again.', 500);
}

json_out([
    'ok' => true,
    'message' => 'Account created. Your payment of PKR ' . number_format($price) .
                 ' is pending approval. You can log in after a super admin approves it.',
]);