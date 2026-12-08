import { BaseComponent } from '../core/BaseComponent.js';

export class TextInput extends BaseComponent {
    static tagName = 'text-input';

    static get observedAttributes() {
        return ['value', 'error', 'disabled'];
    }

    attributeChangedCallback(name, oldVal, newVal) {
        if (!this._mounted || oldVal === newVal) {
            return;
        }
        const input = this.querySelector('input');
        if (name === 'value' && input && input.value !== (newVal || '')) {
            input.value = newVal || '';
        } else if (name === 'error' && input) {
            input.classList.toggle('is-invalid', Boolean(newVal));
        } else if (name === 'disabled' && input) {
            input.disabled = this.hasAttribute('disabled');
        }
    }

    template() {
        const id = this.escapeHtml(this.getAttribute('input-id') || '');
        const name = this.escapeHtml(this.getAttribute('name') || '');
        const type = this.escapeHtml(this.getAttribute('type') || 'text');
        const value = this.escapeHtml(this.getAttribute('value') || '');
        const placeholder = this.escapeHtml(this.getAttribute('placeholder') || '');
        const autocomplete = this.escapeHtml(this.getAttribute('autocomplete') || '');
        const hasError = Boolean(this.getAttribute('error'));
        const required = this.hasAttribute('required');
        const disabled = this.hasAttribute('disabled');

        return `
            <input
                class="field-control ${hasError ? 'is-invalid' : ''}"
                ${id ? `id="${id}"` : ''}
                ${name ? `name="${name}"` : ''}
                type="${type}"
                value="${value}"
                ${placeholder ? `placeholder="${placeholder}"` : ''}
                ${autocomplete ? `autocomplete="${autocomplete}"` : ''}
                ${required ? 'required' : ''}
                ${disabled ? 'disabled' : ''}
            />
        `;
    }

    bindEvents() {
        this.on('input', 'input', (_, target) => {
            this.emit('input-change', {
                name: target.name,
                value: target.value,
            });
        });
    }
}
