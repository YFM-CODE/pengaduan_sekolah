import { BaseComponent } from '../core/BaseComponent.js';
import { Router } from '../core/Router.js';
import { AuthService } from '../services/AuthService.js';
import { AuthStore } from '../stores/AuthStore.js';
import { ThemeStore } from '../stores/ThemeStore.js';
import { ToastStore } from '../stores/ToastStore.js';
import { initials, roleLabel } from '../utils/FormatUtils.js';
import { Icons } from '../utils/Icons.js';

export class AuthenticatedLayout extends BaseComponent {
    static tagName = 'authenticated-layout';

    constructor(authService = new AuthService()) {
        super();
        this.authService = authService;
        this._slotFragment = null;
        this.state = {
            sidebarOpen: false,
            loggingOut: false,
            dark: ThemeStore.getState().dark,
            user: AuthStore.getState().user,
        };
        this._unsubAuth = null;
        this._unsubTheme = null;
    }

    connectedCallback() {
        if (!this._slotFragment) {
            this._slotFragment = document.createDocumentFragment();
            while (this.firstChild) {
                this._slotFragment.appendChild(this.firstChild);
            }
        }
        super.connectedCallback();
    }

    onMount() {
        this._unsubAuth = AuthStore.subscribe((next) => {
            this.setState({ user: next.user });
        });
        this._unsubTheme = ThemeStore.subscribe((next) => {
            this.setState({ dark: next.dark });
        });
    }

    onUnmount() {
        if (this._unsubAuth) {
            this._unsubAuth();
        }
        if (this._unsubTheme) {
            this._unsubTheme();
        }
    }

    render() {
        const currentSlot = this.querySelector('[data-layout-slot]');
        if (currentSlot && this._slotFragment) {
            while (currentSlot.firstChild) {
                this._slotFragment.appendChild(currentSlot.firstChild);
            }
        }
        super.render();
        const nextSlot = this.querySelector('[data-layout-slot]');
        if (nextSlot && this._slotFragment) {
            nextSlot.appendChild(this._slotFragment);
        }
    }

    _menuItemsForRole(role) {
        if (role === 'pelapor') {
            return [
                { href: '#/pelapor', path: '/pelapor', label: 'Pengaduan Saya', icon: 'clipboard' },
            ];
        }
        if (role === 'petugas') {
            return [
                { href: '#/petugas', path: '/petugas', label: 'Kelola Pengaduan', icon: 'clipboard' },
            ];
        }
        if (role === 'admin') {
            return [
                { href: '#/admin', path: '/admin', label: 'Pantau Pengaduan', icon: 'home' },
                { href: '#/admin/users', path: '/admin/users', label: 'Kelola Akun', icon: 'users' },
                { href: '#/admin/categories', path: '/admin/categories', label: 'Kelola Kategori', icon: 'tag' },
            ];
        }
        return [];
    }

    async handleLogout() {
        if (this.state.loggingOut) {
            return;
        }
        this.setState({ loggingOut: true });
        try {
            await this.authService.logout();
            AuthStore.clearSession();
            ToastStore.show({
                type: 'success',
                title: 'Logout Berhasil',
                message: 'Sesi Anda telah diakhiri dengan aman.',
            });
            Router.navigate('/login');
        } catch (_) {
            AuthStore.clearSession();
            Router.navigate('/login');
        }
    }

    template() {
        const { sidebarOpen, loggingOut, dark, user } = this.state;
        const pageTitle = this.escapeHtml(this.getAttribute('page-title') || 'Dashboard');
        const currentHash = window.location.hash.replace(/^#/, '') || '/';
        const menus = this._menuItemsForRole(user?.role);

        return `
            <div class="app-shell">
                <div class="sidebar-overlay ${sidebarOpen ? 'is-open' : ''}" data-action="close-sidebar"></div>

                <aside class="app-sidebar ${sidebarOpen ? 'is-open' : ''}" aria-label="Navigasi utama">
                    <div class="sidebar-header">
                        <a href="#/" class="sidebar-brand">
                            <span class="brand-mark" style="width:36px;height:36px;">
                                ${Icons.school(18)}
                            </span>
                            <div class="sidebar-brand-text">
                                <strong>Pengaduan Sekolah</strong>
                                <span>SMK PGRI 2 Ponorogo</span>
                            </div>
                        </a>
                        <button type="button" class="icon-btn mobile-only-btn" data-action="close-sidebar" aria-label="Tutup menu">
                            ${Icons.close(18)}
                        </button>
                    </div>

                    <nav class="sidebar-nav">
                        <span class="nav-section-label">Menu ${this.escapeHtml(roleLabel(user?.role))}</span>
                        ${menus.map((item) => `
                            <nav-link
                                href="${this.escapeHtml(item.href)}"
                                label="${this.escapeHtml(item.label)}"
                                icon="${this.escapeHtml(item.icon)}"
                                ${currentHash === item.path ? 'active' : ''}
                            ></nav-link>
                        `).join('')}
                    </nav>

                    <div class="sidebar-footer">
                        <div class="user-chip">
                            <span class="user-avatar" aria-hidden="true">${this.escapeHtml(initials(user?.nama))}</span>
                            <div class="user-meta">
                                <strong>${this.escapeHtml(user?.nama || 'Pengguna')}</strong>
                                <span>${this.escapeHtml(roleLabel(user?.role))}</span>
                            </div>
                        </div>
                        <button
                            type="button"
                            class="btn btn-secondary btn-full"
                            data-action="logout"
                            ${loggingOut ? 'disabled' : ''}
                        >
                            ${Icons.logout(16)}
                            <span>${loggingOut ? 'Keluar...' : 'Logout'}</span>
                        </button>
                    </div>
                </aside>

                <div class="app-main-wrap">
                    <header class="app-header">
                        <div class="header-left">
                            <button
                                type="button"
                                class="icon-btn mobile-only-btn"
                                data-action="toggle-sidebar"
                                aria-label="Buka menu navigasi"
                                aria-expanded="${sidebarOpen ? 'true' : 'false'}"
                            >
                                ${Icons.menu(20)}
                            </button>
                            <h1 class="header-title">${pageTitle}</h1>
                        </div>

                        <div class="header-actions">
                            <button
                                type="button"
                                class="icon-btn"
                                data-action="toggle-theme"
                                aria-label="Ganti tema tampilan"
                            >
                                ${dark ? Icons.sun(18) : Icons.moon(18)}
                                <span class="hide-mobile">${dark ? 'Terang' : 'Gelap'}</span>
                            </button>
                        </div>
                    </header>

                    <main class="app-content" data-layout-slot></main>
                </div>
            </div>
        `;
    }

    bindEvents() {
        this.on('click', '[data-action="toggle-sidebar"]', () => {
            this.setState({ sidebarOpen: !this.state.sidebarOpen });
        });
        this.on('click', '[data-action="close-sidebar"]', () => {
            this.setState({ sidebarOpen: false });
        });
        this.on('nav-select', 'nav-link', () => {
            if (this.state.sidebarOpen) {
                this.setState({ sidebarOpen: false });
            }
        });
        this.on('click', '[data-action="toggle-theme"]', () => {
            ThemeStore.toggle();
        });
        this.on('click', '[data-action="logout"]', () => {
            this.handleLogout();
        });
    }
}
