import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
  });

  // cargar preferencia de tema desde localStorage
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // aplicar cambios de tema
  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // manejar notificaciones
  const toggleNotification = (type: 'email' | 'push') => {
    setNotifications(prev => ({ ...prev, [type]: !prev[type] }));
  };

  return (
    <div className="p-6 text-white">
      <h2 className="text-2xl font-bold mb-6">Configuración</h2>

      {/* Tema */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-2">Tema</h3>
        <button
          onClick={toggleTheme}
          className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition"
        >
          {darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        </button>
      </div>

      {/* Notificaciones */}
      <div>
        <h3 className="text-xl font-semibold mb-2">Notificaciones</h3>
        <label className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={notifications.email}
            onChange={() => toggleNotification('email')}
          />
          <span>Email</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={notifications.push}
            onChange={() => toggleNotification('push')}
          />
          <span>Push</span>
        </label>
      </div>
    </div>
  );
}