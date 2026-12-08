import { Router } from './core/Router.js';
import { AuthService } from './services/AuthService.js';
import { AuthStore } from './stores/AuthStore.js';
import { ThemeStore } from './stores/ThemeStore.js';

// Dumb Components
import { PrimaryButton } from './components/PrimaryButton.js';
import { SecondaryButton } from './components/SecondaryButton.js';
import { DangerButton } from './components/DangerButton.js';
import { InputLabel } from './components/InputLabel.js';
import { InputError } from './components/InputError.js';
import { TextInput } from './components/TextInput.js';
import { StatusBadge } from './components/StatusBadge.js';
import { NavLink } from './components/NavLink.js';
import { AppModal } from './components/AppModal.js';
import { ToastContainer } from './components/ToastContainer.js';

// Layouts
import { GuestLayout } from './layouts/GuestLayout.js';
import { AuthenticatedLayout } from './layouts/AuthenticatedLayout.js';

// Pages
import { WelcomePage } from './pages/WelcomePage.js';
import { LoginPage } from './pages/LoginPage.js';
import { ForbiddenPage } from './pages/ForbiddenPage.js';
import { PelaporDashboardPage } from './pages/PelaporDashboardPage.js';
import { PetugasDashboardPage } from './pages/PetugasDashboardPage.js';
import { AdminDashboardPage } from './pages/AdminDashboardPage.js';
import { AdminUsersPage } from './pages/AdminUsersPage.js';
import { AdminCategoriesPage } from './pages/AdminCategoriesPage.js';

const components = [
    PrimaryButton,
    SecondaryButton,
    DangerButton,
    InputLabel,
    InputError,
    TextInput,
    StatusBadge,
    NavLink,
    AppModal,
    ToastContainer,
    GuestLayout,
    AuthenticatedLayout,
    WelcomePage,
    LoginPage,
    ForbiddenPage,
    PelaporDashboardPage,
    PetugasDashboardPage,
    AdminDashboardPage,
    AdminUsersPage,
    AdminCategoriesPage,
];

for (const ComponentClass of components) {
    if (!customElements.get(ComponentClass.tagName)) {
        customElements.define(ComponentClass.tagName, ComponentClass);
    }
}

Router.register('/', { tagName: 'welcome-page', publicRoute: true });
Router.register('/login', { tagName: 'login-page', guestOnly: true });
Router.register('/pelapor', { tagName: 'pelapor-dashboard-page', roles: ['pelapor'] });
Router.register('/petugas', { tagName: 'petugas-dashboard-page', roles: ['petugas'] });
Router.register('/admin', { tagName: 'admin-dashboard-page', roles: ['admin'] });
Router.register('/admin/users', { tagName: 'admin-users-page', roles: ['admin'] });
Router.register('/admin/categories', { tagName: 'admin-categories-page', roles: ['admin'] });
Router.register('/forbidden', { tagName: 'forbidden-page', roles: ['pelapor', 'petugas', 'admin'] });

async function bootstrap() {
    ThemeStore.init();

    const authService = new AuthService();
    try {
        const session = await authService.me();
        AuthStore.setSession({
            user: session?.authenticated ? session.user : null,
        });
    } catch (_) {
        AuthStore.clearSession();
    }

    const appEl = document.getElementById('app');
    Router.start(appEl);
}

bootstrap();
