<?php
/**
 * ThrottleMiddleware — Pembatas Frekuensi Request API
 * app/Http/Middleware/ThrottleMiddleware.php
 */

class ThrottleMiddleware {
    public static function handle(int $maxAttempts = 120, int $decaySeconds = 60, string $scope = 'api'): void {
        $key = RateLimiter::for($scope);

        if (RateLimiter::tooManyAttempts($key, $maxAttempts)) {
            $retryAfter = RateLimiter::availableIn($key);
            if (!headers_sent()) {
                header("Retry-After: {$retryAfter}");
                header("X-RateLimit-Limit: {$maxAttempts}");
                header("X-RateLimit-Remaining: 0");
            }

            Api::response(
                null,
                "Terlalu banyak permintaan ke server (Rate Limit). Silakan tunggu {$retryAfter} detik.",
                Response::HTTP_TOO_MANY_REQUESTS
            );
        }

        RateLimiter::hit($key, $decaySeconds);
        $remaining = RateLimiter::remaining($key, $maxAttempts);

        if (!headers_sent()) {
            header("X-RateLimit-Limit: {$maxAttempts}");
            header("X-RateLimit-Remaining: {$remaining}");
        }
    }
}
