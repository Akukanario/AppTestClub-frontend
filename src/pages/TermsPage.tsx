import { useNavigate } from 'react-router-dom';

const TermsPage = () => {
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
          <h2 className="text-2xl font-bold mb-6 text-center">Términos y Condiciones</h2>

          <p className="mb-4">
            Bienvenido a AppTestClub. Al utilizar nuestra plataforma, aceptas los siguientes términos y condiciones:
          </p>

          <h3 className="font-bold mb-2">1. Uso de la plataforma</h3>
          <p className="mb-4">
            AppTestClub es una comunidad para testers y desarrolladores. Debes usarla de manera respetuosa y responsable. Está prohibido publicar contenido ofensivo, discriminatorio o ilegal.
          </p>

          <h3 className="font-bold mb-2">2. Acceso mediante Google</h3>
          <p className="mb-4">
            Para acceder a AppTestClub, utilizas tu cuenta de Google. No compartas tu información de acceso y eres responsable de mantener segura tu cuenta de Google.
          </p>

          <h3 className="font-bold mb-2">3. Contenido generado por usuarios</h3>
          <p className="mb-4">
            Todo contenido que publiques debe ser apropiado para todos los públicos. Nos reservamos el derecho de eliminar contenido que viole estas normas.
          </p>

          <h3 className="font-bold mb-2">4. Privacidad</h3>
          <p className="mb-4">
            Respetamos tu privacidad y manejamos tu información de forma segura y responsable, según nuestra política interna de privacidad.
          </p>

          <h3 className="font-bold mb-2">5. Responsabilidad</h3>
          <p className="mb-4">
            AppTestClub no se hace responsable de daños indirectos o pérdidas derivadas del uso de la plataforma. Usa la plataforma bajo tu propia responsabilidad.
          </p>

          <h3 className="font-bold mb-2">6. Modificaciones</h3>
          <p className="mb-4">
            Podemos actualizar estos términos ocasionalmente. Te recomendamos revisar esta sección periódicamente. El uso continuado de la plataforma implica la aceptación de los cambios.
          </p>

          <p className="mb-6">
            Gracias por ser parte de AppTestClub y por contribuir a una comunidad respetuosa y segura.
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

export default TermsPage;
