import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import EntryCard from '../components/common/EntryCard.jsx';
import DiaryCalendar from '../components/common/DiaryCalendar.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { formatDate, getMood } from '../utils/helpers.js';
import { 
  Book, 
  PenTool, 
  BookOpen, 
  Flame, 
  Type, 
  Heart, 
  ChevronRight,
  MoodIcons,
  Sparkles
} from '../components/common/Icons.jsx';

const QUOTES = [
  "Today is a page in the story of your life.",
  "Every day is worth remembering.",
  "Write it down. Let the page hold your heart.",
  "Your thoughts matter. Capture them.",
  "A diary is a mirror reflecting your soul.",
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const quote = QUOTES[new Date().getDay() % QUOTES.length];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, entriesRes] = await Promise.all([
          api.get('/entries/stats'),
          api.get('/entries?limit=6'),
        ]);
        setStats(statsRes.data);
        setRecent(entriesRes.data.entries);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggleFav = async (id, val) => {
    try {
      await api.put(`/entries/${id}`, { isFavorite: val });
      setRecent(r => r.map(e => e._id === id ? { ...e, isFavorite: val } : e));
    } catch {
      toast.error('Could not update');
    }
  };

  const topMood = stats?.moodStats?.[0];
  const topMoodData = topMood ? getMood(topMood._id) : null;

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <div style={{
        background: 'var(--gradient-hero)',
        borderBottom: '1px solid var(--border-light)',
        padding: '60px 40px 48px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="fade-in-up">
          <p style={{ fontSize: 14, color: 'var(--accent-primary)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="display-title" style={{ marginBottom: 16 }}>
            {greeting}, {user?.name?.split(' ')[0]} <Sparkles size={32} style={{ display: 'inline', verticalAlign: 'middle', color: 'var(--accent-primary)', marginLeft: 8 }} />
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, fontStyle: 'italic', maxWidth: 600, lineHeight: 1.6, opacity: 0.9 }}>
            "{quote}"
          </p>
        </div>

        <div style={{ marginTop: 32, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => navigate('/new')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            <PenTool size={20} /> Write Today's Entry
          </button>
          <button
            className="btn btn-ghost btn-lg"
            onClick={() => navigate('/entries')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            <BookOpen size={20} /> Explore All Memories
          </button>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="loader-wrap"><div className="spinner" /></div>
      ) : (
        <>
          <div className="stats-grid">
            {[
              { icon: <Book size={24} />, value: stats?.total ?? 0,        label: 'Total Entries',   delay: 'stagger-1' },
              { icon: <Flame size={24} />, value: `${stats?.streak ?? 0}d`, label: 'Writing Streak',  delay: 'stagger-2' },
              { icon: <Type size={24} />, value: stats?.totalWords ?? 0,   label: 'Words Written',   delay: 'stagger-3' },
              { icon: <Heart size={24} />, value: stats?.favorites ?? 0,    label: 'Favourites',      delay: 'stagger-4' },
            ].map(({ icon, value, label, delay }) => (
              <div key={label} className={`stat-card fade-in-up ${delay}`}>
                <div className="stat-card-icon">{icon}</div>
                <div className="stat-card-value">{value}</div>
                <div className="stat-card-label">{label}</div>
              </div>
            ))}
          </div>

          {/* Calendar Section */}
          <div style={{ padding: '0 40px' }}>
            <h2 style={{ fontSize: 24, fontStyle: 'italic', marginBottom: 16 }}>Your Journey</h2>
            <DiaryCalendar />
          </div>

          {/* Top mood banner */}
          {topMoodData && (
            <div style={{ padding: '24px 40px 8px' }}>
              <div style={{
                background: 'var(--gradient-card)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-xl)',
                padding: '24px 32px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                flexWrap: 'wrap',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <span style={{ fontSize: 48 }}>{MoodIcons[topMood._id]}</span>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Most Frequent Mood</div>
                  <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontStyle: 'italic', marginTop: 4 }}>
                    Feeling <span style={{ color: 'var(--accent-primary)' }}>{topMoodData.label}</span> ({topMood.count} {topMood.count === 1 ? 'day' : 'days'})
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent entries */}
          <div style={{ padding: '32px 40px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: 24, fontStyle: 'italic' }}>Recent Entries</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/entries')} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              View all stories <ChevronRight size={18} />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><BookOpen size={48} /></div>
              <h3>Your diary is waiting...</h3>
              <p>Start your diary journey today. Write about anything — your day, your feelings, your dreams.</p>
              <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => navigate('/new')}>
                Write Your First Entry
              </button>
            </div>
          ) : (
            <div className="entries-grid">
              {recent.map((entry, i) => (
                <EntryCard
                  key={entry._id}
                  entry={entry}
                  onToggleFav={handleToggleFav}
                  style={{ animationDelay: `${i * 0.05}s` }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
