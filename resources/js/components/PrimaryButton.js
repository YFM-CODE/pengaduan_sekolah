import { BaseComponent } from '../core/BaseComponent.js';

export class PrimaryButton extends BaseComponent {
    static tagName = 'primary-button';

    static get observedAttributes() {
        return ['label', 'type', 'disabled', 'loading', 'full', 'size'];
    }

    attributeChangedCallback() {
        if (this._mounted) {
            this.render();
        }
    }

    template() {
        const label = this.escapeHtml(this.getAttribute('label') || 'Simpan');
        const type = this.escapeHtml(this.getAttribute('type') || 'button');
        const action = this.escapeHtml(this.getAttribute('data-btn-action') || '');
        const isDisabled = this.hasAttribute('disabled') || this.hasAttribute('loading');
        const isLoading = this.hasAttribute('loading');
        const isFull = this.hasAttribute('full');
        const sizeClass = this.getAttribute('size') === 'sm' ? 'btn-sm' : '';
        const fullClass = isFull ? 'btn-full' : '';

        return `
            <button
                type="${type}"
                class="btn btn-primary ${sizeClass} ${fullClass}"
                ${action ? `data-action="${action}"` : ''}
                ${isDisabled ? 'disabled' : ''}
            >
                ${isLoading ? '<span class="spinner" style="width:16px;height:16px;border-width:2px;" aria-hidden="true"></span>' : ''}
                <span>${isLoading ? 'Memproses...' : label}</span>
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
