import { forwardRef } from 'react';
import { Stage, Layer, Group, Rect, Text } from 'react-konva';
import CellShape from './CellShape';
import { BoutonAjouterLigne, BoutonAjouterColonne } from './RowColumnControls';

const MARGE = 20;
const PADDING_CONTAINER = 24;
const HAUTEUR_ENTETE = 36;
const LARGEUR_ENTETE = 110;

const CanvasBoard = forwardRef(function CanvasBoard(
  { canvasState, tachesParCelluleId, onCelluleClick, onLigneLabelClick, onColonneLabelClick },
  stageRef
) {
  const { structure, getCellule, estCouverte, ajouterLigne, ajouterColonne } = canvasState;
  const { lignes, colonnes } = structure.grille;

  const largeurGrille = colonnes.reduce((s, c) => s + c.largeur, 0);
  const hauteurGrille = lignes.reduce((s, l) => s + l.hauteur, 0);

  const positionsX = colonnes.reduce((acc, col, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + colonnes[i - 1].largeur);
    return acc;
  }, []);
  const positionsY = lignes.reduce((acc, ligne, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + lignes[i - 1].hauteur);
    return acc;
  }, []);

  const largeurTotale = LARGEUR_ENTETE + largeurGrille + MARGE;
  const hauteurTotale = HAUTEUR_ENTETE + hauteurGrille + MARGE;

  return (
    <div className="relative bg-white rounded-2xl border border-primary-100 p-6 inline-block">
      <Stage ref={stageRef} width={largeurTotale} height={hauteurTotale}>
        <Layer>
          <Rect x={0} y={0} width={LARGEUR_ENTETE} height={HAUTEUR_ENTETE} fill="#fffdf5" cornerRadius={6} />

          {colonnes.map((colonne, ci) => (
            <Group
              key={colonne.id}
              x={LARGEUR_ENTETE + positionsX[ci]}
              y={0}
              onClick={() =>
                onColonneLabelClick(colonne, {
                  x: PADDING_CONTAINER + LARGEUR_ENTETE + positionsX[ci],
                  y: PADDING_CONTAINER,
                  width: colonne.largeur - 4,
                  height: HAUTEUR_ENTETE,
                })
              }
            >
              <Rect width={colonne.largeur - 4} height={HAUTEUR_ENTETE} fill="#fff9e0" cornerRadius={6} />
              <Text
                text={colonne.label || 'Sans nom'}
                width={colonne.largeur - 4}
                height={HAUTEUR_ENTETE}
                align="center"
                verticalAlign="middle"
                fontSize={12}
                fontStyle="700"
                fontFamily="Inter"
                fill="#92700a"
              />
            </Group>
          ))}

          {lignes.map((ligne, li) => (
            <Group
              key={ligne.id}
              x={0}
              y={HAUTEUR_ENTETE + positionsY[li]}
              onClick={() =>
                onLigneLabelClick(ligne, {
                  x: PADDING_CONTAINER,
                  y: PADDING_CONTAINER + HAUTEUR_ENTETE + positionsY[li],
                  width: LARGEUR_ENTETE - 4,
                  height: ligne.hauteur - 4,
                })
              }
            >
              <Rect width={LARGEUR_ENTETE - 4} height={ligne.hauteur - 4} fill="#fff9e0" cornerRadius={6} />
              <Text
                text={ligne.label || 'Sans nom'}
                width={LARGEUR_ENTETE - 4}
                height={ligne.hauteur - 4}
                align="center"
                verticalAlign="middle"
                fontSize={12}
                fontStyle="700"
                fontFamily="Inter"
                fill="#92700a"
                padding={6}
                wrap="word"
              />
            </Group>
          ))}

          {lignes.map((ligne, li) =>
            colonnes.map((colonne, ci) => {
              if (estCouverte(ligne.id, colonne.id)) return null;

              const cellule = getCellule(ligne.id, colonne.id);
              const tache = cellule.tacheId ? tachesParCelluleId[cellule.id] : null;

              const largeur = colonnes.slice(ci, ci + cellule.colSpan).reduce((s, c) => s + c.largeur, 0);
              const hauteur = lignes.slice(li, li + cellule.rowSpan).reduce((s, l) => s + l.hauteur, 0);

              const positionEcran = {
                x: PADDING_CONTAINER + LARGEUR_ENTETE + positionsX[ci] + 10,
                y: PADDING_CONTAINER + HAUTEUR_ENTETE + positionsY[li] + hauteur + 6,
              };

              return (
                <CellShape
                  key={`${ligne.id}-${colonne.id}`}
                  x={LARGEUR_ENTETE + positionsX[ci]}
                  y={HAUTEUR_ENTETE + positionsY[li]}
                  largeur={largeur - 4}
                  hauteur={hauteur - 4}
                  cellule={cellule}
                  tache={tache}
                  onClick={() => onCelluleClick(cellule, ligne.id, colonne.id, positionEcran)}
                />
              );
            })
          )}
        </Layer>
      </Stage>

      <BoutonAjouterColonne onClick={ajouterColonne} style={{ right: -16, top: HAUTEUR_ENTETE + hauteurGrille / 2 + 4 }} />
      <BoutonAjouterLigne onClick={ajouterLigne} style={{ bottom: -16, left: LARGEUR_ENTETE + largeurGrille / 2 + 4 }} />
    </div>
  );
});

export default CanvasBoard;