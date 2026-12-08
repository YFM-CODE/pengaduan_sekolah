import { BaseComponent } from '../core/BaseComponent.js';
import { Router } from '../core/Router.js';
import { AuthStore } from '../stores/AuthStore.js';
import { ThemeStore } from '../stores/ThemeStore.js';
import { Icons } from '../utils/Icons.js';

export class WelcomePage extends BaseComponent {
    static tagName = 'welcome-page';

    constructor() {
        super();
        this.state = {
            dark: ThemeStore.getState().dark,
            auth: AuthStore.getState(),
        };
        this._unsubTheme = null;
        this._unsubAuth = null;
    }

    onMount() {
        this._unsubTheme = ThemeStore.subscribe((next) => {
            this.setState({ dark: next.dark });
        });
        this._unsubAuth = AuthStore.subscribe((next) => {
            this.setState({ auth: next });
        });
    }

    onUnmount() {
        if (this._unsubTheme) {
            this._unsubTheme();
        }
        if (this._unsubAuth) {
            this._unsubAuth();
        }
    }

    goPrimaryTarget() {
        const { authenticated, user } = this.state.auth;
        if (authenticated && user?.role) {
            Router.navigate(Router.defaultRouteForRole(user.role));
            return;
        }
        Router.navigate('/login');
    }

    scrollToSection(sectionId) {
        const el = this.querySelector(`#${sectionId}`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    template() {
        const { dark, auth } = this.state;
        const isLoggedIn = Boolean(auth.authenticated && auth.user);
        const ctaLabel = isLoggedIn ? 'Buka Dashboard Saya' : 'Masuk ke Sistem';

        return `
            <div class="welcome-page">
                <header class="welcome-nav" data-scroll-nav>
                    <div class="welcome-nav-inner">
                        <a href="#/" class="welcome-brand" aria-label="Beranda Sistem Pengaduan Layanan Sekolah">
                            <span class="brand-mark" style="width:40px;height:40px;">
                                ${Icons.school(20)}
                            </span>
                            <span class="welcome-brand-name">
                                <strong>Pengaduan Sekolah</strong>
                                <span>SMK PGRI 2 Ponorogo</span>
                            </span>
                        </a>

                        <nav class="welcome-nav-links" aria-label="Navigasi beranda">
                            <button type="button" class="nav-link-item" style="width:auto;padding:8px 10px;" data-action="scroll-to" data-target="alur-layanan">
                                Alur Layanan
                            </button>
                            <button type="button" class="nav-link-item" style="width:auto;padding:8px 10px;" data-action="scroll-to" data-target="peran-pengguna">
                                Hak Akses Peran
                            </button>
                        </nav>

                        <div class="welcome-nav-actions">
                            <button type="button" class="icon-btn" data-action="toggle-theme" aria-label="Ganti tema tampilan">
                                ${dark ? Icons.sun(18) : Icons.moon(18)}
                                <span class="hide-mobile">${dark ? 'Terang' : 'Gelap'}</span>
                            </button>
                            <button type="button" class="btn btn-primary" data-action="go-primary">
                                <span>${this.escapeHtml(ctaLabel)}</span>
                                ${Icons.arrowRight(16)}
                            </button>
                        </div>
                    </div>
                </header>

                <main>
                    <section class="welcome-hero">
                        <div class="welcome-hero-inner">
                            <div>
                                <span class="welcome-pill" data-animate="fade-down" style="--delay:0.04s;">
                                    <span class="live-dot" aria-hidden="true"></span>
                                    <span>Portal Layanan Resmi • SMK PGRI 2 Ponorogo</span>
                                </span>

                                <h1 class="welcome-headline" data-animate="fade-up" style="--delay:0.1s;">
                                    Sampaikan Pengaduan Layanan Sekolah Lebih Cepat dan Terpantau
                                </h1>

                                <p class="welcome-lead" data-animate="fade-up" style="--delay:0.16s;">
                                    Sistem digital terpadu untuk melaporkan kendala sarana, kebersihan, jaringan lab, maupun administrasi sekolah dengan nomor laporan otomatis dan pemantauan status secara langsung.
                                </p>

                                <div class="welcome-hero-actions" data-animate="fade-up" style="--delay:0.22s;">
                                    <button type="button" class="btn btn-primary" data-action="go-primary">
                                        <span>${isLoggedIn ? 'Buka Dashboard Saya' : 'Mulai Lapor Sekarang'}</span>
                                        ${Icons.arrowRight(16)}
                                    </button>
                                    <button type="button" class="btn btn-secondary" data-action="scroll-to" data-target="alur-layanan">
                                        <span>Pelajari Alur Layanan</span>
                                    </button>
                                </div>

                                <ul class="welcome-checklist" data-animate="fade-up" style="--delay:0.28s;">
                                    <li>
                                        <span class="welcome-check-icon">${Icons.check(13)}</span>
                                        <span>Nomor pengaduan &amp; tanggal tercatat otomatis oleh sistem</span>
                                    </li>
                                    <li>
                                        <span class="welcome-check-icon">${Icons.check(13)}</span>
                                        <span>Status transparan dari Baru, Diproses, hingga Selesai</span>
                                    </li>
                                    <li>
                                        <span class="welcome-check-icon">${Icons.check(13)}</span>
                                        <span>Privasi laporan terjaga dengan isolasi akun per pelapor</span>
                                    </li>
                                </ul>
                            </div>

                            <aside class="welcome-preview-card float-card" data-spotlight data-animate="scale-in" style="--delay:0.18s;" aria-label="Pratinjau tahapan status pengaduan">
                                <div class="welcome-preview-head">
                                    <strong style="display:inline-flex;align-items:center;gap:8px;">
                                        <span class="live-dot" aria-hidden="true"></span>
                                        <span>Pratinjau Status Penanganan</span>
                                    </strong>
                                    <span class="code-tag">PGD-YYYYMMDD-0001</span>
                                </div>

                                <div class="welcome-preview-row">
                                    <div class="welcome-preview-row-info">
                                        <strong>1. Laporan Diterima</strong>
                                        <span>Pelapor mengirim kategori, judul, dan uraian kendala.</span>
                                    </div>
                                    <status-badge status="Baru"></status-badge>
                                </div>

                                <div class="welcome-preview-row">
                                    <div class="welcome-preview-row-info">
                                        <strong>2. Tindak Lanjut Petugas</strong>
                                        <span>Petugas memverifikasi dan memperbarui progres penanganan.</span>
                                    </div>
                                    <status-badge status="Diproses"></status-badge>
                                </div>

                                <div class="welcome-preview-row">
                                    <div class="welcome-preview-row-info">
                                        <strong>3. Penanganan Tuntas</strong>
                                        <span>Catatan penyelesaian tampil di dashboard pelapor.</span>
                                    </div>
                                    <status-badge status="Selesai"></status-badge>
                                </div>
                            </aside>
                        </div>
                    </section>

                    <section class="welcome-section" id="alur-layanan">
                        <div class="welcome-section-head">
                            <h2 class="welcome-section-title">Alur Pengaduan dalam 3 Langkah</h2>
                            <p class="welcome-section-desc">
                                Dirancang sederhana agar siswa, guru, petugas, dan admin dapat menindaklanjuti kendala layanan sekolah tanpa hambatan.
                            </p>
                        </div>

                        <div class="welcome-grid-3">
                            <article class="welcome-feature-card" data-spotlight data-animate="fade-up" style="--delay:0.06s;">
                                <span class="welcome-step-num">01</span>
                                <h3>Masuk &amp; Kirim Laporan</h3>
                                <p>Login menggunakan akun Pelapor, pilih kategori layanan, lalu tuliskan judul dan uraian kendala yang ditemui.</p>
                            </article>

                            <article class="welcome-feature-card" data-spotlight data-animate="fade-up" style="--delay:0.14s;">
                                <span class="welcome-step-num">02</span>
                                <h3>Diproses oleh Petugas</h3>
                                <p>Petugas layanan menerima laporan masuk, meninjau detail kendala, dan memperbarui status penanganan beserta catatan.</p>
                            </article>

                            <article class="welcome-feature-card" data-spotlight data-animate="fade-up" style="--delay:0.22s;">
                                <span class="welcome-step-num">03</span>
                                <h3>Pantau Hingga Selesai</h3>
                                <p>Pelapor memantau riwayat dan status laporannya sendiri secara mandiri sampai status dinyatakan Selesai.</p>
                            </article>
                        </div>
                    </section>

                    <section class="welcome-section" id="peran-pengguna" style="padding-top:0;">
                        <div class="welcome-section-head">
                            <h2 class="welcome-section-title">Hak Akses Sesuai Peran</h2>
                            <p class="welcome-section-desc">
                                Setiap pengguna hanya dapat mengakses menu dan data sesuai wewenangnya di sistem.
                            </p>
                        </div>

                        <div class="welcome-grid-3">
                            <article class="welcome-feature-card" data-spotlight data-animate="fade-up" style="--delay:0.06s;">
                                <span class="stat-icon is-info">${Icons.clipboard(20)}</span>
                                <h3>Pelapor</h3>
                                <p>Membuat pengaduan baru dengan penomoran otomatis dan memantau daftar serta status pengaduan miliknya sendiri.</p>
                            </article>

                            <article class="welcome-feature-card" data-spotlight data-animate="fade-up" style="--delay:0.14s;">
                                <span class="stat-icon is-warning">${Icons.clock(20)}</span>
                                <h3>Petugas Layanan</h3>
                                <p>Melihat seluruh laporan masuk, menyaring berdasarkan status/kategori, dan memperbarui status menjadi Baru, Diproses, atau Selesai.</p>
                            </article>

                            <article class="welcome-feature-card" data-spotlight data-animate="fade-up" style="--delay:0.22s;">
                                <span class="stat-icon is-success">${Icons.users(20)}</span>
                                <h3>Administrator</h3>
                                <p>Mengelola akun pengguna multi-role, mengatur kategori layanan sekolah, dan memantau ringkasan seluruh pengaduan.</p>
                            </article>
                        </div>
                    </section>

                    <section class="welcome-cta-band" data-spotlight>
                        <div class="welcome-cta-inner" data-animate="fade-up">
                            <div>
                                <h2>Siap Menggunakan Sistem Pengaduan Layanan Sekolah?</h2>
                                <p>Masuk dengan akun Anda atau gunakan akun uji praktik yang tersedia di halaman login untuk mencoba seluruh fitur.</p>
                            </div>
                            <button type="button" class="btn btn-on-dark" data-action="go-primary">
                                <span>${this.escapeHtml(ctaLabel)}</span>
                                ${Icons.arrowRight(16)}
                            </button>
                        </div>
                    </section>
                </main>

                <footer class="welcome-footer">
                    <div class="welcome-footer-inner">
                        <strong>Sistem Pengaduan Layanan Sekolah — Rekayasa Perangkat Lunak</strong>
                        <span>SMK PGRI 2 Ponorogo • Asesmen Sumatif Akhir Semester Ganjil</span>
                    </div>
                </footer>
            </div>
        `;
    }

    bindEvents() {
        this.on('click', '[data-action="toggle-theme"]', () => {
            ThemeStore.toggle();
        });
        this.on('click', '[data-action="go-primary"]', () => {
            this.goPrimaryTarget();
        });
        this.on('click', '[data-action="scroll-to"]', (_, target) => {
            this.scrollToSection(target.dataset.target || '');
        });
    }
}
