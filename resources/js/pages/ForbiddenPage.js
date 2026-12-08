import { BaseComponent } from '../core/BaseComponent.js';
import { Router } from '../core/Router.js';
import { AuthStore } from '../stores/AuthStore.js';
import { Icons } from '../utils/Icons.js';

export class ForbiddenPage extends BaseComponent {
    static tagName = 'forbidden-page';

    template() {
        const user = AuthStore.getState().user;
        return `
            <authenticated-layout page-title="Akses Dibatasi">
                <section class="card">
                    <div class="state-box">
                        <span class="stat-icon is-warning">${Icons.shield(24)}</span>
                        <strong>Akses Halaman Ditolak (403)</strong>
                        <p>Halaman yang Anda buka tidak sesuai dengan hak akses peran Anda saat ini.</p>
                        <primary-button label="Kembali ke Dashboard Saya" data-action="go-home"></primary-button>
                    </div>
                </section>
            </authenticated-layout>
        `;
    }

    bindEvents() {
        this.on('button-click', '[data-action="go-home"]', () => {
            const role = AuthStore.getState().user?.role;
            Router.navigate(Router.defaultRouteForRole(role));
        });
    }
}
