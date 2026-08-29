import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import { CalendarCheck, LayoutGrid, Clock, Plus } from 'lucide-react';
import { getTemplates } from '../../api/templateApi';

const ICONES = {
  CalendarCheck,
  LayoutGrid,
  Clock,
  Plus,
};

export default function TemplateGalleryModal({ isOpen, onClose, onChoisir }) {
  const [templates, setTemplates] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setChargement(true);
      getTemplates()
        .then(setTemplates)
        .finally(() => setChargement(false));
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Choisir un modèle">
      {chargement ? (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-primary-50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {templates.map((template) => {
            const Icone = ICONES[template.icone] || LayoutGrid;
            return (
              <button
                key={template.id}
                onClick={() => onChoisir(template)}
                className="flex flex-col items-start gap-2 p-4 rounded-xl border border-gray-100 hover:border-primary-300 hover:bg-primary-50 transition-all text-left"
              >
                <div className="bg-primary-100 p-2 rounded-lg">
                  <Icone className="w-4 h-4 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-gray-800">{template.nom}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{template.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
}