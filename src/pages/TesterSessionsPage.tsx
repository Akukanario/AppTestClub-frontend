import { useEffect, useState } from 'react';
import { testersAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export const TesterSessionsPage = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchSessions = async () => {
    try {
      const response = await testersAPI.getMySessions();
      setSessions(response.data);
    } catch (err: any) {
      setError('Error al cargar tus sesiones');
      console.log('[fetchSessions] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Cargando sesiones...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center mt-6">{error}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Mis Sesiones de Testeo</h1>
      {sessions.length === 0 ? (
        <p className="text-slate-400 text-center">No tienes sesiones activas todavía.</p>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="flex flex-col border rounded bg-white p-3 shadow-sm"
            >
              {/* 🔹 Franja principal */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      session.app.iconUrl?.startsWith('http')
                        ? session.app.iconUrl
                        : `http://localhost:5000${session.app.iconUrl || '/default-icon.png'}`
                    }
                    alt={`Icono de ${session.app.title}`}
                    className="w-10 h-10 rounded object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/default-icon.png';
                    }}
                  />
                  <h3 className="text-base font-semibold text-slate-800">{session.app.title}</h3>
                </div>

                <button
                  onClick={() => navigate(`/apps/${session.app.id}/forum`)}
                  className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium hover:bg-blue-700 transition"
                >
                  Abrir foro
                </button>
              </div>

              {/* 🔹 Developer debajo */}
              <p className="text-xs text-slate-500 mt-2">
                Developer: {session.app.developer.name}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TesterSessionsPage;