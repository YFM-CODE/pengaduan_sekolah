<?php
/**
 * Base Controller Engine (Dilengkapi Proteksi Anti LFI & Variable Overwrite)
 * core/Controller.php
 */

abstract class Controller {
    /**
     * Memuat berkas tampilan dari folder resources/views
     */
    protected function view(string $view, array $data = []): void {
        if (!preg_match('/^[a-zA-Z0-9_\/]+$/', $view) || str_contains($view, '..')) {
            die("Keamanan Sistem: Nama view tidak valid.");
        }

        $viewFile = __DIR__ . '/../resources/views/' . $view . '.php';

        if (!file_exists($viewFile)) {
            die("Error: Berkas tampilan [resources/views/{$view}.php] tidak ditemukan.");
        }

        extract($data, EXTR_SKIP);
        require_once $viewFile;
    }
}
