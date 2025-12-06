import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Simplemente usamos user.avatar si existe, o fallback
  const avatarSrc = user?.avatar || '/images/default-avatar.png';

  return (
    <nav
      data-navbar
      className="fixed top-0 left-0 w-full z-30 bg-slate-900 backdrop-blur-sm text-white shadow-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-blue-400">AppTestClub</h1>
          </div>

          {user ? (
            <div className="relative flex items-center space-x-4" ref={menuRef}>
              <button
                onClick={() => setOpenMenu(!openMenu)}
                className="flex items-center gap-2 focus:outline-none"
                aria-haspopup="true"
                aria-expanded={openMenu}
                title={user.name || user.email}
              >
                <img
                  src={avatarSrc}
                  alt={user?.name ? `${user.name} avatar` : user?.email ?? 'Avatar'}
                  className="w-8 h-8 rounded-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement;
                    if (!img.dataset.fallback) {
                      img.dataset.fallback = '1';
                      img.src = '/images/default-avatar.png';
                    }
                  }}
                />
                <span className="text-slate-200 font-semibold truncate max-w-[10rem]">
                  {user.name || user.email}
                </span>
              </button>

              {openMenu && (
                <div
                  className="absolute right-0 top-12 w-48 bg-slate-900 rounded shadow-lg py-2 z-[10000]"
                  role="menu"
                  aria-label="User menu"
                >
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left text-center px-4 py-2 font-semibold"
                    style={{ color: '#FF2800' }}
                    role="menuitem"
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Iniciar Sesión
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
