import { ApiClient } from '../core/ApiClient.js';

export class ComplaintService {
    getAll(filters = {}) {
        return ApiClient.get('/api/complaints', filters);
    }

    getSummary() {
        return ApiClient.get('/api/complaints/summary');
    }

    getById(id) {
        return ApiClient.get('/api/complaints/show', { id });
    }

    create(payload) {
        return ApiClient.post('/api/complaints', payload);
    }

    updateStatus(id, payload) {
        return ApiClient.post('/api/complaints/status', { id, ...payload });
    }
}
