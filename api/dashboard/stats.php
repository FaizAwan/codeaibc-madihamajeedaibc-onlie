<?php
// Dashboard totals. Every query filters by tenant_id (multi-tenant safety).
require_once __DIR__ . '/../_bootstrap.php';

$guard = tenant_guard();
$tid   = $guard['tenant_id'];
$user  = $guard['user'];
$pdo   = db();

function scalar(PDO $pdo, string $sql, array $params): string
{
    $s = $pdo->prepare($sql);
    $s->execute($params);
    return (string)($s->fetchColumn() ?? 0);
}

$role = $user['role'];
$stats = [];

if ($role === 'admin') {
    $stats = [
        ['label' => 'Sellers',  'value' => scalar($pdo, 'SELECT COUNT(*) FROM sellers WHERE tenant_id = ?', [$tid])],
        ['label' => 'Products', 'value' => scalar($pdo, 'SELECT COUNT(*) FROM products WHERE tenant_id = ?', [$tid])],
        ['label' => 'Orders',   'value' => scalar($pdo, 'SELECT COUNT(*) FROM orders WHERE tenant_id = ?', [$tid])],
        ['label' => 'Revenue (PKR)', 'value' => scalar($pdo, "SELECT COALESCE(SUM(amount),0) FROM payments WHERE tenant_id = ? AND status='paid'", [$tid])],
    ];
} elseif ($role === 'seller') {
    $seller = $pdo->prepare('SELECT id, balance FROM sellers WHERE tenant_id = ? AND user_id = ?');
    $seller->execute([$tid, $user['id']]);
    $s = $seller->fetch();
    $sid = $s ? (int)$s['id'] : 0;
    $stats = [
        ['label' => 'My products', 'value' => scalar($pdo, 'SELECT COUNT(*) FROM products WHERE tenant_id = ? AND seller_id = ?', [$tid, $sid])],
        ['label' => 'Balance (PKR)', 'value' => $s ? (string)$s['balance'] : '0'],
    ];
} elseif ($role === 'buyer') {
    $buyer = $pdo->prepare('SELECT id FROM buyers WHERE tenant_id = ? AND user_id = ?');
    $buyer->execute([$tid, $user['id']]);
    $bid = (int)($buyer->fetchColumn() ?: 0);
    $stats = [
        ['label' => 'My orders', 'value' => scalar($pdo, 'SELECT COUNT(*) FROM orders WHERE tenant_id = ? AND buyer_id = ?', [$tid, $bid])],
        ['label' => 'Items in cart', 'value' => scalar($pdo, 'SELECT COALESCE(SUM(quantity),0) FROM cart_items WHERE tenant_id = ? AND buyer_id = ?', [$tid, $bid])],
    ];
} elseif ($role === 'delivery') {
    $stats = [
        ['label' => 'Orders to ship', 'value' => scalar($pdo, "SELECT COUNT(*) FROM orders WHERE tenant_id = ? AND status='placed'", [$tid])],
        ['label' => 'Delivered', 'value' => scalar($pdo, "SELECT COUNT(*) FROM orders WHERE tenant_id = ? AND status='delivered'", [$tid])],
    ];
}

json_out(['ok' => true, 'stats' => $stats]);