import { useNavigate } from 'react-router-dom';

const PrivacyPage = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/onboarding'); // vuelve al onboarding
  };

  return (
    <div className="min-h-screen bg-dashboard flex flex-col">
      {/* Navbar */}
      <header className="bg-slate-900 text-white px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">AppTestClub</h1>
      </header>

      {/* Contenido */}
      <main className="flex flex-1 justify-center overflow-y-auto py-8">
        <div className="bg-slate-800/80 backdrop-blur-md p-8 rounded-lg shadow-lg w-full max-w-2xl text-slate-200">
          <h2 className="text-2xl font-bold mb-6 text-center">Política de Privacidad</h2>

          <p className="mb-4">
            En AppTestClub valoramos tu privacidad y nos comprometemos a proteger tus datos personales.
          </p>

          <h3 className="font-bold mb-2">1. Información que recopilamos</h3>
          <p className="mb-4">
            Solo recopilamos la información necesaria para permitirte acceder a la plataforma mediante tu cuenta de Google. Esto incluye tu nombre y correo electrónico asociados a tu cuenta de Google.
          </p>

          <h3 className="font-bold mb-2">2. Uso de la información</h3>
          <p className="mb-4">
            La información recopilada se utiliza únicamente para: autenticar tu acceso, personalizar tu experiencia en la plataforma y mejorar nuestros servicios.
          </p>

          <h3 className="font-bold mb-2">3. Compartir información</h3>
          <p className="mb-4">
            No compartimos tus datos personales con terceros sin tu consentimiento, salvo que sea necesario para cumplir con la ley o proteger nuestros derechos.
          </p>

          <h3 className="font-bold mb-2">4. Seguridad</h3>
          <p className="mb-4">
            Implementamos medidas de seguridad para proteger tus datos contra acceso no autorizado, pérdida o alteración.
          </p>

          <h3 className="font-bold mb-2">5. Tus derechos</h3>
          <p className="mb-4">
            Puedes gestionar tu cuenta de Google y la información asociada en cualquier momento. Para cualquier consulta sobre tus datos personales, contáctanos a través de nuestro soporte.
          </p>

          <h3 className="font-bold mb-2">6. Cambios en la política</h3>
          <p className="mb-4">
            Podemos actualizar esta política de privacidad ocasionalmente. Te recomendamos revisarla periódicamente. El uso continuado de la plataforma implica la aceptación de los cambios.
          </p>

          <p className="mb-6">
            Gracias por confiar en AppTestClub y por ayudarnos a mantener una comunidad segura y respetuosa.
          </p>

          {/* Botón volver */}
          <button
            onClick={handleBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded w-full transition-colors duration-200"
          >
            Volver
          </button>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPage;
