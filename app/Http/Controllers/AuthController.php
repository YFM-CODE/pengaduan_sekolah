<?php
/**
 * AuthController — Autentikasi Multi-User (RateLimiter Anti Brute-Force & Session Fixation Protection)
 * app/Http/Controllers/AuthController.php
 */

class AuthController extends Controller {
    private UserInterface $userInterface;

    public function __construct(UserInterface $userInterface) {
        $this->userInterface = $userInterface;
    }

    public function login(Request $request) {
        $username = (string) ($request->get('username') ?: '');
        $password = (string) ($request->get('password') ?: '');

        if ($username === '' || $password === '') {
            return Api::response(
                null,
                'Username dan kata sandi wajib diisi.',
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        // Cek RateLimiter Login (maksimal 5 percobaan gagal dalam 5 menit)
        $throttleKey = RateLimiter::for('login', $username);
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return Api::response(
                null,
                "Terlalu banyak percobaan login gagal. Silakan coba lagi dalam {$seconds} detik.",
                Response::HTTP_TOO_MANY_REQUESTS
            );
        }

        try {
            $user = $this->userInterface->findByUsernameWithPassword($username);

            if (!$user || !password_verify($password, $user['password'])) {
                RateLimiter::hit($throttleKey, 300);
                $sisa = RateLimiter::remaining($throttleKey, 5);
                return Api::response(
                    null,
                    "Username atau kata sandi salah. (Sisa kesempatan sebelum dikunci: {$sisa}x)",
                    Response::HTTP_UNAUTHORIZED
                );
            }

            RateLimiter::clear($throttleKey);
            Security::regenerateSession();

            unset($user['password']);
            $_SESSION['user'] = $user;

            return Api::response(
                ['user' => $user],
                'Login berhasil.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            return Api::response(
                null,
                'Gagal melakukan autentikasi: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function me() {
        $user = $_SESSION['user'] ?? null;

        if ($user && !empty($user['id'])) {
            $freshUser = $this->userInterface->findById((int) $user['id']);
            if ($freshUser === null) {
                session_unset();
                session_destroy();
                $user = null;
            } else {
                $user = $freshUser;
                $_SESSION['user'] = $user;
            }
        }

        return Api::response(
            [
                'authenticated' => $user !== null,
                'user'          => $user,
            ],
            'Data sesi pengguna aktif.',
            Response::HTTP_OK
        );
    }

    public function logout() {
        session_unset();
        session_destroy();

        return Api::response(
            null,
            'Logout berhasil.',
            Response::HTTP_OK
        );
    }
}
