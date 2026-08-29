import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PomodoroWidget from '../features/pomodoro/PomodoroWidget';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <Outlet />
      <PomodoroWidget />
    </div>
  );
}