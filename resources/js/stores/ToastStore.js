import { Store } from '../core/Store.js';

class ToastStoreClass extends Store {
    constructor() {
        super({ items: [] });
        this._seq = 1;
    }

    show({ type = 'info', title = 'Informasi', message = '', duration = 2800 }) {
        const id = this._seq++;
        const nextItems = [
            ...this._state.items,
            { id, type, title, message },
        ];
        this.setState({ items: nextItems });

        if (duration > 0) {
            setTimeout(() => this.dismiss(id), duration);
        }
        return id;
    }

    dismiss(id) {
        const nextItems = this._state.items.filter((item) => item.id !== id);
        this.setState({ items: nextItems });
    }
}

export const ToastStore = new ToastStoreClass();
