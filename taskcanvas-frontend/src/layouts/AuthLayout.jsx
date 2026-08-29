import { Outlet } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-cream-50 to-primary-100 px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary-400 flex items-center justify-center shadow-sm shadow-primary-200">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
          </div>
          <span className="text-xl font-bold text-gray-800 tracking-tight">TaskCanvas</span>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-primary-100 p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}