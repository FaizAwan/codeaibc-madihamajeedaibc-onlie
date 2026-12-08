<?php
// Shared bootstrap for every API file: database, session, JSON helpers,
// auth and tenant guard. Every API file starts with require_once this file.

declare(strict_types=1);

$config = require __DIR__ . '/../config/config.php';

session_name($config['app']['session_name']);
session_start();

header('Content-Type: application/json; charset=utf-8');

// ---------- Database (PDO with prepared statements) ----------
function db(): PDO
{
    static $pdo = null;
    global $config;
    if ($pdo === null) {
        $c = $config['db'];
        $dsn = "mysql:host={$c['host']};port={$c['port']};dbname={$c['name']};charset={$c['charset']}";
        $pdo = new PDO($dsn, $c['user'], $c['pass'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

// ---------- JSON helpers ----------
function json_out(array $data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function json_error(string $message, int $code = 400): void
{
    json_out(['ok' => false, 'error' => $message], $code);
}

function body(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '[]', true);
    return is_array($data) ? $data : [];
}

// ---------- Auth ----------
function current_user(): ?array
{
    return $_SESSION['user'] ?? null;
}

function require_login(array $roles = []): array
{
    $user = current_user();
    if (!$user) {
        json_error('Please log in first.', 401);
    }
    if ($roles && !in_array($user['role'], $roles, true)) {
        json_error('You do not have permission for this page.', 403);
    }
    return $user;
}

// Tenant guard: every business request passes through here.
// It loads the logged-in user's tenant and blocks it if the subscription is
// unpaid or expired. The returned tenant_id must be used in every query.
function tenant_guard(array $roles = []): array
{
    $user = require_login($roles);
    if ($user['role'] === 'superadmin') {
        json_error('Super admins use the super admin panel.', 403);
    }
    $stmt = db()->prepare('SELECT id, status, subscription_ends_at FROM tenants WHERE id = ?');
    $stmt->execute([$user['tenant_id']]);
    $tenant = $stmt->fetch();
    if (!$tenant) {
        json_error('Tenant not found.', 403);
    }
    if ($tenant['status'] !== 'active') {
        json_error('Your business account is blocked. Contact support.', 403);
    }
    if (empty($tenant['subscription_ends_at']) || strtotime($tenant['subscription_ends_at']) < time()) {
        json_error('Your subscription has expired or is unpaid. Please pay PKR 6,000 to continue.', 402);
    }
    return ['tenant_id' => (int)$tenant['id'], 'user' => $user];
}

// Simple input helpers
function clean(?string $s): string
{
    return trim((string)$s);
}

function require_fields(array $data, array $fields): void
{
    foreach ($fields as $f) {
        if (!isset($data[$f]) || trim((string)$data[$f]) === '') {
            json_error("Missing field: $f");
        }
    }
}