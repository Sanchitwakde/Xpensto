import { Link } from 'react-router-dom';

export default function NotFound() {
    return <div className="not-found"><span className="not-found__code">404</span><h1>Page not found</h1><p>The page you requested does not exist.</p><Link className="btn btn-primary" to="/dashboard">Back to dashboard</Link></div>;
}
