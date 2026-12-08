import { Store } from '../core/Store.js';

class AuthStoreClass extends Store {
    constructor() {
        super({
            authenticated: false,
            user: null,
            csrfToken: '',
            bootstrapped: false,
        });
    }

    setSession({ user, csrfToken }) {
        this.setState({
            authenticated: Boolean(user),
            user: user || null,
            csrfToken: csrfToken || this._state.csrfToken,
            bootstrapped: true,
        });
    }

    setCsrfToken(csrfToken) {
        this.setState({ csrfToken: csrfToken || '' });
    }

    clearSession() {
        this.setState({
            authenticated: false,
            user: null,
            bootstrapped: true,
        });
    }
}

export const AuthStore = new AuthStoreClass();
