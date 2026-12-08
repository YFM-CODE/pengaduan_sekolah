<?php
/**
 * Core Autoloader (Dilengkapi Proteksi Anti Path-Traversal / LFI)
 * core/Autoloader.php
 */

spl_autoload_register(function ($class) {
    if (!preg_match('/^[a-zA-Z0-9_]+$/', (string) $class)) {
        return;
    }

    $rootDir = __DIR__ . '/../';

    $directories = [
        'core/',
        'app/Providers/',
        'app/Http/Controllers/',
        'app/Http/Middleware/',
        'app/Http/Requests/',
        'app/Models/',
        'app/Repositories/',
        'app/Handlers/',
        'app/Interfaces/',
        'app/Enums/',
        'app/Filters/',
    ];

    foreach ($directories as $dir) {
        $file = $rootDir . $dir . $class . '.php';
        if (file_exists($file)) {
            require_once $file;
            return;
        }
    }
});
