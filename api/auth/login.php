<?php
// Login for all roles. Uses password_verify (never stores plain passwords).

require_once __DIR__ . '/../_bootstrap.php';

$data = body();
require_fields($data, ['email', 'password']);

$stmt = db()->prepare('SELECT id, tenant_id, name, email, password_hash, role FROM users WHERE email = ?');
$stmt->execute([strtolower(clean($data['email']))]);
$user = $stmt->fetch();

if (!$user || !password_verify($data['password'], $user['password_hash'])) {
    json_error('Wrong email or password.', 401);
}

// Regenerate the session ID to prevent session fixation attacks
session_regenerate_id(true);

$_SESSION['user'] = [
    'id'        => (int)$user['id'],
    'tenant_id' => $user['tenant_id'] !== null ? (int)$user['tenant_id'] : null,
    'name'      => $user['name'],
    'email'     => $user['email'],
    'role'      => $user['role'],
];

// Non-super-admin users must have an active, paid tenant
if ($user['role'] !== 'superadmin') {
    $t = db()->prepare('SELECT status, subscription_ends_at FROM tenants WHERE id = ?');
    $t->execute([$user['tenant_id']]);
    $tenant = $t->fetch();
    if (!$tenant || $tenant['status'] !== 'active' ||
        empty($tenant['subscription_ends_at']) || strtotime($tenant['subscription_ends_at']) < time()) {
        session_destroy();
        json_error('Your subscription is unpaid, expired or blocked. Please contact support.', 402);
    }
}

$redirect = [
    'superadmin' => 'app/superadmin/dashboard.html',
    'admin'      => 'app/admin/dashboard.html',
    'seller'     => 'app/seller/dashboard.html',
    'buyer'      => 'app/buyer/dashboard.html',
    'delivery'   => 'app/delivery/dashboard.html',
][$user['role']];

json_out(['ok' => true, 'user' => $_SESSION['user'], 'redirect' => $redirect]);