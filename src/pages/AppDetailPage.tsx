import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface TesterRequest {
  id: string;
  testerEmail: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface App {
  id: string;
  title: string;
  description: string;
  category: string;
  iconUrl?: string;
  screenshots?: string[];
  invitelink?: string;
  developer: { email: string };
  testerRequests?: TesterRequest[];
}

export const AppDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [app, setApp] = useState<App | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApp = async () => {
      try {
        if (!id) return;
        const res = await appsAPI.getById(id);
        setApp(res.data);
      } catch (err) {
        console.error(err);
        setError('Error al cargar la app');
      } finally {
        setLoading(false);
      }
    };

    fetchApp();
  }, [id]);

  const aprobarSolicitud = async (appId: string, requestId: string) => {
    if (!token) {
      alert('Debes iniciar sesión');
      return;
    }

    try {
      await fetch(`http://localhost:5000/api/apps/${appId}/testers/${requestId}/approve`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const res = await appsAPI.getById(appId);
      setApp(res.data);

      alert('Tester añadido correctamente');
    } catch (err) {
      console.error('[Aprobar Tester] Error:', err);
      alert('No se pudo aprobar la solicitud');
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm('¿Seguro que quieres eliminar esta app?')) return;

    try {
      await appsAPI.delete(id);
      alert('App eliminada correctamente');
      navigate('/apps/my-apps');
    } catch (err) {
      console.error('[AppDetailPage] Error deleting app:', err);
      alert('Error al eliminar la app');
    }
  };

  if (loading) return <p className="text-center">Cargando app...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!app) return <p>No se encontró la app</p>;

  const activeTestersCount =
    app.testerRequests?.filter((r) => r.status === 'approved').length || 0;

  const pendingRequests =
    app.testerRequests?.filter((r) => r.status === 'pending').length || 0;

  return (
    <div className="p-6 max-w-3xl mx-auto fade-in">
      {/* CARD PRINCIPAL */}
      <div className="bg-slate-800/70 backdrop-blur-md rounded-lg shadow-xl p-6 border border-slate-700/50">

        {/* ICONO + INFO */}
        <div className="flex items-center gap-4 mb-6 justify-center flex-wrap">
          <img
            src={
              app.iconUrl?.startsWith('http')
                ? app.iconUrl
                : `http://localhost:5000${app.iconUrl || '/default-icon.png'}`
            }
            alt={app.title}
            className="w-20 h-20 rounded-lg object-cover shadow"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/default-icon.png';
            }}
          />

          <div>
            <h1 className="text-3xl font-bold text-white">{app.title}</h1>
            <p className="text-slate-300">{app.category}</p>

            <div className="flex gap-3 mt-2">
              <span className="bg-green-600 text-white text-xs px-2 py-1 rounded">
                Testers activos: {activeTestersCount}
              </span>

              {pendingRequests > 0 && (
                <span className="bg-yellow-500 text-black text-xs px-2 py-1 rounded animate-pulse">
                  Solicitudes pendientes: {pendingRequests}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* DESCRIPCIÓN */}
        <p className="text-slate-200 mb-6 leading-relaxed">{app.description}</p>

        {/* BOTONES SUPERIORES */}
        <div className=" flex gap-3 mb-6 flex-wrap justify-center">

          {/* EDITAR */}
          <button
            onClick={() => navigate(`/apps/${id}/edit`)}
            className="w-32 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white transition"
          >
            Editar
          </button>

          {/* ELIMINAR */}
          <button
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-white transition"
          >
            Borrar
          </button>

          {/* INVITELINK 
          {app.invitelink && (
            <button
              onClick={() => window.open(app.invitelink, '_blank')}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-white transition"
            >
              Unirse a la prueba
            </button>
          )}*/}

          {/* FORO */}
          <button
            onClick={() => navigate(`/apps/${id}/forum`)}
            className="bg-purple-700 hover:bg-purple-600 px-4 py-2 rounded text-white transition"
          >
            Foro de pruebas
          </button>
        </div>

        {/* SOLICITUDES DE TESTERS */}
        <h2 className="text-2xl font-semibold text-yellow-500 mb-3 justify-center flex">Solicitudes de testers</h2>

        {app.testerRequests && app.testerRequests.length > 0 ? (
          <ul className="space-y-3">
            {app.testerRequests.map((request) => (
              <li
                key={request.id}
                className="bg-slate-700/50 p-3 rounded flex justify-between items-center border border-slate-600"
              >
                <span className="text-slate-200">
                  {request.testerEmail} —{' '}
                  <span
                    className={
                      request.status === 'pending'
                        ? 'text-yellow-400'
                        : request.status === 'approved'
                        ? 'text-green-400'
                        : 'text-red-400'
                    }
                  >
                    {request.status}
                  </span>
                </span>

                {request.status === 'pending' && (
                  <button
                    onClick={() => aprobarSolicitud(app.id, request.id)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded transition"
                  >
                    Aprobar
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-400">No hay solicitudes pendientes</p>
        )}
      </div>
    </div>
  );
};

export default AppDetailPage;
