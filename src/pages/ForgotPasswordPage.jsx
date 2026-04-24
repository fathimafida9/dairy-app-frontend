import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api.js';
import { Mail, CheckCircle } from '../components/common/Icons.jsx';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      toast.success('Reset link sent!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-form-panel" style={{ width: '100%', maxWidth: '500px', margin: 'auto' }}>
        <div className="auth-form-inner">
          <Link to="/login" className="logo">Petals</Link>
          
          {!submitted ? (
            <div className="fade-in">
              <h2>Forgot Password?</h2>
              <p className="subtitle">Enter your email and we'll send you a link to reset your password.</p>
              
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      className="form-input"
                      placeholder="name@example.com"
                      style={{ paddingLeft: '40px' }}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                
                <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              
              <div className="auth-switch">
                Remember your password? <Link to="/login" className="auth-link">Login</Link>
              </div>
            </div>
          ) : (
            <div className="fade-in text-center">
              <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
              <h2>Check your Email</h2>
              <p className="subtitle">We've sent a password reset link to <strong>{email}</strong>.</p>
              <Link to="/login" className="btn btn-secondary w-full mt-6">
                Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
