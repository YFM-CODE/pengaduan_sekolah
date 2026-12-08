<?php
/**
 * Core DB Engine (Koneksi PDO Singleton & Manajemen Transaksi)
 * core/DB.php
 */

class DB {
    private static ?PDO $pdo = null;
    private static array $config = [];

    public static function configure(array $config): void {
        self::$config = $config;
        self::$pdo = null;
    }

    public static function connection(): PDO {
        if (self::$pdo instanceof PDO) {
            return self::$pdo;
        }

        if (empty(self::$config)) {
            self::$config = require __DIR__ . '/../config/database.php';
        }

        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=%s',
            self::$config['host'],
            self::$config['port'],
            self::$config['database'],
            self::$config['charset'] ?? 'utf8mb4'
        );

        self::$pdo = new PDO(
            $dsn,
            self::$config['username'],
            self::$config['password'],
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
                PDO::ATTR_STRINGIFY_FETCHES  => false,
            ]
        );

        return self::$pdo;
    }

    public static function beginTransaction(): void {
        $pdo = self::connection();
        if (!$pdo->inTransaction()) {
            $pdo->beginTransaction();
        }
    }

    public static function commit(): void {
        $pdo = self::connection();
        if ($pdo->inTransaction()) {
            $pdo->commit();
        }
    }

    public static function rollBack(): void {
        if (self::$pdo instanceof PDO && self::$pdo->inTransaction()) {
            self::$pdo->rollBack();
        }
    }
}
