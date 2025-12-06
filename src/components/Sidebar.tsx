// src/components/Sidebar.tsx
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

interface App {
  id: string;
  title: string;
  pendingMessages?: number; // 👈 contador opcional
}

const Sidebar: React.FC = () => {
  const location = useLocation();
  const [apps, setApps] = useState<App[]>([]);

  useEffect(() => {
    const fetchApps = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('[Sidebar] No token found in localStorage');
        return;
      }

      try {
        const res = await fetch('http://localhost:5000/api/apps/my-apps', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const contentType = res.headers.get('content-type');
        if (!res.ok) {
          throw new Error(`Error HTTP ${res.status}`);
        }

        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Respuesta no es JSON');
        }

        const data = await res.json();
        setApps(data);
      } catch (error) {
        console.error('[Sidebar] Error fetching apps:', error);
      }
    };

    fetchApps();
  }, []);

  return (
    <aside className="fixed top-16 left-0 w-58 h-screen bg-slate-900/10 backdrop-blur-sm p-6 z-50">
      <h2 className="text-xl text-orange-500 font-bold mb-8">MENU PRINCIPAL</h2>
      <nav className="flex flex-col gap-4">
        <Link
          to="/dashboard"
          className={`action-button ${
            location.pathname.startsWith('/dashboard') ? 'underline text-blue-300' : ''
          }`}
        >
          Foro General
        </Link>
        <Link
          to="/apps/my-apps"
          className={`action-button ${
            location.pathname.startsWith('/apps/my-apps') ? 'underline text-blue-300' : ''
          }`}
        >
          Mis Apps
        </Link>
        <Link
          to="/apps/available"
          className={`action-button ${
            location.pathname.startsWith('/apps/available') ? 'underline text-blue-300' : ''
          }`}
        >
          Galería
        </Link>
        <Link
          to="/tester/sessions"
          className={`action-button ${
            location.pathname.startsWith('/tester/sessions') ? 'underline text-blue-300' : ''
          }`}
        >
          Sesiones Tester
        </Link>

        {/* Lista dinámica de apps con acceso solo a Developers */}
        <div className="mt-6">
          <p className="text-slate-400 text-xl text-green-500 mb-2">Sesiones Developer</p>

          {/* Botón Publicar Aplicación */}
          <Link
            to="/apps/new"
            className={`action-button ${
              location.pathname.startsWith('/apps/new') ? 'underline text-blue-300' : ''
            }`}
          >
            Publicar Aplicación +
          </Link>

          {apps.length === 0 ? (
            <p className="text-slate-500 text-xs text-yellow-500 mt-2">
              No tienes apps publicadas aún
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1 mt-2">
              {apps.map((app) => (
                <Link
                  key={app.id}
                  to={`/apps/${app.id}/sessions`}  //* ✅ ahora apunta a DeveloperSessionsPage *
                  className={`action-button whitespace-nowrap flex justify-between items-center ${
                    location.pathname.includes(`/apps/${app.id}/sessions`)
                      ? 'underline text-blue-300'
                      : ''
                  }`}
                >
                  <span>{app.title} – Developer</span>
                  {app.pendingMessages && app.pendingMessages > 0 && (
                    <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded ml-2">
                      {app.pendingMessages}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;