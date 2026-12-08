<?php
$scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
$baseDir = str_replace('\\', '/', dirname($scriptName));
$basePath = rtrim($baseDir, '/');
if ($basePath === '.') {
    $basePath = '';
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($judul_halaman ?? 'Sistem Pengaduan Layanan Sekolah', ENT_QUOTES, 'UTF-8') ?></title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= htmlspecialchars($basePath, ENT_QUOTES, 'UTF-8') ?>/resources/css/main.css">
    <link rel="stylesheet" href="<?= htmlspecialchars($basePath, ENT_QUOTES, 'UTF-8') ?>/resources/css/motion.css">
    <script>
        window.__APP_BASE__ = <?= json_encode($basePath, JSON_UNESCAPED_SLASHES) ?>;
    </script>
</head>
<body>
    <div id="app">
        <div class="boot-screen">
            <div class="spinner" aria-hidden="true"></div>
            <p>Memuat Sistem Pengaduan Layanan Sekolah...</p>
        </div>
    </div>
    <toast-container></toast-container>
    <script type="module" src="<?= htmlspecialchars($basePath, ENT_QUOTES, 'UTF-8') ?>/resources/js/app.js"></script>
</body>
</html>
