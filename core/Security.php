<?php
/**
 * Core Security Engine (CORS, Session Hardening, Anti-Malware/Payload, & Security Headers)
 * core/Security.php
 */

class Security {
    public static function boot(): void {
        if (!headers_sent()) {
            $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
            if ($origin !== '') {
                header("Access-Control-Allow-Origin: {$origin}");
                header('Access-Control-Allow-Credentials: true');
                header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
                header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept');
            }

            if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
                http_response_code(204);
                exit;
            }

            header('X-Frame-Options: SAMEORIGIN');
            header('X-Content-Type-Options: nosniff');
            header('X-XSS-Protection: 1; mode=block');
            header('Referrer-Policy: strict-origin-when-cross-origin');
            header_remove('X-Powered-By');
        }

        if (session_status() === PHP_SESSION_NONE) {
            ini_set('session.use_strict_mode', '1');
            ini_set('session.cookie_httponly', '1');
            ini_set('session.use_only_cookies', '1');

            session_set_cookie_params([
                'lifetime' => 0,
                'path'     => '/',
                'secure'   => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
                'httponly' => true,
                'samesite' => 'Lax',
            ]);

            session_start();
        }

        $currentFingerprint = hash('sha256', ($_SERVER['HTTP_USER_AGENT'] ?? 'cli-agent'));
        if (isset($_SESSION['_security_fingerprint']) && $_SESSION['_security_fingerprint'] !== $currentFingerprint) {
            session_unset();
            session_destroy();
            session_start();
        }
        $_SESSION['_security_fingerprint'] = $currentFingerprint;
    }

    public static function regenerateSession(): void {
        if (session_status() === PHP_SESSION_ACTIVE && !headers_sent()) {
            session_regenerate_id(true);
        }
        $_SESSION['_security_fingerprint'] = hash('sha256', ($_SERVER['HTTP_USER_AGENT'] ?? 'cli-agent'));
    }

    public static function sanitizeString(string $val, bool $preservePassword = false): string {
        $clean = str_replace("\0", '', $val);

        if ($preservePassword) {
            return $clean;
        }

        $clean = (string) preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $clean);
        $clean = str_ireplace(['<?php', '<?=', '<script', '</script>', 'javascript:'], '', $clean);

        return trim($clean);
    }

    public static function escapeSpreadsheetCell(mixed $cell): string {
        $str = (string) $cell;
        if ($str !== '' && in_array($str[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            if (!is_numeric($str)) {
                return "'" . $str;
            }
        }
        return $str;
    }
}
