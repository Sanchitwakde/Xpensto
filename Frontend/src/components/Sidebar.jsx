import {
    BarChart3,
    Goal,
    LayoutDashboard,
    ReceiptText,
    Target,
    WalletCards,
    X,
    LogOut,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/expenses', label: 'All Expenses', icon: ReceiptText },
    { to: '/categories', label: 'Categories', icon: Goal },
    { to: '/budgets', label: 'Budgets', icon: WalletCards },
    { to: '/goals', label: 'Goals', icon: Target },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];


export default function Sidebar({ isOpen, collapsed, onClose, onToggle, onLogout }) {
    return (
        <>
            <div
                className={`sidebar-overlay ${isOpen ? 'is-visible' : ''}`}
                onClick={onClose}
                aria-hidden={!isOpen}
            />

            <aside className={`sidebar ${isOpen ? 'is-open' : ''}`}>
                <div className="sidebar__header">
                    <div className="sidebar__brand">
                        <div className="sidebar__logo" aria-hidden="true"><span>X</span></div>

                        <div>
                            <h1>Xpensto</h1>
                            <p>Money, made clear.</p>
                        </div>
                    </div>

                    <button type="button" className="btn-icon sidebar__close" onClick={onClose} aria-label="Close menu">
                        <X size={18} />
                    </button>
                </div>

                <nav className="sidebar__nav" aria-label="Primary navigation">
                    <div className="sidebar__group">
                        {navItems.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                                }
                            >
                                <Icon size={18} />
                                <span>{label}</span>
                            </NavLink>
                        ))}
                    </div>

                </nav>

                <div className="sidebar__footer">
                    <button type="button" className="sidebar__link sidebar__link--muted" onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
                        <span className="sidebar__collapse-icon">{collapsed ? '→' : '←'}</span>
                        <span>{collapsed ? 'Expand' : 'Collapse'}</span>
                    </button>
                    <button type="button" className="sidebar__link sidebar__link--logout" onClick={onLogout}>
                        <LogOut size={18} /><span>Log out</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
