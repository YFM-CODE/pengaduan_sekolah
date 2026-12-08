<?php
/**
 * Enum Status Pengaduan
 * app/Enums/StatusPengaduan.php
 */

enum StatusPengaduan: string {
    case BARU     = 'Baru';
    case DIPROSES = 'Diproses';
    case SELESAI  = 'Selesai';

    public static function values(): array {
        return array_column(self::cases(), 'value');
    }
}
