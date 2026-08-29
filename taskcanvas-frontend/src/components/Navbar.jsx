import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutGrid, Sparkles, Bell, BarChart3, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function Navbar() {
  const navigate = useNavigate();
  const utilisateur = useAuthStore((state) => state.utilisateur);
  const deconnecter = useAuthStore((state) => state.deconnecter);

  const handleDeconnexion = () => {
    deconnecter();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-primary-100">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

        <div className="flex items-center gap-2.5">
          <div className="relative w-9 h-9 rounded-xl bg-primary-400 flex items-center justify-center shadow-sm shadow-primary-200">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-primary-200 border-2 border-white" />
          </div>
          <span className="text-lg font-bold text-gray-800 tracking-tight">TaskCanvas</span>
        </div>

        <nav className="hidden sm:flex items-center gap-1 bg-primary-50 rounded-full p-1">
          <NavLink to="/" end className={({ isActive }) => `flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${isActive ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}>
            <LayoutGrid className="w-4 h-4" />
            Tableaux
          </NavLink>
          <NavLink to="/statistiques" className={({ isActive }) => `flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${isActive ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}>
            <BarChart3 className="w-4 h-4" />
            Statistiques
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <button className="relative w-9 h-9 rounded-full bg-cream-100 hover:bg-primary-50 flex items-center justify-center transition-colors">
            <Bell className="w-4 h-4 text-gray-500" />
          </button>

          <div className="group relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-sm font-bold shadow-sm cursor-pointer">
              {utilisateur?.nom?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="absolute right-0 top-11 hidden group-hover:block bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 min-w-[160px] z-30">
              <div className="px-3 py-1.5 border-b border-gray-50">
                <p className="text-sm font-medium text-gray-800 truncate">{utilisateur?.nom}</p>
                <p className="text-xs text-gray-400 truncate">{utilisateur?.email}</p>
              </div>
              <button
                onClick={handleDeconnexion}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}