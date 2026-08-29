import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { register } from '../api/authApi';
import { useAuthStore } from '../store/useAuthStore';
import Input from '../components/Input';

export default function RegisterPage() {
  const navigate = useNavigate();
  const connecter = useAuthStore((state) => state.connecter);

  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [chargement, setChargement] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setChargement(true);
    try {
      const data = await register(nom, email, motDePasse);
      connecter(data.token, { id: data.utilisateurId, nom: data.nom, email: data.email });
      toast.success('Compte créé avec succès !');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data || 'Erreur lors de la création du compte');
    } finally {
      setChargement(false);
    }
  };

  return (
    <>
      <h1 className="text-xl font-bold text-gray-800 mb-1">Créer un compte</h1>
      <p className="text-sm text-gray-500 mb-6">Rejoins TaskCanvas en quelques secondes ✨</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Nom" placeholder="Ton nom" value={nom} onChange={(e) => setNom(e.target.value)} required />
        <Input label="Email" type="email" placeholder="toi@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input label="Mot de passe" type="password" placeholder="••••••••" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required minLength={6} />

        <button
          type="submit"
          disabled={chargement}
          className="w-full bg-primary-400 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors mt-2"
        >
          {chargement ? 'Création...' : 'Créer mon compte'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Déjà un compte ?{' '}
        <Link to="/login" className="text-primary-600 font-medium hover:underline">
          Se connecter
        </Link>
      </p>
    </>
  );
}