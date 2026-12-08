<?php
/**
 * POST /api/products/create.php
 * Creates a new product for the logged-in user's tenant.
 * Expects JSON body: name, description, price, stock, category, image_url
 */
require_once __DIR__ . '/../_bootstrap.php';

$user = require_login();
tenant_guard($user);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$data = body();
require_fields($data, ['name', 'price', 'stock']);

// --- Name: 2 to 120 characters
$name = clean($data['name'] ?? '');
$nameLen = mb_strlen($name);
if ($nameLen < 2 || $nameLen > 120) {
    json_error('Product name must be between 2 and 120 characters.', 400, 'name');
}

// --- Description: optional, up to 1000 characters
$description = clean($data['description'] ?? '');
if (mb_strlen($description) > 1000) {
    json_error('Description must be 1000 characters or fewer.', 400, 'description');
}

// --- Price: positive decimal with at most two decimal places
$rawPrice = trim((string)$data['price']);
if (!preg_match('/^\d+(\.\d{1,2})?$/', $rawPrice) || (float)$rawPrice <= 0) {
    json_error('Price must be a positive number with up to two decimal places.', 400, 'price');
}
$price = number_format((float)$rawPrice, 2, '.', '');

// --- Stock: non-negative integer
$rawStock = trim((string)$data['stock']);
if (!preg_match('/^\d+$/', $rawStock)) {
    json_error('Stock must be a whole number of zero or more.', 400, 'stock');
}
$stock = (int)$rawStock;

// --- Category: optional, free text up to 60 characters
$category = clean($data['category'] ?? '');
if (mb_strlen($category) > 60) {
    json_error('Category must be 60 characters or fewer.', 400, 'category');
}

// --- Image URL: optional, must be a valid http(s) URL
$imageUrl = trim((string)($data['image_url'] ?? ''));
if ($imageUrl !== '') {
    if (mb_strlen($imageUrl) > 255 || !filter_var($imageUrl, FILTER_VALIDATE_URL)
        || !preg_match('#^https?://#i', $imageUrl)) {
        json_error('Image URL must be a valid http or https link.', 400, 'image_url');
    }
} else {
    $imageUrl = null;
}

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        'INSERT INTO products (tenant_id, name, description, category, price, stock, image_url, created_at)
         VALUES (:tenant_id, :name, :description, :category, :price, :stock, :image_url, NOW())'
    );
    $stmt->execute([
        ':tenant_id'   => $user['tenant_id'],
        ':name'        => $name,
        ':description' => $description !== '' ? $description : null,
        ':category'    => $category !== '' ? $category : null,
        ':price'       => $price,
        ':stock'       => $stock,
        ':image_url'   => $imageUrl,
    ]);

    json_out([
        'success' => true,
        'message' => 'Product added successfully.',
        'id'      => (int)$pdo->lastInsertId(),
    ], 201);
} catch (Throwable $e) {
    error_log('products/create failed: ' . $e->getMessage());
    json_error('Could not save the product. Please try again.', 500);
}