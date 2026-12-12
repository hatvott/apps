<?php
// Smart link: /apps/get/<slug>/?utm_source=..&utm_medium=..&utm_campaign=..
// Reads apps.json (single source of truth). Android -> Google Play (+referrer), iPhone -> App Store (+ct) or waitlist, desktop -> app page.
$cfg = json_decode(file_get_contents(__DIR__ . '/apps.json'), true);
$slug = strtolower(preg_replace('/[^a-z0-9-]/i', '', $_GET['slug'] ?? ''));
$app = null;
foreach ($cfg['apps'] as $a) { if ($a['slug'] === $slug) { $app = $a; break; } }

header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Vary: User-Agent');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer-when-downgrade');

$base = rtrim(parse_url($cfg['site']['baseUrl'], PHP_URL_PATH) ?: '/apps/', '/') . '/';
if (!$app) { header('Location: ' . $base, true, 302); exit; }

// normalise utm: lowercase, [a-z0-9_.-], max 60 chars, defaults
function clean($v, $def) {
  $v = strtolower(trim((string)$v));
  $v = preg_replace('/[^a-z0-9_.-]+/', '-', $v);
  $v = trim(substr($v, 0, 60), '-');
  return $v === '' ? $def : $v;
}
$u = [
  'utm_source'   => clean($_GET['utm_source'] ?? '', 'vhs-apps'),
  'utm_medium'   => clean($_GET['utm_medium'] ?? '', 'smartlink'),
  'utm_campaign' => clean($_GET['utm_campaign'] ?? '', $app['slug']),
];
foreach (['utm_content', 'utm_term'] as $k) {
  if (!empty($_GET[$k])) $u[$k] = clean($_GET[$k], '');
}
$qs = http_build_query($u, '', '&', PHP_QUERY_RFC3986);

$ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
$p = 'desktop';
if (preg_match('/iPhone|iPad|iPod/i', $ua)) $p = 'ios';
elseif (preg_match('/Android/i', $ua)) $p = 'android';
// manual override for testing / QR codes: ?platform=android|ios|desktop
if (isset($_GET['platform']) && in_array($_GET['platform'], ['android', 'ios', 'desktop'], true)) $p = $_GET['platform'];

if ($p === 'android' && !empty($app['android'])) {
  $dest = 'https://play.google.com/store/apps/details?id=' . rawurlencode($app['android'])
        . '&referrer=' . rawurlencode($qs) . '&' . $qs;
} elseif ($p === 'ios' && !empty($app['ios'])) {
  $ct = substr($u['utm_source'] . '-' . $u['utm_campaign'], 0, 40);
  $sep = (strpos($app['ios'], '?') === false) ? '?' : '&';
  $dest = $app['ios'] . $sep . 'ct=' . rawurlencode($ct) . '&mt=8';
} elseif ($p === 'ios') {
  $dest = $base . 'ios-waitlist/?app=' . rawurlencode($app['slug']) . '&' . $qs;
} else {
  $dest = $base . $app['slug'] . '/?' . $qs;
}
header('Location: ' . $dest, true, 302);
echo '<!doctype html><meta charset="utf-8"><a href="' . htmlspecialchars($dest) . '">Continue</a>';
