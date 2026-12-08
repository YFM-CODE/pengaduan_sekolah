<?php
/**
 * AuthMiddleware — Memastikan pengguna sudah terautentikasi (Login)
 * app/Http/Middleware/AuthMiddleware.php
 */

class AuthMiddleware {
    public static function handle(): array {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        if (empty($_SESSION['user']) || empty($_SESSION['user']['id'])) {
            Api::response(
                null,
                'Sesi berakhir atau Anda belum login. Silakan login terlebih dahulu.',
                Response::HTTP_UNAUTHORIZED
            );
        }

        return $_SESSION['user'];
    }
}
