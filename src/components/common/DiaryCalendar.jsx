import { useState, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval,
  parseISO
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MoodIcons } from './Icons.jsx';
import api from '../../utils/api.js';

export default function DiaryCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEntries = async () => {
      setLoading(true);
      try {
        // Fetching all entries for the current user. 
        // In a real app, we might want to fetch only for the current month.
        const res = await api.get('/entries?limit=1000'); 
        setEntries(res.data.entries);
      } catch (err) {
        console.error('Failed to fetch entries for calendar', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEntries();
  }, []);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const renderHeader = () => (
    <div className="calendar-header">
      <div className="calendar-title">
        <CalendarIcon size={22} className="text-accent-primary" />
        <span>{format(currentMonth, 'MMMM yyyy')}</span>
      </div>
      <div className="calendar-nav">
        <button className="btn btn-icon btn-ghost btn-sm" onClick={prevMonth}>
          <ChevronLeft size={18} />
        </button>
        <button className="btn btn-icon btn-ghost btn-sm" onClick={nextMonth}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="calendar-grid">
        {days.map(d => (
          <div key={d} className="calendar-day-label">{d}</div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = 'd';
    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, dateFormat);
        const cloneDay = day;
        const dayEntries = entries.filter(e => isSameDay(parseISO(e.createdAt), cloneDay));
        const hasEntries = dayEntries.length > 0;

        days.push(
          <div
            key={day.toString()}
            className={`calendar-day ${
              !isSameMonth(day, monthStart) ? 'dimmed' : ''
            } ${isSameDay(day, new Date()) ? 'today' : ''} ${
              hasEntries ? 'has-entries' : ''
            }`}
          >
            <span className="calendar-day-num">{formattedDate}</span>
            
            {hasEntries && (
              <>
                <div className="emoji-stack">
                  {dayEntries.slice(0, 3).map((e, idx) => (
                    <span key={e._id} className="stacked-emoji" style={{ zIndex: 3 - idx }}>
                      {MoodIcons[e.mood]}
                    </span>
                  ))}
                </div>
                {dayEntries.length > 1 && (
                  <span className="entry-count-badge">{dayEntries.length}</span>
                )}
              </>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="calendar-grid" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="calendar-body">{rows}</div>;
  };

  return (
    <div className="calendar-card fade-in-up stagger-2" style={{ maxWidth: '600px', margin: '24px auto' }}>
      {renderHeader()}
      <div style={{ padding: '8px' }}>
        {renderDays()}
        {renderCells()}
      </div>
      {loading && (
        <div style={{ padding: '8px', textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
          Updating...
        </div>
      )}
    </div>
  );
}
