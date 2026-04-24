import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, textAlign: 'center', padding: 24 }}>
      <div style={{ fontSize: 80 }}>🌸</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 48, fontStyle: 'italic' }}>404</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>Oops! This page doesn't exist.</p>
      <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
        Go Home
      </button>
    </div>
  );
}
