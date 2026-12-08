import { BaseComponent } from '../core/BaseComponent.js';

export class InputLabel extends BaseComponent {
    static tagName = 'input-label';

    template() {
        const forAttr = this.escapeHtml(this.getAttribute('for') || '');
        const text = this.escapeHtml(this.getAttribute('text') || '');
        const required = this.hasAttribute('required');

        return `
            <label class="field-label" ${forAttr ? `for="${forAttr}"` : ''}>
                ${text}${required ? ' <span aria-hidden="true">*</span>' : ''}
            </label>
        `;
    }
}
