import { BaseComponent } from '../core/BaseComponent.js';
import { ApiError } from '../core/ApiClient.js';
import { CategoryService } from '../services/CategoryService.js';
import { ComplaintService } from '../services/ComplaintService.js';
import { AuthStore } from '../stores/AuthStore.js';
import { ToastStore } from '../stores/ToastStore.js';
import { formatDateTime, truncateText } from '../utils/FormatUtils.js';
import { Icons } from '../utils/Icons.js';

export class PelaporDashboardPage extends BaseComponent {
    static tagName = 'pelapor-dashboard-page';

    constructor(
        complaintService = new ComplaintService(),
        categoryService = new CategoryService()
    ) {
        super();
        this.complaintService = complaintService;
        this.categoryService = categoryService;
        this._searchTimer = null;
        this._draft = {
            category_id: '',
            judul: '',
            isi: '',
        };
        this.state = {
            loading: true,
            error: '',
            complaints: [],
            categories: [],
            summary: { total: 0, baru: 0, diproses: 0, selesai: 0 },
            filters: { search: '', status: '' },
            submitting: false,
            fieldErrors: {},
            detailOpen: false,
            selectedComplaint: null,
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
                error: err?.message || 'Gagal memuat data pengaduan Anda.',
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

    async submitComplaint(form) {
        const formData = new FormData(form);
        const payload = {
            category_id: String(formData.get('category_id') || ''),
            judul: String(formData.get('judul') || '').trim(),
            isi: String(formData.get('isi') || '').trim(),
        };
        this._draft = { ...payload };

        this.setState({ submitting: true, fieldErrors: {} });
        try {
            const created = await this.complaintService.create(payload);
            this._draft = { category_id: '', judul: '', isi: '' };
            this.setState({ submitting: false, fieldErrors: {} });
            ToastStore.show({
                type: 'success',
                title: 'Pengaduan Terkirim',
                message: `Nomor pengaduan ${created.nomor_pengaduan} berhasil dibuat.`,
            });
            await this.reloadComplaints();
        } catch (err) {
            if (err instanceof ApiError && err.status === 422 && Object.keys(err.errors || {}).length > 0) {
                this.setState({ submitting: false, fieldErrors: err.errors || {} });
                return;
            }
            this.setState({ submitting: false });
            ToastStore.show({
                type: 'error',
                title: 'Gagal Mengirim',
                message: err?.message || 'Terjadi kesalahan saat menyimpan pengaduan.',
            });
        }
    }

    async openDetail(id) {
        try {
            const detail = await this.complaintService.getById(id);
            this.setState({ detailOpen: true, selectedComplaint: detail });
        } catch (err) {
            ToastStore.show({
                type: 'error',
                title: 'Gagal Memuat Detail',
                message: err?.message || 'Tidak dapat membuka detail pengaduan.',
            });
        }
    }

    _renderListContent() {
        const { loading, error, complaints } = this.state;

        if (loading) {
            return `
                <div class="state-box">
                    <div class="spinner" aria-hidden="true"></div>
                    <strong>Memuat pengaduan Anda...</strong>
                    <p>Sedang mengambil data terbaru dari server.</p>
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
                    <strong>Belum Ada Pengaduan</strong>
                    <p>Anda belum memiliki pengaduan yang sesuai filter. Gunakan formulir di samping untuk mengirim laporan baru.</p>
                </div>
            `;
        }

        return `
            <div class="table-responsive">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Nomor</th>
                            <th>Tanggal</th>
                            <th>Kategori</th>
                            <th>Judul</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${complaints.map((item) => `
                            <tr>
                                <td><span class="code-tag">${this.escapeHtml(item.nomor_pengaduan)}</span></td>
                                <td>${this.escapeHtml(formatDateTime(item.tanggal))}</td>
                                <td>${this.escapeHtml(item.kategori_nama)}</td>
                                <td>
                                    <strong>${this.escapeHtml(item.judul)}</strong>
                                    <div style="font-size:12px;color:var(--muted);">${this.escapeHtml(truncateText(item.isi, 60))}</div>
                                </td>
                                <td><status-badge status="${this.escapeHtml(item.status)}"></status-badge></td>
                                <td>
                                    <button type="button" class="btn btn-secondary btn-sm" data-action="view-detail" data-id="${item.id}">
                                        ${Icons.eye(15)}
                                        <span>Detail</span>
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
        const user = AuthStore.getState().user;
        const { summary, categories, filters, submitting, fieldErrors, detailOpen, selectedComplaint } = this.state;
        const catErr = fieldErrors.category_id?.[0] || '';
        const judulErr = fieldErrors.judul?.[0] || '';
        const isiErr = fieldErrors.isi?.[0] || '';

        return `
            <authenticated-layout page-title="Dashboard Pelapor">
                <section class="page-header">
                    <div>
                        <h2 class="page-title">Halo, ${this.escapeHtml(user?.nama || 'Pelapor')}</h2>
                        <p class="page-subtitle">Kirim pengaduan layanan sekolah dan pantau perkembangan penanganannya.</p>
                    </div>
                </section>

                <section class="stats-grid" aria-label="Ringkasan pengaduan saya">
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Total Pengaduan Saya</span>
                            <p class="stat-value" data-counter="${summary.total}">${summary.total}</p>
                        </div>
                        <span class="stat-icon is-neutral">${Icons.clipboard(20)}</span>
                    </article>
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Status Baru</span>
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
                            <span class="stat-label">Selesai</span>
                            <p class="stat-value" data-counter="${summary.selesai}">${summary.selesai}</p>
                        </div>
                        <span class="stat-icon is-success">${Icons.check(20)}</span>
                    </article>
                </section>

                <section class="dashboard-split">
                    <article class="card">
                        <div class="card-header">
                            <h3 class="card-title">Buat Pengaduan Baru</h3>
                        </div>

                        <form class="form-stack" data-action="submit-complaint" novalidate>
                            <div class="form-group">
                                <input-label for="complaint-category" text="Kategori Layanan" required></input-label>
                                <select id="complaint-category" name="category_id" class="field-control ${catErr ? 'is-invalid' : ''}" required>
                                    <option value="">-- Pilih Kategori --</option>
                                    ${categories.map((cat) => `
                                        <option value="${cat.id}" ${String(cat.id) === String(this._draft.category_id) ? 'selected' : ''}>
                                            ${this.escapeHtml(cat.nama_kategori)}
                                        </option>
                                    `).join('')}
                                </select>
                                <input-error message="${this.escapeHtml(catErr)}"></input-error>
                            </div>

                            <div class="form-group">
                                <input-label for="complaint-judul" text="Judul Pengaduan" required></input-label>
                                <input
                                    id="complaint-judul"
                                    name="judul"
                                    type="text"
                                    class="field-control ${judulErr ? 'is-invalid' : ''}"
                                    placeholder="Contoh: Proyektor Kelas XII RPL 1 Redup"
                                    value="${this.escapeHtml(this._draft.judul)}"
                                    required
                                />
                                <input-error message="${this.escapeHtml(judulErr)}"></input-error>
                            </div>

                            <div class="form-group">
                                <input-label for="complaint-isi" text="Isi / Uraian Pengaduan" required></input-label>
                                <textarea
                                    id="complaint-isi"
                                    name="isi"
                                    class="field-control ${isiErr ? 'is-invalid' : ''}"
                                    placeholder="Jelaskan lokasi, kondisi, dan detail kendala layanan sekolah..."
                                    required
                                >${this.escapeHtml(this._draft.isi)}</textarea>
                                <input-error message="${this.escapeHtml(isiErr)}"></input-error>
                            </div>

                            <div class="alert-banner is-info">
                                ${Icons.alert(16)}
                                <span>Nomor pengaduan dan tanggal pencatatan dibuat otomatis oleh sistem saat dikirim.</span>
                            </div>

                            <primary-button type="submit" label="Kirim Pengaduan" full ${submitting ? 'loading' : ''}></primary-button>
                        </form>
                    </article>

                    <article class="card">
                        <div class="card-header">
                            <h3 class="card-title">Daftar Pengaduan Saya</h3>
                            <button type="button" class="btn btn-secondary btn-sm" data-action="refresh-list">
                                ${Icons.refresh(15)}
                                <span>Muat Ulang</span>
                            </button>
                        </div>

                        <div class="filter-bar">
                            <input
                                id="pelapor-filter-search"
                                type="search"
                                class="field-control"
                                placeholder="Cari nomor atau judul pengaduan..."
                                value="${this.escapeHtml(filters.search)}"
                                data-filter="search"
                            />
                            <select id="pelapor-filter-status" class="field-control" data-filter="status">
                                <option value="">Semua Status</option>
                                <option value="Baru" ${filters.status === 'Baru' ? 'selected' : ''}>Baru</option>
                                <option value="Diproses" ${filters.status === 'Diproses' ? 'selected' : ''}>Diproses</option>
                                <option value="Selesai" ${filters.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
                            </select>
                        </div>

                        ${this._renderListContent()}
                    </article>
                </section>

                <app-modal ${detailOpen ? 'open' : ''} title="Detail Pengaduan">
                    ${selectedComplaint ? `
                        <div class="detail-list">
                            <div class="detail-row">
                                <span>Nomor Pengaduan</span>
                                <strong>${this.escapeHtml(selectedComplaint.nomor_pengaduan)}</strong>
                            </div>
                            <div class="detail-row">
                                <span>Status Saat Ini</span>
                                <div><status-badge status="${this.escapeHtml(selectedComplaint.status)}"></status-badge></div>
                            </div>
                            <div class="detail-row">
                                <span>Tanggal Dibuat</span>
                                <p>${this.escapeHtml(formatDateTime(selectedComplaint.tanggal))}</p>
                            </div>
                            <div class="detail-row">
                                <span>Kategori</span>
                                <p>${this.escapeHtml(selectedComplaint.kategori_nama)}</p>
                            </div>
                            <div class="detail-row">
                                <span>Judul Pengaduan</span>
                                <strong>${this.escapeHtml(selectedComplaint.judul)}</strong>
                            </div>
                            <div class="detail-row">
                                <span>Isi Pengaduan</span>
                                <p>${this.escapeHtml(selectedComplaint.isi)}</p>
                            </div>
                            <div class="detail-row">
                                <span>Catatan Tindak Lanjut Petugas</span>
                                <p>${this.escapeHtml(selectedComplaint.catatan_petugas || 'Belum ada catatan dari petugas.')}</p>
                            </div>
                        </div>
                    ` : ''}
                </app-modal>
            </authenticated-layout>
        `;
    }

    bindEvents() {
        this.on('input', '#complaint-category, #complaint-judul, #complaint-isi', (_, target) => {
            this._draft[target.name] = target.value;
        });

        this.on('submit', '[data-action="submit-complaint"]', (event, form) => {
            event.preventDefault();
            if (!this.state.submitting) {
                this.submitComplaint(form);
            }
        });

        this.on('input', '[data-filter="search"]', (_, target) => {
            this.state.filters.search = target.value;
            clearTimeout(this._searchTimer);
            this._searchTimer = setTimeout(() => {
                this.reloadComplaints();
            }, 300);
        });

        this.on('change', '[data-filter="status"]', (_, target) => {
            this.state.filters.status = target.value;
            this.reloadComplaints();
        });

        this.on('click', '[data-action="refresh-list"]', () => {
            this.reloadComplaints();
        });

        this.on('button-click', '[data-action="retry-load"]', () => {
            this.loadInitialData();
        });

        this.on('click', '[data-action="view-detail"]', (_, target) => {
            this.openDetail(Number(target.dataset.id));
        });

        this.on('modal-close', 'app-modal', () => {
            this.setState({ detailOpen: false, selectedComplaint: null });
        });
    }
}
