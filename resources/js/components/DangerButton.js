import { BaseComponent } from '../core/BaseComponent.js';

export class DangerButton extends BaseComponent {
    static tagName = 'danger-button';

    static get observedAttributes() {
        return ['label', 'type', 'disabled', 'loading', 'size'];
    }

    attributeChangedCallback() {
        if (this._mounted) {
            this.render();
        }
    }

    template() {
        const label = this.escapeHtml(this.getAttribute('label') || 'Hapus');
        const type = this.escapeHtml(this.getAttribute('type') || 'button');
        const isDisabled = this.hasAttribute('disabled') || this.hasAttribute('loading');
        const sizeClass = this.getAttribute('size') === 'sm' ? 'btn-sm' : '';

        return `
            <button type="${type}" class="btn btn-danger ${sizeClass}" ${isDisabled ? 'disabled' : ''}>
                ${label}
            </button>
        `;
    }

    bindEvents() {
        this.on('click', 'button', () => {
            if (!this.hasAttribute('disabled') && !this.hasAttribute('loading')) {
                this.emit('button-click');
            }
        });
    }
}
