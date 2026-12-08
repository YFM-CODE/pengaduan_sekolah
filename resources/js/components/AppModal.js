import { BaseComponent } from '../core/BaseComponent.js';
import { Icons } from '../utils/Icons.js';

export class AppModal extends BaseComponent {
    static tagName = 'app-modal';

    constructor() {
        super();
        this._contentFragment = null;
        this._onKeyDown = (event) => {
            if (event.key === 'Escape' && this.hasAttribute('open')) {
                this.emit('modal-close');
            }
        };
    }

    static get observedAttributes() {
        return ['open', 'title'];
    }

    connectedCallback() {
        if (!this._contentFragment) {
            this._contentFragment = document.createDocumentFragment();
            while (this.firstChild) {
                this._contentFragment.appendChild(this.firstChild);
            }
        }
        super.connectedCallback();
    }

    onMount() {
        window.addEventListener('keydown', this._onKeyDown);
    }

    onUnmount() {
        window.removeEventListener('keydown', this._onKeyDown);
    }

    attributeChangedCallback() {
        if (this._mounted) {
            this.render();
        }
    }

    render() {
        const currentSlot = this.querySelector('[data-modal-body]');
        if (currentSlot && this._contentFragment) {
            while (currentSlot.firstChild) {
                this._contentFragment.appendChild(currentSlot.firstChild);
            }
        }
        super.render();
        const nextSlot = this.querySelector('[data-modal-body]');
        if (nextSlot && this._contentFragment) {
            nextSlot.appendChild(this._contentFragment);
        }
    }

    template() {
        if (!this.hasAttribute('open')) {
            return '';
        }
        const title = this.escapeHtml(this.getAttribute('title') || 'Detail');
        return `
            <div class="modal-backdrop" data-action="backdrop-close" role="dialog" aria-modal="true" aria-label="${title}">
                <div class="modal-panel">
                    <div class="modal-header">
                        <h3 class="modal-title">${title}</h3>
                        <button type="button" class="icon-btn" data-action="close" aria-label="Tutup dialog">
                            ${Icons.close(18)}
                        </button>
                    </div>
                    <div data-modal-body></div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        this.on('click', '[data-action="close"]', () => {
            this.emit('modal-close');
        });
        this.on('click', '[data-action="backdrop-close"]', (event, target) => {
            if (event.target === target) {
                this.emit('modal-close');
            }
        });
    }
}
