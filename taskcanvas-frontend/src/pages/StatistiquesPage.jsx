import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { getTableaux } from '../api/tableauApi';
import { getStatistiques } from '../api/pomodoroApi';
import Card from '../components/Card';
import { Clock, TrendingUp, Target, BarChart3 } from 'lucide-react';

export default function StatistiquesPage() {
  const [tableaux, setTableaux] = useState([]);
  const [tableauSelectionne, setTableauSelectionne] = useState('');
  const [stats, setStats] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    getTableaux().then((data) => {
      setTableaux(data);
      if (data.length > 0) setTableauSelectionne(data[0].id);
      else setChargement(false);
    });
  }, []);

  useEffect(() => {
    if (!tableauSelectionne) return;
    setChargement(true);
    getStatistiques(tableauSelectionne)
      .then(setStats)
      .finally(() => setChargement(false));
  }, [tableauSelectionne]);

  const donneesGraphique = (stats?.parJour || []).map((point) => ({
    ...point,
    dateFormatee: new Date(point.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
  }));

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            Statistiques
            <BarChart3 className="w-5 h-5 text-primary-400" />
          </h1>
          <p className="text-gray-500 text-sm mt-1">Suis ta productivité au fil du temps</p>
        </div>

        {tableaux.length > 0 && (
          <select
            value={tableauSelectionne}
            onChange={(e) => setTableauSelectionne(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
          >
            {tableaux.map((t) => (
              <option key={t.id} value={t.id}>{t.nom}</option>
            ))}
          </select>
        )}
      </div>

      {tableaux.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-primary-200 text-gray-500">
          Crée d'abord un tableau pour voir tes statistiques.
        </div>
      )}

      {tableaux.length > 0 && (
        <>
          {/* Cartes de résumé */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <Card>
              <div className="flex items-center gap-3">
                <div className="bg-primary-100 p-2.5 rounded-xl">
                  <Clock className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">
                    {stats ? Math.round(stats.totalMinutes / 60 * 10) / 10 : 0}h
                  </p>
                  <p className="text-xs text-gray-500">Temps total de focus</p>
                </div>
              </div>
            </Card>
            <Card>
              <div className="flex items-center gap-3">
                <div className="bg-primary-100 p-2.5 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">{stats?.totalSessions || 0}</p>
                  <p className="text-xs text-gray-500">Sessions complétées</p>
                </div>
              </div>
            </Card>
            <Card>
              <div className="flex items-center gap-3">
                <div className="bg-primary-100 p-2.5 rounded-xl">
                  <Target className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">{stats?.sessionsAujourdHui || 0}</p>
                  <p className="text-xs text-gray-500">Sessions aujourd'hui</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Graphique */}
          <Card>
            <h2 className="font-semibold text-gray-800 mb-4">Minutes travaillées par jour</h2>

            {chargement && <div className="h-64 bg-primary-50 rounded-xl animate-pulse" />}

            {!chargement && donneesGraphique.length === 0 && (
              <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
                Aucune session terminée pour l'instant sur ce tableau.
              </div>
            )}

            {!chargement && donneesGraphique.length > 0 && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={donneesGraphique}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fef2bd" vertical={false} />
                  <XAxis dataKey="dateFormatee" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #fef2bd', fontSize: '13px' }}
                    formatter={(value) => [`${value} min`, 'Temps de focus']}
                  />
                  <Bar dataKey="minutes" fill="#f5c020" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </>
      )}
    </div>
  );
}