import { BaseComponent } from '../core/BaseComponent.js';
import { Icons } from '../utils/Icons.js';

export class NavLink extends BaseComponent {
    static tagName = 'nav-link';

    static get observedAttributes() {
        return ['active', 'label', 'href'];
    }

    attributeChangedCallback() {
        if (this._mounted) {
            this.render();
        }
    }

    template() {
        const href = this.escapeHtml(this.getAttribute('href') || '#/');
        const label = this.escapeHtml(this.getAttribute('label') || '');
        const iconName = this.getAttribute('icon') || 'home';
        const isActive = this.hasAttribute('active');
        const iconHtml = typeof Icons[iconName] === 'function' ? Icons[iconName](18) : Icons.home(18);

        return `
            <a
                href="${href}"
                class="nav-link-item ${isActive ? 'is-active' : ''}"
                ${isActive ? 'aria-current="page"' : ''}
                data-action="navigate"
            >
                ${iconHtml}
                <span>${label}</span>
            </a>
        `;
    }

    bindEvents() {
        this.on('click', '[data-action="navigate"]', () => {
            this.emit('nav-select');
        });
    }
}
