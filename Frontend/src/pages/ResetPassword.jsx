import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';

export default function ResetPassword() {
    return <AuthLayout title="Reset your password" footer={<Link to="/login">Return to login</Link>}>
        <div className="auth-note"><p>This flow is unavailable until the backend validates reset tokens and provides a password update endpoint.</p></div>
        <label className="field"><span>New password</span><input type="password" disabled /></label>
        <label className="field"><span>Confirm password</span><input type="password" disabled /></label>
        <button className="btn btn-primary auth-submit" disabled>Reset password</button>
    </AuthLayout>;
}
