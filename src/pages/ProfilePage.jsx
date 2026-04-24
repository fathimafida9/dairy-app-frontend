import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { 
  UserCircle, 
  ShieldCheck, 
  Palette, 
  Moon, 
  Sun, 
  LogOut, 
  Sparkles, 
  Lock,
  Camera,
  Upload
} from '../components/common/Icons.jsx';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    favoriteQuote: user?.favoriteQuote || '',
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const initial = user?.name?.[0]?.toUpperCase() || 'U';
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setUploadingAvatar(true);
    try {
      const { data } = await api.put('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUser({ ...user, avatar: data.avatar });
      toast.success('Avatar updated! ✨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) { toast.error('Name is required'); return; }
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: profile.name.trim(),
        bio: profile.bio.trim(),
        favoriteQuote: profile.favoriteQuote.trim(),
      });
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePw = async (e) => {
    e.preventDefault();
    const err = {};
    if (!pwForm.currentPassword) err.currentPassword = 'Required';
    if (!pwForm.newPassword) err.newPassword = 'Required';
    else if (pwForm.newPassword.length < 6) err.newPassword = 'At least 6 characters';
    if (pwForm.newPassword !== pwForm.confirm) err.confirm = 'Passwords do not match';
    setPwErrors(err);
    if (Object.keys(err).length) return;

    setSavingPw(true);
    try {
      await api.put('/users/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      setPwErrors({});
    } catch (err2) {
      toast.error(err2.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  const TABS = [
    { key: 'profile', label: 'Profile', icon: <UserCircle size={16} /> },
    { key: 'security', label: 'Security', icon: <ShieldCheck size={16} /> },
    { key: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile & Settings</h1>
          <p className="page-subtitle">Manage your account and preferences</p>
        </div>
      </div>

      <div className="page-container">
        {/* Avatar section */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 24,
          marginBottom: 32, padding: '32px',
          background: 'var(--gradient-card)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-light)',
          position: 'relative',
          overflow: 'hidden'
        }} className="fade-in-up">
          <div className="profile-avatar-wrap" style={{ position: 'relative' }}>
            <div className="profile-avatar" style={{ 
              width: 100, height: 100, fontSize: 36, 
              overflow: 'hidden', background: user?.avatar ? 'none' : 'var(--gradient-primary)' 
            }}>
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : initial}
            </div>
            <label className="btn-icon" style={{ 
              position: 'absolute', bottom: -5, right: -5, 
              background: 'var(--accent-primary)', color: 'white', 
              borderRadius: '50%', cursor: 'pointer',
              boxShadow: 'var(--shadow-md)',
              width: 32, height: 32,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {uploadingAvatar ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <Camera size={16} />}
              <input type="file" hidden accept="image/*" onChange={handleAvatarChange} disabled={uploadingAvatar} />
            </label>
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 28, fontStyle: 'italic', marginBottom: 4 }}>{user?.name}</h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 8 }}>{user?.email}</p>
            {user?.bio ? (
              <p style={{ fontSize: 15, color: 'var(--text-secondary)', fontStyle: 'italic', maxWidth: 500 }}>
                "{user.bio}"
              </p>
            ) : (
              <p style={{ fontSize: 14, color: 'var(--text-placeholder)' }}>No bio yet. Tell us about yourself!</p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, borderBottom: '1px solid var(--border-light)', paddingBottom: 0 }}>
          {TABS.map(t => (
            <button
              key={t.key}
              className="btn btn-ghost btn-sm"
              style={{
                borderRadius: '8px 8px 0 0',
                borderBottom: activeTab === t.key ? '2px solid var(--accent-primary)' : '2px solid transparent',
                color: activeTab === t.key ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: activeTab === t.key ? 500 : 400,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onClick={() => setActiveTab(t.key)}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Profile tab */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} noValidate className="fade-in-up">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={profile.name}
                onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                placeholder="Your name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Bio (optional)</label>
              <input
                className="form-input"
                value={profile.bio}
                onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                placeholder="A little about yourself…"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Favourite Quote (optional)</label>
              <input
                className="form-input"
                value={profile.favoriteQuote}
                onChange={e => setProfile(p => ({ ...p, favoriteQuote: e.target.value }))}
                placeholder="A quote that inspires you…"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input className="form-input" value={user?.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Email cannot be changed</div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingProfile} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {savingProfile ? 'Saving…' : <><Sparkles size={18} /> Save Profile</>}
            </button>
          </form>
        )}

        {/* Security tab */}
        {activeTab === 'security' && (
          <form onSubmit={handleSavePw} noValidate className="fade-in-up">
            <div style={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 24,
              fontSize: 14, color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <Lock size={18} /> Choose a strong password with at least 6 characters.
            </div>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                className="form-input"
                type="password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                placeholder="Your current password"
              />
              {pwErrors.currentPassword && <div className="form-error">{pwErrors.currentPassword}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                className="form-input"
                type="password"
                value={pwForm.newPassword}
                onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                placeholder="New password (min. 6 characters)"
              />
              {pwErrors.newPassword && <div className="form-error">{pwErrors.newPassword}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                className="form-input"
                type="password"
                value={pwForm.confirm}
                onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))}
                placeholder="Repeat new password"
              />
              {pwErrors.confirm && <div className="form-error">{pwErrors.confirm}</div>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingPw} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {savingPw ? 'Updating…' : <><ShieldCheck size={18} /> Update Password</>}
            </button>
          </form>
        )}

        {/* Appearance tab */}
        {activeTab === 'appearance' && (
          <div className="fade-in-up">
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '20px 24px',
              background: 'var(--gradient-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-xl)',
              marginBottom: 16,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ color: 'var(--accent-primary)' }}>
                  {theme === 'dark' ? <Moon size={24} /> : <Sun size={24} />}
                </div>
                <div>
                  <div style={{ fontWeight: 500, marginBottom: 4 }}>
                    {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {theme === 'dark'
                      ? 'Easy on the eyes for late-night writing'
                      : 'Soft and bright for daytime journaling'}
                  </div>
                </div>
              </div>
              <button
                className={`toggle ${theme === 'dark' ? 'on' : ''}`}
                onClick={toggleTheme}
                aria-label="Toggle theme"
              />
            </div>

            <div style={{
              padding: '20px 24px',
              background: 'var(--gradient-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-xl)',
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{ color: 'var(--accent-primary)' }}>
                <Palette size={24} />
              </div>
              <div>
                <div style={{ fontWeight: 500, marginBottom: 4 }}>Petals Theme</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Petals uses a soft lavender aesthetic designed for a warm, personal diary experience.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Danger zone */}
        <div style={{ marginTop: 40 }}>
          <div className="divider" />
          <h3 style={{ fontSize: 16, color: '#e53e3e', marginBottom: 12 }}>Danger Zone</h3>
          <button className="btn btn-danger" onClick={() => { logout(); }} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LogOut size={18} /> Sign Out of All Devices
          </button>
        </div>
      </div>
    </div>
  );
}
