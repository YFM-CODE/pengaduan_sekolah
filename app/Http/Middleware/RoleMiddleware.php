<?php
/**
 * RoleMiddleware — Memastikan pengguna memiliki Role (Enum UserRole) yang diizinkan
 * app/Http/Middleware/RoleMiddleware.php
 */

class RoleMiddleware {
    /**
     * @param array<UserRole|string> $allowedRoles
     */
    public static function handle(array $allowedRoles): void {
        $user = AuthMiddleware::handle();
        $userRole = $user['role'] ?? '';

        $allowedValues = array_map(function ($role) {
            return $role instanceof UserRole ? $role->value : (string) $role;
        }, $allowedRoles);

        if (!in_array($userRole, $allowedValues, true)) {
            Api::response(
                null,
                "Akses ditolak (403): Role [{$userRole}] tidak memiliki hak akses untuk fitur ini.",
                Response::HTTP_FORBIDDEN
            );
        }
    }
}
