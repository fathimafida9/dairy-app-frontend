export const MOODS = [
  { key: 'happy',    label: 'Happy',    className: 'mood-happy'    },
  { key: 'excited',  label: 'Excited',  className: 'mood-excited'  },
  { key: 'loved',    label: 'Loved',    className: 'mood-loved'    },
  { key: 'grateful', label: 'Grateful', className: 'mood-grateful' },
  { key: 'calm',     label: 'Calm',     className: 'mood-calm'     },
  { key: 'inspired', label: 'Inspired', className: 'mood-inspired' },
  { key: 'anxious',  label: 'Anxious',  className: 'mood-anxious'  },
  { key: 'tired',    label: 'Tired',    className: 'mood-tired'    },
  { key: 'sad',      label: 'Sad',      className: 'mood-sad'      },
  { key: 'angry',    label: 'Angry',    className: 'mood-angry'    },
];

export const getMood = (key) => MOODS.find(m => m.key === key) || MOODS[4];

export const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export const formatRelative = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(dateStr);
};

export const formatDateTime = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }) + ' · ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};
