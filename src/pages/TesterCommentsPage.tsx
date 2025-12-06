import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { appsAPI } from '../services/api';

export const TesterCommentsPage = () => {
  const { id, testerId } = useParams<{ id: string; testerId: string }>();
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeedbacks = async () => {
    try {
      const response = await appsAPI.getFeedbacksForTester(id!, testerId!);
      setComments(response.data);

      // 👇 marcar como entregados al entrar
      await appsAPI.markFeedbacksDelivered(id!, testerId!);
    } catch (err: any) {
      setError('Error al cargar comentarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, [id, testerId]);

  if (loading) return <div className="flex items-center justify-center h-screen">Cargando comentarios...</div>;
  if (error) return <div className="text-red-500 text-center mt-6">{error}</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-center">Comentarios del Tester</h1>

      {comments.length === 0 ? (
        <p className="text-slate-400 text-center">No hay comentarios aún.</p>
      ) : (
        <div className="space-y-4">
          {comments.map((fb) => (
            <div key={fb.id} className="bg-white border rounded-lg shadow-sm p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="inline-block px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded">
                  Tester
                </span>
                <p className="text-xs text-slate-500">
                  {new Date(fb.createdAt).toLocaleString()}
                </p>
              </div>

              <p className="text-sm text-slate-700 mb-2">{fb.content}</p>

              {fb.developerReply && (
                <div className="mt-3 p-3 border rounded bg-green-50">
                  <p className="text-xs text-green-700 font-semibold mb-1">
                    Respuesta del developer
                  </p>
                  <p className="text-sm text-green-700">{fb.developerReply}</p>
                </div>
              )}

              {/* 👇 Estado estilo WhatsApp */}
              <div className="flex justify-end text-xs mt-2">
                {fb.readAt ? (
                  <span className="text-blue-500">✔✔ leído</span>
                ) : fb.deliveredAt ? (
                  <span className="text-slate-500">✔✔ entregado</span>
                ) : (
                  <span className="text-slate-500">✔ enviado</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TesterCommentsPage;