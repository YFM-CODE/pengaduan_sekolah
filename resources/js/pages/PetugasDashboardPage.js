import { BaseComponent } from '../core/BaseComponent.js';
import { ApiError } from '../core/ApiClient.js';
import { CategoryService } from '../services/CategoryService.js';
import { ComplaintService } from '../services/ComplaintService.js';
import { ToastStore } from '../stores/ToastStore.js';
import { formatDateTime, truncateText } from '../utils/FormatUtils.js';
import { Icons } from '../utils/Icons.js';

export class PetugasDashboardPage extends BaseComponent {
    static tagName = 'petugas-dashboard-page';

    constructor(
        complaintService = new ComplaintService(),
        categoryService = new CategoryService()
    ) {
        super();
        this.complaintService = complaintService;
        this.categoryService = categoryService;
        this._searchTimer = null;
        this.state = {
            loading: true,
            error: '',
            complaints: [],
            categories: [],
            summary: { total: 0, baru: 0, diproses: 0, selesai: 0 },
            filters: { search: '', status: '', category_id: '', date_from: '' },
            modalOpen: false,
            selectedComplaint: null,
            updating: false,
            fieldErrors: {},
        };
    }

    onMount() {
        this.loadInitialData();
    }

    onUnmount() {
        if (this._searchTimer) {
            clearTimeout(this._searchTimer);
        }
    }

    async loadInitialData() {
        this.setState({ loading: true, error: '' });
        try {
            const [categories, summary, complaints] = await Promise.all([
                this.categoryService.getAll(),
                this.complaintService.getSummary(),
                this.complaintService.getAll(this.state.filters),
            ]);
            this.setState({
                loading: false,
                categories: categories || [],
                summary: summary || { total: 0, baru: 0, diproses: 0, selesai: 0 },
                complaints: complaints || [],
            });
        } catch (err) {
            this.setState({
                loading: false,
                error: err?.message || 'Gagal memuat daftar pengaduan.',
            });
        }
    }

    async reloadComplaints() {
        this.setState({ loading: true, error: '' });
        try {
            const [summary, complaints] = await Promise.all([
                this.complaintService.getSummary(),
                this.complaintService.getAll(this.state.filters),
            ]);
            this.setState({
                loading: false,
                summary: summary || { total: 0, baru: 0, diproses: 0, selesai: 0 },
                complaints: complaints || [],
            });
        } catch (err) {
            this.setState({
                loading: false,
                error: err?.message || 'Gagal memperbarui daftar pengaduan.',
            });
        }
    }

    async openProcessModal(id) {
        try {
            const detail = await this.complaintService.getById(id);
            this.setState({
                modalOpen: true,
                selectedComplaint: detail,
                fieldErrors: {},
            });
        } catch (err) {
            ToastStore.show({
                type: 'error',
                title: 'Gagal Memuat Detail',
                message: err?.message || 'Tidak dapat membuka pengaduan.',
            });
        }
    }

    async submitStatusUpdate(form) {
        const complaint = this.state.selectedComplaint;
        if (!complaint) {
            return;
        }
        const formData = new FormData(form);
        const payload = {
            status: String(formData.get('status') || ''),
            catatan_petugas: String(formData.get('catatan_petugas') || '').trim(),
        };

        this.setState({ updating: true, fieldErrors: {} });
        try {
            await this.complaintService.updateStatus(complaint.id, payload);
            this.setState({
                updating: false,
                modalOpen: false,
                selectedComplaint: null,
            });
            ToastStore.show({
                type: 'success',
                title: 'Status Diperbarui',
                message: `Pengaduan ${complaint.nomor_pengaduan} kini berstatus ${payload.status}.`,
            });
            await this.reloadComplaints();
        } catch (err) {
            if (err instanceof ApiError && err.status === 422 && Object.keys(err.errors || {}).length > 0) {
                this.setState({ updating: false, fieldErrors: err.errors || {} });
                return;
            }
            this.setState({ updating: false });
            ToastStore.show({
                type: 'error',
                title: 'Gagal Memperbarui Status',
                message: err?.message || 'Terjadi kesalahan saat menyimpan perubahan status.',
            });
        }
    }

    _renderTable() {
        const { loading, error, complaints } = this.state;

        if (loading) {
            return `
                <div class="state-box">
                    <div class="spinner" aria-hidden="true"></div>
                    <strong>Memuat pengaduan masuk...</strong>
                    <p>Sedang mengambil daftar seluruh pengaduan sekolah.</p>
                </div>
            `;
        }

        if (error) {
            return `
                <div class="state-box">
                    <span class="stat-icon is-warning">${Icons.alert(20)}</span>
                    <strong>Gagal Memuat Data</strong>
                    <p>${this.escapeHtml(error)}</p>
                    <secondary-button label="Coba Lagi" data-action="retry-load"></secondary-button>
                </div>
            `;
        }

        if (!complaints.length) {
            return `
                <div class="state-box">
                    <span class="stat-icon is-neutral">${Icons.clipboard(20)}</span>
                    <strong>Tidak Ada Pengaduan</strong>
                    <p>Belum ada pengaduan yang sesuai dengan filter pencarian saat ini.</p>
                </div>
            `;
        }

        return `
            <div class="table-responsive">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Nomor</th>
                            <th>Pelapor</th>
                            <th>Kategori</th>
                            <th>Judul & Ringkasan</th>
                            <th>Tanggal</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${complaints.map((item) => `
                            <tr>
                                <td><span class="code-tag">${this.escapeHtml(item.nomor_pengaduan)}</span></td>
                                <td>
                                    <strong>${this.escapeHtml(item.pelapor_nama)}</strong>
                                    <div style="font-size:12px;color:var(--muted);">@${this.escapeHtml(item.pelapor_username)}</div>
                                </td>
                                <td>${this.escapeHtml(item.kategori_nama)}</td>
                                <td>
                                    <strong>${this.escapeHtml(item.judul)}</strong>
                                    <div style="font-size:12px;color:var(--muted);">${this.escapeHtml(truncateText(item.isi, 55))}</div>
                                </td>
                                <td>${this.escapeHtml(formatDateTime(item.tanggal))}</td>
                                <td><status-badge status="${this.escapeHtml(item.status)}"></status-badge></td>
                                <td>
                                    <button type="button" class="btn btn-primary btn-sm" data-action="process-item" data-id="${item.id}">
                                        ${Icons.edit(14)}
                                        <span>Ubah Status</span>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    template() {
        const { summary, categories, filters, modalOpen, selectedComplaint, updating, fieldErrors } = this.state;
        const statusErr = fieldErrors.status?.[0] || '';
        const catatanErr = fieldErrors.catatan_petugas?.[0] || '';

        return `
            <authenticated-layout page-title="Dashboard Petugas">
                <section class="page-header">
                    <div>
                        <h2 class="page-title">Penanganan Pengaduan</h2>
                        <p class="page-subtitle">Periksa seluruh pengaduan masuk dan perbarui status tindak lanjutnya.</p>
                    </div>
                    <div class="page-header-actions">
                        <button type="button" class="btn btn-secondary" data-action="refresh-list">
                            ${Icons.refresh(16)}
                            <span>Muat Ulang</span>
                        </button>
                    </div>
                </section>

                <section class="stats-grid" aria-label="Ringkasan seluruh pengaduan">
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Total Pengaduan</span>
                            <p class="stat-value" data-counter="${summary.total}">${summary.total}</p>
                        </div>
                        <span class="stat-icon is-neutral">${Icons.clipboard(20)}</span>
                    </article>
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Belum Diproses (Baru)</span>
                            <p class="stat-value" data-counter="${summary.baru}">${summary.baru}</p>
                        </div>
                        <span class="stat-icon is-info">${Icons.inbox(20)}</span>
                    </article>
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Sedang Diproses</span>
                            <p class="stat-value" data-counter="${summary.diproses}">${summary.diproses}</p>
                        </div>
                        <span class="stat-icon is-warning">${Icons.clock(20)}</span>
                    </article>
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Selesai Ditangani</span>
                            <p class="stat-value" data-counter="${summary.selesai}">${summary.selesai}</p>
                        </div>
                        <span class="stat-icon is-success">${Icons.check(20)}</span>
                    </article>
                </section>

                <section class="card">
                    <div class="card-header">
                        <h3 class="card-title">Daftar Seluruh Pengaduan</h3>
                    </div>

                    <div class="filter-bar is-4">
                        <input
                            id="petugas-filter-search"
                            type="search"
                            class="field-control"
                            placeholder="Cari nomor, judul, isi, atau nama pelapor..."
                            value="${this.escapeHtml(filters.search)}"
                            data-filter="search"
                        />
                        <select id="petugas-filter-status" class="field-control" data-filter="status">
                            <option value="">Semua Status</option>
                            <option value="Baru" ${filters.status === 'Baru' ? 'selected' : ''}>Baru</option>
                            <option value="Diproses" ${filters.status === 'Diproses' ? 'selected' : ''}>Diproses</option>
                            <option value="Selesai" ${filters.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
                        </select>
                        <select id="petugas-filter-category" class="field-control" data-filter="category_id">
                            <option value="">Semua Kategori</option>
                            ${categories.map((cat) => `
                                <option value="${cat.id}" ${String(filters.category_id) === String(cat.id) ? 'selected' : ''}>
                                    ${this.escapeHtml(cat.nama_kategori)}
                                </option>
                            `).join('')}
                        </select>
                        <input
                            id="petugas-filter-date"
                            type="date"
                            class="field-control"
                            value="${this.escapeHtml(filters.date_from)}"
                            data-filter="date_from"
                            aria-label="Dari tanggal"
                        />
                    </div>

                    ${this._renderTable()}
                </section>

                <app-modal ${modalOpen ? 'open' : ''} title="Perbarui Status Pengaduan">
                    ${selectedComplaint ? `
                        <div class="detail-list" style="margin-bottom:18px;">
                            <div class="detail-row">
                                <span>Nomor & Tanggal</span>
                                <strong>${this.escapeHtml(selectedComplaint.nomor_pengaduan)} — ${this.escapeHtml(formatDateTime(selectedComplaint.tanggal))}</strong>
                            </div>
                            <div class="detail-row">
                                <span>Pelapor & Kategori</span>
                                <p>${this.escapeHtml(selectedComplaint.pelapor_nama)} (@${this.escapeHtml(selectedComplaint.pelapor_username)}) • ${this.escapeHtml(selectedComplaint.kategori_nama)}</p>
                            </div>
                            <div class="detail-row">
                                <span>Judul</span>
                                <strong>${this.escapeHtml(selectedComplaint.judul)}</strong>
                            </div>
                            <div class="detail-row">
                                <span>Isi Pengaduan</span>
                                <p>${this.escapeHtml(selectedComplaint.isi)}</p>
                            </div>
                        </div>

                        <form class="form-stack" data-action="submit-status" novalidate>
                            <div class="form-group">
                                <input-label for="petugas-status-select" text="Status Penanganan" required></input-label>
                                <select id="petugas-status-select" name="status" class="field-control ${statusErr ? 'is-invalid' : ''}" required>
                                    <option value="Baru" ${selectedComplaint.status === 'Baru' ? 'selected' : ''}>Baru</option>
                                    <option value="Diproses" ${selectedComplaint.status === 'Diproses' ? 'selected' : ''}>Diproses</option>
                                    <option value="Selesai" ${selectedComplaint.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
                                </select>
                                <input-error message="${this.escapeHtml(statusErr)}"></input-error>
                            </div>

                            <div class="form-group">
                                <input-label for="petugas-catatan" text="Catatan Petugas (Opsional)"></input-label>
                                <textarea
                                    id="petugas-catatan"
                                    name="catatan_petugas"
                                    class="field-control ${catatanErr ? 'is-invalid' : ''}"
                                    placeholder="Tuliskan keterangan tindak lanjut atau hasil penyelesaian..."
                                >${this.escapeHtml(selectedComplaint.catatan_petugas || '')}</textarea>
                                <input-error message="${this.escapeHtml(catatanErr)}"></input-error>
                            </div>

                            <div class="form-actions">
                                <secondary-button label="Batal" data-action="close-modal"></secondary-button>
                                <primary-button type="submit" label="Simpan Perubahan Status" ${updating ? 'loading' : ''}></primary-button>
                            </div>
                        </form>
                    ` : ''}
                </app-modal>
            </authenticated-layout>
        `;
    }

    bindEvents() {
        this.on('input', '[data-filter="search"]', (_, target) => {
            this.state.filters.search = target.value;
            clearTimeout(this._searchTimer);
            this._searchTimer = setTimeout(() => {
                this.reloadComplaints();
            }, 300);
        });

        this.on('change', '[data-filter="status"], [data-filter="category_id"], [data-filter="date_from"]', (_, target) => {
            this.state.filters[target.dataset.filter] = target.value;
            this.reloadComplaints();
        });

        this.on('click', '[data-action="refresh-list"]', () => {
            this.reloadComplaints();
        });

        this.on('button-click', '[data-action="retry-load"]', () => {
            this.loadInitialData();
        });

        this.on('click', '[data-action="process-item"]', (_, target) => {
            this.openProcessModal(Number(target.dataset.id));
        });

        this.on('submit', '[data-action="submit-status"]', (event, form) => {
            event.preventDefault();
            if (!this.state.updating) {
                this.submitStatusUpdate(form);
            }
        });

        this.on('button-click', '[data-action="close-modal"]', () => {
            this.setState({ modalOpen: false, selectedComplaint: null });
        });

        this.on('modal-close', 'app-modal', () => {
            this.setState({ modalOpen: false, selectedComplaint: null });
        });
    }
}
