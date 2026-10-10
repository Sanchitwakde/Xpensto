import { Link } from 'react-router-dom';

export default function AuthLayout({ title, children, footer }) {
    return <main className="auth-page">
        <section className="auth-panel">
            <Link className="auth-brand" to="/">
                <span className="auth-brand__mark">X</span>
                <span><strong>Xpensto</strong><small>Money, made clear.</small></span>
            </Link>
            <div className="auth-heading"><h1>{title}</h1></div>
            {children}
            {footer ? <div className="auth-footer">{footer}</div> : null}
        </section>
    </main>;
}
