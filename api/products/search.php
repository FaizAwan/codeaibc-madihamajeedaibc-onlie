<?php
// GET api/products/search.php?q=&category=
// Returns products of the logged-in tenant only.
require_once __DIR__ . '/../_bootstrap.php';

$user = require_login();
tenant_guard($user);

$q        = clean($_GET['q'] ?? '');
$category = clean($_GET['category'] ?? '');

$pdo = db();

// Categories for the filter dropdown (this tenant only)
$cats = $pdo->prepare('SELECT DISTINCT category FROM products WHERE tenant_id = ? AND status = "active" ORDER BY category');
$cats->execute([$user['tenant_id']]);
$categories = array_column($cats->fetchAll(), 'category');

$sql = 'SELECT p.id, p.name, p.category, p.price_pkr, p.stock, s.shop_name
        FROM products p
        JOIN sellers s ON s.id = p.seller_id AND s.tenant_id = p.tenant_id
        WHERE p.tenant_id = ? AND p.status = "active"';
$params = [$user['tenant_id']];

if ($q !== '') {
    $sql .= ' AND (p.name LIKE ? OR p.description LIKE ?)';
    $params[] = '%' . $q . '%';
    $params[] = '%' . $q . '%';
}
if ($category !== '') {
    $sql .= ' AND p.category = ?';
    $params[] = $category;
}
$sql .= ' ORDER BY p.name LIMIT 100';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

json_out(['data' => $stmt->fetchAll(), 'categories' => $categories]);