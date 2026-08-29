const stylesParStatut = {
  A_FAIRE: 'bg-gray-100 text-gray-600',
  EN_COURS: 'bg-blue-100 text-blue-600',
  TERMINE: 'bg-green-100 text-green-600',
};

const labelsParStatut = {
  A_FAIRE: 'À faire',
  EN_COURS: 'En cours',
  TERMINE: 'Terminé',
};

export default function Badge({ statut }) {
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${stylesParStatut[statut] || stylesParStatut.A_FAIRE}`}>
      {labelsParStatut[statut] || 'À faire'}
    </span>
  );
}