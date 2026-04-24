import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import toast from 'react-hot-toast';
import { 
  LayoutDashboard, 
  BookOpen, 
  PenTool, 
  UserCircle, 
  Moon, 
  Sun, 
  LogOut, 
  Book,
  Sparkles
} from '../common/Icons.jsx';

const NAV = [
  { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/entries',   icon: <BookOpen size={18} />, label: 'All Entries' },
  { to: '/new',       icon: <PenTool size={18} />,  label: 'New Entry' },
  { to: '/profile',   icon: <UserCircle size={18} />, label: 'Profile & Settings' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      document.body.classList.add('drawer-open');
    } else {
      document.body.classList.remove('drawer-open');
    }
    return () => document.body.classList.remove('drawer-open');
  }, [open]);

  const handleLogout = () => {
    logout();
    toast.success('See you soon! ✨');
    navigate('/login');
  };

  const initial = user?.name?.[0]?.toUpperCase() || 'U';

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <Book size={24} style={{ marginRight: '8px' }} /> Petals
        </div>

        {/* User info */}
        <div className="sidebar-user">
          <div className="sidebar-avatar" style={{ overflow: 'hidden', background: user?.avatar ? 'none' : 'var(--gradient-primary)' }}>
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : initial}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-streak"><Sparkles size={12} /> Writing daily</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menu</div>
          {NAV.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="icon">{icon}</span>
              {label}
            </NavLink>
          ))}

          <div className="sidebar-section-label" style={{ marginTop: 16 }}>Preferences</div>

          {/* Theme toggle */}
          <div className="sidebar-link" style={{ justifyContent: 'space-between', cursor: 'default' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="icon">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}</span>
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </div>
            <button
              className={`toggle ${theme === 'dark' ? 'on' : ''}`}
              onClick={toggleTheme}
              aria-label="Toggle theme"
            />
          </div>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <button
            className="btn btn-ghost"
            style={{ width: '100%', justifyContent: 'flex-start', gap: 12 }}
            onClick={handleLogout}
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
