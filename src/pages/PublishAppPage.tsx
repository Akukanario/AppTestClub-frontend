// src/pages/PublishAppPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appsAPI } from '../services/api';

export const PublishAppPage = () => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    packageName: '',
    invitelink: '',
  });
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [screenshotFiles, setScreenshotFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setIconFile(file);
    }
  };

  const handleScreenshotsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((f) => f.type.startsWith('image/'));
    if (validImages.length > 5) {
      setError('Máximo 5 capturas de pantalla');
      return;
    }
    setScreenshotFiles(validImages);
  };

  const validatePackageName = (pkg: string) => {
    const regex = /^[a-zA-Z]+(\.[a-zA-Z0-9_]+)+$/;
    return regex.test(pkg);
  };

  const validateInvitelink = (link: string, pkg: string) => {
    return link.includes(pkg) && link.startsWith('https://play.google.com/');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (form.title.trim().length < 3) {
        throw new Error('El título debe tener al menos 3 caracteres');
      }
      if (form.description.trim().length < 10) {
        throw new Error('La descripción debe tener al menos 10 caracteres');
      }
      if (!form.category.trim()) {
        throw new Error('La categoría es obligatoria');
      }
      if (!validatePackageName(form.packageName.trim())) {
        throw new Error('El package name debe tener formato válido (ej: com.ejemplo.app)');
      }
      if (!validateInvitelink(form.invitelink.trim(), form.packageName.trim())) {
        throw new Error('El link de pruebas cerradas debe ser válido y contener el package name');
      }
      if (!iconFile) {
        throw new Error('Debes subir un icono para tu app');
      }

      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      formData.append('icon', iconFile);
      screenshotFiles.forEach((file) => {
        formData.append('screenshots', file);
      });

      const response = await appsAPI.create(formData);
      console.log('App creada:', response.data);
      navigate('/dashboard');
      window.location.reload();
    } catch (err: any) {
      setError(err.message || 'Error al publicar app');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Título fijo por encima de la navbar */}
      <div
        className="fixed top-0 z-50 bg-slate-transparent py-3"
        style={{ left: 'var(--sidebar-w, 256px)', right: 0 }}
      >
        <h1 className="text-2xl font-bold text-center text-white">Publicar Aplicación</h1>
      </div>

      {/* Contenido sin fondo, desplazado y centrado respecto al sidebar */}
      <div
        className="min-h-screen p-8 fade-in"
        style={{ paddingTop: '64px', marginLeft: 'var(--sidebar-w, 256px)' }}
      >
        <div className="flex justify-center">
          <div className="w-full max-w-2xl">
            {error && (
              <div className="text-red-400 border border-red-500/40 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
              {/* Título */}
              <div>
                <label className="block text-sm font-medium mb-1">Título</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded bg-slate-800 text-white border border-slate-600"
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-sm font-medium mb-1">Descripción</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full px-3 py-2 rounded bg-slate-800 text-white border border-slate-600"
                />
              </div>

              {/* Categoría */}
              <div>
                <label className="block text-sm font-medium mb-1">Categoría</label>
                <input
                  type="text"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded bg-slate-800 text-white border border-slate-600"
                />
              </div>

              {/* Package Name */}
              <div>
                <label className="block text-sm font-medium mb-1">Package Name</label>
                <input
                  type="text"
                  name="packageName"
                  value={form.packageName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded bg-slate-800 text-white border border-slate-600"
                />
              </div>

              {/* Link de invitación */}
              <div>
                <label className="block text-sm font-medium mb-1">Link de pruebas cerradas</label>
                <input
                  type="url"
                  name="invitelink"
                  value={form.invitelink}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded bg-slate-800 text-white border border-slate-600"
                />
              </div>

              {/* Icono */}
              <div>
                <label className="block text-sm font-medium mb-1">Icono de la app</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleIconChange}
                  className="w-full text-sm text-slate-200"
                />
                {iconFile && (
                  <img
                    src={URL.createObjectURL(iconFile)}
                    alt="Preview icono"
                    className="w-16 h-16 mt-2 rounded"
                  />
                )}
              </div>

              {/* Capturas */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Capturas de pantalla (máx. 5)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleScreenshotsChange}
                  className="w-full text-sm text-slate-200"
                />
                {screenshotFiles.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {screenshotFiles.map((file, idx) => (
                      <img
                        key={idx}
                        src={URL.createObjectURL(file)}
                        alt={`Captura ${idx + 1}`}
                        className="h-24 w-full object-cover rounded"
                      />
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 transition disabled:bg-gray-400"
              >
                {loading ? 'Publicando...' : 'Publicar App'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default PublishAppPage;