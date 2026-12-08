<?php
/**
 * Filter Query Daftar Pengaduan
 * app/Filters/ComplaintFilter.php
 */

class ComplaintFilter {
    private const SORTABLE_COLUMNS = [
        'id'              => 'c.id',
        'nomor_pengaduan' => 'c.nomor_pengaduan',
        'judul'           => 'c.judul',
        'tanggal'         => 'c.tanggal',
        'status'          => 'c.status',
        'updated_at'      => 'c.updated_at',
    ];

    public function apply(array $filters, ?int $enforcedUserId = null): array {
        $conditions = [];
        $params = [];

        if ($enforcedUserId !== null) {
            $conditions[] = 'c.user_id = :enforced_user_id';
            $params['enforced_user_id'] = $enforcedUserId;
        }

        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $conditions[] = '(c.nomor_pengaduan LIKE :search_no OR c.judul LIKE :search_judul OR c.isi LIKE :search_isi OR u.nama LIKE :search_nama)';
            $like = '%' . $search . '%';
            $params['search_no'] = $like;
            $params['search_judul'] = $like;
            $params['search_isi'] = $like;
            $params['search_nama'] = $like;
        }

        $statusParam = trim((string) ($filters['status'] ?? ''));
        if ($statusParam !== '') {
            $allowedStatuses = StatusPengaduan::values();
            $statuses = array_values(array_intersect(
                array_map('trim', explode(',', $statusParam)),
                $allowedStatuses
            ));
            if (!empty($statuses)) {
                $placeholders = [];
                foreach ($statuses as $idx => $status) {
                    $key = 'status_' . $idx;
                    $placeholders[] = ':' . $key;
                    $params[$key] = $status;
                }
                $conditions[] = 'c.status IN (' . implode(', ', $placeholders) . ')';
            }
        }

        $categoryId = $filters['category_id'] ?? null;
        if ($categoryId !== null && $categoryId !== '' && is_numeric($categoryId)) {
            $conditions[] = 'c.category_id = :category_id';
            $params['category_id'] = (int) $categoryId;
        }

        $dateFrom = trim((string) ($filters['date_from'] ?? ''));
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateFrom) === 1) {
            $conditions[] = 'DATE(c.tanggal) >= :date_from';
            $params['date_from'] = $dateFrom;
        }

        $dateTo = trim((string) ($filters['date_to'] ?? ''));
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateTo) === 1) {
            $conditions[] = 'DATE(c.tanggal) <= :date_to';
            $params['date_to'] = $dateTo;
        }

        $sortBy = (string) ($filters['sort_by'] ?? 'tanggal');
        $sortColumn = self::SORTABLE_COLUMNS[$sortBy] ?? 'c.tanggal';

        $sortDirection = strtoupper((string) ($filters['sort_direction'] ?? 'DESC'));
        $safeDirection = $sortDirection === 'ASC' ? 'ASC' : 'DESC';

        return [
            'whereSql'   => empty($conditions) ? '' : 'WHERE ' . implode(' AND ', $conditions),
            'params'     => $params,
            'orderBySql' => "ORDER BY {$sortColumn} {$safeDirection}, c.id DESC",
        ];
    }
}
