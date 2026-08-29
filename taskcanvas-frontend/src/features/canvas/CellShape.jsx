import { Group, Rect, Text, Line } from 'react-konva';

export default function CellShape({ x, y, largeur, hauteur, cellule, tache, onClick }) {
  const renderContenu = () => {
    if (cellule.type === 'tache' && tache) {
      return (
        <>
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
            text={tache.titre}
            x={10}
            y={10}
            width={largeur - 20}
            fontSize={13}
            fontFamily="Inter"
            fill="#374151"
            fontStyle="600"
            wrap="word"
          />
          <Text
            text={tache.statut === 'TERMINE' ? '✓ Terminé' : tache.statut === 'EN_COURS' ? '● En cours' : '○ À faire'}
            x={10}
            y={hauteur - 24}
            fontSize={11}
            fill="#6b7280"
          />
        </>
      );
    }

    if (cellule.type === 'checkbox') {
      const taille = 22;
      const cx = largeur / 2 - taille / 2;
      const cy = hauteur / 2 - taille / 2;

      return (
        <>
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
          {cellule.coche && (
            <Line
              points={[cx + 5, cy + 11, cx + 9, cy + 16, cx + 17, cy + 6]}
              stroke="#ffffff"
              strokeWidth={2.5}
              lineCap="round"
              lineJoin="round"
            />
          )}
        </>
      );
    }

    // type "vide"
    return (
      <>
        <Rect width={largeur} height={hauteur} fill="#ffffff" stroke="#fef2bd" strokeWidth={1.5} cornerRadius={8} />
        <Text text="+" x={0} y={hauteur / 2 - 10} width={largeur} align="center" fontSize={18} fill="#fde68a" />
      </>
    );
  };

  return (
    <Group x={x} y={y} onClick={onClick} onTap={onClick}>
      {renderContenu()}
    </Group>
  );
}