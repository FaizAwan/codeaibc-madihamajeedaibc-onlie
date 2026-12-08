<?php
// Create a new product for the logged-in tenant.
// Uses the shared helpers from api/_bootstrap.php.
require_once __DIR__ . '/../_bootstrap.php';

require_login();
$tenantId = tenant_guard();

$data = body();
require_fields($data, ['name', 'category', 'price', 'stock']);

$name     = clean($data['name']);
$category = clean($data['category']);
$price    = filter_var($data['price'], FILTER_VALIDATE_FLOAT);
$stock    = filter_var($data['stock'], FILTER_VALIDATE_INT);

if ($name === '' || mb_strlen($name) > 150) {
    json_error('Product name is required (max 150 characters).', 422);
}
if ($category === '' || mb_strlen($category) > 80) {
    json_error('Category is required (max 80 characters).', 422);
}
if ($price === false || $price < 0) {
    json_error('Price must be a valid number greater than or equal to 0.', 422);
}
if ($stock === false || $stock < 0) {
    json_error('Stock must be a whole number greater than or equal to 0.', 422);
}

$pdo = db();
$stmt = $pdo->prepare(
    'INSERT INTO products (tenant_id, name, category, price, stock)
     VALUES (:tenant_id, :name, :category, :price, :stock)'
);
$stmt->execute([
    ':tenant_id' => $tenantId,
    ':name'      => $name,
    ':category'  => $category,
    ':price'     => round($price, 2),
    ':stock'     => $stock,
]);

json_out([
    'ok'         => true,
    'message'    => 'Product added successfully.',
    'product_id' => (int) $pdo->lastInsertId(),
], 201);