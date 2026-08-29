import { Play, Pause, Square, Timer, Coffee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePomodoroStore } from '../../store/usePomodoroStore';

function formaterTemps(secondes) {
  const min = Math.floor(secondes / 60);
  const sec = secondes % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export default function PomodoroWidget() {
  const { sessionActive, phase, tempsRestant, enPause, togglePause, arreter } = usePomodoroStore();

  return (
    <AnimatePresence>
      {sessionActive && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className="fixed bottom-6 right-6 z-40 bg-white rounded-2xl shadow-xl border border-primary-100 p-4 w-64"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-1.5 rounded-lg ${phase === 'travail' ? 'bg-primary-100' : 'bg-blue-100'}`}>
              {phase === 'travail' ? (
                <Timer className="w-4 h-4 text-primary-600" />
              ) : (
                <Coffee className="w-4 h-4 text-blue-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 truncate">{sessionActive.tacheTitre}</p>
              <p className={`text-[11px] font-semibold ${phase === 'travail' ? 'text-primary-600' : 'text-blue-600'}`}>
                {phase === 'travail' ? 'Concentration' : 'Pause'}
              </p>
            </div>
          </div>

          <div className="text-center mb-3">
            <span className="text-3xl font-bold text-gray-800 tabular-nums">
              {formaterTemps(tempsRestant)}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={togglePause}
              className={`flex-1 flex items-center justify-center gap-1.5 text-white text-sm font-semibold py-2 rounded-xl transition-colors ${
                phase === 'travail' ? 'bg-primary-400 hover:bg-primary-500' : 'bg-blue-400 hover:bg-blue-500'
              }`}
            >
              {enPause ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              {enPause ? 'Reprendre' : 'Pause'}
            </button>
            <button
              onClick={arreter}
              className="flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 rounded-xl transition-colors"
            >
              <Square className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}