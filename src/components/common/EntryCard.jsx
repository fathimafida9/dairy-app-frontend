import { useNavigate } from 'react-router-dom';
import { getMood, formatRelative } from '../../utils/helpers.js';
import { Heart, MoodIcons } from './Icons.jsx';

export default function EntryCard({ entry, onToggleFav, style }) {
  const navigate = useNavigate();
  const mood = getMood(entry.mood);

  const handleFav = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onToggleFav(entry._id, !entry.isFavorite);
  };

  return (
    <div
      className="entry-card fade-in-up"
      style={style}
      onClick={() => navigate(`/entries/${entry._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/entries/${entry._id}`)}
    >
      <div className="entry-card-top">
        <div>
          <div className="entry-card-date">{formatRelative(entry.createdAt)}</div>
        </div>
        <button className="fav-btn" onClick={handleFav} aria-label="Toggle favorite">
          <Heart 
            size={18} 
            fill={entry.isFavorite ? 'var(--accent-primary)' : 'none'} 
            color={entry.isFavorite ? 'var(--accent-primary)' : 'var(--text-muted)'} 
          />
        </button>
      </div>

      <div className="entry-card-title">{entry.title}</div>

      <div className="entry-card-preview">{entry.content?.replace(/<[^>]*>?/gm, '')}</div>

      <div className="entry-card-footer">
        <div className="entry-card-tags">
          <span className={`badge ${mood.className}`}>
            <span className="mr-1">{MoodIcons[entry.mood]}</span> {mood.label}
          </span>
          {entry.tags?.slice(0, 4).map(tag => (
            <span key={tag} className="entry-card-tag">#{tag}</span>
          ))}
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {entry.wordCount || 0} words
        </span>
      </div>
    </div>
  );
}
