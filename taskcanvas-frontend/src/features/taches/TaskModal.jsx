import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import { Play } from 'lucide-react';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import { demarrerSession } from '../../api/pomodoroApi';
import toast from 'react-hot-toast';

const COULEURS = ['#fef2bd', '#bfdbfe', '#bbf7d0', '#fecaca', '#e9d5ff', '#ffffff'];

export default function TaskModal({ isOpen, onClose, onSave, tacheExistante }) {
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [couleur, setCouleur] = useState(COULEURS[0]);
  const [statut, setStatut] = useState('A_FAIRE');
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [demarrageEnCours, setDemarrageEnCours] = useState(false);

  const demarrerPomodoro = usePomodoroStore((state) => state.demarrer);

  useEffect(() => {
    if (tacheExistante) {
      setTitre(tacheExistante.titre || '');
      setDescription(tacheExistante.description || '');
      setCouleur(tacheExistante.couleur || COULEURS[0]);
      setStatut(tacheExistante.statut || 'A_FAIRE');
    } else {
      setTitre('');
      setDescription('');
      setCouleur(COULEURS[0]);
      setStatut('A_FAIRE');
    }
  }, [tacheExistante, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim()) return;
    setEnregistrementEnCours(true);
    try {
      await onSave({ titre, description, couleur, statut });
      onClose();
    } finally {
      setEnregistrementEnCours(false);
    }
  };

  const handleDemarrerPomodoro = async () => {
    setDemarrageEnCours(true);
    try {
      const session = await demarrerSession(tacheExistante.id);
      demarrerPomodoro({
        id: session.id,
        tacheId: tacheExistante.id,
        tacheTitre: tacheExistante.titre,
        dureeTravail: session.dureeTravail,
        dureePause: session.dureePause,
      });
      toast.success('Session Pomodoro démarrée');
      onClose();
    } catch {
      toast.error('Erreur lors du démarrage de la session');
    } finally {
      setDemarrageEnCours(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={tacheExistante ? 'Modifier la tâche' : 'Nouvelle tâche'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Titre" placeholder="Ex : Rédiger le rapport" value={titre} onChange={(e) => setTitre(e.target.value)} autoFocus />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 transition-all resize-none"
            rows={3}
            placeholder="Détails (optionnel)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Couleur</label>
          <div className="flex gap-2">
            {COULEURS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCouleur(c)}
                className={`w-7 h-7 rounded-full border-2 transition-all ${couleur === c ? 'border-primary-500 scale-110' : 'border-gray-200'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Statut</label>
          <select
            value={statut}
            onChange={(e) => setStatut(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all"
          >
            <option value="A_FAIRE">À faire</option>
            <option value="EN_COURS">En cours</option>
            <option value="TERMINE">Terminé</option>
          </select>
        </div>

        {tacheExistante && (
          <button
            type="button"
            onClick={handleDemarrerPomodoro}
            disabled={demarrageEnCours}
            className="w-full flex items-center justify-center gap-1.5 bg-white border border-primary-300 hover:bg-primary-50 disabled:opacity-50 text-primary-700 font-semibold py-2.5 rounded-xl transition-colors"
          >
            <Play className="w-4 h-4" />
            {demarrageEnCours ? 'Démarrage...' : 'Démarrer une session Pomodoro'}
          </button>
        )}

        <button
          type="submit"
          disabled={enregistrementEnCours || !titre.trim()}
          className="w-full bg-primary-400 hover:bg-primary-500 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors"
        >
          {enregistrementEnCours ? 'Enregistrement...' : tacheExistante ? 'Enregistrer' : 'Créer la tâche'}
        </button>
      </form>
    </Modal>
  );
}