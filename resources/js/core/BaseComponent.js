import { MotionEngine } from './MotionEngine.js';

/**
 * Kelas dasar Web Components (Custom Elements v1) dengan Light DOM,
 * manajemen state terlokalisasi, event delegation otomatis, proteksi XSS,
 * dan integrasi otomatis MotionEngine setiap kali selesai render.
 */
export class BaseComponent extends HTMLElement {
    constructor() {
        super();
        this.state = {};
        this._listeners = [];
        this._cleanupMotion = null;
        this._mounted = false;
    }

    connectedCallback() {
        if (this._mounted) {
            return;
        }
        this._mounted = true;
        this.render();
        this.bindEvents();
        this.onMount();
    }

    disconnectedCallback() {
        this._mounted = false;
        this.onUnmount();
        this._cleanupListeners();
        if (typeof this._cleanupMotion === 'function') {
            this._cleanupMotion();
            this._cleanupMotion = null;
        }
    }

    onMount() {}

    onUnmount() {}

    bindEvents() {}

    template() {
        return '';
    }

    setState(partialState) {
        this.state = {
            ...this.state,
            ...partialState,
        };
        if (this._mounted) {
            this.render();
        }
    }

    render() {
        if (typeof this._cleanupMotion === 'function') {
            this._cleanupMotion();
            this._cleanupMotion = null;
        }

        const activeEl = document.activeElement;
        const activeId = activeEl && this.contains(activeEl) ? activeEl.id : '';
        const selectionStart = activeEl && typeof activeEl.selectionStart === 'number'
            ? activeEl.selectionStart
            : null;

        this.innerHTML = this.template();

        if (activeId) {
            const nextEl = this.querySelector(`#${CSS.escape(activeId)}`);
            if (nextEl && typeof nextEl.focus === 'function') {
                nextEl.focus();
                if (selectionStart !== null && typeof nextEl.setSelectionRange === 'function') {
                    try {
                        nextEl.setSelectionRange(selectionStart, selectionStart);
                    } catch (_) {
                        // Tipe input seperti select tidak mendukung selectionRange
                    }
                }
            }
        }

        this._cleanupMotion = MotionEngine.attach(this);
    }

    on(eventType, selector, handler) {
        const listener = (event) => {
            const target = event.target instanceof Element
                ? event.target.closest(selector)
                : null;
            if (target && this.contains(target)) {
                handler.call(this, event, target);
            }
        };
        this.addEventListener(eventType, listener);
        this._listeners.push({ eventType, listener });
    }

    emit(eventName, detail = null) {
        this.dispatchEvent(new CustomEvent(eventName, {
            detail,
            bubbles: true,
            composed: true,
        }));
    }

    escapeHtml(value) {
        if (value === null || value === undefined) {
            return '';
        }
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    _cleanupListeners() {
        for (const { eventType, listener } of this._listeners) {
            this.removeEventListener(eventType, listener);
        }
        this._listeners = [];
    }
}
