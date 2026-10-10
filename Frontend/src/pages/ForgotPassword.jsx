import { Link } from 'react-router-dom';
import AuthLayout from './AuthLayout';

export default function ForgotPassword() {
    return <AuthLayout title="Forgot your password?" footer={<Link to="/login">Back to login</Link>}>
        <div className="auth-note"><p>Password reset is not available yet because the backend does not expose a reset-request endpoint. No email will be sent.</p><p>Required backend work: add a generic reset-request endpoint that creates a short-lived token and sends an email without revealing whether the address exists.</p></div>
        <label className="field"><span>Email address</span><input type="email" placeholder="you@example.com" disabled /></label>
        <button className="btn btn-primary auth-submit" disabled>Send reset link</button>
    </AuthLayout>;
}
