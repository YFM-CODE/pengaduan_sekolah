<?php
/**
 * Model Category (Tabel: categories)
 * app/Models/Category.php
 */

class Category extends Model {
    protected string $table = 'categories';

    protected array $fillable = [
        'nama_kategori',
    ];

    protected array $casts = [
        'id' => 'int',
    ];

    public function complaints(): array {
        return $this->hasMany(Complaint::class, 'category_id', 'id');
    }
}
