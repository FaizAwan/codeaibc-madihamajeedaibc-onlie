<?php
// POST api/returns/create.php body: { order_id, reason }
// A buyer can return a delivered order once. Refund is the order total.
require_once __DIR__ . '/../_bootstrap.php';

$user = require_login();
tenant_guard($user);
if ($user['role'] !== 'buyer') json_error('Only buyers can request returns.', 403);

$in = body();
require_fields($in, ['order_id', 'reason']);
$orderId = (int)$in['order_id'];
$reason  = clean($in['reason']);
if (mb_strlen($reason) < 3) json_error('Please describe the reason.');

$tenantId = (int)$user['tenant_id'];
$pdo = db();
$pdo->beginTransaction();
try {
    // The order must belong to this buyer AND this tenant
    $q = $pdo->prepare(
        'SELECT o.id, o.status, o.total_pkr FROM orders o
         JOIN buyers b ON b.id = o.buyer_id AND b.tenant_id = o.tenant_id
         WHERE o.id = ? AND o.tenant_id = ? AND b.user_id = ? FOR UPDATE'
    );
    $q->execute([$orderId, $tenantId, $user['id']]);
    $order = $q->fetch();
    if (!$order) throw new Exception('Order not found.');
    if ($order['status'] !== 'delivered') throw new Exception('Only delivered orders can be returned.');

    $dup = $pdo->prepare('SELECT id FROM returns WHERE order_id = ? AND tenant_id = ?');
    $dup->execute([$orderId, $tenantId]);
    if ($dup->fetch()) throw new Exception('A return was already requested for this order.');

    $ins = $pdo->prepare('INSERT INTO returns (tenant_id, order_id, buyer_id, reason, status, refund_pkr)
        SELECT ?, o.id, o.buyer_id, ?, "requested", 0 FROM orders o WHERE o.id = ? AND o.tenant_id = ?');
    $ins->execute([$tenantId, $reason, $orderId, $tenantId]);

    $pdo->commit();
    json_out(['message' => 'Return requested. The seller will review it.']);
} catch (Throwable $e) {
    $pdo->rollBack();
    json_error($e->getMessage() ?: 'Could not create return.', 422);
}