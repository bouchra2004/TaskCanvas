import { create } from 'zustand';
import toast from 'react-hot-toast';
import { arreterSession } from '../api/pomodoroApi';

// Génère un petit bip via l'API Web Audio native du navigateur — pas besoin de fichier son externe
function jouerSon(frequence = 880, duree = 0.15) {
  try {
    const contexte = new (window.AudioContext || window.webkitAudioContext)();
    const oscillateur = contexte.createOscillator();
    const gain = contexte.createGain();

    oscillateur.connect(gain);
    gain.connect(contexte.destination);

    oscillateur.frequency.value = frequence;
    oscillateur.type = 'sine';
    gain.gain.setValueAtTime(0.15, contexte.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, contexte.currentTime + duree);

    oscillateur.start();
    oscillateur.stop(contexte.currentTime + duree);
  } catch (e) {
    // navigateur sans support Web Audio — on ignore silencieusement
  }
}

function jouerDoubleSon() {
  jouerSon(880, 0.15);
  setTimeout(() => jouerSon(1046, 0.2), 180);
}

export const usePomodoroStore = create((set, get) => ({
  sessionActive: null,       // { id, tacheId, tacheTitre, dureeTravail, dureePause }
  phase: 'travail',          // 'travail' | 'pause'
  tempsRestant: 0,
  enPause: false,
  intervalId: null,

  demarrer: (session) => {
    const { intervalId } = get();
    if (intervalId) clearInterval(intervalId);

    set({
      sessionActive: session,
      phase: 'travail',
      tempsRestant: session.dureeTravail * 60,
      enPause: false,
    });

    const nouvelIntervalId = setInterval(() => {
      const { enPause: pauseActuelle } = get();
      if (pauseActuelle) return;

      set((state) => {
        if (state.tempsRestant > 1) {
          return { tempsRestant: state.tempsRestant - 1 };
        }

        // Temps écoulé — que faire dépend de la phase actuelle
        if (state.phase === 'travail') {
          jouerDoubleSon();
          toast.success('Session terminée ! Place à la pause 🎉');

          // Marque la session comme terminée côté backend, pour qu'elle compte dans les statistiques
          if (state.sessionActive?.id) {
            arreterSession(state.sessionActive.id).catch(() => {
              toast.error('Erreur lors de la clôture de la session');
            });
          }

          return {
            phase: 'pause',
            tempsRestant: state.sessionActive.dureePause * 60,
          };
        } else {
          // Fin de la pause → fin complète du cycle
          jouerDoubleSon();
          toast.success('Pause terminée, prêt à repartir ? 💪');
          clearInterval(get().intervalId);
          return { sessionActive: null, tempsRestant: 0, intervalId: null };
        }
      });
    }, 1000);

    set({ intervalId: nouvelIntervalId });
  },

  arreter: () => {
    const { intervalId, sessionActive, phase } = get();
    if (intervalId) clearInterval(intervalId);

    // Si on arrête manuellement pendant la phase travail, on clôture quand même la session côté backend
    if (sessionActive?.id && phase === 'travail') {
      arreterSession(sessionActive.id).catch(() => {});
    }

    set({ sessionActive: null, phase: 'travail', tempsRestant: 0, intervalId: null, enPause: false });
  },

  togglePause: () => set((state) => ({ enPause: !state.enPause })),
}));