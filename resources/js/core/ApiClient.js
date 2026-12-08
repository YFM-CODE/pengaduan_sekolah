import { AuthStore } from '../stores/AuthStore.js';
import { ToastStore } from '../stores/ToastStore.js';

export class ApiError extends Error {
    constructor(message, status = 500, errors = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

/**
 * Wrapper fetch terpusat untuk komunikasi API Backend.
 * Menangani status 401, 403, 422, 429, dan 500 secara konsisten.
 */
class ApiClientClass {
    _buildUrl(routePath, query = {}) {
        const base = typeof window.__APP_BASE__ === 'string' ? window.__APP_BASE__ : '';
        const normalizedRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
        const params = new URLSearchParams();

        for (const [key, val] of Object.entries(query)) {
            if (val !== null && val !== undefined && val !== '') {
                params.set(key, String(val));
            }
        }

        const qs = params.toString();
        return `${base}${normalizedRoute}${qs ? `?${qs}` : ''}`;
    }

    async request(method, routePath, { body = null, query = {}, suppressUnauthorizedRedirect = false } = {}) {
        const headers = {
            Accept: 'application/json',
        };

        if (body !== null) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(this._buildUrl(routePath, query), {
            method: method.toUpperCase(),
            credentials: 'same-origin',
            headers,
            body: body !== null ? JSON.stringify(body) : null,
        });

        let payload = null;
        try {
            payload = await response.json();
        } catch (_) {
            payload = null;
        }

        if (response.ok) {
            return payload?.data ?? null;
        }

        const message = payload?.message || payload?.meta?.message || 'Terjadi kesalahan pada server.';
        const errors = payload?.errors || {};

        if (response.status === 401) {
            if (!suppressUnauthorizedRedirect) {
                AuthStore.clearSession();
                if (window.location.hash !== '#/login') {
                    window.location.hash = '#/login';
                }
            }
        } else if (response.status === 429) {
            ToastStore.show({
                type: 'warning',
                title: 'Batas Permintaan Tercapai',
                message,
            });
        } else if (response.status >= 500) {
            ToastStore.show({
                type: 'error',
                title: 'Kesalahan Server',
                message,
            });
        }

        throw new ApiError(message, response.status, errors);
    }

    get(routePath, query = {}, options = {}) {
        return this.request('GET', routePath, { ...options, query });
    }

    post(routePath, body = {}, options = {}) {
        return this.request('POST', routePath, { ...options, body });
    }
}

export const ApiClient = new ApiClientClass();
