import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Analytics from './pages/Analytics';
import Categories from './pages/Categories';
import Budgets from './pages/Budgets';
import Goals from './pages/Goals';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import { logoutUser } from './api';

const hasSession = () => {
    try {
        return Boolean(JSON.parse(localStorage.getItem('xpensto-user') || '{}').token);
    } catch {
        return false;
    }
};

function AppShell() {
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem('xpensto-sidebar') === 'collapsed');
    const [theme, setTheme] = useState(() => localStorage.getItem('xpensto-theme') || 'light');

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('xpensto-theme', theme);
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('xpensto-sidebar', collapsed ? 'collapsed' : 'expanded');
        setSidebarOpen(false);
    }, [collapsed, location.pathname]);

    const handleLogout = async () => {
        try { await logoutUser(); } catch { /* The current backend has no logout endpoint. */ }
        localStorage.removeItem('xpensto-user');
        localStorage.removeItem('xpensto-profile');
        window.location.assign('/login');
    };

    const publicPath = ['/login', '/register', '/signup', '/forgot-password', '/reset-password'].includes(location.pathname);

    if (publicPath) {
        return <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/signup" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>;
    }

    if (!hasSession()) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    return (
        <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
            <Sidebar isOpen={sidebarOpen} collapsed={collapsed} onClose={() => setSidebarOpen(false)} onToggle={() => setCollapsed((value) => !value)} onLogout={handleLogout} />
            <div className="app-main">
                <Navbar onMenuToggle={() => setSidebarOpen(true)} theme={theme} onThemeToggle={() => setTheme((value) => value === 'light' ? 'dark' : 'light')} />
                <main className="app-content"><div key={location.pathname} className="page-shell page-fade">
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/expenses" element={<Expenses />} />
                        <Route path="/categories" element={<Categories />} />
                        <Route path="/budgets" element={<Budgets />} />
                        <Route path="/goals" element={<Goals />} />
                        <Route path="/analytics" element={<Analytics />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </div></main>
            </div>
        </div>
    );
}

export default function App() { return <AppShell />; }
