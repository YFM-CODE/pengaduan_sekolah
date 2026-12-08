<?php
/**
 * FormRequest Validasi Pengaduan Baru
 * app/Http/Requests/ComplaintRequest.php
 */

class ComplaintRequest extends Request {
    public function rules(): array {
        return [
            'category_id' => 'required|integer|exists:categories,id',
            'judul'       => 'required|string|min:5|max:150',
            'isi'         => 'required|string|min:10|max:5000',
        ];
    }

    public function labels(): array {
        return [
            'category_id' => 'Kategori Pengaduan',
            'judul'       => 'Judul Pengaduan',
            'isi'         => 'Isi Pengaduan',
        ];
    }
}
