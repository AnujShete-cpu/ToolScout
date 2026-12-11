import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page active">
      <div className="coming-soon-wrap">
        <div className="hero-eyebrow justify-center">Error 404</div>
        <h1>Page not<br /><span className="text-accent italic font-normal font-body">found.</span></h1>
        <p>That link doesn't lead anywhere. Try browsing the directory instead.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn-primary">← Back Home</Link>
          <Link to="/browse" className="btn-primary">Browse Tools</Link>
        </div>
      </div>
    </div>
  );
}
