<?php
/**
 * Repository Pengguna
 * app/Repositories/UserRepository.php
 */

class UserRepository implements UserInterface {
    private User $userModel;
    private UserFilter $userFilter;

    public function __construct(User $userModel, UserFilter $userFilter) {
        $this->userModel = $userModel;
        $this->userFilter = $userFilter;
    }

    public function getAll(array $filters = []): array {
        $filtered = $this->userFilter->apply($filters);

        $sql = "SELECT u.id, u.nama, u.username, u.role, u.created_at, u.updated_at
                FROM users u
                {$filtered['whereSql']}
                {$filtered['orderBySql']}";

        $stmt = DB::connection()->prepare($sql);
        $stmt->execute($filtered['params']);
        $rows = $stmt->fetchAll();

        return $this->userModel->sanitizeCollection($rows);
    }

    public function findById(int $id): ?array {
        return $this->userModel->find($id);
    }

    public function findByUsernameWithPassword(string $username): ?array {
        return $this->userModel->findBy('username', $username, true);
    }

    public function create(array $data): array {
        if (isset($data['password']) && is_string($data['password'])) {
            $data['password'] = password_hash($data['password'], PASSWORD_BCRYPT);
        }

        return $this->userModel->create($data);
    }

    public function update(int $id, array $data): ?array {
        if (isset($data['password']) && is_string($data['password']) && $data['password'] !== '') {
            $data['password'] = password_hash($data['password'], PASSWORD_BCRYPT);
        } else {
            unset($data['password']);
        }

        return $this->userModel->update($id, $data);
    }

    public function delete(int $id): bool {
        return $this->userModel->delete($id);
    }

    public function hasComplaints(int $userId): bool {
        $stmt = DB::connection()->prepare('SELECT COUNT(*) FROM complaints WHERE user_id = :user_id');
        $stmt->execute(['user_id' => $userId]);
        return (int) $stmt->fetchColumn() > 0;
    }
}
