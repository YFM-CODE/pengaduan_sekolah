<?php
/**
 * WelcomeController — Menyajikan Entry Point SPA Frontend
 * app/Http/Controllers/WelcomeController.php
 */

class WelcomeController extends Controller {
    public function index() {
        $this->view('welcome', [
            'judul_halaman' => 'Sistem Pengaduan Layanan Sekolah — SMK PGRI 2 Ponorogo',
        ]);
    }
}
