import { BaseComponent } from '../core/BaseComponent.js';
import { ToastStore } from '../stores/ToastStore.js';
import { Icons } from '../utils/Icons.js';

export class ToastContainer extends BaseComponent {
    static tagName = 'toast-container';

    constructor() {
        super();
        this.state = { items: [] };
        this._unsubscribe = null;
    }

    onMount() {
        this._unsubscribe = ToastStore.subscribe((next) => {
            this.setState({ items: next.items });
        });
    }

    onUnmount() {
        if (this._unsubscribe) {
            this._unsubscribe();
        }
    }

    template() {
        const { items } = this.state;
        if (!items.length) {
            return '';
        }

        return `
            <div class="toast-stack" role="status" aria-live="polite">
                ${items.map((item) => `
                    <div class="toast-item is-${this.escapeHtml(item.type)}">
                        <div class="toast-body">
                            <strong>${this.escapeHtml(item.title)}</strong>
                            ${item.message ? `<span>${this.escapeHtml(item.message)}</span>` : ''}
                        </div>
                        <button type="button" class="icon-btn" style="min-width:32px;min-height:32px;" data-action="dismiss" data-id="${item.id}" aria-label="Tutup notifikasi">
                            ${Icons.close(14)}
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
    }

    bindEvents() {
        this.on('click', '[data-action="dismiss"]', (_, target) => {
            const id = Number(target.dataset.id);
            ToastStore.dismiss(id);
        });
    }
}
