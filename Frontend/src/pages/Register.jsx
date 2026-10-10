import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import { registerUser } from '../api';

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        if (form.password.length < 8) return setError('Use at least 8 characters for your password.');
        if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
        try {
            setLoading(true);
            const user = await registerUser({ name: form.name.trim(), email: form.email.trim(), password: form.password });
            localStorage.setItem('xpensto-user', JSON.stringify(user));
            navigate('/login', { replace: true, state: { registered: true } });
        } catch (err) { setError(err.message); } finally { setLoading(false); }
    };

    return <AuthLayout title="Create your account" footer={<>Already have an account? <Link to="/login">Sign in</Link></>}>
        <form className="auth-form" onSubmit={submit}>
            <label className="field"><span>Full name</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
            <label className="field"><span>Email address</span><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
            <label className="field"><span>Password</span><div className="password-field"><input required type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="new-password" /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div><small className="field__hint">At least 8 characters.</small></label>
            <label className="field"><span>Confirm password</span><input required type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" /></label>
            {error ? <div className="error-banner">{error}</div> : null}
            <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17} /> Creating account...</> : 'Create account'}</button>
        </form>
    </AuthLayout>;
}
