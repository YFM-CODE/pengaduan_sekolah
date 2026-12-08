import { BaseComponent } from '../core/BaseComponent.js';
import { ApiError } from '../core/ApiClient.js';
import { CategoryService } from '../services/CategoryService.js';
import { ToastStore } from '../stores/ToastStore.js';
import { formatDateTime } from '../utils/FormatUtils.js';
import { Icons } from '../utils/Icons.js';

export class AdminCategoriesPage extends BaseComponent {
    static tagName = 'admin-categories-page';

    constructor(categoryService = new CategoryService()) {
        super();
        this.categoryService = categoryService;
        this.state = {
            loading: true,
            error: '',
            categories: [],
            formOpen: false,
            editingCategory: null,
            submitting: false,
            fieldErrors: {},
            deleteTarget: null,
            deleting: false,
        };
    }

    onMount() {
        this.loadCategories();
    }

    async loadCategories() {
        this.setState({ loading: true, error: '' });
        try {
            const categories = await this.categoryService.getAll();
            this.setState({ loading: false, categories: categories || [] });
        } catch (err) {
            this.setState({
                loading: false,
                error: err?.message || 'Gagal memuat daftar kategori.',
            });
        }
    }

    async saveCategory(form) {
        const formData = new FormData(form);
        const payload = {
            nama_kategori: String(formData.get('nama_kategori') || '').trim(),
        };

        const editing = this.state.editingCategory;
        this.setState({ submitting: true, fieldErrors: {} });

        try {
            if (editing) {
                await this.categoryService.update(editing.id, payload);
                ToastStore.show({
                    type: 'success',
                    title: 'Kategori Diperbarui',
                    message: `Kategori "${payload.nama_kategori}" berhasil diperbarui.`,
                });
            } else {
                await this.categoryService.create(payload);
                ToastStore.show({
                    type: 'success',
                    title: 'Kategori Ditambahkan',
                    message: `Kategori "${payload.nama_kategori}" berhasil dibuat.`,
                });
            }
            this.setState({ submitting: false, formOpen: false, editingCategory: null });
            await this.loadCategories();
        } catch (err) {
            if (err instanceof ApiError && err.status === 422 && Object.keys(err.errors || {}).length > 0) {
                this.setState({ submitting: false, fieldErrors: err.errors || {} });
                return;
            }
            this.setState({ submitting: false });
            ToastStore.show({
                type: 'error',
                title: 'Gagal Menyimpan Kategori',
                message: err?.message || 'Terjadi kesalahan saat menyimpan kategori.',
            });
        }
    }

    async confirmDelete() {
        const target = this.state.deleteTarget;
        if (!target) {
            return;
        }
        this.setState({ deleting: true });
        try {
            await this.categoryService.delete(target.id);
            this.setState({ deleting: false, deleteTarget: null });
            ToastStore.show({
                type: 'success',
                title: 'Kategori Dihapus',
                message: `Kategori "${target.nama_kategori}" telah dihapus.`,
            });
            await this.loadCategories();
        } catch (err) {
            this.setState({ deleting: false, deleteTarget: null });
            ToastStore.show({
                type: 'error',
                title: 'Tidak Dapat Menghapus',
                message: err?.message || 'Gagal menghapus kategori.',
            });
        }
    }

    _renderTable() {
        const { loading, error, categories } = this.state;

        if (loading) {
            return `
                <div class="state-box">
                    <div class="spinner" aria-hidden="true"></div>
                    <strong>Memuat kategori pengaduan...</strong>
                </div>
            `;
        }

        if (error) {
            return `
                <div class="state-box">
                    <span class="stat-icon is-warning">${Icons.alert(20)}</span>
                    <strong>Gagal Memuat Kategori</strong>
                    <p>${this.escapeHtml(error)}</p>
                    <secondary-button label="Coba Lagi" data-action="retry-load"></secondary-button>
                </div>
            `;
        }

        if (!categories.length) {
            return `
                <div class="state-box">
                    <span class="stat-icon is-neutral">${Icons.tag(20)}</span>
                    <strong>Belum Ada Kategori</strong>
                    <p>Tambahkan kategori layanan sekolah agar pelapor dapat mengklasifikasikan pengaduannya.</p>
                </div>
            `;
        }

        return `
            <div class="table-responsive">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Nama Kategori</th>
                            <th>Jumlah Pengaduan</th>
                            <th>Dibuat</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${categories.map((cat) => `
                            <tr>
                                <td><strong>${this.escapeHtml(cat.nama_kategori)}</strong></td>
                                <td><span class="badge badge-neutral">${cat.total_pengaduan} pengaduan</span></td>
                                <td>${this.escapeHtml(formatDateTime(cat.created_at))}</td>
                                <td>
                                    <div class="table-actions">
                                        <button type="button" class="btn btn-secondary btn-sm" data-action="edit-cat" data-id="${cat.id}">
                                            ${Icons.edit(14)}
                                            <span>Ubah</span>
                                        </button>
                                        <button type="button" class="btn btn-danger btn-sm" data-action="ask-delete" data-id="${cat.id}">
                                            ${Icons.trash(14)}
                                            <span>Hapus</span>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    template() {
        const { formOpen, editingCategory, submitting, fieldErrors, deleteTarget, deleting } = this.state;
        const namaErr = fieldErrors.nama_kategori?.[0] || '';

        return `
            <authenticated-layout page-title="Kelola Kategori Pengaduan">
                <section class="page-header">
                    <div>
                        <h2 class="page-title">Kelola Kategori Pengaduan</h2>
                        <p class="page-subtitle">Atur daftar kategori layanan sekolah untuk pengelompokan laporan.</p>
                    </div>
                    <div class="page-header-actions">
                        <primary-button label="Tambah Kategori" data-action="open-create"></primary-button>
                    </div>
                </section>

                <section class="card">
                    ${this._renderTable()}
                </section>

                <app-modal ${formOpen ? 'open' : ''} title="${editingCategory ? 'Ubah Kategori' : 'Tambah Kategori Baru'}">
                    <form class="form-stack" data-action="submit-category" novalidate>
                        <div class="form-group">
                            <input-label for="cat-nama" text="Nama Kategori" required></input-label>
                            <input
                                id="cat-nama"
                                name="nama_kategori"
                                type="text"
                                class="field-control ${namaErr ? 'is-invalid' : ''}"
                                value="${this.escapeHtml(editingCategory?.nama_kategori || '')}"
                                placeholder="Contoh: Fasilitas Perpustakaan"
                                required
                            />
                            <input-error message="${this.escapeHtml(namaErr)}"></input-error>
                        </div>

                        <div class="form-actions">
                            <secondary-button label="Batal" data-action="close-form"></secondary-button>
                            <primary-button
                                type="submit"
                                label="${editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}"
                                ${submitting ? 'loading' : ''}
                            ></primary-button>
                        </div>
                    </form>
                </app-modal>

                <app-modal ${deleteTarget ? 'open' : ''} title="Konfirmasi Hapus Kategori">
                    ${deleteTarget ? `
                        <p style="margin:0 0 18px;color:var(--secondary);">
                            Apakah Anda yakin ingin menghapus kategori <strong>${this.escapeHtml(deleteTarget.nama_kategori)}</strong>?
                        </p>
                        <div class="form-actions">
                            <secondary-button label="Batal" data-action="cancel-delete"></secondary-button>
                            <danger-button label="Ya, Hapus Kategori" data-action="confirm-delete" ${deleting ? 'loading' : ''}></danger-button>
                        </div>
                    ` : ''}
                </app-modal>
            </authenticated-layout>
        `;
    }

    bindEvents() {
        this.on('button-click', '[data-action="retry-load"]', () => {
            this.loadCategories();
        });
        this.on('button-click', '[data-action="open-create"]', () => {
            this.setState({ formOpen: true, editingCategory: null, fieldErrors: {} });
        });
        this.on('click', '[data-action="edit-cat"]', (_, target) => {
            const found = this.state.categories.find((c) => Number(c.id) === Number(target.dataset.id));
            if (found) {
                this.setState({ formOpen: true, editingCategory: { ...found }, fieldErrors: {} });
            }
        });
        this.on('submit', '[data-action="submit-category"]', (event, form) => {
            event.preventDefault();
            if (!this.state.submitting) {
                this.saveCategory(form);
            }
        });
        this.on('button-click', '[data-action="close-form"]', () => {
            this.setState({ formOpen: false, editingCategory: null });
        });
        this.on('click', '[data-action="ask-delete"]', (_, target) => {
            const found = this.state.categories.find((c) => Number(c.id) === Number(target.dataset.id));
            if (found) {
                this.setState({ deleteTarget: found });
            }
        });
        this.on('button-click', '[data-action="cancel-delete"]', () => {
            this.setState({ deleteTarget: null });
        });
        this.on('button-click', '[data-action="confirm-delete"]', () => {
            if (!this.state.deleting) {
                this.confirmDelete();
            }
        });
        this.on('modal-close', 'app-modal', () => {
            this.setState({ formOpen: false, editingCategory: null, deleteTarget: null });
        });
    }
}
