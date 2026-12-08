<?php
// Local setup check. Delete this file before publishing the site.
header('Content-Type: text/html; charset=utf-8');

function check_row(string $label, bool $ok, string $detail = ''): void
{
    $mark = $ok ? 'OK' : 'FAILED';
    $color = $ok ? '#166534' : '#b91c1c';
    echo '<tr><td>' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . '</td>';
    echo '<td style="color:' . $color . ';font-weight:600">' . $mark . '</td>';
    echo '<td>' . htmlspecialchars($detail, ENT_QUOTES, 'UTF-8') . '</td></tr>';
}

$rows = [];
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>Setup Diagnostic</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem; color: #1f2937; }
  table { border-collapse: collapse; width: 100%; max-width: 760px; }
  th, td { border: 1px solid #e5e7eb; padding: 0.6rem 0.8rem; text-align: left; font-size: 0.95rem; }
  th { background: #f3f4f6; }
  @media (max-width: 600px) { body { margin: 1rem; } th, td { font-size: 0.85rem; } }
</style>
</head>
<body>
<h1>Setup Diagnostic</h1>
<table>
  <thead><tr><th>Check</th><th>Status</th><th>Details</th></tr></thead>
  <tbody>
<?php
check_row('PHP version 8.0 or newer', version_compare(PHP_VERSION, '8.0.0', '>='), 'Running PHP ' . PHP_VERSION);
check_row('pdo_mysql extension loaded', extension_loaded('pdo_mysql'), extension_loaded('pdo_mysql') ? 'Available' : 'Enable extension=pdo_mysql in php.ini');

$configPath = __DIR__ . '/config/config.php';
$configOk = is_file($configPath);
check_row('config/config.php exists', $configOk, $configOk ? 'Found' : 'File not found');

if ($configOk) {
    try {
        require_once __DIR__ . '/api/_bootstrap.php';
        $pdo = db();
        check_row('Database connection', $pdo instanceof PDO, 'Connected through api/_bootstrap.php');
    } catch (Throwable $e) {
        // Do not print raw credentials or stack traces; show a short hint only.
        check_row('Database connection', false, 'Could not connect. Check config/config.php and that MySQL is running.');
    }
}
?>
  </tbody>
</table>
<p>Delete <code>diagnostic.php</code> before publishing the site.</p>
</body>
</html>