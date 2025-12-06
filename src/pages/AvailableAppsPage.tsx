// src/pages/AvailableAppsPage.tsx
import { useEffect, useState } from 'react';
import { appsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface App {
  id: string;
  title: string;
  description: string;
  category: string;
  iconUrl: string;
  screenshots: string[];
  testingUrl: string;
  creatorEmail: string;
  creatorName: string;
  creatorAvatar: string;
  creatorRating: number;
  testerRequests?: { id: string; testerEmail: string; status: string }[];
  activeTestersCount?: number;
  invitelink?: string;
}

export const AvailableAppsPage = () => {
  const { user, token } = useAuth();
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedShot, setSelectedShot] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchAvailableApps = async () => {
      try {
        const res = await appsAPI.getAvailable();
        setApps(res.data);
      } catch (err) {
        setError('Error al cargar apps disponibles');
      } finally {
        setLoading(false);
      }
    };
    fetchAvailableApps();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const solicitarTester = async (appId: string) => {
    if (!token) {
      alert('Debes iniciar sesión para unirte como tester');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/apps/${appId}/testers/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: user?.email }),
      });

      if (!res.ok) {
        const errMsg = await res.text();
        throw new Error(errMsg || 'Error al enviar la solicitud');
      }

      const updated = await appsAPI.getAvailable();
      setApps(updated.data);

      alert('Solicitud enviada correctamente. Espera la aprobación del developer.');
    } catch (err) {
      console.error('[Solicitud Tester] Error:', err);
      alert('No se pudo enviar la solicitud. Intenta nuevamente.');
    }
  };

  if (loading) return <p>Cargando apps...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <>
      {/* Título centrado sobre la navbar */}
      <h1
        className="fixed top-0 z-50 left-1/2 transform -translate-x-1/2 text-green-600 font-bold text-2xl pointer-events-none"
        style={{ height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        Apps disponibles para testear
      </h1>

      {/* Contenido */}
      <div
        className="min-h-screen p-6 fade-in"
        style={{ paddingTop: '64px', marginLeft: 'var(--sidebar-w, 256px)' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apps.map((app) => {
            const hasPendingRequest = app.testerRequests?.some(
              (req) => req.testerEmail === user?.email && req.status === 'pending'
            );

            const isTester =
              app.testerRequests?.some(
                (req) => req.testerEmail === user?.email && req.status === 'approved'
              ) || !!app.invitelink;

            const isExpanded = expandedIds.includes(app.id);

            return (
              <div
                key={app.id}
                className="p-4 rounded shadow cursor-pointer hover:shadow-lg transition bg-slate-800/70"
                onClick={() => toggleExpand(app.id)}
              >
                {/* Vista resumida */}
                <div className="flex items-center gap-4">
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
                  <div>
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                      {app.title}
                      <span className="bg-green-600 text-white text-xs px-2 py-1 rounded">
                        Testers activos {app.activeTestersCount ?? 0}
                      </span>
                    </h2>
                    <p className="text-sm text-slate-400">{app.category}</p>
                  </div>
                </div>
                <p className="mt-2 text-slate-300 text-sm">{app.description}</p>

                {/* Vista expandida */}
                {isExpanded && (
                  <div className="mt-4 border-t border-slate-600 pt-3 text-sm text-slate-300">
                    {/* Capturas */}
                    {app.screenshots?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {app.screenshots.map((src, i) => (
                          <img
                            key={i}
                            src={src.startsWith('http') ? src : `http://localhost:5000${src}`}
                            alt={`Captura ${i + 1}`}
                            className="w-24 h-16 object-cover rounded cursor-pointer hover:opacity-80"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShot(
                                src.startsWith('http') ? src : `http://localhost:5000${src}`
                              );
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Botones */}
                    <div className="flex flex-col gap-2 sm:flex-row">
                      {isTester ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (app.invitelink) {
                              window.open(app.invitelink, '_blank', 'noopener,noreferrer');
                            }
                          }}
                          className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-white transition"
                        >
                          Unirse a la prueba
                        </button>
                      ) : hasPendingRequest ? (
                        <span className="text-yellow-400 text-sm">
                          Tu solicitud está pendiente de aprobación
                        </span>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            solicitarTester(app.id);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-center"
                        >
                          Unirme como Tester
                        </button>
                      )}

                      {/* Mostrar "Solicitar Acceso" solo si nunca lo ha usado */}
                      {!isTester && !hasPendingRequest && app.creatorEmail && (
                        <a
                          onClick={(e) => e.stopPropagation()}
                          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                            app.creatorEmail
                          )}&su=Solicitud de acceso a testeo&body=${encodeURIComponent(
                            `Hola,\n\nSoy ${user?.name} (${user?.email}) y me gustaría participar como tester en tu app "${app.title}".\n¿Podrías añadirme a la lista de testers autorizados en Google Play?\n\n¡Gracias!`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded text-center"
                        >
                          Solicitar Acceso
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal de captura ampliada */}
        {selectedShot && (
          <div
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
            onClick={() => setSelectedShot(null)}
          >
            <img
              src={selectedShot}
              alt="Captura ampliada"
              className="max-w-full max-h-full rounded shadow-lg"
            />
          </div>
        )}
      </div>
    </>
  );
};

export default AvailableAppsPage;