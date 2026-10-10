import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import { loginUser } from '../api';

export default function Login() {
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const submit = async (event) => {
        event.preventDefault(); setError(''); setLoading(true);
        try { const user = await loginUser(form); localStorage.setItem('xpensto-user', JSON.stringify(user)); window.location.assign('/dashboard'); }
        catch (err) { setError(err.message); } finally { setLoading(false); }
    };
    return <AuthLayout title="Welcome back" footer={<>New to Xpensto? <Link to="/register">Create an account</Link></>}>
        {location.state?.registered ? <div className="success-banner">Account created. Sign in when backend login is enabled.</div> : null}
        <form className="auth-form" onSubmit={submit}>
            <label className="field"><span>Email address</span><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
            <label className="field"><span>Password</span><input required type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="current-password" /></label>
            <div className="auth-row"><label className="check-row"><input type="checkbox" /> <span>Remember me</span></label><Link to="/forgot-password">Forgot password?</Link></div>
            {error ? <div className="error-banner">{error}</div> : null}
            <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
    </AuthLayout>;
}
