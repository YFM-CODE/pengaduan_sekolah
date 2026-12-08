<?php
/**
 * Repository Kategori Pengaduan
 * app/Repositories/CategoryRepository.php
 */

class CategoryRepository implements CategoryInterface {
    private Category $categoryModel;

    public function __construct(Category $categoryModel) {
        $this->categoryModel = $categoryModel;
    }

    public function getAll(): array {
        $sql = 'SELECT cat.id, cat.nama_kategori, cat.created_at, COUNT(c.id) AS total_pengaduan
                FROM categories cat
                LEFT JOIN complaints c ON c.category_id = cat.id
                GROUP BY cat.id, cat.nama_kategori, cat.created_at
                ORDER BY cat.nama_kategori ASC';

        $stmt = DB::connection()->query($sql);
        $rows = $stmt->fetchAll();

        return array_map(function (array $row): array {
            $row['id'] = (int) $row['id'];
            $row['total_pengaduan'] = (int) $row['total_pengaduan'];
            return $row;
        }, $rows);
    }

    public function findById(int $id): ?array {
        return $this->categoryModel->find($id);
    }

    public function create(array $data): array {
        return $this->categoryModel->create($data);
    }

    public function update(int $id, array $data): ?array {
        return $this->categoryModel->update($id, $data);
    }

    public function delete(int $id): bool {
        return $this->categoryModel->delete($id);
    }

    public function hasComplaints(int $categoryId): bool {
        $stmt = DB::connection()->prepare('SELECT COUNT(*) FROM complaints WHERE category_id = :category_id');
        $stmt->execute(['category_id' => $categoryId]);
        return (int) $stmt->fetchColumn() > 0;
    }
}
