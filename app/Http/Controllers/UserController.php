<?php
/**
 * UserController — Manajemen Akun Pengguna (Khusus Admin)
 * app/Http/Controllers/UserController.php
 */

class UserController extends Controller {
    private UserInterface $userInterface;

    public function __construct(UserInterface $userInterface) {
        $this->userInterface = $userInterface;
    }

    public function index(Request $request) {
        try {
            $filters = $request->only(['search', 'role', 'sort_by', 'sort_direction']);
            $data = $this->userInterface->getAll($filters);

            return Api::response(
                $data,
                'Berhasil mengambil daftar akun pengguna.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil data pengguna: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(UserRequest $request) {
        DB::beginTransaction();

        try {
            $user = $this->userInterface->create($request->validated());
            DB::commit();

            return Api::response(
                $user,
                'Akun pengguna berhasil ditambahkan.',
                Response::HTTP_CREATED
            );
        } catch (InvalidArgumentException $e) {
            DB::rollBack();
            return Api::response(null, $e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal menyimpan akun pengguna: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function update(UserRequest $request) {
        DB::beginTransaction();

        try {
            $id = (int) $request->get('id', 0);
            $existing = $this->userInterface->findById($id);
            if ($existing === null) {
                DB::rollBack();
                return Api::response(null, 'Akun pengguna tidak ditemukan.', Response::HTTP_NOT_FOUND);
            }

            $validated = $request->validated();
            $currentUserId = (int) ($_SESSION['user']['id'] ?? 0);
            if ($id === $currentUserId && $validated['role'] !== UserRole::ADMIN->value) {
                DB::rollBack();
                return Api::response(
                    null,
                    'Anda tidak dapat menurunkan role akun Anda sendiri yang sedang aktif.',
                    Response::HTTP_FORBIDDEN
                );
            }

            $updated = $this->userInterface->update($id, $validated);
            DB::commit();

            return Api::response(
                $updated,
                'Akun pengguna berhasil diperbarui.',
                Response::HTTP_OK
            );
        } catch (InvalidArgumentException $e) {
            DB::rollBack();
            return Api::response(null, $e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal memperbarui akun pengguna: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function destroy(Request $request) {
        DB::beginTransaction();

        try {
            $id = (int) $request->get('id', 0);
            $existing = $this->userInterface->findById($id);
            if ($existing === null) {
                DB::rollBack();
                return Api::response(null, 'Akun pengguna tidak ditemukan.', Response::HTTP_NOT_FOUND);
            }

            $currentUserId = (int) ($_SESSION['user']['id'] ?? 0);
            if ($id === $currentUserId) {
                DB::rollBack();
                return Api::response(
                    null,
                    'Akun yang sedang aktif login tidak dapat dihapus.',
                    Response::HTTP_FORBIDDEN
                );
            }

            if ($this->userInterface->hasComplaints($id)) {
                DB::rollBack();
                return Api::response(
                    null,
                    'Akun tidak dapat dihapus karena masih memiliki riwayat pengaduan.',
                    Response::HTTP_CONFLICT
                );
            }

            $this->userInterface->delete($id);
            DB::commit();

            return Api::response(
                null,
                'Akun pengguna berhasil dihapus.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal menghapus akun pengguna: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }
}
