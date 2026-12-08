<?php
// GET api/dashboard/stats.php - totals for the logged-in buyer (tenant-scoped)
require_once __DIR__ . '/../_bootstrap.php';

$user = require_login();
tenant_guard($user);

function scalar(PDO $pdo, string $sql, array $params): float {
    $s = $pdo->prepare($sql);
    $s->execute($params);
    return (float)$s->fetchColumn();
}

$pdo = db();
$t   = (int)$user['tenant_id'];
$uid = (int)$user['id'];

if ($user['role'] === 'buyer') {
    $orders = scalar($pdo,
        'SELECT COUNT(*) FROM orders o JOIN buyers b ON b.id = o.buyer_id AND b.tenant_id = o.tenant_id
         WHERE o.tenant_id = ? AND b.user_id = ?', [$t, $uid]);
    $spent = scalar($pdo,
        'SELECT COALESCE(SUM(o.total_pkr),0) FROM orders o JOIN buyers b ON b.id = o.buyer_id AND b.tenant_id = o.tenant_id
         WHERE o.tenant_id = ? AND b.user_id = ?', [$t, $uid]);
    $returns = scalar($pdo,
        'SELECT COUNT(*) FROM returns r JOIN buyers b ON b.id = r.buyer_id AND b.tenant_id = r.tenant_id
         WHERE r.tenant_id = ? AND b.user_id = ? AND r.status = "requested"', [$t, $uid]);
    json_out(['data' => ['orders' => $orders, 'spent' => $spent, 'returns' => $returns]]);
}

json_error('Dashboard not available for this role yet.', 403);