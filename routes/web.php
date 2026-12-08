<?php
/**
 * Rute Aplikasi Backend PHP (Dilengkapi Proteksi RoleMiddleware & Enum UserRole)
 * routes/web.php
 */

// 1. Rute Halaman SPA Frontend
Router::get('/', 'WelcomeController@index');
Router::get('/login', 'WelcomeController@index');
Router::get('/pelapor', 'WelcomeController@index');
Router::get('/petugas', 'WelcomeController@index');
Router::get('/admin', 'WelcomeController@index');
Router::get('/admin/users', 'WelcomeController@index');
Router::get('/admin/categories', 'WelcomeController@index');

// 2. Rute Autentikasi
Router::post('/api/login', 'AuthController@login');
Router::post('/api/logout', 'AuthController@logout');
Router::get('/api/me', 'AuthController@me');

// 3. Rute Manajemen Akun Pengguna (HANYA ADMIN)
Router::get('/api/users', 'UserController@index', [UserRole::ADMIN]);
Router::post('/api/users', 'UserController@store', [UserRole::ADMIN]);
Router::post('/api/users/update', 'UserController@update', [UserRole::ADMIN]);
Router::post('/api/users/delete', 'UserController@destroy', [UserRole::ADMIN]);

// 4. Rute Kategori Pengaduan (Lihat: Semua Role, Tambah/Ubah/Hapus: HANYA ADMIN)
Router::get('/api/categories', 'CategoryController@index', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PELAPOR]);
Router::post('/api/categories', 'CategoryController@store', [UserRole::ADMIN]);
Router::post('/api/categories/update', 'CategoryController@update', [UserRole::ADMIN]);
Router::post('/api/categories/delete', 'CategoryController@destroy', [UserRole::ADMIN]);

// 5. Rute Pengaduan Layanan Sekolah
Router::get('/api/complaints', 'ComplaintController@index', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PELAPOR]);
Router::get('/api/complaints/summary', 'ComplaintController@summary', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PELAPOR]);
Router::get('/api/complaints/show', 'ComplaintController@show', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PELAPOR]);
Router::post('/api/complaints', 'ComplaintController@store', [UserRole::PELAPOR]);
Router::post('/api/complaints/status', 'ComplaintController@updateStatus', [UserRole::PETUGAS]);
