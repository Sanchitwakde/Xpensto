import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import { loginUser } from '../api';

export default function Login() {
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const submit = async (event) => {
        event.preventDefault(); setError(''); setLoading(true);
        try { const user = await loginUser(form); localStorage.setItem('xpensto-user', JSON.stringify(user)); window.location.assign(location.state?.from || '/dashboard'); }
        catch (err) { setError(err.message); } finally { setLoading(false); }
    };
    return <AuthLayout title="Welcome back" footer={<>New to Xpensto? <Link to="/register">Create an account</Link></>}>
        {location.state?.registered ? <div className="success-banner">Account created. Sign in when backend login is enabled.</div> : null}
        <form className="auth-form" onSubmit={submit}>
            <label className="field"><span>Email address</span><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
            <label className="field"><span>Password</span><div className="password-field"><input required type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="current-password" /><button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            <div className="auth-row"><span /> <Link to="/forgot-password">Forgot password?</Link></div>
            {error ? <div className="error-banner">{error}</div> : null}
            <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
    </AuthLayout>;
}
