<?php
/**
 * api/bootstrap.php
 * ------------------
 * The ONE shared bootstrap for all API endpoints.
 * Every endpoint in api/ should include this file (directly or via a
 * small wrapper). It provides:
 *   - secure session start
 *   - JSON response helpers ({ok, data, error})
 *   - input reading (JSON or form)
 *   - CSRF token create/verify
 *   - login, role and tenant guards
 *   - a PDO connection (from config/db.php)
 */

declare(strict_types=1);

// ---- Secure session settings (set before session_start) -------------
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,            // JavaScript cannot read the cookie
        'samesite' => 'Lax',
        'secure'   => !empty($_SERVER['HTTPS']), // true only on HTTPS
    ]);
    session_start();
}

// ---- Database connection ---------------------------------------------
require_once __DIR__ . '/../config/db.php';   // defines db(): PDO

// ---- JSON response helpers -------------------------------------------

/**
 * Send a successful JSON response and stop.
 */
function json_out(mixed $data = null, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => true, 'data' => $data, 'error' => null],
        JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Send an error JSON response and stop.
 * Never pass database or stack-trace details into $message.
 */
function json_error(string $message, int $status = 400): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'data' => null, 'error' => $message],
        JSON_UNESCAPED_UNICODE);
    exit;
}

// ---- Input helpers ----------------------------------------------------

/**
 * Read the request body. Accepts JSON (fetch with application/json)
 * or regular form data. Returns an associative array.
 */
function input(): array
{
    $type = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($type, 'application/json') !== false) {
        $raw  = file_get_contents('php://input');
        $data = json_decode($raw ?: '[]', true);
        return is_array($data) ? $data : [];
    }
    return $_POST;
}

/**
 * Trim a string and cap its length, for safe storage.
 */
function clean(mixed $value, int $max = 255): string
{
    return mb_substr(trim((string)($value ?? '')), 0, $max);
}

// ---- CSRF protection --------------------------------------------------

/**
 * Get (and create once) the CSRF token for this session.
 * Send it to the page so AJAX requests can echo it back.
 */
function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

/**
 * Stop the request unless a valid CSRF token is sent with it.
 * Used on every state-changing (POST) endpoint.
 */
function require_csrf(): void
{
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? (input()['csrf'] ?? '');
    if (!is_string($sent) || empty($_SESSION['csrf'])
        || !hash_equals($_SESSION['csrf'], $sent)) {
        json_error('Security token invalid. Please refresh the page.', 419);
    }
}

// ---- Authentication and authorisation guards -------------------------

/**
 * Return the logged-in user row (as array) or null.
 * Loads a fresh copy from the database each time so a disabled
 * account is blocked immediately.
 */
function current_user(): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }
    static $cache = null;
    if ($cache !== null) {
        return $cache;
    }
    $stmt = db()->prepare(
        'SELECT id, tenant_id, email, role, active
           FROM users WHERE id = ? LIMIT 1'
    );
    $stmt->execute([(int)$_SESSION['user_id']]);
    $row = $stmt->fetch();
    if (!$row || (int)$row['active'] !== 1) {
        return null;
    }
    $cache = $row;
    return $cache;
}

/**
 * Stop unless someone is logged in. Returns the user row.
 */
function require_login(): array
{
    $user = current_user();
    if (!$user) {
        json_error('Please log in first.', 401);
    }
    return $user;
}

/**
 * Stop unless the logged-in user has one of the allowed roles.
 * Example: require_role(['admin', 'seller']);
 */
function require_role(array $roles): array
{
    $user = require_login();
    if (!in_array($user['role'], $roles, true)) {
        json_error('You do not have permission for this action.', 403);
    }
    return $user;
}

/**
 * Stop unless the tenant of the logged-in user is active
 * (subscription not unpaid or expired). Super admin has no tenant.
 * Returns the user row. Blocks tenant features for unpaid tenants.
 */
function require_active_tenant(): array
{
    $user = require_login();
    if ($user['role'] === 'super_admin') {
        return $user;
    }
    $stmt = db()->prepare(
        'SELECT status, subscription_end FROM tenants WHERE id = ? LIMIT 1'
    );
    $stmt->execute([(int)$user['tenant_id']]);
    $t = $stmt->fetch();
    $expired = $t && $t['subscription_end'] !== null
        && strtotime((string)$t['subscription_end']) < time();
    if (!$t || $t['status'] !== 'active' || $expired) {
        json_error('Your subscription is not active. Please renew.', 402);
    }
    return $user;
}

/**
 * Stop unless the user is a platform super admin.
 */
function require_super_admin(): array
{
    return require_role(['super_admin']);
}