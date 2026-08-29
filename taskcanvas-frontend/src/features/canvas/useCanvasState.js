import { useState, useCallback } from 'react';

const structureParDefaut = () => ({
  version: 1,
  grille: {
    lignes: [
      { id: 'row-1', hauteur: 100, label: 'Ligne 1' },
      { id: 'row-2', hauteur: 100, label: 'Ligne 2' },
    ],
    colonnes: [
      { id: 'col-1', largeur: 180, label: 'Colonne 1' },
      { id: 'col-2', largeur: 180, label: 'Colonne 2' },
      { id: 'col-3', largeur: 180, label: 'Colonne 3' },
    ],
  },
  cellules: [],
});

export function useCanvasState(structureInitiale) {
  const [structure, setStructure] = useState(
    structureInitiale && structureInitiale.grille
      ? structureInitiale
      : structureParDefaut()
  );

  const ajouterLigne = useCallback(() => {
    setStructure((prev) => ({
      ...prev,
      grille: {
        ...prev.grille,
        lignes: [
          ...prev.grille.lignes,
          { id: `row-${Date.now()}`, hauteur: 100, label: `Ligne ${prev.grille.lignes.length + 1}` },
        ],
      },
    }));
  }, []);

  const ajouterColonne = useCallback(() => {
    setStructure((prev) => ({
      ...prev,
      grille: {
        ...prev.grille,
        colonnes: [
          ...prev.grille.colonnes,
          { id: `col-${Date.now()}`, largeur: 180, label: `Colonne ${prev.grille.colonnes.length + 1}` },
        ],
      },
    }));
  }, []);

  const supprimerLigne = useCallback((ligneId) => {
    setStructure((prev) => ({
      ...prev,
      grille: { ...prev.grille, lignes: prev.grille.lignes.filter((l) => l.id !== ligneId) },
      cellules: prev.cellules.filter((c) => c.ligneId !== ligneId),
    }));
  }, []);

  const supprimerColonne = useCallback((colonneId) => {
    setStructure((prev) => ({
      ...prev,
      grille: { ...prev.grille, colonnes: prev.grille.colonnes.filter((c) => c.id !== colonneId) },
      cellules: prev.cellules.filter((c) => c.colonneId !== colonneId),
    }));
  }, []);

  // Renommer une ligne ou une colonne
  const renommerLigne = useCallback((ligneId, nouveauLabel) => {
    setStructure((prev) => ({
      ...prev,
      grille: {
        ...prev.grille,
        lignes: prev.grille.lignes.map((l) => (l.id === ligneId ? { ...l, label: nouveauLabel } : l)),
      },
    }));
  }, []);

  const renommerColonne = useCallback((colonneId, nouveauLabel) => {
    setStructure((prev) => ({
      ...prev,
      grille: {
        ...prev.grille,
        colonnes: prev.grille.colonnes.map((c) => (c.id === colonneId ? { ...c, label: nouveauLabel } : c)),
      },
    }));
  }, []);

  const getCellule = useCallback(
    (ligneId, colonneId) => {
      const existante = structure.cellules.find((c) => c.ligneId === ligneId && c.colonneId === colonneId);
      return (
        existante || {
          id: `cell-${ligneId}-${colonneId}`,
          ligneId,
          colonneId,
          rowSpan: 1,
          colSpan: 1,
          type: 'vide',
          coche: false,
          tacheId: null,
        }
      );
    },
    [structure.cellules]
  );

  const estCouverte = useCallback(
    (ligneId, colonneId) => {
      const lignesIndex = structure.grille.lignes.map((l) => l.id);
      const colonnesIndex = structure.grille.colonnes.map((c) => c.id);
      const li = lignesIndex.indexOf(ligneId);
      const ci = colonnesIndex.indexOf(colonneId);

      return structure.cellules.some((c) => {
        if (c.rowSpan === 1 && c.colSpan === 1) return false;
        const cLi = lignesIndex.indexOf(c.ligneId);
        const cCi = colonnesIndex.indexOf(c.colonneId);
        const couvreLigne = li >= cLi && li < cLi + c.rowSpan;
        const couvreColonne = ci >= cCi && ci < cCi + c.colSpan;
        const estLaCelluleElleMeme = c.ligneId === ligneId && c.colonneId === colonneId;
        return couvreLigne && couvreColonne && !estLaCelluleElleMeme;
      });
    },
    [structure.cellules, structure.grille]
  );

  const mettreAJourCellule = useCallback((celluleModifiee) => {
    setStructure((prev) => {
      const sansAncienneVersion = prev.cellules.filter(
        (c) => !(c.ligneId === celluleModifiee.ligneId && c.colonneId === celluleModifiee.colonneId)
      );
      return { ...prev, cellules: [...sansAncienneVersion, celluleModifiee] };
    });
  }, []);

  const definirTypeCellule = useCallback(
    (ligneId, colonneId, type) => {
      const cellule = getCellule(ligneId, colonneId);
      mettreAJourCellule({ ...cellule, type, coche: false });
    },
    [getCellule, mettreAJourCellule]
  );

  const toggleCoche = useCallback(
    (ligneId, colonneId) => {
      const cellule = getCellule(ligneId, colonneId);
      mettreAJourCellule({ ...cellule, coche: !cellule.coche });
    },
    [getCellule, mettreAJourCellule]
  );

  const fusionnerAvecCelluleDroite = useCallback(
    (ligneId, colonneId) => {
      const colonnesIndex = structure.grille.colonnes.map((c) => c.id);
      const ci = colonnesIndex.indexOf(colonneId);
      if (ci === -1 || ci + 1 >= colonnesIndex.length) return;
      const cellule = getCellule(ligneId, colonneId);
      mettreAJourCellule({ ...cellule, colSpan: cellule.colSpan + 1 });
    },
    [structure.grille.colonnes, getCellule, mettreAJourCellule]
  );

  return {
    structure,
    ajouterLigne,
    ajouterColonne,
    supprimerLigne,
    supprimerColonne,
    renommerLigne,
    renommerColonne,
    getCellule,
    estCouverte,
    mettreAJourCellule,
    definirTypeCellule,
    toggleCoche,
    fusionnerAvecCelluleDroite,
  };
}