<?php
/**
 * Filter Query Daftar Pengguna
 * app/Filters/UserFilter.php
 */

class UserFilter {
    private const SORTABLE_COLUMNS = [
        'id'         => 'u.id',
        'nama'       => 'u.nama',
        'username'   => 'u.username',
        'role'       => 'u.role',
        'created_at' => 'u.created_at',
    ];

    public function apply(array $filters): array {
        $conditions = [];
        $params = [];

        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $conditions[] = '(u.nama LIKE :search_nama OR u.username LIKE :search_username)';
            $like = '%' . $search . '%';
            $params['search_nama'] = $like;
            $params['search_username'] = $like;
        }

        $role = trim((string) ($filters['role'] ?? ''));
        if ($role !== '' && in_array($role, UserRole::values(), true)) {
            $conditions[] = 'u.role = :role';
            $params['role'] = $role;
        }

        $sortBy = (string) ($filters['sort_by'] ?? 'id');
        $sortColumn = self::SORTABLE_COLUMNS[$sortBy] ?? 'u.id';

        $sortDirection = strtoupper((string) ($filters['sort_direction'] ?? 'ASC'));
        $safeDirection = $sortDirection === 'DESC' ? 'DESC' : 'ASC';

        return [
            'whereSql'   => empty($conditions) ? '' : 'WHERE ' . implode(' AND ', $conditions),
            'params'     => $params,
            'orderBySql' => "ORDER BY {$sortColumn} {$safeDirection}",
        ];
    }
}
