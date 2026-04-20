export const generateId = () => {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).substring(2, 15);
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    default: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const getColorFromDifficulty = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return 'var(--accent-green)';
    case 'medium': return 'var(--accent-yellow)';
    case 'hard': return 'var(--accent-red)';
    default: return 'var(--text-muted)';
  }
};
