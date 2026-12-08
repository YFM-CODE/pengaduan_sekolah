<?php
/**
 * Enum Role Pengguna (RBAC)
 * app/Enums/UserRole.php
 */

enum UserRole: string {
    case ADMIN   = 'admin';
    case PETUGAS = 'petugas';
    case PELAPOR = 'pelapor';

    public static function values(): array {
        return array_column(self::cases(), 'value');
    }
}
