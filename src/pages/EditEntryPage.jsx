import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import MoodPicker from '../components/common/MoodPicker.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { 
  ImageIcon, 
  Type, 
  Wallpaper, 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudLightning, 
  Snowflake, 
  Moon, 
  X,
  Plus
} from '../components/common/Icons.jsx';

export default function EditEntryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/entries/${id}`);
        setForm({
          title: data.title,
          content: data.content,
          mood: data.mood,
          tags: data.tags?.join(', ') || '',
          weather: data.weather || '',
          font: data.font || 'sans',
          wallpaper: data.wallpaper || '',
        });
        setExistingImages(data.images || []);
      } catch {
        toast.error('Entry not found');
        navigate('/entries');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const quillModules = {
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['clean']
    ],
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.content.trim() || form.content === '<p><br></p>') e.content = 'Content is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + selectedImages.length + existingImages.length > 5) {
      return toast.error('You can only have up to 5 images per entry');
    }

    setSelectedImages(prev => [...prev, ...files]);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviewImages(prev => [...prev, ...newPreviews]);
  };

  const removeNewImage = (index) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setPreviewImages(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeExistingImage = (index) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('content', form.content);
    formData.append('mood', form.mood);
    formData.append('weather', form.weather);
    formData.append('font', form.font);
    formData.append('wallpaper', form.wallpaper);
    formData.append('existingImages', JSON.stringify(existingImages));
    
    const tagsArr = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    formData.append('tags', JSON.stringify(tagsArr));

    selectedImages.forEach(image => {
      formData.append('images', image);
    });

    try {
      await api.put(`/entries/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Entry updated! ✨');
      navigate(`/entries/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const WEATHER_OPTIONS = [
    { key: 'Sunny', icon: <Sun size={14} />, label: 'Sunny' },
    { key: 'Cloudy', icon: <Cloud size={14} />, label: 'Cloudy' },
    { key: 'Rainy', icon: <CloudRain size={14} />, label: 'Rainy' },
    { key: 'Stormy', icon: <CloudLightning size={14} />, label: 'Stormy' },
    { key: 'Snowy', icon: <Snowflake size={14} />, label: 'Snowy' },
    { key: 'Night', icon: <Moon size={14} />, label: 'Night' },
  ];

  const FONT_OPTIONS = [
    { key: 'sans', label: 'Inter', family: 'var(--font-body)' },
    { key: 'modern', label: 'Outfit', family: 'var(--font-modern)' },
    { key: 'serif', label: 'Elegant Serif', family: 'var(--font-display)' },
    { key: 'handwriting', label: 'Personal Script', family: 'var(--font-handwriting)' },
    { key: 'casual', label: 'Casual Script', family: 'var(--font-casual)' },
  ];

  const WALLPAPER_OPTIONS = [
    { key: '', label: 'None', color: 'var(--bg-card)' },
    { key: 'lavender', label: 'Lavender Mist', color: '#f3f3ff' },
    { key: 'pink', label: 'Rose Petal', color: '#fff1f5' },
    { key: 'paper', label: 'Old Paper', color: '#f9f4e8' },
  ];

  if (loading || !form) {
    return <div className="loader-wrap" style={{ minHeight: '80vh' }}><div className="spinner" /></div>;
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Entry</h1>
          <p className="page-subtitle">Refining your memories</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
           <button className="btn btn-ghost" onClick={() => navigate(`/entries/${id}`)}>Cancel</button>
        </div>
      </div>

      <div className="page-container">
        <form onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Entry Title</label>
            <input
              className={`form-input ${form.wallpaper ? 'has-wallpaper' : ''}`}
              style={{ 
                fontSize: 24, 
                fontFamily: form.font === 'handwriting' ? 'var(--font-handwriting)' : 
                            form.font === 'casual' ? 'var(--font-casual)' : 'var(--font-display)',
                fontStyle: (form.font === 'handwriting' || form.font === 'casual') ? 'normal' : 'italic',
                background: form.wallpaper ? WALLPAPER_OPTIONS.find(w => w.key === form.wallpaper).color : 'inherit'
              }}
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '20px' }}>
            <div>
              <label className="form-label">How were you feeling?</label>
              <MoodPicker value={form.mood} onChange={mood => setForm(f => ({ ...f, mood }))} />
            </div>

            <div>
              <label className="form-label">Weather</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {WEATHER_OPTIONS.map(w => (
                  <button
                    key={w.key}
                    type="button"
                    className={`filter-pill ${form.weather === w.key ? 'active' : ''}`}
                    onClick={() => setForm(f => ({ ...f, weather: f.weather === w.key ? '' : w.key }))}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    {w.icon} {w.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Style Customization */}
          <div className="card" style={{ padding: '20px', marginBottom: '24px', borderStyle: 'dashed' }}>
            <label className="form-label" style={{ marginBottom: '12px' }}>Update Styling</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
              <div>
                <span className="form-label" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Type size={14} /> Font Style
                </span>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  {FONT_OPTIONS.map(f => (
                    <button
                      key={f.key}
                      type="button"
                      className={`filter-pill ${form.font === f.key ? 'active' : ''}`}
                      onClick={() => setForm(prev => ({ ...prev, font: f.key }))}
                      style={{ fontFamily: f.family }}
                    >
                      Abc
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="form-label" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Wallpaper size={14} /> Background
                </span>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  {WALLPAPER_OPTIONS.map(w => (
                    <button
                      key={w.key}
                      type="button"
                      className={`filter-pill ${form.wallpaper === w.key ? 'active' : ''}`}
                      onClick={() => setForm(prev => ({ ...prev, wallpaper: w.key }))}
                      style={{ 
                        width: '32px', 
                        height: '32px', 
                        padding: 0, 
                        background: w.color,
                        border: form.wallpaper === w.key ? '2px solid var(--accent-primary)' : '1px solid var(--border-medium)'
                      }}
                      title={w.label}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="form-label" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ImageIcon size={14} /> Images
                </span>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm" 
                  style={{ marginTop: '8px' }}
                  onClick={() => fileInputRef.current.click()}
                >
                  <Plus size={16} /> Add More
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  multiple 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                  onChange={handleImageChange}
                />
              </div>
            </div>

            {/* Combined Image Previews */}
            {(existingImages.length > 0 || previewImages.length > 0) && (
              <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
                {existingImages.map((src, idx) => (
                  <div key={`old-${idx}`} style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <img src={src} alt="existing" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', opacity: 0.8 }} />
                    <button type="button" onClick={() => removeExistingImage(idx)} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={12} /></button>
                  </div>
                ))}
                {previewImages.map((src, idx) => (
                  <div key={`new-${idx}`} style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <img src={src} alt="new preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                    <button type="button" onClick={() => removeNewImage(idx)} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={12} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`form-group quill-container ${form.wallpaper ? 'has-wallpaper' : ''}`}>
            <label className="form-label">Your thoughts</label>
            <div style={{ 
              fontFamily: FONT_OPTIONS.find(f => f.key === form.font).family,
              background: WALLPAPER_OPTIONS.find(w => w.key === form.wallpaper).color,
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              <ReactQuill 
                theme="snow"
                value={form.content}
                onChange={content => setForm(f => ({ ...f, content }))}
                modules={quillModules}
              />
            </div>
            {errors.content && <div className="form-error">{errors.content}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <input
              className="form-input"
              value={form.tags}
              onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: '32px' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Updating…' : '✨ Save Changes'}
            </button>
            <button type="button" className="btn btn-ghost btn-lg" onClick={() => navigate(`/entries/${id}`)}>
              Discard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
