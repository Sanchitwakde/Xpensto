import { Bell, ChevronDown, Menu, MoonStar, Sun, Search, UserRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { logoutUser } from '../api';
import client from '../api/client';

const readProfile = () => {
    try {
        const stored = JSON.parse(localStorage.getItem('xpensto-user') || localStorage.getItem('xpensto-profile') || '{}');
        return { name: stored.user?.name || stored.name || stored.fullName || 'Xpensto User', email: stored.user?.email || stored.email || '' };
    } catch {
        return { name: 'Xpensto User', email: '' };
    }
};

const pageMeta = {
    '/dashboard': {
        title: 'Financial Command Center',
        subtitle: 'A clean view of your money, spending behavior, and progress.',
    },
    '/expenses': {
        title: 'All Expenses',
        subtitle: 'Track every transaction with filters, sorting, and quick actions.',
    },
    '/categories': {
        title: 'Categories',
        subtitle: 'See where your money goes and which areas need attention.',
    },
    '/budgets': {
        title: 'Budgets',
        subtitle: 'Keep monthly limits visible before spending runs ahead.',
    },
    '/goals': {
        title: 'Goals',
        subtitle: 'Turn savings targets into measurable milestones.',
    },
    '/analytics': {
        title: 'Analytics',
        subtitle: 'Compare trends across monthly, weekly, and yearly views.',
    },
};

export default function Navbar({ onMenuToggle, theme = 'light', onThemeToggle }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [profileOpen, setProfileOpen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [profile, setProfile] = useState(readProfile);
    const [profileError, setProfileError] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);

    useEffect(() => {
        let active = true;
        client.get('/api/users/me')
            .then(({ data }) => {
                if (!active) return;
                setProfile(data);
                const stored = JSON.parse(localStorage.getItem('xpensto-user') || '{}');
                localStorage.setItem('xpensto-user', JSON.stringify({ ...stored, user: data }));
            })
            .catch((error) => {
                if (active && error.status !== 401) setProfileError(error.message);
            });
        return () => { active = false; };
    }, []);

    const meta = useMemo(
        () => pageMeta[location.pathname] || pageMeta['/dashboard'],
        [location.pathname]
    );

    const handleLogout = async () => {
        try { await logoutUser(); } catch { /* Backend logout will be added with JWT support. */ }
        localStorage.removeItem('xpensto-user');
        localStorage.removeItem('xpensto-profile');
        window.location.assign('/login');
    };

    return (
        <header className="navbar">
            <div className="navbar__left">
                <button type="button" className="btn-icon navbar__menu" onClick={onMenuToggle} aria-label="Open menu">
                    <Menu size={18} />
                </button>

                <div>
                    <h2 className="navbar__title">{meta.title}</h2>
                    <p className="navbar__subtitle">{meta.subtitle}</p>
                </div>
            </div>

            <div className="navbar__right">
                <label className="navbar__search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" aria-label="Search" /></label>

                <button type="button" className="btn-icon has-dot" aria-label="Notifications">
                    <Bell size={18} />
                    <span className="notification-dot" />
                </button>

                <button type="button" className="btn-icon" onClick={onThemeToggle} aria-label="Toggle theme">
                    {theme === 'light' ? <MoonStar size={18} /> : <Sun size={18} />}
                </button>

                <button type="button" className="profile-chip" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen}>
                    <span className="profile-chip__avatar">{profile.name.slice(0, 2).toUpperCase()}</span>
                    <span className="profile-chip__meta">
            <strong>{profile.name}</strong>
            <small>Personal plan</small>
          </span>
                    <ChevronDown size={16} />
                </button>
                {profileOpen ? <div className="profile-popover">
                    <div className="profile-popover__head"><span className="profile-chip__avatar"><UserRound size={16} /></span><div><strong>{profile.name}</strong><small>{profile.email}</small></div></div>
                    {editing ? <form className="profile-form" onSubmit={async (event) => { event.preventDefault(); setProfileError(''); setSavingProfile(true); try { const { data } = await client.put('/api/users/me', { name: profile.name.trim(), email: profile.email.trim() }); setProfile(data); const stored = JSON.parse(localStorage.getItem('xpensto-user') || '{}'); localStorage.setItem('xpensto-user', JSON.stringify({ ...stored, user: data })); setEditing(false); } catch (error) { setProfileError(error.message); } finally { setSavingProfile(false); } }}><label>Name<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required /></label><label>Email<input type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} required /></label>{profileError ? <small className="field__error">{profileError}</small> : null}<button className="btn btn-primary" type="submit" disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Save profile'}</button></form> : <><button className="profile-action" onClick={() => setEditing(true)}>My profile</button><button className="profile-action" onClick={onThemeToggle}>Preferences <span>{theme}</span></button><button className="profile-action" onClick={() => navigate('/settings')}>Settings</button><button className="profile-action" disabled>Security <span>Coming soon</span></button><div className="profile-divider" /><button className="profile-action profile-action--muted" onClick={handleLogout}>Log out</button></>}
                </div> : null}
            </div>
        </header>
    );
}
