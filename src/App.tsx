import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AppsListPage from './pages/AppsListPage';
import AppDetailPage from './pages/AppDetailPage';
import AppEditPage from './pages/AppEditPage';
import TesterSessionsPage from './pages/TesterSessionsPage';
import DeveloperSessionsPage from './pages/DeveloperSessionsPage';
import PublishAppPage from './pages/PublishAppPage';
import AvailableAppsPage from './pages/AvailableAppsPage';
import MyAppsPage from './pages/MyAppsPage';
import AppTestersPage from './pages/AppTestersPage';
import TesterCommentsPage from './pages/TesterCommentsPage';
import ForumPage from './pages/forumPage'; // asegúrate que el archivo se llama exactamente ForumPage.tsx
import OnboardingPage from './pages/OnboardingPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage'; // 👈 nueva importación
import './index.css';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  console.log('ProtectedRoute', { user: !!user, isLoading, pathname: window.location.pathname });

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

const RootRedirect = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
};

const App = () => {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Públicas */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<RootRedirect />} />

            {/* Onboarding, Terms y Privacy fuera del Layout */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/terms"
              element={
                <ProtectedRoute>
                  <TermsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/privacy"
              element={
                <ProtectedRoute>
                  <PrivacyPage />
                </ProtectedRoute>
              }
            />

            {/* Protegidas con Layout */}
            <Route element={<Layout />}>
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="/apps" element={<ProtectedRoute><AppsListPage /></ProtectedRoute>} />
              <Route path="/apps/my-apps" element={<ProtectedRoute><MyAppsPage /></ProtectedRoute>} />
              <Route path="/apps/:id" element={<ProtectedRoute><AppDetailPage /></ProtectedRoute>} />
              <Route path="/apps/:id/edit" element={<ProtectedRoute><AppEditPage /></ProtectedRoute>} />
              <Route path="/apps/:id/sessions" element={<ProtectedRoute><DeveloperSessionsPage /></ProtectedRoute>} />
              <Route path="/apps/:id/testers" element={<ProtectedRoute><AppTestersPage /></ProtectedRoute>} />
              <Route path="/apps/:id/testers/:testerId/comments" element={<ProtectedRoute><TesterCommentsPage /></ProtectedRoute>} />
              <Route path="/apps/:id/forum" element={<ProtectedRoute><ForumPage /></ProtectedRoute>} />
              <Route path="/apps/available" element={<ProtectedRoute><AvailableAppsPage /></ProtectedRoute>} />
              <Route path="/apps/new" element={<ProtectedRoute><PublishAppPage /></ProtectedRoute>} />
              <Route path="/tester/sessions" element={<ProtectedRoute><TesterSessionsPage /></ProtectedRoute>} />

              {/* Catch-all protegido */}
              <Route path="*" element={<div className="p-6 text-slate-300">Página no encontrada (404)</div>} />
            </Route>

            {/* Catch-all global */}
            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
};

export default App;