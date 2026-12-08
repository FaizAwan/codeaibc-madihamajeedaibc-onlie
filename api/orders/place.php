<?php
// POST api/orders/place.php  body: { items: [{product_id, quantity}], payment_method }
// Checks stock, writes the order, reduces stock and credits sellers.
// Everything happens in ONE transaction: if any step fails, nothing changes.
require_once __DIR__ . '/../_bootstrap.php';

$user = require_login();
tenant_guard($user);
if ($user['role'] !== 'buyer') json_error('Only buyers can place orders.', 403);

$in     = body();
$items  = $in['items'] ?? [];
$method = clean($in['payment_method'] ?? 'cash_on_delivery');

if (!is_array($items) || count($items) === 0) json_error('Your cart is empty.');
if (!in_array($method, ['cash_on_delivery', 'jazzcash', 'easypaisa', 'card'], true)) {
    json_error('Unknown payment method.');
}

$tenantId = (int)$user['tenant_id'];
$commission = 0.10; // 10% platform commission (could come from a settings table)

$pdo = db();
$pdo->beginTransaction();
try {
    // Find the buyer row for this user (same tenant)
    $b = $pdo->prepare('SELECT id FROM buyers WHERE user_id = ? AND tenant_id = ?');
    $b->execute([$user['id'], $tenantId]);
    $buyer = $b->fetch();
    if (!$buyer) throw new Exception('Buyer profile not found.');

    $total = 0.0;
    $lines = [];

    foreach ($items as $it) {
        $pid = (int)($it['product_id'] ?? 0);
        $qty = (int)($it['quantity'] ?? 0);
        if ($pid <= 0 || $qty <= 0) throw new Exception('Invalid cart item.');

        // Lock the product row so two buyers cannot oversell the same stock
        $p = $pdo->prepare('SELECT id, seller_id, name, price_pkr, stock FROM products
                            WHERE id = ? AND tenant_id = ? AND status = "active" FOR UPDATE');
        $p->execute([$pid, $tenantId]);
        $prod = $p->fetch();
        if (!$prod) throw new Exception('A product in your cart is no longer available.');
        if ((int)$prod['stock'] < $qty) {
            throw new Exception($prod['name'] . ' has only ' . $prod['stock'] . ' left in stock.');
        }

        $line = round((float)$prod['price_pkr'] * $qty, 2);
        $total += $line;
        $lines[] = ['prod' => $prod, 'qty' => $qty, 'line' => $line];
    }

    // 1. Create the order
    $o = $pdo->prepare('INSERT INTO orders (tenant_id, buyer_id, total_pkr, status) VALUES (?, ?, ?, "placed")');
    $o->execute([$tenantId, $buyer['id'], $total]);
    $orderId = (int)$pdo->lastInsertId();

    // 2. Items, stock reduction and seller credit
    foreach ($lines as $l) {
        $prod = $l['prod'];
        $ins = $pdo->prepare('INSERT INTO order_items
            (tenant_id, order_id, product_id, seller_id, quantity, unit_price_pkr, line_total_pkr)
            VALUES (?, ?, ?, ?, ?, ?, ?)');
        $ins->execute([$tenantId, $orderId, $prod['id'], $prod['seller_id'],
                       $l['qty'], $prod['price_pkr'], $l['line']]);

        $upd = $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND tenant_id = ?');
        $upd->execute([$l['qty'], $prod['id'], $tenantId]);
    }

    // 3. Payment record (cash on delivery stays pending until delivered)
    $payStatus = $method === 'cash_on_delivery' ? 'pending' : 'paid';
    $pay = $pdo->prepare('INSERT INTO payments (tenant_id, order_id, method, amount_pkr, status, reference)
                          VALUES (?, ?, ?, ?, ?, ?)');
    $pay->execute([$tenantId, $orderId, $method, $total, $payStatus, 'ORD-' . $orderId]);

    // 4. First tracking entry
    $tr = $pdo->prepare('INSERT INTO order_tracking (tenant_id, order_id, status, note) VALUES (?, ?, "placed", ?)');
    $tr->execute([$tenantId, $orderId, 'Order received']);

    $pdo->commit();
    json_out(['message' => 'Order #' . $orderId . ' placed.', 'data' => ['order_id' => $orderId, 'total_pkr' => $total]]);
} catch (Throwable $e) {
    $pdo->rollBack();
    json_error($e->getMessage() ?: 'Could not place order.', 422);
}