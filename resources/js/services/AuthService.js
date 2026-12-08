import { ApiClient } from '../core/ApiClient.js';

export class AuthService {
    me() {
        return ApiClient.get('/api/me', {}, { suppressUnauthorizedRedirect: true });
    }

    login(username, password) {
        return ApiClient.post('/api/login', { username, password }, { suppressUnauthorizedRedirect: true });
    }

    logout() {
        return ApiClient.post('/api/logout', {});
    }
}
