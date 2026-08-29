import { Plus } from 'lucide-react';

export function BoutonAjouterLigne({ onClick, style }) {
  return (
    <button
      onClick={onClick}
      style={style}
      className="absolute flex items-center justify-center w-8 h-8 rounded-full bg-primary-400 hover:bg-primary-500 text-white shadow-sm transition-colors"
    >
      <Plus className="w-4 h-4" />
    </button>
  );
}

export function BoutonAjouterColonne({ onClick, style }) {
  return (
    <button
      onClick={onClick}
      style={style}
      className="absolute flex items-center justify-center w-8 h-8 rounded-full bg-primary-400 hover:bg-primary-500 text-white shadow-sm transition-colors"
    >
      <Plus className="w-4 h-4" />
    </button>
  );
}