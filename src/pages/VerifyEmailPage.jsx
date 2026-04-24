import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api.js';
import { CheckCircle, XCircle, Book } from '../components/common/Icons.jsx';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const verifyEmail = async () => {
      try {
        const { data } = await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage(data.message);
      } catch (error) {
        setStatus('error');
        setMessage(error.response?.data?.message || 'Verification failed');
      }
    };
    verifyEmail();
  }, [token]);

  return (
    <div className="auth-page">
      <div className="auth-form-panel" style={{ width: '100%', maxWidth: '500px', margin: 'auto' }}>
        <div className="auth-form-inner text-center">
          <div className="logo" style={{ justifyContent: 'center', marginBottom: '32px' }}>
            <Book size={28} /> Petals
          </div>
          
          {status === 'verifying' && (
            <div className="loader-wrap">
              <div className="spinner"></div>
              <p className="mt-4">Verifying your email...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="fade-in">
              <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
              <h2>Verified!</h2>
              <p className="subtitle">{message}</p>
              <Link to="/login" className="btn btn-primary w-full mt-6">
                Go to Login
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="fade-in">
              <XCircle size={64} className="text-red-500 mx-auto mb-4" />
              <h2>Oops!</h2>
              <p className="subtitle">{message}</p>
              <Link to="/signup" className="btn btn-secondary w-full mt-6">
                Try Registering Again
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
