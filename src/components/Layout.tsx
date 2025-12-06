// frontend/src/components/Layout.tsx
import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const Layout: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('[data-navbar]');
    const side = document.querySelector<HTMLElement>('[data-sidebar]');
    const navH = Math.round(nav?.getBoundingClientRect().height ?? 64);
    const sideW = Math.round(side?.getBoundingClientRect().width ?? 256);
    document.documentElement.style.setProperty('--nav-h', `${navH}px`);
    document.documentElement.style.setProperty('--sidebar-w', `${sideW}px`);
  }, [location.pathname]);

  return (
    <div className="min-h-screen relative">
      {/* Fondo fijo con overlay (no afecta al scroll) */}
      <div aria-hidden className="fixed inset-0 -z-10">
        <img
          src="/images/dev-dark-bg.jpeg"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-slate-900/10" />
      </div>

      {/* Contenido */}
      <div className="text-slate-100">
        <Navbar />
        <div className="flex" style={{ paddingTop: 'var(--nav-h, 64px)' }}>
          <Sidebar />
          <main className="flex-1 min-h-0">
            <div className="min-h-[calc(100vh-var(--nav-h,64px))]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;