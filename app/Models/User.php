<?php
/**
 * Model User (Tabel: users)
 * app/Models/User.php
 */

class User extends Model {
    protected string $table = 'users';

    protected array $fillable = [
        'nama',
        'username',
        'password',
        'role',
    ];

    protected array $hidden = [
        'password',
    ];

    protected array $casts = [
        'id' => 'int',
    ];

    public function complaints(): array {
        return $this->hasMany(Complaint::class, 'user_id', 'id');
    }
}
