<?php
/**
 * Kontrak Repository Pengaduan
 * app/Interfaces/ComplaintInterface.php
 */

interface ComplaintInterface {
    public function getAll(array $filters = [], ?int $enforcedUserId = null): array;

    public function findByIdWithRelations(int $id): ?array;

    public function getSummary(?int $enforcedUserId = null): array;

    public function generateNextNumberForDate(string $dateYmd): string;

    public function create(array $data): array;

    public function update(int $id, array $data): ?array;
}
