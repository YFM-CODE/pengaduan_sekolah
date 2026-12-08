import { AuthStore } from '../stores/AuthStore.js';

/**
 * SPA Router berbasis hash dengan Route Guard autentikasi dan otorisasi role.
 */
class RouterClass {
    constructor() {
        this._routes = new Map();
        this._mountEl = null;
        this._onHashChange = () => this.resolve();
    }

    register(path, { tagName, publicRoute = false, guestOnly = false, roles = null }) {
        this._routes.set(path, { tagName, publicRoute, guestOnly, roles });
    }

    start(mountEl) {
        this._mountEl = mountEl;
        window.addEventListener('hashchange', this._onHashChange);
        this.resolve();
    }

    navigate(path) {
        const target = `#${path.startsWith('/') ? path : `/${path}`}`;
        if (window.location.hash === target) {
            this.resolve();
            return;
        }
        window.location.hash = target;
    }

    defaultRouteForRole(role) {
        switch (role) {
            case 'admin':
                return '/admin';
            case 'petugas':
                return '/petugas';
            case 'pelapor':
                return '/pelapor';
            default:
                return '/login';
        }
    }

    resolve() {
        if (!this._mountEl) {
            return;
        }

        const rawHash = window.location.hash.replace(/^#/, '');
        const currentPath = rawHash || '/';
        const { authenticated, user } = AuthStore.getState();

        if (!this._routes.has(currentPath)) {
            this.navigate('/');
            return;
        }

        const route = this._routes.get(currentPath);

        if (route.publicRoute) {
            this._renderTag(route.tagName);
            return;
        }

        if (route.guestOnly) {
            if (authenticated) {
                this.navigate(this.defaultRouteForRole(user?.role));
                return;
            }
            this._renderTag(route.tagName);
            return;
        }

        if (!authenticated) {
            this.navigate('/login');
            return;
        }

        if (Array.isArray(route.roles) && !route.roles.includes(user?.role)) {
            this._renderTag('forbidden-page');
            return;
        }

        this._renderTag(route.tagName);
    }

    _renderTag(tagName) {
        this._mountEl.innerHTML = `<${tagName}></${tagName}>`;
    }
}

export const Router = new RouterClass();
