import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getTableaux, creerTableau } from '../api/tableauApi';
import { getUtilisateurs } from '../api/utilisateurApi';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import TemplateGalleryModal from '../features/tableau/TemplateGalleryModal';
import { LayoutGrid, Sparkles, Plus, LayoutTemplate } from 'lucide-react';

export default function DashboardPage() {
  const [tableaux, setTableaux] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  const [modalOuverte, setModalOuverte] = useState(false);
  const [galerieOuverte, setGalerieOuverte] = useState(false);
  const [nomTableau, setNomTableau] = useState('');
  const [creationEnCours, setCreationEnCours] = useState(false);
  const [templateChoisi, setTemplateChoisi] = useState(null);

  const chargerTableaux = () => {
    setChargement(true);
    getTableaux()
      .then((data) => setTableaux(data))
      .catch((err) => setErreur(err.message))
      .finally(() => setChargement(false));
  };

  useEffect(() => {
    chargerTableaux();
  }, []);

  // Étape 1 : l'utilisateur choisit un template dans la galerie
  const handleChoisirTemplate = (template) => {
    setTemplateChoisi(template);
    setGalerieOuverte(false);
    setModalOuverte(true); // on enchaîne directement sur la saisie du nom
  };

  // Étape 2 : création effective avec (ou sans) structure de template
  const handleCreerTableau = async (e) => {
  e.preventDefault();
  if (!nomTableau.trim()) return;

  setCreationEnCours(true);
  try {
    await creerTableau({
      nom: nomTableau,
      structure: templateChoisi ? templateChoisi.structure : null,
    });

    toast.success('Tableau créé avec succès !');
    setNomTableau('');
    setTemplateChoisi(null);
    setModalOuverte(false);
    chargerTableaux();
  } catch (err) {
    toast.error('Erreur lors de la création du tableau');
  } finally {
    setCreationEnCours(false);
  }
};

  const fermerModalCreation = () => {
    setModalOuverte(false);
    setTemplateChoisi(null);
    setNomTableau('');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            Mes tableaux
            <Sparkles className="w-5 h-5 text-primary-400" />
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {tableaux.length} tableau{tableaux.length > 1 ? 'x' : ''} au total
          </p>
        </div>

        {tableaux.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={() => setGalerieOuverte(true)}
              className="flex items-center gap-1.5 bg-white border border-primary-200 hover:bg-primary-50 text-primary-700 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <LayoutTemplate className="w-4 h-4" />
              Depuis un modèle
            </button>
            <button
              onClick={() => setModalOuverte(true)}
              className="flex items-center gap-1.5 bg-primary-400 hover:bg-primary-500 text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Nouveau tableau
            </button>
          </div>
        )}
      </div>

      {chargement && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-primary-50 animate-pulse" />
          ))}
        </div>
      )}

      {erreur && (
        <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl p-4 text-sm">
          Erreur : {erreur}
        </div>
      )}

      {!chargement && !erreur && tableaux.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-2xl border border-dashed border-primary-200">
          <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center mb-4">
            <LayoutGrid className="w-6 h-6 text-primary-500" />
          </div>
          <h3 className="font-semibold text-gray-800 mb-1">Aucun tableau pour l'instant</h3>
          <p className="text-gray-500 text-sm mb-5">Crée ton premier tableau pour commencer à organiser tes tâches.</p>
          <div className="flex gap-2">
            <button
              onClick={() => setGalerieOuverte(true)}
              className="flex items-center gap-1.5 bg-white border border-primary-200 hover:bg-primary-50 text-primary-700 text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
            >
              <LayoutTemplate className="w-4 h-4" />
              Depuis un modèle
            </button>
            <button
              onClick={() => setModalOuverte(true)}
              className="flex items-center gap-1.5 bg-primary-400 hover:bg-primary-500 text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Créer mon premier tableau
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tableaux.map((tableau) => (
          <Link key={tableau.id} to={`/tableau/${tableau.id}`}>
            <Card className="cursor-pointer group h-full">
              <div className="flex items-start gap-3">
                <div className="bg-primary-100 group-hover:bg-primary-200 p-2.5 rounded-xl transition-colors">
                  <LayoutGrid className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-800 truncate">{tableau.nom}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Créé le {new Date(tableau.dateCreation).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <TemplateGalleryModal
        isOpen={galerieOuverte}
        onClose={() => setGalerieOuverte(false)}
        onChoisir={handleChoisirTemplate}
      />

      <Modal isOpen={modalOuverte} onClose={fermerModalCreation} title={templateChoisi ? `Modèle : ${templateChoisi.nom}` : 'Nouveau tableau'}>
        <form onSubmit={handleCreerTableau} className="flex flex-col gap-4">
          <Input
            label="Nom du tableau"
            placeholder="Ex : Travail, Études, Maison..."
            value={nomTableau}
            onChange={(e) => setNomTableau(e.target.value)}
            autoFocus
          />
          <button
            type="submit"
            disabled={creationEnCours || !nomTableau.trim()}
            className="w-full bg-primary-400 hover:bg-primary-500 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {creationEnCours ? 'Création...' : 'Créer le tableau'}
          </button>
        </form>
      </Modal>
    </div>
  );
}