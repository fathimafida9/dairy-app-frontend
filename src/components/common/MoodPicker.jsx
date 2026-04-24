import { MOODS } from '../../utils/helpers.js';
import { MoodIcons } from './Icons.jsx';

export default function MoodPicker({ value, onChange }) {
  return (
    <div className="mood-picker">
      {MOODS.map((mood) => (
        <button
          key={mood.key}
          type="button"
          className={`mood-option ${value === mood.key ? 'selected' : ''}`}
          onClick={() => onChange(mood.key)}
          title={mood.label}
        >
          <div className="icon">{MoodIcons[mood.key]}</div>
          <span>{mood.label}</span>
        </button>
      ))}
    </div>
  );
}
