<?php
/**
 * FormRequest Validasi Pengguna (Create & Update)
 * app/Http/Requests/UserRequest.php
 */

class UserRequest extends Request {
    public function rules(): array {
        $id = (int) $this->get('id', 0);
        $isUpdate = $id > 0;
        $uniqueRule = $isUpdate ? "unique:users,username,{$id}" : 'unique:users,username';
        $passwordRule = $isUpdate ? 'nullable|string|min:6|max:100' : 'required|string|min:6|max:100';

        return [
            'nama'     => 'required|string|min:2|max:100',
            'username' => "required|string|min:3|max:50|{$uniqueRule}",
            'password' => $passwordRule,
            'role'     => 'required|string|in:' . implode(',', UserRole::values()),
        ];
    }

    public function labels(): array {
        return [
            'nama'     => 'Nama Lengkap',
            'username' => 'Username',
            'password' => 'Kata Sandi',
            'role'     => 'Peran (Role)',
        ];
    }
}
