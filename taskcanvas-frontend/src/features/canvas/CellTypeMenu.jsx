import { motion, AnimatePresence } from 'framer-motion';
import { CheckSquare, ListTodo } from 'lucide-react';

export default function CellTypeMenu({ position, onChoisir, onFermer }) {
  if (!position) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: -5 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.12 }}
        style={{ position: 'absolute', left: position.x, top: position.y, zIndex: 30 }}
        className="bg-white rounded-xl shadow-lg border border-primary-100 p-1.5 flex flex-col gap-1 min-w-[170px]"
      >
        <button
          onClick={() => onChoisir('tache')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary-50 text-sm text-gray-700 transition-colors text-left"
        >
          <ListTodo className="w-4 h-4 text-primary-500" />
          Tâche détaillée
        </button>
        <button
          onClick={() => onChoisir('checkbox')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary-50 text-sm text-gray-700 transition-colors text-left"
        >
          <CheckSquare className="w-4 h-4 text-primary-500" />
          Case à cocher
        </button>
      </motion.div>
    </AnimatePresence>
  );
}