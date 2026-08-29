import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getTableauById } from '../api/tableauApi';
import TableauCanvasSection from '../features/canvas/TableauCanvasSection';
import { ArrowLeft } from 'lucide-react';

export default function TableauPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tableau, setTableau] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    getTableauById(id)
      .then((data) => setTableau(data))
      .catch(() => toast.error('Tableau introuvable'))
      .finally(() => setChargement(false));
  }, [id]);

  if (chargement) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="h-8 w-48 bg-primary-50 rounded-lg animate-pulse mb-8" />
        <div className="h-64 bg-primary-50 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!tableau) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8 text-center text-gray-500">
        Tableau introuvable.
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour aux tableaux
      </button>

      <TableauCanvasSection tableau={tableau} tableauId={id} />
    </div>
  );
}