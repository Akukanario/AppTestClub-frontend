// src/pages/DeveloperSessionsPage.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appsAPI } from '../services/api';

type Tester = {
  id: string;
  name: string;
  avatar?: string | null;
};

type AppInfo = {
  id: string;
  title: string;
  iconUrl?: string | null;
};

type TestSession = {
  id: string;
  tester: Tester;
  app?: AppInfo | null;
};

const DeveloperSessionsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        if (!id) {
          if (mounted) setSessions([]);
          return;
        }

        const { data } = await appsAPI.getSessions(id);
        if (!mounted) return;

        const normalized: TestSession[] = (Array.isArray(data) ? data : []).map((s: any) => ({
          id: String(s.id),
          tester: {
            id: s.tester?.id ?? s.testerId ?? 'unknown',
            name: s.tester?.name ?? s.testerName ?? 'Sin nombre',
            avatar: s.tester?.avatar ?? null,
          },
          app: s.app
            ? {
                id: s.app.id ?? s.appId ?? 'app',
                title: s.app.title ?? s.appName ?? '',
                iconUrl: s.app.iconUrl ?? s.app_icon ?? null,
              }
            : null,
        }));

        setSessions(normalized);
      } catch (err) {
        console.error('Error fetching sessions:', err);
        setError('No se pudieron cargar las sesiones. Intenta más tarde.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleViewComments = useCallback(
    (appId?: string) => {
      if (!appId) return;
      navigate(`/apps/${appId}/forum`);
    },
    [navigate]
  );

  return (
    <>
      {/* Título fijo por encima de la navbar */}
      <div
        className="fixed top-0 z-50 bg-slate-transparent py-3"
        style={{ left: 'var(--sidebar-w, 256px)', right: 0 }}
      >
        <h1 className="text-2xl font-bold text-center text-white">Testers de la App</h1>
      </div>

      {/* Contenido con padding-top para no quedar debajo del título y centrado respecto al sidebar */}
      <div
        className="bg-dashboard min-h-screen p-8 fade-in"
        style={{ paddingTop: '64px', marginLeft: 'var(--sidebar-w, 256px)' }}
      >
        {loading && <p className="text-center text-slate-400 mt-6">Cargando testers...</p>}
        {!loading && error && <p className="text-red-400 text-center mt-6">{error}</p>}
        {!loading && !error && sessions.length === 0 && (
          <p className="text-slate-400 text-center mt-6">No hay testers registrados.</p>
        )}

        {!loading && !error && sessions.length > 0 && (
          <div className="flex justify-center">
            <div className="w-full max-w-[800px] px-4">
              <div className="grid gap-4 grid-cols-1 mt-4">
                {sessions.map((session: TestSession) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between bg-slate-800/50 p-4 rounded shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={session.tester.avatar || '/images/default-avatar.png'}
                        alt={session.tester.name}
                        className="w-12 h-12 rounded object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/images/default-avatar.png';
                        }}
                      />
                      <p className="font-semibold text-white">{session.tester.name}</p>
                    </div>

                    <button
                      onClick={() => handleViewComments(session.app?.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                    >
                      Ver comentarios
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default DeveloperSessionsPage;