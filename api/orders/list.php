<?php
// GET api/orders/list.php - orders of the logged-in buyer (tenant-scoped)
require_once __DIR__ . '/../_bootstrap.php';

$user = require_login();
tenant_guard($user);
if ($user['role'] !== 'buyer') json_error('Only buyers can view this list.', 403);

$pdo = db();
$stmt = $pdo->prepare(
    'SELECT o.id, o.total_pkr, o.status, o.created_at,
            (SELECT t.note FROM order_tracking t
              WHERE t.order_id = o.id AND t.tenant_id = o.tenant_id
              ORDER BY t.id DESC LIMIT 1) AS last_note
     FROM orders o
     JOIN buyers b ON b.id = o.buyer_id AND b.tenant_id = o.tenant_id
     WHERE o.tenant_id = ? AND b.user_id = ?
     ORDER BY o.id DESC'
);
$stmt->execute([$user['tenant_id'], $user['id']]);

json_out(['data' => $stmt->fetchAll()]);