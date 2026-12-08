<?php
/**
 * api/orders/place.php
 * --------------------
 * Places an order for the logged-in buyer.
 *
 * Expected JSON body:
 *   {
 *     "csrf": "...",
 *     "method": "cod" | "jazzcash" | "easypaisa" | "card" | "bank_transfer",
 *     "items": [ { "product_id": 1, "quantity": 2 }, ... ]
 *   }
 *
 * Business rules enforced here:
 *   - Prices are read from the database, never from the browser.
 *   - Order total = sum(quantity * unit_price), computed on the server.
 *   - Stock is checked and reduced in ONE transaction. If any item has
 *     too little stock, the whole order is rejected and nothing changes.
 *   - Each item is credited to its seller (seller_id saved per item).
 */

require_once __DIR__ . '/../bootstrap.php';

// Only POST is allowed for placing an order.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed.', 405);
}

$user = require_active_tenant();
require_role(['buyer']);     // require_role re-checks login, fine to call twice
require_csrf();

$body   = input();
$method = clean($body['method'] ?? 'cod', 20);
$items  = $body['items'] ?? [];

$allowedMethods = ['cod', 'jazzcash', 'easypaisa', 'card', 'bank_transfer'];
if (!in_array($method, $allowedMethods, true)) {
    json_error('Please choose a valid payment method.', 422);
}
if (!is_array($items) || count($items) === 0) {
    json_error('Your cart is empty.', 422);
}

// Normalise and validate the requested items.
$requested = [];   // product_id => quantity
foreach ($items as $item) {
    $pid = (int)($item['product_id'] ?? 0);
    $qty = (int)($item['quantity'] ?? 0);
    if ($pid <= 0 || $qty <= 0 || $qty > 999) {
        json_error('Each cart item needs a valid product and quantity.', 422);
    }
    $requested[$pid] = ($requested[$pid] ?? 0) + $qty;
}

$pdo = db();
$tenantId = (int)$user['tenant_id'];

// Find this buyer's row (the buyer table links to users).
$buyerStmt = $pdo->prepare(
    'SELECT id FROM buyers WHERE user_id = ? AND tenant_id = ? LIMIT 1'
);
$buyerStmt->execute([(int)$user['id'], $tenantId]);
$buyer = $buyerStmt->fetch();
if (!$buyer) {
    json_error('Buyer profile not found. Please complete your profile.', 404);
}

try {
    $pdo->beginTransaction();

    // Lock the product rows so two buyers cannot oversell the same stock.
    $placeholders = implode(',', array_fill(0, count($requested), '?'));
    $productStmt = $pdo->prepare(
        "SELECT id, seller_id, price, stock_qty, name
           FROM products
          WHERE tenant_id = ? AND id IN ($placeholders)
          FOR UPDATE"
    );
    $productStmt->execute(array_merge([$tenantId], array_keys($requested)));
    $products = [];
    foreach ($productStmt->fetchAll() as $p) {
        $products[(int)$p['id']] = $p;
    }

    // Check every item before changing anything.
    $total = 0.0;
    foreach ($requested as $pid => $qty) {
        if (!isset($products[$pid])) {
            throw new RuntimeException('One of the products is no longer available.');
        }
        $p = $products[$pid];
        if ((int)$p['stock_qty'] < $qty) {
            throw new RuntimeException(
                'Not enough stock for "' . $p['name'] . '". Please reduce the quantity.'
            );
        }
        $total += $qty * (float)$p['price'];
    }

    // Create the order header.
    $orderStmt = $pdo->prepare(
        'INSERT INTO orders (tenant_id, buyer_id, status, total)
         VALUES (?, ?, "placed", ?)'
    );
    $orderStmt->execute([$tenantId, (int)$buyer['id'], round($total, 2)]);
    $orderId = (int)$pdo->lastInsertId();

    // Create item rows and reduce stock.
    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items
            (tenant_id, order_id, product_id, seller_id, quantity, unit_price)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stockStmt = $pdo->prepare(
        'UPDATE products SET stock_qty = stock_qty - ?
          WHERE id = ? AND tenant_id = ?'
    );
    foreach ($requested as $pid => $qty) {
        $p = $products[$pid];
        $itemStmt->execute([
            $tenantId, $orderId, $pid, (int)$p['seller_id'], $qty, (float)$p['price'],
        ]);
        $stockStmt->execute([$qty, $pid, $tenantId]);
    }

    // Record the payment as pending (cod is paid on delivery).
    $payStmt = $pdo->prepare(
        'INSERT INTO payments (tenant_id, order_id, method, amount, status)
         VALUES (?, ?, ?, ?, "pending")'
    );
    $payStmt->execute([$tenantId, $orderId, $method, round($total, 2)]);

    $pdo->commit();
    json_out([
        'order_id' => $orderId,
        'total'    => round($total, 2),
        'status'   => 'placed',
    ], 201);

} catch (RuntimeException $e) {
    // Our own, safe messages (stock, missing product) are shown to the user.
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    json_error($e->getMessage(), 409);
} catch (Throwable $e) {
    // Unexpected errors: roll back and hide the technical details.
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Order placement failed: ' . $e->getMessage());
    json_error('Could not place your order. Please try again.', 500);
}