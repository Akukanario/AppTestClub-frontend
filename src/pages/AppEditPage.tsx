import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface AppData {
  id: string;
  title: string;
  description: string;
  screenshots: string[];
}

const AppEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [app, setApp] = useState<AppData | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApp = async () => {
      if (!id || !token) return;
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:5000/api/apps/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Error al cargar la app');
        const data = await res.json();
        setApp(data);
        setTitle(data.title);
        setDescription(data.description);
        setScreenshots(data.screenshots || []);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'No se pudo cargar la app');
      } finally {
        setLoading(false);
      }
    };
    fetchApp();
  }, [id, token]);

  const handleSave = async () => {
    if (!id || !token) return;
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:5000/api/apps/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, screenshots }),
      });
      if (!res.ok) throw new Error('Error al guardar cambios');
      alert('Cambios guardados correctamente');
      navigate(`/apps/${id}`);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'No se pudo guardar la app');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !token) return;
    const confirmed = window.confirm(
      '¿Seguro que quieres eliminar esta aplicación? Esta acción no se puede deshacer.'
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`http://localhost:5000/api/apps/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al eliminar la app');
      alert('Aplicación eliminada');
      navigate('/apps');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'No se pudo eliminar la app');
    }
  };

  const handleScreenshotUpload = async (files: FileList | null) => {
    if (!files || !id || !token) return;
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('screenshots', file));

    try {
      const res = await fetch(
        `http://localhost:5000/api/apps/${id}/screenshots`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );
      if (!res.ok) throw new Error('Error al subir capturas');
      const uploaded: string[] = await res.json();
      setScreenshots(uploaded);
      alert('Capturas actualizadas');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'No se pudieron subir las capturas');
    }
  };

  if (loading) return <p className="p-6 text-center">Cargando aplicación...</p>;
  if (error) return <p className="p-6 text-center text-red-500">{error}</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Editar aplicación</h2>

      <div className="flex flex-col gap-4">
        <label className="font-semibold">Título</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border rounded px-3 py-2 w-full"
        />

        <label className="font-semibold">Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border rounded px-3 py-2 h-32 resize-none w-full"
        />

        <label className="font-semibold mt-4">Capturas actuales</label>
        <div className="flex flex-wrap gap-4">
          {screenshots.map((url, idx) => {
            const fullUrl = url.startsWith('http') ? url : `http://localhost:5000${url}`;
            return (
              <img
                key={idx}
                src={fullUrl}
                alt={`Captura ${idx + 1}`}
                className="w-32 h-20 object-cover rounded shadow cursor-pointer hover:scale-105 transition-transform"
                onClick={() => window.open(fullUrl, '_blank')}
              />
            );
          })}
        </div>

        <label className="font-semibold mt-4">
          Subir nuevas capturas (reemplaza las anteriores)
        </label>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleScreenshotUpload(e.target.files)}
          className="mt-2"
        />
      </div>

      <div className="flex gap-4 mt-8">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50"
        >
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
        >
          Eliminar aplicación
        </button>
      </div>
    </div>
  );
};

export default AppEditPage;
