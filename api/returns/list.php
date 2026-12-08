<?php
// GET api/returns/list.php - return requests of the logged-in buyer (tenant-scoped)
require_once __DIR__ . '/../_bootstrap.php';

$user = require_login();
tenant_guard($user);
if ($user['role'] !== 'buyer') json_error('Only buyers can view this list.', 403);

$pdo = db();
$stmt = $pdo->prepare(
    'SELECT r.id, r.order_id, r.reason, r.status, r.refund_pkr
     FROM returns r
     JOIN buyers b ON b.id = r.buyer_id AND b.tenant_id = r.tenant_id
     WHERE r.tenant_id = ? AND b.user_id = ?
     ORDER BY r.id DESC'
);
$stmt->execute([$user['tenant_id'], $user['id']]);

json_out(['data' => $stmt->fetchAll()]);