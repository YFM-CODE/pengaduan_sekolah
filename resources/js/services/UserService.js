import { ApiClient } from '../core/ApiClient.js';

export class UserService {
    getAll(filters = {}) {
        return ApiClient.get('/api/users', filters);
    }

    create(payload) {
        return ApiClient.post('/api/users', payload);
    }

    update(id, payload) {
        return ApiClient.post('/api/users/update', { id, ...payload });
    }

    delete(id) {
        return ApiClient.post('/api/users/delete', { id });
    }
}
