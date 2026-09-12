import { Group, Rect, Text, Line } from 'react-konva';

export default function CellShape({ x, y, largeur, hauteur, cellule, tache, onClick }) {
  const renderContenu = () => {
    if (cellule.type === 'tache' && tache) {
      const hasSubtasks = Boolean(tache.numberOfSubtasks && tache.numberOfSubtasks > 0);
      const completedSubtasks = tache.completedSubtasks || 0;
      const hasPrediction = Boolean(tache.predictedDurationMinutes != null && tache.predictedDurationMinutes > 0);

      const statutTexte = tache.statut === 'TERMINE' ? '✓ Terminé' : tache.statut === 'EN_COURS' ? '● En cours' : '○ À faire';

      return (
        <Group>
          <Rect
            width={largeur}
            height={hauteur}
            fill={tache.couleur || '#ffffff'}
            stroke="#fef2bd"
            strokeWidth={1.5}
            cornerRadius={8}
            shadowColor="#f5c020"
            shadowOpacity={0.1}
            shadowBlur={6}
          />
          <Text
            text={tache.titre || ''}
            x={10}
            y={10}
            width={largeur - 20}
            fontSize={13}
            fontFamily="Inter"
            fill="#374151"
            fontStyle="600"
            wrap="word"
          />

          {hasSubtasks ? (
            <Text
              text={`☑ ${completedSubtasks}/${tache.numberOfSubtasks}`}
              x={10}
              y={hauteur - (hasPrediction ? 38 : 24)}
              fontSize={10}
              fontFamily="Inter"
              fill="#4b5563"
              fontStyle="500"
            />
          ) : null}

          <Text
            text={statutTexte}
            x={hasSubtasks ? 65 : 10}
            y={hauteur - (hasPrediction ? 38 : 24)}
            fontSize={11}
            fontFamily="Inter"
            fill="#6b7280"
          />

          {hasPrediction ? (
            <Text
              text={`⏱ ~${tache.predictedDurationMinutes} min (IA)`}
              x={10}
              y={hauteur - 20}
              fontSize={10}
              fontFamily="Inter"
              fill="#b45309"
              fontStyle="600"
            />
          ) : null}
        </Group>
      );
    }

    if (cellule.type === 'checkbox') {
      const taille = 22;
      const cx = largeur / 2 - taille / 2;
      const cy = hauteur / 2 - taille / 2;

      return (
        <Group>
          <Rect width={largeur} height={hauteur} fill="#ffffff" stroke="#fef2bd" strokeWidth={1.5} cornerRadius={8} />
          <Rect
            x={cx}
            y={cy}
            width={taille}
            height={taille}
            fill={cellule.coche ? '#f5c020' : '#ffffff'}
            stroke={cellule.coche ? '#dba30f' : '#e5e7eb'}
            strokeWidth={2}
            cornerRadius={6}
          />
          {cellule.coche ? (
            <Line
              points={[cx + 5, cy + 11, cx + 9, cy + 16, cx + 17, cy + 6]}
              stroke="#ffffff"
              strokeWidth={2.5}
              lineCap="round"
              lineJoin="round"
            />
          ) : null}
        </Group>
      );
    }

    // type "vide"
    return (
      <Group>
        <Rect width={largeur} height={hauteur} fill="#ffffff" stroke="#fef2bd" strokeWidth={1.5} cornerRadius={8} />
        <Text text="+" x={0} y={hauteur / 2 - 10} width={largeur} align="center" fontSize={18} fill="#fde68a" />
      </Group>
    );
  };

  return (
    <Group x={x} y={y} onClick={onClick} onTap={onClick}>
      {renderContenu()}
    </Group>
  );
}