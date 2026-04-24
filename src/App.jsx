import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import AppLayout from './components/layout/AppLayout.jsx';

import LoginPage       from './pages/LoginPage.jsx';
import SignupPage      from './pages/SignupPage.jsx';
import DashboardPage   from './pages/DashboardPage.jsx';
import EntriesPage     from './pages/EntriesPage.jsx';
import CreateEntryPage from './pages/CreateEntryPage.jsx';
import EntryDetailPage from './pages/EntryDetailPage.jsx';
import EditEntryPage   from './pages/EditEntryPage.jsx';
import ProfilePage     from './pages/ProfilePage.jsx';
import VerifyEmailPage from './pages/VerifyEmailPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import NotFoundPage    from './pages/NotFoundPage.jsx';

import './styles/global.css';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login"  element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/"       element={<Navigate to="/dashboard" replace />} />

            {/* Protected routes inside app layout */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard"          element={<DashboardPage />} />
              <Route path="/entries"            element={<EntriesPage />} />
              <Route path="/new"                element={<CreateEntryPage />} />
              <Route path="/entries/:id"        element={<EntryDetailPage />} />
              <Route path="/entries/:id/edit"   element={<EditEntryPage />} />
              <Route path="/profile"            element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>

          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3500,
              style: {
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                borderRadius: '12px',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-light)',
                boxShadow: '0 8px 32px rgba(147, 112, 219, 0.15)',
              },
              success: {
                iconTheme: { primary: '#9370db', secondary: '#fff' },
              },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
