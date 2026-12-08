/**
 * Implementasi pola Observer / Pub-Sub untuk state global Frontend.
 */
export class Store {
    constructor(initialState = {}) {
        this._state = { ...initialState };
        this._subscribers = new Set();
    }

    getState() {
        return { ...this._state };
    }

    setState(partialState) {
        this._state = {
            ...this._state,
            ...partialState,
        };
        const snapshot = this.getState();
        for (const callback of this._subscribers) {
            callback(snapshot);
        }
    }

    subscribe(callback) {
        this._subscribers.add(callback);
        return () => {
            this._subscribers.delete(callback);
        };
    }
}
