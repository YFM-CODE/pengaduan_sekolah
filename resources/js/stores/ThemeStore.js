import { Store } from '../core/Store.js';

const STORAGE_KEY = 'pengaduan_sekolah_theme';

class ThemeStoreClass extends Store {
    constructor() {
        super({ dark: false });
    }

    init() {
        let isDark = false;
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            isDark = saved === 'dark';
        } catch (_) {
            isDark = false;
        }
        this._apply(isDark);
    }

    toggle() {
        this._apply(!this._state.dark);
    }

    _apply(dark) {
        this.setState({ dark });
        document.documentElement.classList.toggle('dark', dark);
        try {
            localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
        } catch (_) {
            // Abaikan jika storage dinonaktifkan
        }
    }
}

export const ThemeStore = new ThemeStoreClass();
