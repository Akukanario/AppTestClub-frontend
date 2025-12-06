import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface TesterRequest {
  id: string;
  testerEmail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface App {
  id: string;
  title: string;
  description?: string;
  category?: string;
  iconUrl?: string;
  testerRequests?: TesterRequest[];
}

const MyAppsPage: React.FC = () => {
  const { user } = useAuth();
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const response = await appsAPI.getMyApps(); // 👈 llama al backend /apps/my-apps
        setApps(response.data);
      } catch (err) {
        console.error('[MyAppsPage] Error fetching apps:', err);
        setError('Error al cargar tus aplicaciones');
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'DEVELOPER') {
      fetchApps();
    } else {
      setLoading(false);
      setApps([]);
    }
  }, [user]);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Cargando apps...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center mt-6">{error}</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Mis Aplicaciones</h1>

      {apps.length === 0 ? (
        <p className="text-slate-400 text-center text-yellow-500">Aún no has subido ninguna aplicación.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {apps.map((app) => {
            const pendingCount =
              app.testerRequests?.filter((r) => r.status === 'pending').length || 0;
            const activeCount =
              app.testerRequests?.filter((r) => r.status === 'approved').length || 0;

            return (
              <div
                key={app.id}
                className="card fade-in bg-slate-800 p-4 rounded shadow hover:shadow-lg transition"
              >
                {/* 🔹 Cabecera con icono, título y testers activos */}
                <div className="flex items-center gap-4 mb-2">
                  <img
                    src={
                      app.iconUrl?.startsWith('http')
                        ? app.iconUrl
                        : `http://localhost:5000${app.iconUrl || '/default-icon.png'}`
                    }
                    alt={`Icono de ${app.title}`}
                    className="w-12 h-12 rounded object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/default-icon.png';
                    }}
                  />
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    {app.title}
                    {activeCount > 0 && (
                      <span className="inline-block bg-green-600 text-white text-xs px-3 py-1 rounded-full">
                        {activeCount} activo(s)
                      </span>
                    )}
                  </h3>
                </div>

                {/* 🔹 Descripción y categoría */}
                <p className="text-sm text-slate-300 mb-2">{app.description}</p>
                <span className="text-xs text-slate-400 block text-center">
                  Categoría: {app.category || 'Sin categoría'}
                </span>

                {/* 🔹 Pendientes centrados */}
                {pendingCount > 0 && (
                  <div className="mt-2 flex justify-center">
                    <span className="inline-block bg-yellow-500 text-black text-xs px-3 py-1 rounded-full">
                      {pendingCount} pendiente(s)
                    </span>
                  </div>
                )}

                {/* 🔹 Botón centrado */}
                <div className="mt-4 flex justify-center">
                  <button
                    className="action-button"
                    onClick={() => navigate(`/apps/${app.id}`)}
                  >
                    Ver detalles
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAppsPage;