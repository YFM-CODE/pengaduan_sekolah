import { ApiClient } from '../core/ApiClient.js';

export class CategoryService {
    getAll() {
        return ApiClient.get('/api/categories');
    }

    create(payload) {
        return ApiClient.post('/api/categories', payload);
    }

    update(id, payload) {
        return ApiClient.post('/api/categories/update', { id, ...payload });
    }

    delete(id) {
        return ApiClient.post('/api/categories/delete', { id });
    }
}
