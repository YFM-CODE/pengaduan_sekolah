<?php
/**
 * Front Controller (Single Entry Point + Security Hardening)
 * index.php
 */

// 1. Atur Zona Waktu Aplikasi
$appConfig = require __DIR__ . '/config/app.php';
date_default_timezone_set($appConfig['timezone'] ?? 'Asia/Jakarta');

// 2. Jalankan Autoloader Core
require_once __DIR__ . '/core/Autoloader.php';

// 3. Aktifkan Security Engine (CORS, HttpOnly Cookie, Anti-Session Hijacking, & HTTP Security Headers)
Security::boot();

// 4. Daftarkan Binding Interface -> Repository pada AppServiceProvider
AppServiceProvider::register();

// 5. Muat Definisi Rute Aplikasi
require_once __DIR__ . '/routes/web.php';

// 6. Jalankan Mesin Routing Utama
Router::run();
