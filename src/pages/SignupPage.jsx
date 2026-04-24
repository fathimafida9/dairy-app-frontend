import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Book, CheckCircle } from '../components/common/Icons.jsx';

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'At least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const response = await register(form.name.trim(), form.email, form.password);
      toast.success(response.message || 'Check your email to verify!');
      setIsRegistered(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (isRegistered) {
    return (
      <div className="auth-page">
        <div className="auth-form-panel" style={{ width: '100%', maxWidth: '500px', margin: 'auto' }}>
          <div className="auth-form-inner text-center fade-in">
            <CheckCircle size={64} className="text-green-500 mx-auto mb-6" />
            <h2>Registration Successful!</h2>
            <p className="subtitle" style={{ fontSize: '16px' }}>
              We've sent a verification email to <strong>{form.email}</strong>. 
              Please check your inbox and click the link to activate your account.
            </p>
            <Link to="/login" className="btn btn-primary w-full mt-8">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      {/* Visual Panel */}
      <div className="auth-visual">
        <div className="auth-visual-content">
          <span className="auth-visual-icon"><Book size={72} /></span>
          <h1>Start Your Journey</h1>
          <p>Create your private digital diary and begin capturing life's beautiful moments in a Lavender oasis.</p>
          <div className="auth-visual-quotes">
            <div className="auth-quote">✨ Secure & completely private</div>
            <div className="auth-quote">🌙 Dark & light mode</div>
            <div className="auth-quote">😊 Mood tracking built-in</div>
            <div className="auth-quote">🖼️ Attach multiple images</div>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-form-inner fade-in-up">
          <div className="logo"><Book size={28} /> Petals</div>
          <h2>Create account</h2>
          <p className="subtitle">Your private diary awaits</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Your name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. Fathima"
                  style={{ paddingLeft: '40px' }}
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  autoFocus
                />
              </div>
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  style={{ paddingLeft: '40px' }}
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                />
              </div>
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="form-input"
                  type="password"
                  placeholder="Min. 6 characters"
                  style={{ paddingLeft: '40px' }}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                />
              </div>
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="form-input"
                  type="password"
                  placeholder="Repeat your password"
                  style={{ paddingLeft: '40px' }}
                  value={form.confirm}
                  onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                />
              </div>
              {errors.confirm && <div className="form-error">{errors.confirm}</div>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 8 }}
              disabled={loading}
            >
              {loading ? 'Creating account…' : 'Create My Diary'}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
