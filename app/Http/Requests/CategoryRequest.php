<?php
/**
 * FormRequest Validasi Kategori Pengaduan (Create & Update)
 * app/Http/Requests/CategoryRequest.php
 */

class CategoryRequest extends Request {
    public function rules(): array {
        $id = (int) $this->get('id', 0);
        $uniqueRule = $id > 0 ? "unique:categories,nama_kategori,{$id}" : 'unique:categories,nama_kategori';

        return [
            'nama_kategori' => "required|string|min:2|max:100|{$uniqueRule}",
        ];
    }

    public function labels(): array {
        return [
            'nama_kategori' => 'Nama Kategori',
        ];
    }
}
