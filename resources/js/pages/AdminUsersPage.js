import { BaseComponent } from '../core/BaseComponent.js';
import { ApiError } from '../core/ApiClient.js';
import { UserService } from '../services/UserService.js';
import { AuthStore } from '../stores/AuthStore.js';
import { ToastStore } from '../stores/ToastStore.js';
import { formatDateTime, roleLabel } from '../utils/FormatUtils.js';
import { Icons } from '../utils/Icons.js';

export class AdminUsersPage extends BaseComponent {
    static tagName = 'admin-users-page';

    constructor(userService = new UserService()) {
        super();
        this.userService = userService;
        this._searchTimer = null;
        this.state = {
            loading: true,
            error: '',
            users: [],
            filters: { search: '', role: '' },
            formOpen: false,
            editingUser: null,
            submitting: false,
            fieldErrors: {},
            deleteTarget: null,
            deleting: false,
        };
    }

    onMount() {
        this.loadUsers();
    }

    onUnmount() {
        if (this._searchTimer) {
            clearTimeout(this._searchTimer);
        }
    }

    async loadUsers() {
        this.setState({ loading: true, error: '' });
        try {
            const users = await this.userService.getAll(this.state.filters);
            this.setState({ loading: false, users: users || [] });
        } catch (err) {
            this.setState({
                loading: false,
                error: err?.message || 'Gagal memuat daftar akun pengguna.',
            });
        }
    }

    openCreateModal() {
        this.setState({
            formOpen: true,
            editingUser: null,
            fieldErrors: {},
        });
    }

    openEditModal(userId) {
        const found = this.state.users.find((u) => Number(u.id) === userId);
        if (!found) {
            return;
        }
        this.setState({
            formOpen: true,
            editingUser: { ...found },
            fieldErrors: {},
        });
    }

    async saveUser(form) {
        const formData = new FormData(form);
        const payload = {
            nama: String(formData.get('nama') || '').trim(),
            username: String(formData.get('username') || '').trim(),
            password: String(formData.get('password') || ''),
            role: String(formData.get('role') || 'pelapor'),
        };

        const editing = this.state.editingUser;
        if (editing && payload.password === '') {
            delete payload.password;
        }

        this.setState({ submitting: true, fieldErrors: {} });
        try {
            if (editing) {
                await this.userService.update(editing.id, payload);
                ToastStore.show({
                    type: 'success',
                    title: 'Akun Diperbarui',
                    message: `Akun ${payload.username} berhasil diperbarui.`,
                });
            } else {
                await this.userService.create(payload);
                ToastStore.show({
                    type: 'success',
                    title: 'Akun Ditambahkan',
                    message: `Akun ${payload.username} berhasil dibuat.`,
                });
            }
            this.setState({ submitting: false, formOpen: false, editingUser: null });
            await this.loadUsers();
        } catch (err) {
            if (err instanceof ApiError && err.status === 422 && Object.keys(err.errors || {}).length > 0) {
                this.setState({ submitting: false, fieldErrors: err.errors || {} });
                return;
            }
            this.setState({ submitting: false });
            ToastStore.show({
                type: 'error',
                title: 'Gagal Menyimpan Akun',
                message: err?.message || 'Terjadi kesalahan saat menyimpan akun.',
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
            await this.userService.delete(target.id);
            this.setState({ deleting: false, deleteTarget: null });
            ToastStore.show({
                type: 'success',
                title: 'Akun Dihapus',
                message: `Akun ${target.username} telah dihapus.`,
            });
            await this.loadUsers();
        } catch (err) {
            this.setState({ deleting: false, deleteTarget: null });
            ToastStore.show({
                type: 'error',
                title: 'Tidak Dapat Menghapus',
                message: err?.message || 'Gagal menghapus akun pengguna.',
            });
        }
    }

    _roleBadgeClass(role) {
        if (role === 'admin') {
            return 'badge-danger';
        }
        if (role === 'petugas') {
            return 'badge-warning';
        }
        return 'badge-info';
    }

    _renderTable() {
        const { loading, error, users } = this.state;
        const currentUserId = Number(AuthStore.getState().user?.id || 0);

        if (loading) {
            return `
                <div class="state-box">
                    <div class="spinner" aria-hidden="true"></div>
                    <strong>Memuat akun pengguna...</strong>
                </div>
            `;
        }

        if (error) {
            return `
                <div class="state-box">
                    <span class="stat-icon is-warning">${Icons.alert(20)}</span>
                    <strong>Gagal Memuat Akun</strong>
                    <p>${this.escapeHtml(error)}</p>
                    <secondary-button label="Coba Lagi" data-action="retry-load"></secondary-button>
                </div>
            `;
        }

        if (!users.length) {
            return `
                <div class="state-box">
                    <span class="stat-icon is-neutral">${Icons.users(20)}</span>
                    <strong>Belum Ada Akun Sesuai Filter</strong>
                    <p>Tambahkan akun pengguna baru atau ubah kata kunci pencarian Anda.</p>
                </div>
            `;
        }

        return `
            <div class="table-responsive">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Nama Lengkap</th>
                            <th>Username</th>
                            <th>Role</th>
                            <th>Dibuat</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map((u) => `
                            <tr>
                                <td>
                                    <strong>${this.escapeHtml(u.nama)}</strong>
                                    ${Number(u.id) === currentUserId ? '<span class="code-tag" style="margin-left:6px;">Akun Anda</span>' : ''}
                                </td>
                                <td><span class="code-tag">@${this.escapeHtml(u.username)}</span></td>
                                <td>
                                    <span class="badge ${this._roleBadgeClass(u.role)}">
                                        ${this.escapeHtml(roleLabel(u.role))}
                                    </span>
                                </td>
                                <td>${this.escapeHtml(formatDateTime(u.created_at))}</td>
                                <td>
                                    <div class="table-actions">
                                        <button type="button" class="btn btn-secondary btn-sm" data-action="edit-user" data-id="${u.id}">
                                            ${Icons.edit(14)}
                                            <span>Ubah</span>
                                        </button>
                                        ${Number(u.id) !== currentUserId ? `
                                            <button type="button" class="btn btn-danger btn-sm" data-action="ask-delete" data-id="${u.id}">
                                                ${Icons.trash(14)}
                                                <span>Hapus</span>
                                            </button>
                                        ` : ''}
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
        const { filters, formOpen, editingUser, submitting, fieldErrors, deleteTarget, deleting } = this.state;
        const namaErr = fieldErrors.nama?.[0] || '';
        const usernameErr = fieldErrors.username?.[0] || '';
        const passwordErr = fieldErrors.password?.[0] || '';
        const roleErr = fieldErrors.role?.[0] || '';

        return `
            <authenticated-layout page-title="Kelola Akun Pengguna">
                <section class="page-header">
                    <div>
                        <h2 class="page-title">Kelola Akun Pengguna</h2>
                        <p class="page-subtitle">Tambah, ubah, dan atur peran akun Pelapor, Petugas, maupun Admin.</p>
                    </div>
                    <div class="page-header-actions">
                        <primary-button label="Tambah Akun" data-action="open-create"></primary-button>
                    </div>
                </section>

                <section class="card">
                    <div class="filter-bar">
                        <input
                            id="users-filter-search"
                            type="search"
                            class="field-control"
                            placeholder="Cari nama atau username..."
                            value="${this.escapeHtml(filters.search)}"
                            data-filter="search"
                        />
                        <select id="users-filter-role" class="field-control" data-filter="role">
                            <option value="">Semua Role</option>
                            <option value="pelapor" ${filters.role === 'pelapor' ? 'selected' : ''}>Pelapor</option>
                            <option value="petugas" ${filters.role === 'petugas' ? 'selected' : ''}>Petugas Layanan</option>
                            <option value="admin" ${filters.role === 'admin' ? 'selected' : ''}>Administrator</option>
                        </select>
                    </div>

                    ${this._renderTable()}
                </section>

                <app-modal ${formOpen ? 'open' : ''} title="${editingUser ? 'Ubah Akun Pengguna' : 'Tambah Akun Baru'}">
                    <form class="form-stack" data-action="submit-user" novalidate>
                        <div class="form-group">
                            <input-label for="user-nama" text="Nama Lengkap" required></input-label>
                            <input
                                id="user-nama"
                                name="nama"
                                type="text"
                                class="field-control ${namaErr ? 'is-invalid' : ''}"
                                value="${this.escapeHtml(editingUser?.nama || '')}"
                                placeholder="Contoh: Rina Wulandari"
                                required
                            />
                            <input-error message="${this.escapeHtml(namaErr)}"></input-error>
                        </div>

                        <div class="form-grid-2">
                            <div class="form-group">
                                <input-label for="user-username" text="Username" required></input-label>
                                <input
                                    id="user-username"
                                    name="username"
                                    type="text"
                                    class="field-control ${usernameErr ? 'is-invalid' : ''}"
                                    value="${this.escapeHtml(editingUser?.username || '')}"
                                    placeholder="Contoh: pelapor3"
                                    required
                                />
                                <input-error message="${this.escapeHtml(usernameErr)}"></input-error>
                            </div>

                            <div class="form-group">
                                <input-label for="user-role" text="Peran (Role)" required></input-label>
                                <select id="user-role" name="role" class="field-control ${roleErr ? 'is-invalid' : ''}" required>
                                    <option value="pelapor" ${(editingUser?.role || 'pelapor') === 'pelapor' ? 'selected' : ''}>Pelapor</option>
                                    <option value="petugas" ${editingUser?.role === 'petugas' ? 'selected' : ''}>Petugas Layanan</option>
                                    <option value="admin" ${editingUser?.role === 'admin' ? 'selected' : ''}>Administrator</option>
                                </select>
                                <input-error message="${this.escapeHtml(roleErr)}"></input-error>
                            </div>
                        </div>

                        <div class="form-group">
                            <input-label
                                for="user-password"
                                text="${editingUser ? 'Kata Sandi Baru (Kosongkan jika tidak diubah)' : 'Kata Sandi'}"
                                ${editingUser ? '' : 'required'}
                            ></input-label>
                            <input
                                id="user-password"
                                name="password"
                                type="password"
                                class="field-control ${passwordErr ? 'is-invalid' : ''}"
                                placeholder="${editingUser ? 'Isi hanya jika ingin mengganti kata sandi' : 'Minimal 6 karakter'}"
                                ${editingUser ? '' : 'required'}
                            />
                            <input-error message="${this.escapeHtml(passwordErr)}"></input-error>
                        </div>

                        <div class="form-actions">
                            <secondary-button label="Batal" data-action="close-form"></secondary-button>
                            <primary-button
                                type="submit"
                                label="${editingUser ? 'Simpan Perubahan' : 'Buat Akun'}"
                                ${submitting ? 'loading' : ''}
                            ></primary-button>
                        </div>
                    </form>
                </app-modal>

                <app-modal ${deleteTarget ? 'open' : ''} title="Konfirmasi Hapus Akun">
                    ${deleteTarget ? `
                        <p style="margin:0 0 18px;color:var(--secondary);">
                            Apakah Anda yakin ingin menghapus akun <strong>${this.escapeHtml(deleteTarget.nama)}</strong>
                            (<code>@${this.escapeHtml(deleteTarget.username)}</code>)? Tindakan ini tidak dapat dibatalkan.
                        </p>
                        <div class="form-actions">
                            <secondary-button label="Batal" data-action="cancel-delete"></secondary-button>
                            <danger-button label="Ya, Hapus Akun" data-action="confirm-delete" ${deleting ? 'loading' : ''}></danger-button>
                        </div>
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
                this.loadUsers();
            }, 300);
        });
        this.on('change', '[data-filter="role"]', (_, target) => {
            this.state.filters.role = target.value;
            this.loadUsers();
        });
        this.on('button-click', '[data-action="retry-load"]', () => {
            this.loadUsers();
        });
        this.on('button-click', '[data-action="open-create"]', () => {
            this.openCreateModal();
        });
        this.on('click', '[data-action="edit-user"]', (_, target) => {
            this.openEditModal(Number(target.dataset.id));
        });
        this.on('submit', '[data-action="submit-user"]', (event, form) => {
            event.preventDefault();
            if (!this.state.submitting) {
                this.saveUser(form);
            }
        });
        this.on('button-click', '[data-action="close-form"]', () => {
            this.setState({ formOpen: false, editingUser: null });
        });
        this.on('click', '[data-action="ask-delete"]', (_, target) => {
            const found = this.state.users.find((u) => Number(u.id) === Number(target.dataset.id));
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
            this.setState({ formOpen: false, editingUser: null, deleteTarget: null });
        });
    }
}
