import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login } from '../api/authApi';
import { useAuthStore } from '../store/useAuthStore';
import Input from '../components/Input';

export default function LoginPage() {
  const navigate = useNavigate();
  const connecter = useAuthStore((state) => state.connecter);

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [chargement, setChargement] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setChargement(true);
    try {
      const data = await login(email, motDePasse);
      connecter(data.token, { id: data.utilisateurId, nom: data.nom, email: data.email });
      toast.success(`Bienvenue, ${data.nom} !`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data || 'Erreur de connexion');
    } finally {
      setChargement(false);
    }
  };

  return (
    <>
      <h1 className="text-xl font-bold text-gray-800 mb-1">Connexion</h1>
      <p className="text-sm text-gray-500 mb-6">Content de te revoir 👋</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          placeholder="toi@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Mot de passe"
          type="password"
          placeholder="••••••••"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={chargement}
          className="w-full bg-primary-400 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors mt-2"
        >
          {chargement ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Pas encore de compte ?{' '}
        <Link to="/register" className="text-primary-600 font-medium hover:underline">
          Créer un compte
        </Link>
      </p>
    </>
  );
}