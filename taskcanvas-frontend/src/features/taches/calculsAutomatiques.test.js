import { calculerJourSemaine, calculerDeadlineDaysLeft, calculerEstimatedPomodoros, construireText } from './calculsAutomatiques';

describe('calculsAutomatiques', () => {
  test('calculerJourSemaine doit retourner un jour valide', () => {
    const jour = calculerJourSemaine(new Date(2026, 8, 12)); // Samedi
    expect(jour).toBe('Samedi');
  });

  test('calculerDeadlineDaysLeft doit calculer la différence de jours', () => {
    const today = new Date();
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + 5);

    const dateStr = futureDate.toISOString().split('T')[0];
    const daysLeft = calculerDeadlineDaysLeft(dateStr);
    expect(daysLeft).toBe(5);
  });

  test('calculerEstimatedPomodoros doit arrondir la durée par pomodoro de 25min', () => {
    expect(calculerEstimatedPomodoros(50, 25)).toBe(2);
    expect(calculerEstimatedPomodoros(60, 25)).toBe(2);
    expect(calculerEstimatedPomodoros(15, 25)).toBe(1);
  });

  test('construireText doit combiner le titre et la description', () => {
    expect(construireText('Titre', 'Description')).toBe('Titre Description');
    expect(construireText('Titre', '')).toBe('Titre');
  });
});
