import { useState, useEffect, useCallback } from 'react';
import EntryCard from '../components/common/EntryCard.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { MOODS } from '../utils/helpers.js';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Search, 
  Book, 
  PenTool, 
  ChevronLeft, 
  ChevronRight,
  BookOpen
} from '../components/common/Icons.jsx';

export default function EntriesPage() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const FILTERS = [
    { key: '', label: 'All' },
    { key: 'favorite', label: 'Favourites', icon: <Heart size={14} /> },
    ...MOODS.map(m => ({ key: m.key, label: m.label })),
  ];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (search) params.set('search', search);
      if (filter === 'favorite') params.set('favorite', 'true');
      else if (filter) params.set('mood', filter);

      const { data } = await api.get(`/entries?${params}`);
      setEntries(data.entries);
      setTotal(data.total);
      setPages(data.pages);
    } catch {
      toast.error('Failed to load entries');
    } finally {
      setLoading(false);
    }
  }, [search, filter, page]);

  useEffect(() => {
    const t = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const handleToggleFav = async (id, val) => {
    try {
      await api.put(`/entries/${id}`, { isFavorite: val });
      setEntries(e => e.map(x => x._id === id ? { ...x, isFavorite: val } : x));
    } catch {
      toast.error('Could not update');
    }
  };

  const handleFilterChange = (key) => {
    setFilter(key);
    setPage(1);
  };

  const handleSearchChange = (v) => {
    setSearch(v);
    setPage(1);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Entries</h1>
          <p className="page-subtitle">{total} {total === 1 ? 'memory' : 'memories'} captured</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/new')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PenTool size={18} /> New Entry
        </button>
      </div>

      {/* Search */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <span className="search-icon"><Search size={18} /></span>
          <input
            className="form-input"
            placeholder="Search by title, content or tag…"
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Mood filters */}
      <div style={{ padding: '12px 40px 0' }}>
        <div className="filter-pills" style={{ flexWrap: 'wrap', paddingBottom: 4 }}>
          {FILTERS.map(f => (
            <button
              key={f.key}
              className={`filter-pill ${filter === f.key ? 'active' : ''}`}
              onClick={() => handleFilterChange(f.key)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              {f.icon} {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Entries */}
      {loading ? (
        <div className="loader-wrap"><div className="spinner" /></div>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{search ? <Search size={48} /> : <BookOpen size={48} />}</div>
          <h3>{search ? 'No results found' : 'No entries yet'}</h3>
          <p>
            {search
              ? `Nothing matches "${search}". Try a different keyword.`
              : 'Start writing your first diary entry today!'}
          </p>
          {!search && (
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/new')}>
              Write First Entry
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="entries-grid">
            {entries.map((entry, i) => (
              <EntryCard
                key={entry._id}
                entry={entry}
                onToggleFav={handleToggleFav}
                style={{ animationDelay: `${i * 0.04}s` }}
              />
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '0 40px 40px' }}>
              <button
                className="btn btn-ghost btn-sm"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span style={{ padding: '7px 14px', fontSize: 13, color: 'var(--text-muted)' }}>
                {page} / {pages}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={page === pages}
                onClick={() => setPage(p => p + 1)}
                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
