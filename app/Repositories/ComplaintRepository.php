<?php
/**
 * Repository Pengaduan Layanan Sekolah
 * app/Repositories/ComplaintRepository.php
 */

class ComplaintRepository implements ComplaintInterface {
    private Complaint $complaintModel;
    private ComplaintFilter $complaintFilter;

    public function __construct(Complaint $complaintModel, ComplaintFilter $complaintFilter) {
        $this->complaintModel = $complaintModel;
        $this->complaintFilter = $complaintFilter;
    }

    public function getAll(array $filters = [], ?int $enforcedUserId = null): array {
        $filtered = $this->complaintFilter->apply($filters, $enforcedUserId);

        $sql = "SELECT
                    c.id,
                    c.nomor_pengaduan,
                    c.user_id,
                    c.category_id,
                    c.judul,
                    c.isi,
                    c.tanggal,
                    c.status,
                    c.catatan_petugas,
                    c.updated_at,
                    u.nama AS pelapor_nama,
                    u.username AS pelapor_username,
                    cat.nama_kategori AS kategori_nama
                FROM complaints c
                INNER JOIN users u ON u.id = c.user_id
                INNER JOIN categories cat ON cat.id = c.category_id
                {$filtered['whereSql']}
                {$filtered['orderBySql']}";

        $stmt = DB::connection()->prepare($sql);
        $stmt->execute($filtered['params']);
        $rows = $stmt->fetchAll();

        return $this->complaintModel->sanitizeCollection($rows);
    }

    public function findByIdWithRelations(int $id): ?array {
        $sql = 'SELECT
                    c.id,
                    c.nomor_pengaduan,
                    c.user_id,
                    c.category_id,
                    c.judul,
                    c.isi,
                    c.tanggal,
                    c.status,
                    c.catatan_petugas,
                    c.updated_at,
                    u.nama AS pelapor_nama,
                    u.username AS pelapor_username,
                    cat.nama_kategori AS kategori_nama
                FROM complaints c
                INNER JOIN users u ON u.id = c.user_id
                INNER JOIN categories cat ON cat.id = c.category_id
                WHERE c.id = :id
                LIMIT 1';

        $stmt = DB::connection()->prepare($sql);
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        return $row === false ? null : $this->complaintModel->sanitizeRow($row);
    }

    public function getSummary(?int $enforcedUserId = null): array {
        $where = '';
        $params = [];
        if ($enforcedUserId !== null) {
            $where = 'WHERE user_id = :user_id';
            $params['user_id'] = $enforcedUserId;
        }

        $sql = "SELECT
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'Baru' THEN 1 ELSE 0 END) AS baru,
                    SUM(CASE WHEN status = 'Diproses' THEN 1 ELSE 0 END) AS diproses,
                    SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) AS selesai
                FROM complaints
                {$where}";

        $stmt = DB::connection()->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch() ?: [];

        return [
            'total'    => (int) ($row['total'] ?? 0),
            'baru'     => (int) ($row['baru'] ?? 0),
            'diproses' => (int) ($row['diproses'] ?? 0),
            'selesai'  => (int) ($row['selesai'] ?? 0),
        ];
    }

    public function generateNextNumberForDate(string $dateYmd): string {
        $prefix = 'PGD-' . $dateYmd . '-';
        $sql = 'SELECT nomor_pengaduan
                FROM complaints
                WHERE nomor_pengaduan LIKE :prefix
                ORDER BY nomor_pengaduan DESC
                LIMIT 1
                FOR UPDATE';

        $stmt = DB::connection()->prepare($sql);
        $stmt->execute(['prefix' => $prefix . '%']);
        $lastNumber = $stmt->fetchColumn();

        $nextSeq = 1;
        if (is_string($lastNumber) && str_starts_with($lastNumber, $prefix)) {
            $tail = substr($lastNumber, strlen($prefix));
            if (ctype_digit($tail)) {
                $nextSeq = ((int) $tail) + 1;
            }
        }

        return $prefix . str_pad((string) $nextSeq, 4, '0', STR_PAD_LEFT);
    }

    public function create(array $data): array {
        $created = $this->complaintModel->create($data);
        return $this->findByIdWithRelations((int) $created['id']) ?? $created;
    }

    public function update(int $id, array $data): ?array {
        $updated = $this->complaintModel->update($id, $data);
        if ($updated === null) {
            return null;
        }
        return $this->findByIdWithRelations($id);
    }
}
