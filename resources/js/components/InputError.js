import { BaseComponent } from '../core/BaseComponent.js';

export class InputError extends BaseComponent {
    static tagName = 'input-error';

    static get observedAttributes() {
        return ['message'];
    }

    attributeChangedCallback() {
        if (this._mounted) {
            this.render();
        }
    }

    template() {
        const message = this.getAttribute('message') || '';
        if (!message) {
            return '';
        }
        return `<p class="field-error" role="alert">${this.escapeHtml(message)}</p>`;
    }
}
