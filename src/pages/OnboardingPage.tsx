import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';

const OnboardingPage = () => {
  const { user, acceptTerms } = useAuth();
  const navigate = useNavigate();

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const handleAccept = async () => {
    if (!acceptedTerms || !acceptedPrivacy) {
      alert('Debes aceptar ambos requisitos para continuar.');
      return;
    }

    try {
      await acceptTerms();        // ✅ actualiza en backend y contexto
      navigate('/dashboard');     // ✅ redirige a DashboardPage
    } catch (err) {
      console.error('[ONBOARDING] Error al aceptar términos:', err);
    }
  };

  return (
    <div className="min-h-screen bg-dashboard flex flex-col">
      {/* Navbar */}
      <header className="bg-slate-900 text-white px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">AppTestClub</h1>
      </header>

      {/* Contenido */}
      <main className="flex flex-1 items-center justify-center">
        <div className="bg-slate-800/80 backdrop-blur-md p-8 rounded-lg shadow-lg w-full max-w-md text-slate-200">
          <h2 className="text-2xl font-bold mb-6 text-center">Bienvenido {user?.name}</h2>
          <p className="text-slate-300 mb-6 text-center">
            Antes de continuar, debes aceptar nuestros términos y condiciones y la política de privacidad.
          </p>

          {/* Checkbox términos */}
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              id="terms"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="terms" className="text-sm">
              He leído y acepto los{' '}
              <Link to="/terms" className="underline hover:text-slate-100">
                términos y condiciones
              </Link>
            </label>
          </div>

          {/* Checkbox privacidad */}
          <div className="flex items-center mb-6">
            <input
              type="checkbox"
              id="privacy"
              checked={acceptedPrivacy}
              onChange={(e) => setAcceptedPrivacy(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="privacy" className="text-sm">
              He leído y acepto la{' '}
              <Link to="/privacy" className="underline hover:text-slate-100">
                política de privacidad
              </Link>
            </label>
          </div>

          {/* Botón aceptar */}
          <button
            onClick={handleAccept}
            disabled={!acceptedTerms || !acceptedPrivacy}
            className={`px-6 py-2 rounded w-full ${
              acceptedTerms && acceptedPrivacy
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-600 text-gray-300 cursor-not-allowed'
            }`}
          >
            Aceptar
          </button>
        </div>
      </main>
    </div>
  );
};

export default OnboardingPage;