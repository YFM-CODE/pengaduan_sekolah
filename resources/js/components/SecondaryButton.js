import { BaseComponent } from '../core/BaseComponent.js';

export class SecondaryButton extends BaseComponent {
    static tagName = 'secondary-button';

    static get observedAttributes() {
        return ['label', 'type', 'disabled', 'size'];
    }

    attributeChangedCallback() {
        if (this._mounted) {
            this.render();
        }
    }

    template() {
        const label = this.escapeHtml(this.getAttribute('label') || 'Batal');
        const type = this.escapeHtml(this.getAttribute('type') || 'button');
        const isDisabled = this.hasAttribute('disabled');
        const sizeClass = this.getAttribute('size') === 'sm' ? 'btn-sm' : '';

        return `
            <button type="${type}" class="btn btn-secondary ${sizeClass}" ${isDisabled ? 'disabled' : ''}>
                ${label}
            </button>
        `;
    }

    bindEvents() {
        this.on('click', 'button', () => {
            if (!this.hasAttribute('disabled')) {
                this.emit('button-click');
            }
        });
    }
}
