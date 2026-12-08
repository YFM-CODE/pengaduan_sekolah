<?php
/**
 * Core Model Engine (Prepared Statements, $fillable, $hidden, $casts, & Relasi)
 * core/Model.php
 */

abstract class Model {
    protected string $table = '';
    protected string $primaryKey = 'id';
    protected array $fillable = [];
    protected array $hidden = [];
    protected array $casts = [];

    protected function pdo(): PDO {
        return DB::connection();
    }

    public function getTable(): string {
        return $this->table;
    }

    public function filterFillable(array $attributes): array {
        return array_intersect_key($attributes, array_flip($this->fillable));
    }

    public function sanitizeRow(?array $row, bool $includeHidden = false): ?array {
        if ($row === null) {
            return null;
        }

        foreach ($this->casts as $column => $type) {
            if (!array_key_exists($column, $row) || $row[$column] === null) {
                continue;
            }
            $row[$column] = match ($type) {
                'int', 'integer' => (int) $row[$column],
                'float', 'double' => (float) $row[$column],
                'bool', 'boolean' => (bool) $row[$column],
                default => (string) $row[$column],
            };
        }

        if (!$includeHidden && !empty($this->hidden)) {
            foreach ($this->hidden as $hiddenColumn) {
                unset($row[$hiddenColumn]);
            }
        }

        return $row;
    }

    public function sanitizeCollection(array $rows, bool $includeHidden = false): array {
        return array_map(
            fn (array $row): array => $this->sanitizeRow($row, $includeHidden) ?? [],
            $rows
        );
    }

    public function find(int $id, bool $includeHidden = false): ?array {
        $sql = "SELECT * FROM `{$this->table}` WHERE `{$this->primaryKey}` = :id LIMIT 1";
        $stmt = $this->pdo()->prepare($sql);
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        return $row === false ? null : $this->sanitizeRow($row, $includeHidden);
    }

    public function findBy(string $column, mixed $value, bool $includeHidden = false): ?array {
        if (!preg_match('/^[a-zA-Z0-9_]+$/', $column)) {
            return null;
        }

        $sql = "SELECT * FROM `{$this->table}` WHERE `{$column}` = :value LIMIT 1";
        $stmt = $this->pdo()->prepare($sql);
        $stmt->execute(['value' => $value]);
        $row = $stmt->fetch();

        return $row === false ? null : $this->sanitizeRow($row, $includeHidden);
    }

    public function all(string $orderBy = 'id', string $direction = 'ASC', bool $includeHidden = false): array {
        $safeOrder = preg_match('/^[a-zA-Z0-9_]+$/', $orderBy) ? $orderBy : $this->primaryKey;
        $safeDir = strtoupper($direction) === 'DESC' ? 'DESC' : 'ASC';

        $sql = "SELECT * FROM `{$this->table}` ORDER BY `{$safeOrder}` {$safeDir}";
        $stmt = $this->pdo()->query($sql);
        $rows = $stmt->fetchAll();

        return $this->sanitizeCollection($rows, $includeHidden);
    }

    public function create(array $attributes): array {
        $filtered = $this->filterFillable($attributes);
        if (empty($filtered)) {
            throw new InvalidArgumentException('Tidak ada kolom valid untuk disimpan.');
        }

        $columns = array_keys($filtered);
        $quotedColumns = implode(', ', array_map(static fn (string $c): string => "`{$c}`", $columns));
        $placeholders = implode(', ', array_map(static fn (string $c): string => ":{$c}", $columns));

        $sql = "INSERT INTO `{$this->table}` ({$quotedColumns}) VALUES ({$placeholders})";
        $stmt = $this->pdo()->prepare($sql);
        $stmt->execute($filtered);

        $newId = (int) $this->pdo()->lastInsertId();
        return $this->find($newId) ?? [];
    }

    public function update(int $id, array $attributes): ?array {
        $filtered = $this->filterFillable($attributes);
        if (empty($filtered)) {
            return $this->find($id);
        }

        $assignments = implode(
            ', ',
            array_map(static fn (string $c): string => "`{$c}` = :{$c}", array_keys($filtered))
        );

        $filtered['_target_id'] = $id;
        $sql = "UPDATE `{$this->table}` SET {$assignments} WHERE `{$this->primaryKey}` = :_target_id";
        $stmt = $this->pdo()->prepare($sql);
        $stmt->execute($filtered);

        return $this->find($id);
    }

    public function delete(int $id): bool {
        $sql = "DELETE FROM `{$this->table}` WHERE `{$this->primaryKey}` = :id";
        $stmt = $this->pdo()->prepare($sql);
        $stmt->execute(['id' => $id]);
        return $stmt->rowCount() > 0;
    }

    protected function belongsTo(string $relatedModelClass, string $foreignKey, string $ownerKey = 'id'): array {
        return [
            'type'       => 'belongsTo',
            'model'      => $relatedModelClass,
            'foreignKey' => $foreignKey,
            'ownerKey'   => $ownerKey,
        ];
    }

    protected function hasMany(string $relatedModelClass, string $foreignKey, string $localKey = 'id'): array {
        return [
            'type'       => 'hasMany',
            'model'      => $relatedModelClass,
            'foreignKey' => $foreignKey,
            'localKey'   => $localKey,
        ];
    }
}
