export function calculerJourSemaine(date = new Date()) {
  const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  return jours[date.getDay()];
}

export function calculerDeadlineDaysLeft(deadline) {
  if (!deadline) return 7;
  const target = new Date(deadline);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function calculerEstimatedPomodoros(estimatedDurationMinutes, pomodoroDurationMinutes = 25) {
  const duration = parseInt(estimatedDurationMinutes, 10) || 30;
  const pomo = parseInt(pomodoroDurationMinutes, 10) || 25;
  return Math.max(1, Math.round(duration / pomo));
}

export function construireText(titre, description) {
  const t = (titre || '').trim();
  const d = (description || '').trim();
  return d ? `${t} ${d}` : t;
}
