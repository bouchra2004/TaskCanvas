import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import { mettreAJourStructure } from '../../api/tableauApi';
import { getTachesByTableau, creerTache, mettreAJourTache } from '../../api/tacheApi';
import { useCanvasState } from './useCanvasState';
import CanvasBoard from './CanvasBoard';
import CellTypeMenu from './CellTypeMenu';
import EditableHeaderInput from './EditableHeaderInput';
import TaskModal from '../taches/TaskModal';
import { LayoutGrid, Save, Download } from 'lucide-react';

export default function TableauCanvasSection({ tableau, tableauId }) {
  const stageRef = useRef(null);
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false);
  const [exportEnCours, setExportEnCours] = useState(false);
  const [tachesParCelluleId, setTachesParCelluleId] = useState({});
  const [celluleSelectionnee, setCelluleSelectionnee] = useState(null);
  const [modalOuverte, setModalOuverte] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const [editionEntete, setEditionEntete] = useState(null);

  const canvasState = useCanvasState(
    tableau.structure ? JSON.parse(tableau.structure) : null
  );

  const rafraichirTaches = () => {
    getTachesByTableau(tableauId).then((taches) => {
      const map = {};
      taches.forEach((t) => { map[t.celluleId] = t; });
      setTachesParCelluleId(map);
    });
  };

  useEffect(() => {
    rafraichirTaches();
  }, [tableauId]);

  const sauvegarderStructure = async (nouvelleStructure) => {
    try {
      await mettreAJourStructure(tableauId, JSON.stringify(nouvelleStructure));
    } catch {
      toast.error('Erreur lors de la sauvegarde automatique');
    }
  };

  const handleSauvegarderManuel = async () => {
    setSauvegardeEnCours(true);
    try {
      await mettreAJourStructure(tableauId, JSON.stringify(canvasState.structure));
      toast.success('Tableau sauvegardé');
    } catch {
      toast.error('Erreur lors de la sauvegarde');
    } finally {
      setSauvegardeEnCours(false);
    }
  };

  // Export PDF : capture l'image du canevas Konva, l'insère dans un PDF avec titre
  const handleExporterPdf = () => {
    if (!stageRef.current) return;

    setExportEnCours(true);
    try {
      const uri = stageRef.current.toDataURL({ pixelRatio: 2 }); // pixelRatio 2 = meilleure netteté
      const largeurCanevas = stageRef.current.width();
      const hauteurCanevas = stageRef.current.height();

      const margeHautTitre = 60;
      const margePage = 30;

      const pdf = new jsPDF({
        orientation: largeurCanevas > hauteurCanevas ? 'landscape' : 'portrait',
        unit: 'px',
        format: [largeurCanevas + margePage * 2, hauteurCanevas + margeHautTitre + margePage],
      });

      pdf.setFontSize(18);
      pdf.setTextColor(55, 65, 81); // gris foncé, cohérent avec le thème
      pdf.text(tableau.nom, margePage, 35);

      pdf.setFontSize(10);
      pdf.setTextColor(156, 163, 175);
      pdf.text(`Exporté le ${new Date().toLocaleDateString('fr-FR')}`, margePage, 50);

      pdf.addImage(uri, 'PNG', margePage, margeHautTitre, largeurCanevas, hauteurCanevas);
      pdf.save(`${tableau.nom.replace(/\s+/g, '_')}.pdf`);

      toast.success('PDF exporté avec succès');
    } catch (err) {
      toast.error("Erreur lors de l'export PDF");
    } finally {
      setExportEnCours(false);
    }
  };

  const handleCelluleClick = (cellule, ligneId, colonneId, positionEcran) => {
    if (cellule.type === 'vide') {
      setCelluleSelectionnee({ ...cellule, ligneId, colonneId });
      setMenuPosition(positionEcran);
      return;
    }
    if (cellule.type === 'checkbox') {
      canvasState.toggleCoche(ligneId, colonneId);
      const celluleMiseAJour = { ...cellule, coche: !cellule.coche };
      const nouvellesCellules = [
        ...canvasState.structure.cellules.filter((c) => c.id !== celluleMiseAJour.id),
        celluleMiseAJour,
      ];
      sauvegarderStructure({ ...canvasState.structure, cellules: nouvellesCellules });
      return;
    }
    if (cellule.type === 'tache') {
      setCelluleSelectionnee({ ...cellule, ligneId, colonneId });
      setModalOuverte(true);
    }
  };

  const handleChoisirType = (type) => {
    const { ligneId, colonneId } = celluleSelectionnee;
    setMenuPosition(null);
    if (type === 'checkbox') {
      canvasState.definirTypeCellule(ligneId, colonneId, 'checkbox');
      const celluleMiseAJour = { ...celluleSelectionnee, type: 'checkbox', coche: false };
      const nouvellesCellules = [
        ...canvasState.structure.cellules.filter((c) => c.id !== celluleMiseAJour.id),
        celluleMiseAJour,
      ];
      sauvegarderStructure({ ...canvasState.structure, cellules: nouvellesCellules });
      toast.success('Case à cocher ajoutée');
    } else {
      canvasState.definirTypeCellule(ligneId, colonneId, 'tache');
      setModalOuverte(true);
    }
  };

  const handleSaveTache = async (donneesFormulaire) => {
    const tacheExistante = tachesParCelluleId[celluleSelectionnee.id];
    if (tacheExistante) {
      const tacheModifiee = await mettreAJourTache(tacheExistante.id, { ...tacheExistante, ...donneesFormulaire });
      setTachesParCelluleId((prev) => ({ ...prev, [celluleSelectionnee.id]: tacheModifiee }));
      toast.success('Tâche modifiée');
    } else {
      const nouvelleTache = await creerTache({ tableauId, celluleId: celluleSelectionnee.id, ...donneesFormulaire });
      setTachesParCelluleId((prev) => ({ ...prev, [celluleSelectionnee.id]: nouvelleTache }));
      const celluleMiseAJour = { ...celluleSelectionnee, type: 'tache', tacheId: nouvelleTache.id };
      canvasState.mettreAJourCellule(celluleMiseAJour);
      const nouvellesCellules = [
        ...canvasState.structure.cellules.filter((c) => c.id !== celluleMiseAJour.id),
        celluleMiseAJour,
      ];
      await sauvegarderStructure({ ...canvasState.structure, cellules: nouvellesCellules });
      toast.success('Tâche créée');
    }

    // Re-fetch 2 secondes après pour récupérer la prédiction calculée asynchronement
    setTimeout(() => {
      rafraichirTaches();
    }, 2000);
  };

  const handleColonneLabelClick = (colonne, position) => {
    setEditionEntete({ type: 'colonne', id: colonne.id, label: colonne.label || '', position });
  };

  const handleLigneLabelClick = (ligne, position) => {
    setEditionEntete({ type: 'ligne', id: ligne.id, label: ligne.label || '', position });
  };

  const handleValiderEntete = (nouveauLabel) => {
    if (editionEntete.type === 'colonne') {
      canvasState.renommerColonne(editionEntete.id, nouveauLabel);
    } else {
      canvasState.renommerLigne(editionEntete.id, nouveauLabel);
    }

    const grilleMiseAJour =
      editionEntete.type === 'colonne'
        ? {
            ...canvasState.structure.grille,
            colonnes: canvasState.structure.grille.colonnes.map((c) =>
              c.id === editionEntete.id ? { ...c, label: nouveauLabel } : c
            ),
          }
        : {
            ...canvasState.structure.grille,
            lignes: canvasState.structure.grille.lignes.map((l) =>
              l.id === editionEntete.id ? { ...l, label: nouveauLabel } : l
            ),
          };

    sauvegarderStructure({ ...canvasState.structure, grille: grilleMiseAJour });
    setEditionEntete(null);
  };

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary-100 p-2.5 rounded-xl">
            <LayoutGrid className="w-5 h-5 text-primary-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-800">{tableau.nom}</h1>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExporterPdf}
            disabled={exportEnCours}
            className="flex items-center gap-1.5 bg-white border border-primary-200 hover:bg-primary-50 disabled:opacity-50 text-primary-700 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
          >
            <Download className="w-4 h-4" />
            {exportEnCours ? 'Export...' : 'Exporter en PDF'}
          </button>

          <button
            onClick={handleSauvegarderManuel}
            disabled={sauvegardeEnCours}
            className="flex items-center gap-1.5 bg-primary-400 hover:bg-primary-500 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            {sauvegardeEnCours ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>

      <div className="relative inline-block">
        <CanvasBoard
          ref={stageRef}
          canvasState={canvasState}
          tachesParCelluleId={tachesParCelluleId}
          onCelluleClick={handleCelluleClick}
          onColonneLabelClick={handleColonneLabelClick}
          onLigneLabelClick={handleLigneLabelClick}
        />

        {menuPosition && (
          <>
            <div className="fixed inset-0 z-20" onClick={() => setMenuPosition(null)} />
            <CellTypeMenu position={menuPosition} onChoisir={handleChoisirType} />
          </>
        )}

        {editionEntete && (
          <EditableHeaderInput
            position={editionEntete.position}
            valeurInitiale={editionEntete.label}
            onValider={handleValiderEntete}
            onAnnuler={() => setEditionEntete(null)}
          />
        )}
      </div>

      <TaskModal
        isOpen={modalOuverte}
        onClose={() => setModalOuverte(false)}
        onSave={handleSaveTache}
        tacheExistante={celluleSelectionnee ? tachesParCelluleId[celluleSelectionnee.id] : null}
      />
    </>
  );
}