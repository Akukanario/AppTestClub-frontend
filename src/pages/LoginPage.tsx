import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      const credential = credentialResponse.credential;
      if (!credential) {
        console.error('[GOOGLE LOGIN] No se recibió credential');
        return;
      }

      if (process.env.NODE_ENV === 'development') {
        console.log(
          '[GOOGLE LOGIN] Credential (primeros 50 chars):',
          credential.substring(0, 50) + '...'
        );
      }

      const user = await login(credential);
      if (user.acceptedTerms) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch (error) {
      console.error('[GOOGLE LOGIN] Falló el login:', error);
    }
  };

  return (
    <div className="min-h-screen bg-dashboard flex items-center justify-center">
      <div className="bg-slate-800/80 backdrop-blur-md p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-6 text-center">AppTestClub</h2>

        <div className="text-slate-300 text-center mb-8 space-y-2">
          <p>Conecta desarrolladores con testers para Play Console</p>
          <p>Usa la galería para unirte como testers</p>
          <p>.... un lugar de encuentro .....</p>
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => console.error('[GOOGLE LOGIN] Login Failed')}
            theme="outline"
            size="large"
            text="signin_with"
            shape="rectangular"
            logo_alignment="left"
            aria-label="Iniciar sesión con Google"
          />
        </div>

        {isLoading && <p className="text-center mt-4 text-slate-400">Cargando...</p>}
      </div>
    </div>
  );
};

export default LoginPage;
