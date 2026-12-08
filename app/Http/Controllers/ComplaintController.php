<?php
/**
 * ComplaintController — Pengelolaan & Pemantauan Pengaduan Layanan Sekolah
 * app/Http/Controllers/ComplaintController.php
 */

class ComplaintController extends Controller {
    private ComplaintInterface $complaintInterface;
    private ComplaintHandler $handler;

    public function __construct(
        ComplaintInterface $complaintInterface,
        ComplaintHandler $handler
    ) {
        $this->complaintInterface = $complaintInterface;
        $this->handler = $handler;
    }

    public function index(Request $request) {
        try {
            $user = $_SESSION['user'] ?? [];
            $enforcedUserId = ($user['role'] ?? '') === UserRole::PELAPOR->value
                ? (int) ($user['id'] ?? 0)
                : null;

            $filters = $request->only([
                'search',
                'status',
                'category_id',
                'date_from',
                'date_to',
                'sort_by',
                'sort_direction',
            ]);

            $data = $this->complaintInterface->getAll($filters, $enforcedUserId);

            return Api::response(
                $data,
                'Berhasil mengambil daftar pengaduan.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil data pengaduan: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function summary() {
        try {
            $user = $_SESSION['user'] ?? [];
            $enforcedUserId = ($user['role'] ?? '') === UserRole::PELAPOR->value
                ? (int) ($user['id'] ?? 0)
                : null;

            $data = $this->complaintInterface->getSummary($enforcedUserId);

            return Api::response(
                $data,
                'Berhasil mengambil ringkasan pengaduan.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil ringkasan pengaduan: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function show(Request $request) {
        try {
            $id = (int) $request->get('id', 0);
            $complaint = $this->complaintInterface->findByIdWithRelations($id);

            if ($complaint === null) {
                return Api::response(null, 'Data pengaduan tidak ditemukan.', Response::HTTP_NOT_FOUND);
            }

            $user = $_SESSION['user'] ?? [];
            if (($user['role'] ?? '') === UserRole::PELAPOR->value && (int) $complaint['user_id'] !== (int) ($user['id'] ?? 0)) {
                return Api::response(
                    null,
                    'Akses ditolak: Anda tidak memiliki izin melihat pengaduan milik pengguna lain.',
                    Response::HTTP_FORBIDDEN
                );
            }

            return Api::response(
                $complaint,
                'Berhasil mengambil detail pengaduan.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil detail pengaduan: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(ComplaintRequest $request) {
        DB::beginTransaction();

        try {
            $userId = (int) ($_SESSION['user']['id'] ?? 0);
            $complaint = $this->handler->createComplaint($request, $userId);
            DB::commit();

            return Api::response(
                $complaint,
                'Pengaduan berhasil dikirim.',
                Response::HTTP_CREATED
            );
        } catch (InvalidArgumentException $e) {
            DB::rollBack();
            return Api::response(null, $e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal menyimpan pengaduan: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function updateStatus(ComplaintStatusRequest $request) {
        DB::beginTransaction();

        try {
            $updated = $this->handler->updateStatus($request);
            DB::commit();

            return Api::response(
                $updated,
                'Status pengaduan berhasil diperbarui.',
                Response::HTTP_OK
            );
        } catch (InvalidArgumentException $e) {
            DB::rollBack();
            return Api::response(null, $e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal memperbarui status pengaduan: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }
}
