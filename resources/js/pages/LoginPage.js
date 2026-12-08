import { BaseComponent } from '../core/BaseComponent.js';
import { ApiError } from '../core/ApiClient.js';
import { Router } from '../core/Router.js';
import { AuthService } from '../services/AuthService.js';
import { AuthStore } from '../stores/AuthStore.js';
import { ToastStore } from '../stores/ToastStore.js';
import { Icons } from '../utils/Icons.js';

export class LoginPage extends BaseComponent {
    static tagName = 'login-page';

    constructor(authService = new AuthService()) {
        super();
        this.authService = authService;
        this.state = {
            username: '',
            password: '',
            loading: false,
            errorMessage: '',
            fieldErrors: {},
        };
    }

    async handleLogin(username, password) {
        this.setState({
            username,
            password,
            loading: true,
            errorMessage: '',
            fieldErrors: {},
        });

        try {
            const data = await this.authService.login(username, password);
            AuthStore.setSession({
                user: data.user,
                csrfToken: data.csrf_token,
            });
            ToastStore.show({
                type: 'success',
                title: 'Login Berhasil',
                message: `Selamat datang, ${data.user.nama}.`,
            });
            Router.navigate(Router.defaultRouteForRole(data.user.role));
        } catch (err) {
            if (err instanceof ApiError) {
                this.setState({
                    loading: false,
                    errorMessage: err.message,
                    fieldErrors: err.errors || {},
                });
            } else {
                this.setState({
                    loading: false,
                    errorMessage: 'Gagal terhubung ke server.',
                });
            }
        }
    }

    template() {
        const { username, password, loading, errorMessage, fieldErrors } = this.state;
        const usernameErr = fieldErrors.username?.[0] || '';
        const passwordErr = fieldErrors.password?.[0] || '';

        return `
            <guest-layout>
                <div class="guest-brand">
                    <span class="brand-mark">${Icons.school(24)}</span>
                    <div>
                        <h1 class="guest-title">Pengaduan Layanan Sekolah</h1>
                        <p class="guest-subtitle">SMK PGRI 2 Ponorogo — Masuk sesuai akun Anda</p>
                    </div>
                </div>

                ${errorMessage ? `
                    <div class="alert-banner is-danger" style="margin-bottom:16px;" role="alert">
                        ${Icons.alert(18)}
                        <span>${this.escapeHtml(errorMessage)}</span>
                    </div>
                ` : ''}

                <form class="form-stack" data-action="submit-login" novalidate>
                    <div class="form-group">
                        <input-label for="login-username" text="Username" required></input-label>
                        <text-input
                            input-id="login-username"
                            name="username"
                            type="text"
                            autocomplete="username"
                            placeholder="Masukkan username"
                            value="${this.escapeHtml(username)}"
                            error="${this.escapeHtml(usernameErr)}"
                            required
                        ></text-input>
                        <input-error message="${this.escapeHtml(usernameErr)}"></input-error>
                    </div>

                    <div class="form-group">
                        <input-label for="login-password" text="Kata Sandi" required></input-label>
                        <text-input
                            input-id="login-password"
                            name="password"
                            type="password"
                            autocomplete="current-password"
                            placeholder="Masukkan kata sandi"
                            value="${this.escapeHtml(password)}"
                            error="${this.escapeHtml(passwordErr)}"
                            required
                        ></text-input>
                        <input-error message="${this.escapeHtml(passwordErr)}"></input-error>
                  
                    </div>

                    <primary-button
                        type="submit"
                        label="Masuk ke Sistem"
                        full
                        ${loading ? 'loading' : ''}
                    ></primary-button>
                </form>
            </guest-layout>
        `;
    }

    bindEvents() {
        this.on('submit', '[data-action="submit-login"]', (event, form) => {
            event.preventDefault();
            if (this.state.loading) {
                return;
            }
            const formData = new FormData(form);
            const username = String(formData.get('username') || '').trim();
            const password = String(formData.get('password') || '');
            this.handleLogin(username, password);
        });

        this.on('keydown', '#login-password', (event) => {
            const hint = this.querySelector('[data-caps-hint]');
            if (hint && typeof event.getModifierState === 'function') {
                hint.hidden = !event.getModifierState('CapsLock');
            }
        });

        this.on('keyup', '#login-password', (event) => {
            const hint = this.querySelector('[data-caps-hint]');
            if (hint && typeof event.getModifierState === 'function') {
                hint.hidden = !event.getModifierState('CapsLock');
            }
        });

        this.on('click', '[data-action="fill-demo"]', (_, target) => {
            const username = target.dataset.user || '';
            const password = target.dataset.pass || '';
            this.setState({
                username,
                password,
                errorMessage: '',
                fieldErrors: {},
            });
        });
    }
}
