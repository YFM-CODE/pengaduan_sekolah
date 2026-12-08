<?php
/**
 * FormRequest Validasi Pembaruan Status Pengaduan
 * app/Http/Requests/ComplaintStatusRequest.php
 */

class ComplaintStatusRequest extends Request {
    public function rules(): array {
        return [
            'status'          => 'required|string|in:' . implode(',', StatusPengaduan::values()),
            'catatan_petugas' => 'nullable|string|max:2000',
        ];
    }

    public function labels(): array {
        return [
            'status'          => 'Status Pengaduan',
            'catatan_petugas' => 'Catatan Petugas',
        ];
    }
}
