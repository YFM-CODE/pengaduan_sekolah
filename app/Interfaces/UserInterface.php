<?php
/**
 * Kontrak Repository Pengguna
 * app/Interfaces/UserInterface.php
 */

interface UserInterface {
    public function getAll(array $filters = []): array;

    public function findById(int $id): ?array;

    public function findByUsernameWithPassword(string $username): ?array;

    public function create(array $data): array;

    public function update(int $id, array $data): ?array;

    public function delete(int $id): bool;

    public function hasComplaints(int $userId): bool;
}
