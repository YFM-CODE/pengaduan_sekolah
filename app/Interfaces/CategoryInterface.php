<?php
/**
 * Kontrak Repository Kategori
 * app/Interfaces/CategoryInterface.php
 */

interface CategoryInterface {
    public function getAll(): array;

    public function findById(int $id): ?array;

    public function create(array $data): array;

    public function update(int $id, array $data): ?array;

    public function delete(int $id): bool;

    public function hasComplaints(int $categoryId): bool;
}
