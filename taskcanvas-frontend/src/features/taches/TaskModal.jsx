import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import { Play, Trash2, Plus, CheckSquare, Sparkles } from 'lucide-react';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import { demarrerSession } from '../../api/pomodoroApi';
import { getSousTaches, creerSousTache, mettreAJourSousTache, supprimerSousTache } from '../../api/sousTacheApi';
import { calculerJourSemaine, calculerDeadlineDaysLeft, calculerEstimatedPomodoros, construireText } from './calculsAutomatiques';
import toast from 'react-hot-toast';

const COULEURS = ['#fef2bd', '#bfdbfe', '#bbf7d0', '#fecaca', '#e9d5ff', '#ffffff'];

const TASK_TYPES = [
  'Développement', 'Rédaction', 'Réunion', 'Email', 'Recherche',
  'Conception', 'Test', 'Formation', 'Planification', 'Révision',
  'Design', 'Analyse'
];

const PRIORITIES = ['Basse', 'Moyenne', 'Haute', 'Urgente'];
const COMPLEXITIES = ['Très simple', 'Simple', 'Moyenne', 'Complexe', 'Très complexe'];
const CONTEXTS = ['Bureau', 'Télétravail', 'Déplacement', 'Réunion client', 'Weekend'];

const DUREES_SUGGEREES = {
  'Rédaction': 45,
  'Développement': 60,
  'Réunion': 30,
  'Email': 15,
  'Recherche': 45,
  'Conception': 60,
  'Test': 30,
  'Formation': 60,
  'Planification': 30,
  'Révision': 30,
  'Design': 45,
  'Analyse': 45,
};

export default function TaskModal({ isOpen, onClose, onSave, tacheExistante }) {
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [couleur, setCouleur] = useState(COULEURS[0]);
  const [statut, setStatut] = useState('A_FAIRE');
  const [taskType, setTaskType] = useState('Développement');
  const [priority, setPriority] = useState('Moyenne');
  const [complexity, setComplexity] = useState('Moyenne');
  const [context, setContext] = useState('Bureau');
  const [deadline, setDeadline] = useState('');
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(60);

  const [sousTaches, setSousTaches] = useState([]);
  const [nouvelleSousTacheTitre, setNouvelleSousTacheTitre] = useState('');
  const [ajoutSousTacheEnCours, setAjoutSousTacheEnCours] = useState(false);

  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [demarrageEnCours, setDemarrageEnCours] = useState(false);

  const demarrerPomodoro = usePomodoroStore((state) => state.demarrer);

  useEffect(() => {
    if (tacheExistante) {
      setTitre(tacheExistante.titre || '');
      setDescription(tacheExistante.description || '');
      setCouleur(tacheExistante.couleur || COULEURS[0]);
      setStatut(tacheExistante.statut || 'A_FAIRE');
      setTaskType(tacheExistante.taskType || 'Développement');
      setPriority(tacheExistante.priority || 'Moyenne');
      setComplexity(tacheExistante.complexity || 'Moyenne');
      setContext(tacheExistante.context || 'Bureau');
      setDeadline(tacheExistante.deadline || '');
      setEstimatedDurationMinutes(tacheExistante.estimatedDurationMinutes || DUREES_SUGGEREES[tacheExistante.taskType] || 60);

      // Charger les sous-tâches si en mode édition
      getSousTaches(tacheExistante.id)
        .then(setSousTaches)
        .catch(() => setSousTaches([]));
    } else {
      setTitre('');
      setDescription('');
      setCouleur(COULEURS[0]);
      setStatut('A_FAIRE');
      setTaskType('Développement');
      setPriority('Moyenne');
      setComplexity('Moyenne');
      setContext('Bureau');
      setDeadline('');
      setEstimatedDurationMinutes(60);
      setSousTaches([]);
    }
    setNouvelleSousTacheTitre('');
  }, [tacheExistante, isOpen]);

  const handleTaskTypeChange = (e) => {
    const val = e.target.value;
    setTaskType(val);
    if (DUREES_SUGGEREES[val]) {
      setEstimatedDurationMinutes(DUREES_SUGGEREES[val]);
    }
  };

  const handleAjouterSousTache = async (e) => {
    e.preventDefault();
    if (!nouvelleSousTacheTitre.trim() || !tacheExistante?.id) return;
    setAjoutSousTacheEnCours(true);
    try {
      const sousTacheCreee = await creerSousTache(tacheExistante.id, nouvelleSousTacheTitre.trim());
      setSousTaches((prev) => [...prev, sousTacheCreee]);
      setNouvelleSousTacheTitre('');
    } catch {
      toast.error('Erreur lors de la création de la sous-tâche');
    } finally {
      setAjoutSousTacheEnCours(false);
    }
  };

  const handleToggleSousTache = async (st) => {
    const nouvelleValeur = !st.terminee;
    setSousTaches((prev) => prev.map((item) => (item.id === st.id ? { ...item, terminee: nouvelleValeur } : item)));
    try {
      await mettreAJourSousTache(st.id, { terminee: nouvelleValeur });
    } catch {
      toast.error('Erreur de mise à jour de la sous-tâche');
      setSousTaches((prev) => prev.map((item) => (item.id === st.id ? { ...item, terminee: !nouvelleValeur } : item)));
    }
  };

  const handleSupprimerSousTache = async (id) => {
    const backup = [...sousTaches];
    setSousTaches((prev) => prev.filter((item) => item.id !== id));
    try {
      await supprimerSousTache(id);
    } catch {
      toast.error('Erreur lors de la suppression de la sous-tâche');
      setSousTaches(backup);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim()) return;
    setEnregistrementEnCours(true);
    try {
      const durEstimeeInt = parseInt(estimatedDurationMinutes, 10) || 30;
      const dayOfWeek = calculerJourSemaine();
      const deadlineDaysLeft = calculerDeadlineDaysLeft(deadline);
      const estimatedPomodoros = calculerEstimatedPomodoros(durEstimeeInt, 25);
      const text = construireText(titre, description);

      await onSave({
        titre,
        description,
        couleur,
        statut,
        taskType,
        priority,
        complexity,
        context,
        deadline: deadline || null,
        estimatedDurationMinutes: durEstimeeInt,
        dayOfWeek,
        deadlineDaysLeft,
        estimatedPomodoros,
        text,
      });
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

  const countTerminees = sousTaches.filter((st) => st.terminee).length;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={tacheExistante ? 'Modifier la tâche' : 'Nouvelle tâche'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-h-[80vh] overflow-y-auto pr-1">
        <Input label="Titre" placeholder="Ex : Rédiger le rapport" value={titre} onChange={(e) => setTitre(e.target.value)} autoFocus />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 transition-all resize-none"
            rows={2}
            placeholder="Détails (optionnel)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Type de tâche</label>
            <select
              value={taskType}
              onChange={handleTaskTypeChange}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all text-sm"
            >
              {TASK_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Priorité</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all text-sm"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Complexité</label>
            <select
              value={complexity}
              onChange={(e) => setComplexity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all text-sm"
            >
              {COMPLEXITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Contexte</label>
            <select
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all text-sm"
            >
              {CONTEXTS.map((ctx) => (
                <option key={ctx} value={ctx}>{ctx}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Date d'échéance</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Durée estimée (min)</label>
            <input
              type="number"
              min="5"
              step="5"
              value={estimatedDurationMinutes}
              onChange={(e) => setEstimatedDurationMinutes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all text-sm"
            />
          </div>
        </div>

        {tacheExistante?.predictedDurationMinutes && (
          <div className="flex items-center gap-2 bg-primary-50 border border-primary-200 rounded-xl p-3 text-primary-800 text-xs font-medium">
            <Sparkles className="w-4 h-4 text-primary-600 flex-shrink-0" />
            <span>
              Durée prédite par l'IA : <strong>⏱ ~{tacheExistante.predictedDurationMinutes} min</strong>
            </span>
          </div>
        )}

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
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-cream-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all text-sm"
          >
            <option value="A_FAIRE">À faire</option>
            <option value="EN_COURS">En cours</option>
            <option value="TERMINE">Terminé</option>
          </select>
        </div>

        {/* Section Sous-tâches (Affichée uniquement en mode édition) */}
        {tacheExistante && (
          <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-primary-600" />
                Sous-tâches
              </span>
              <span className="text-xs text-gray-500 font-medium">
                {countTerminees}/{sousTaches.length} terminées
              </span>
            </div>

            <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
              {sousTaches.map((st) => (
                <div key={st.id} className="flex items-center justify-between bg-white border border-gray-100 rounded-lg p-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={Boolean(st.terminee)}
                      onChange={() => handleToggleSousTache(st)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-400 w-4 h-4 cursor-pointer"
                    />
                    <span className={`truncate ${st.terminee ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                      {st.titre}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleSupprimerSousTache(st.id)}
                    className="text-gray-400 hover:text-red-500 p-1 transition-colors ml-1"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-1">
              <input
                type="text"
                placeholder="Nouvelle sous-tâche..."
                value={nouvelleSousTacheTitre}
                onChange={(e) => setNouvelleSousTacheTitre(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAjouterSousTache(e); }}
                className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-cream-50 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
              <button
                type="button"
                onClick={handleAjouterSousTache}
                disabled={ajoutSousTacheEnCours || !nouvelleSousTacheTitre.trim()}
                className="flex items-center justify-center gap-1 bg-primary-400 hover:bg-primary-500 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </button>
            </div>
          </div>
        )}

        {tacheExistante && (
          <button
            type="button"
            onClick={handleDemarrerPomodoro}
            disabled={demarrageEnCours}
            className="w-full flex items-center justify-center gap-1.5 bg-white border border-primary-300 hover:bg-primary-50 disabled:opacity-50 text-primary-700 font-semibold py-2.5 rounded-xl transition-colors text-sm mt-1"
          >
            <Play className="w-4 h-4" />
            {demarrageEnCours ? 'Démarrage...' : 'Démarrer une session Pomodoro'}
          </button>
        )}

        <button
          type="submit"
          disabled={enregistrementEnCours || !titre.trim()}
          className="w-full bg-primary-400 hover:bg-primary-500 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors text-sm mt-1"
        >
          {enregistrementEnCours ? 'Enregistrement...' : tacheExistante ? 'Enregistrer' : 'Créer la tâche'}
        </button>
      </form>
    </Modal>
  );
}