import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { getMood, formatDateTime } from '../utils/helpers.js';
import { 
  Heart, 
  Edit, 
  Trash2, 
  ChevronLeft, 
  Calendar, 
  Clock, 
  MoodIcons,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Snowflake,
  Moon
} from '../components/common/Icons.jsx';

export default function EntryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/entries/${id}`);
        setEntry(data);
      } catch {
        toast.error('Entry not found');
        navigate('/entries');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleToggleFav = async () => {
    try {
      const { data } = await api.put(`/entries/${id}`, { isFavorite: !entry.isFavorite });
      setEntry(data);
      toast.success(data.isFavorite ? 'Added to favorites ✨' : 'Removed from favorites');
    } catch {
      toast.error('Could not update');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/entries/${id}`);
      toast.success('Entry deleted');
      navigate('/entries');
    } catch {
      toast.error('Could not delete');
      setDeleting(false);
    }
  };

  if (loading) return <div className="loader-wrap" style={{ minHeight: '80vh' }}><div className="spinner" /></div>;
  if (!entry) return null;

  const mood = getMood(entry.mood);

  const WEATHER_ICONS = {
    Sunny: <Sun size={14} />,
    Cloudy: <Cloud size={14} />,
    Rainy: <CloudRain size={14} />,
    Stormy: <CloudLightning size={14} />,
    Snowy: <Snowflake size={14} />,
    Night: <Moon size={14} />,
  };

  const FONT_FAMILIES = {
    sans: 'var(--font-body)',
    modern: 'var(--font-modern)',
    serif: 'var(--font-display)',
    handwriting: 'var(--font-handwriting)',
  };

  const WALLPAPER_COLORS = {
    '': 'transparent',
    lavender: '#f3f3ff',
    pink: '#fff1f5',
    paper: '#f9f4e8',
  };

  return (
    <div className="fade-in">
      {/* Top bar */}
      <div className="page-header" style={{ marginBottom: 0 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/entries')}>
          <ChevronLeft size={16} /> Back
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleToggleFav}
            style={{ color: entry.isFavorite ? 'var(--accent-primary)' : 'inherit' }}
          >
            <Heart size={18} fill={entry.isFavorite ? 'currentColor' : 'none'} />
            {entry.isFavorite ? 'Favourited' : 'Favourite'}
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => navigate(`/entries/${id}/edit`)}
          >
            <Edit size={16} /> Edit
          </button>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => setShowConfirm(true)}
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      {/* Entry content */}
      <div className="page-container">
        <article className="entry-detail fade-in-up" style={{ maxWidth: '800px' }}>
          <div className="entry-detail-header">
            <div className="entry-detail-meta">
              <span className={`badge ${mood.className}`} style={{ padding: '6px 12px' }}>
                <span style={{ marginRight: '6px' }}>{MoodIcons[entry.mood]}</span> {mood.label}
              </span>
              {entry.weather && (
                <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {WEATHER_ICONS[entry.weather]} {entry.weather}
                </span>
              )}
            </div>

            <h1 className="entry-detail-title" style={{ 
              fontFamily: entry.font === 'handwriting' ? 'var(--font-handwriting)' : 'var(--font-display)',
              fontStyle: entry.font === 'handwriting' ? 'normal' : 'italic',
              marginTop: '16px'
            }}>
              {entry.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} /> {formatDateTime(entry.createdAt)}
              </span>
              {entry.updatedAt !== entry.createdAt && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  (edited)
                </span>
              )}
              <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} /> {entry.wordCount || 0} words
              </span>
            </div>

            {entry.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
                {entry.tags.map(tag => (
                  <span key={tag} className="entry-card-tag" style={{ background: 'var(--pink-accent-soft)', color: 'var(--accent-secondary)' }}>#{tag}</span>
                ))}
              </div>
            )}
          </div>

          <div className="divider" />

          {/* Body Content */}
          <div 
            className={`entry-detail-body card ${entry.wallpaper ? 'has-wallpaper' : ''}`} 
            style={{ 
              padding: '40px',
              minHeight: '400px',
              fontFamily: FONT_FAMILIES[entry.font || 'sans'],
              background: WALLPAPER_COLORS[entry.wallpaper || ''],
              fontSize: entry.font === 'handwriting' ? '20px' : '17px',
              lineHeight: 1.8,
              border: entry.wallpaper ? 'none' : '1px solid var(--border-light)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {/* Attached Images */}
            {entry.images?.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {entry.images.map((img, i) => (
                  <img 
                    key={i} 
                    src={img} 
                    alt={`Attached ${i}`} 
                    style={{ width: '100%', borderRadius: '12px', cursor: 'zoom-in', boxShadow: 'var(--shadow-sm)' }}
                    onClick={() => window.open(img, '_blank')}
                  />
                ))}
              </div>
            )}

            <div 
              className="ql-editor" 
              style={{ padding: 0, height: 'auto' }}
              dangerouslySetInnerHTML={{ __html: entry.content }} 
            />
          </div>
        </article>
      </div>

      {/* Delete confirm modal */}
      {showConfirm && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 15, 26, 0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 200, padding: 20, backdropFilter: 'blur(8px)',
          }}
          onClick={() => setShowConfirm(false)}
        >
          <div
            style={{
              background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)',
              padding: '36px', maxWidth: 400, width: '100%',
              textAlign: 'center', boxShadow: 'var(--shadow-xl)',
              border: '1px solid var(--border-light)',
            }}
            onClick={e => e.stopPropagation()}
            className="fade-in-up"
          >
            <div style={{ marginBottom: 16, color: '#e53e3e' }}>
              <Trash2 size={48} style={{ margin: 'auto' }} />
            </div>
            <h3 style={{ fontSize: 22, marginBottom: 8 }}>Delete this entry?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
              "<em>{entry.title}</em>" will be permanently deleted.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button
                className="btn btn-ghost"
                onClick={() => setShowConfirm(false)}
              >
                Keep it
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Yes, delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
