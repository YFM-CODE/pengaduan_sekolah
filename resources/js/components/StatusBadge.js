import { BaseComponent } from '../core/BaseComponent.js';
import { statusLabel } from '../utils/FormatUtils.js';
import { Icons } from '../utils/Icons.js';

export class StatusBadge extends BaseComponent {
    static tagName = 'status-badge';

    static get observedAttributes() {
        return ['status'];
    }

    attributeChangedCallback() {
        if (this._mounted) {
            this.render();
        }
    }

    template() {
        const status = this.getAttribute('status') || '';
        const label = this.escapeHtml(statusLabel(status));

        let badgeClass = 'badge-neutral';
        let icon = Icons.inbox(14);

        if (status === 'Baru') {
            badgeClass = 'badge-info';
            icon = Icons.inbox(14);
        } else if (status === 'Diproses') {
            badgeClass = 'badge-warning';
            icon = Icons.clock(14);
        } else if (status === 'Selesai') {
            badgeClass = 'badge-success';
            icon = Icons.check(14);
        }

        return `
            <span class="badge ${badgeClass}">
                ${icon}
                <span>${label}</span>
            </span>
        `;
    }
}
