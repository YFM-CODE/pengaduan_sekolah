import { BaseComponent } from '../core/BaseComponent.js';
import { Router } from '../core/Router.js';
import { CategoryService } from '../services/CategoryService.js';
import { ComplaintService } from '../services/ComplaintService.js';
import { ToastStore } from '../stores/ToastStore.js';
import { formatDateTime, truncateText } from '../utils/FormatUtils.js';
import { Icons } from '../utils/Icons.js';

export class AdminDashboardPage extends BaseComponent {
    static tagName = 'admin-dashboard-page';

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
            filters: { search: '', status: '', category_id: '' },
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
                error: err?.message || 'Gagal memuat data pengaduan.',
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

    _renderTable() {
        const { loading, error, complaints } = this.state;

        if (loading) {
            return `
                <div class="state-box">
                    <div class="spinner" aria-hidden="true"></div>
                    <strong>Memuat data monitoring...</strong>
                    <p>Sedang mengambil seluruh laporan pengaduan sekolah.</p>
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
                    <p>Tidak ditemukan pengaduan yang sesuai filter saat ini.</p>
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
                            <th>Judul</th>
                            <th>Tanggal</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${complaints.map((item) => `
                            <tr>
                                <td><span class="code-tag">${this.escapeHtml(item.nomor_pengaduan)}</span></td>
                                <td>${this.escapeHtml(item.pelapor_nama)}</td>
                                <td>${this.escapeHtml(item.kategori_nama)}</td>
                                <td>
                                    <strong>${this.escapeHtml(item.judul)}</strong>
                                    <div style="font-size:12px;color:var(--muted);">${this.escapeHtml(truncateText(item.isi, 55))}</div>
                                </td>
                                <td>${this.escapeHtml(formatDateTime(item.tanggal))}</td>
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
        const { summary, categories, filters, detailOpen, selectedComplaint } = this.state;

        return `
            <authenticated-layout page-title="Dashboard Admin">
                <section class="page-header">
                    <div>
                        <h2 class="page-title">Ringkasan & Pantau Pengaduan</h2>
                        <p class="page-subtitle">Pantau seluruh aktivitas pengaduan sekolah serta kelola akun pengguna dan kategori.</p>
                    </div>
                    <div class="page-header-actions">
                        <secondary-button label="Kelola Kategori" data-action="go-categories"></secondary-button>
                        <primary-button label="Kelola Akun" data-action="go-users"></primary-button>
                    </div>
                </section>

                <section class="stats-grid" aria-label="Statistik pengaduan sekolah">
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Total Pengaduan</span>
                            <p class="stat-value" data-counter="${summary.total}">${summary.total}</p>
                        </div>
                        <span class="stat-icon is-neutral">${Icons.clipboard(20)}</span>
                    </article>
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Baru</span>
                            <p class="stat-value" data-counter="${summary.baru}">${summary.baru}</p>
                        </div>
                        <span class="stat-icon is-info">${Icons.inbox(20)}</span>
                    </article>
                    <article class="stat-card" data-spotlight>
                        <div>
                            <span class="stat-label">Diproses</span>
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

                <section class="card">
                    <div class="card-header">
                        <h3 class="card-title">Pantau Seluruh Pengaduan (Read-Only)</h3>
                        <button type="button" class="btn btn-secondary btn-sm" data-action="refresh-list">
                            ${Icons.refresh(15)}
                            <span>Muat Ulang</span>
                        </button>
                    </div>

                    <div class="filter-bar">
                        <input
                            id="admin-filter-search"
                            type="search"
                            class="field-control"
                            placeholder="Cari nomor, judul, atau nama pelapor..."
                            value="${this.escapeHtml(filters.search)}"
                            data-filter="search"
                        />
                        <select id="admin-filter-status" class="field-control" data-filter="status">
                            <option value="">Semua Status</option>
                            <option value="Baru" ${filters.status === 'Baru' ? 'selected' : ''}>Baru</option>
                            <option value="Diproses" ${filters.status === 'Diproses' ? 'selected' : ''}>Diproses</option>
                            <option value="Selesai" ${filters.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
                        </select>
                        <select id="admin-filter-category" class="field-control" data-filter="category_id">
                            <option value="">Semua Kategori</option>
                            ${categories.map((cat) => `
                                <option value="${cat.id}" ${String(filters.category_id) === String(cat.id) ? 'selected' : ''}>
                                    ${this.escapeHtml(cat.nama_kategori)}
                                </option>
                            `).join('')}
                        </select>
                    </div>

                    ${this._renderTable()}
                </section>

                <app-modal ${detailOpen ? 'open' : ''} title="Detail Pengaduan">
                    ${selectedComplaint ? `
                        <div class="detail-list">
                            <div class="detail-row">
                                <span>Nomor Pengaduan</span>
                                <strong>${this.escapeHtml(selectedComplaint.nomor_pengaduan)}</strong>
                            </div>
                            <div class="detail-row">
                                <span>Pelapor</span>
                                <p>${this.escapeHtml(selectedComplaint.pelapor_nama)} (@${this.escapeHtml(selectedComplaint.pelapor_username)})</p>
                            </div>
                            <div class="detail-row">
                                <span>Status</span>
                                <div><status-badge status="${this.escapeHtml(selectedComplaint.status)}"></status-badge></div>
                            </div>
                            <div class="detail-row">
                                <span>Tanggal & Kategori</span>
                                <p>${this.escapeHtml(formatDateTime(selectedComplaint.tanggal))} • ${this.escapeHtml(selectedComplaint.kategori_nama)}</p>
                            </div>
                            <div class="detail-row">
                                <span>Judul</span>
                                <strong>${this.escapeHtml(selectedComplaint.judul)}</strong>
                            </div>
                            <div class="detail-row">
                                <span>Isi Pengaduan</span>
                                <p>${this.escapeHtml(selectedComplaint.isi)}</p>
                            </div>
                            <div class="detail-row">
                                <span>Catatan Petugas</span>
                                <p>${this.escapeHtml(selectedComplaint.catatan_petugas || 'Belum ada catatan.')}</p>
                            </div>
                        </div>
                    ` : ''}
                </app-modal>
            </authenticated-layout>
        `;
    }

    bindEvents() {
        this.on('button-click', '[data-action="go-users"]', () => {
            Router.navigate('/admin/users');
        });
        this.on('button-click', '[data-action="go-categories"]', () => {
            Router.navigate('/admin/categories');
        });
        this.on('input', '[data-filter="search"]', (_, target) => {
            this.state.filters.search = target.value;
            clearTimeout(this._searchTimer);
            this._searchTimer = setTimeout(() => {
                this.reloadComplaints();
            }, 300);
        });
        this.on('change', '[data-filter="status"], [data-filter="category_id"]', (_, target) => {
            this.state.filters[target.dataset.filter] = target.value;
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
