<?php
/**
 * CategoryController — Daftar & Pengelolaan Kategori Pengaduan
 * app/Http/Controllers/CategoryController.php
 */

class CategoryController extends Controller {
    private CategoryInterface $categoryInterface;

    public function __construct(CategoryInterface $categoryInterface) {
        $this->categoryInterface = $categoryInterface;
    }

    public function index() {
        try {
            $data = $this->categoryInterface->getAll();

            return Api::response(
                $data,
                'Berhasil mengambil daftar kategori.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil kategori: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(CategoryRequest $request) {
        DB::beginTransaction();

        try {
            $category = $this->categoryInterface->create($request->validated());
            DB::commit();

            return Api::response(
                $category,
                'Kategori berhasil ditambahkan.',
                Response::HTTP_CREATED
            );
        } catch (InvalidArgumentException $e) {
            DB::rollBack();
            return Api::response(null, $e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal menyimpan kategori: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function update(CategoryRequest $request) {
        DB::beginTransaction();

        try {
            $id = (int) $request->get('id', 0);
            $existing = $this->categoryInterface->findById($id);
            if ($existing === null) {
                DB::rollBack();
                return Api::response(null, 'Kategori tidak ditemukan.', Response::HTTP_NOT_FOUND);
            }

            $updated = $this->categoryInterface->update($id, $request->validated());
            DB::commit();

            return Api::response(
                $updated,
                'Kategori berhasil diperbarui.',
                Response::HTTP_OK
            );
        } catch (InvalidArgumentException $e) {
            DB::rollBack();
            return Api::response(null, $e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal memperbarui kategori: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function destroy(Request $request) {
        DB::beginTransaction();

        try {
            $id = (int) $request->get('id', 0);
            $existing = $this->categoryInterface->findById($id);
            if ($existing === null) {
                DB::rollBack();
                return Api::response(null, 'Kategori tidak ditemukan.', Response::HTTP_NOT_FOUND);
            }

            if ($this->categoryInterface->hasComplaints($id)) {
                DB::rollBack();
                return Api::response(
                    null,
                    'Kategori tidak dapat dihapus karena masih digunakan pada pengaduan.',
                    Response::HTTP_CONFLICT
                );
            }

            $this->categoryInterface->delete($id);
            DB::commit();

            return Api::response(
                null,
                'Kategori berhasil dihapus.',
                Response::HTTP_OK
            );
        } catch (Exception $e) {
            DB::rollBack();
            return Api::response(
                null,
                'Gagal menghapus kategori: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }
}
