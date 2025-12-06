import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return <div className="p-6 text-white">No hay datos de usuario disponibles.</div>;
  }

  return (
    <div className="p-6 text-white">
      <h2 className="text-2xl font-bold mb-6">Mi cuenta</h2>

      <div className="flex items-center gap-6">
        <img
          src={user.avatar || '/images/default-avatar.png'}
          alt="Avatar de Google"
          className="w-24 h-24 rounded-full object-cover border-2 border-blue-400"
        />
        <div>
          <p className="text-lg">
            <strong>Nombre:</strong> {user.name}
          </p>
          <p className="text-lg">
            <strong>Email:</strong> {user.email}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-2">Información adicional</h3>
        <ul className="list-disc list-inside text-slate-300">
          <li>ID de usuario: {user.id}</li>
          <li>Proveedor: Google</li>
        </ul>
      </div>
    </div>
  );
}