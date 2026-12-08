<?php
/**
 * Model Complaint (Tabel: complaints)
 * app/Models/Complaint.php
 */

class Complaint extends Model {
    protected string $table = 'complaints';

    protected array $fillable = [
        'nomor_pengaduan',
        'user_id',
        'category_id',
        'judul',
        'isi',
        'tanggal',
        'status',
        'catatan_petugas',
    ];

    protected array $casts = [
        'id'          => 'int',
        'user_id'     => 'int',
        'category_id' => 'int',
    ];

    public function user(): array {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    public function category(): array {
        return $this->belongsTo(Category::class, 'category_id', 'id');
    }
}
