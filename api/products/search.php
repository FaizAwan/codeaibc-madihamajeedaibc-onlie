<?php
/**
 * Product search endpoint for the shop page.
 *
 * GET parameters (all optional):
 *   q         search text (matches name and description)
 *   category  exact category name
 *   min       minimum price
 *   max       maximum price
 *   page      page number, starts at 1
 *   per       items per page, 1-48 (default 12)
 *   id        return one product by id
 *
 * Only active products are returned. Uses prepared statements.
 */
require_once __DIR__ . '/../_bootstrap.php';

require_login();
tenant_guard();

$pdo = db();

// Single product lookup (used by the product detail / cart refresh).
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($id > 0) {
    $stmt = $pdo->prepare(
        'SELECT id, name, description, price, image, category, stock
           FROM products
          WHERE id = :id AND active = 1
          LIMIT 1'
    );
    $stmt->execute([':id' => $id]);
    $row = $stmt->fetch();
    if (!$row) {
        json_error('Product not found.', 404);
    }
    json_out(['product' => format_product($row)]);
}

$q        = clean($_GET['q'] ?? '');
$category = clean($_GET['category'] ?? '');
$min      = isset($_GET['min']) && is_numeric($_GET['min']) ? (float) $_GET['min'] : null;
$max      = isset($_GET['max']) && is_numeric($_GET['max']) ? (float) $_GET['max'] : null;
$page     = max(1, (int) ($_GET['page'] ?? 1));
$per      = min(48, max(1, (int) ($_GET['per'] ?? 12)));
$offset   = ($page - 1) * $per;

$where  = ['active = 1'];
$params = [];

if ($q !== '') {
    $where[]     = '(name LIKE :q OR description LIKE :q2)';
    $params[':q']  = '%' . $q . '%';
    $params[':q2'] = '%' . $q . '%';
}
if ($category !== '') {
    $where[]              = 'category = :category';
    $params[':category']  = $category;
}
if ($min !== null) {
    $where[]          = 'price >= :min';
    $params[':min']   = $min;
}
if ($max !== null) {
    $where[]          = 'price <= :max';
    $params[':max']   = $max;
}

$whereSql = implode(' AND ', $where);

// Total count for pagination.
$countStmt = $pdo->prepare("SELECT COUNT(*) FROM products WHERE {$whereSql}");
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

// Page of results. LIMIT/OFFSET are cast integers, so they are safe to inline.
$stmt = $pdo->prepare(
    "SELECT id, name, description, price, image, category, stock
       FROM products
      WHERE {$whereSql}
      ORDER BY name ASC
      LIMIT {$per} OFFSET {$offset}"
);
$stmt->execute($params);
$items = array_map('format_product', $stmt->fetchAll());

json_out([
    'products'   => $items,
    'total'      => $total,
    'page'       => $page,
    'per'        => $per,
    'totalPages' => (int) ceil($total / $per),
]);

/**
 * Shape a DB row for the front end and escape nothing here: the JS escapes on output.
 */
function format_product(array $row): array
{
    $stock = (int) $row['stock'];
    return [
        'id'          => (int) $row['id'],
        'name'        => $row['name'],
        'description' => $row['description'],
        'price'       => (float) $row['price'],
        'image'       => $row['image'],
        'category'    => $row['category'],
        'stock'       => $stock,
        'inStock'     => $stock > 0,
    ];
}