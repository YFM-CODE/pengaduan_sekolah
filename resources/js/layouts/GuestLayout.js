import { BaseComponent } from '../core/BaseComponent.js';
import { ThemeStore } from '../stores/ThemeStore.js';
import { Icons } from '../utils/Icons.js';

export class GuestLayout extends BaseComponent {
    static tagName = 'guest-layout';

    constructor() {
        super();
        this._slotFragment = null;
        this.state = { dark: ThemeStore.getState().dark };
        this._unsubTheme = null;
    }

    connectedCallback() {
        if (!this._slotFragment) {
            this._slotFragment = document.createDocumentFragment();
            while (this.firstChild) {
                this._slotFragment.appendChild(this.firstChild);
            }
        }
        super.connectedCallback();
    }

    onMount() {
        this._unsubTheme = ThemeStore.subscribe((next) => {
            this.setState({ dark: next.dark });
        });
    }

    onUnmount() {
        if (this._unsubTheme) {
            this._unsubTheme();
        }
    }

    render() {
        const currentSlot = this.querySelector('[data-guest-slot]');
        if (currentSlot && this._slotFragment) {
            while (currentSlot.firstChild) {
                this._slotFragment.appendChild(currentSlot.firstChild);
            }
        }
        super.render();
        const nextSlot = this.querySelector('[data-guest-slot]');
        if (nextSlot && this._slotFragment) {
            nextSlot.appendChild(this._slotFragment);
        }
    }

    template() {
        const { dark } = this.state;
        return `
            <div class="guest-shell">
                <div class="guest-topbar">
                    <a href="#/" class="guest-back-link">
                        ${Icons.arrowLeft(16)}
                        <span>Kembali ke Beranda</span>
                    </a>
                    <button type="button" class="icon-btn" data-action="toggle-theme" aria-label="Ganti tema tampilan">
                        ${dark ? Icons.sun(18) : Icons.moon(18)}
                        <span class="hide-mobile">${dark ? 'Tema Terang' : 'Tema Gelap'}</span>
                    </button>
                </div>
                <main class="guest-card" data-guest-slot data-spotlight data-animate="scale-in"></main>
            </div>
        `;
    }

    bindEvents() {
        this.on('click', '[data-action="toggle-theme"]', () => {
            ThemeStore.toggle();
        });
    }
}
