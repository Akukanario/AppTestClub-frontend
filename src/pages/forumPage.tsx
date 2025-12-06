// src/pages/ForumPage.tsx
import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EmojiPicker, { Theme } from 'emoji-picker-react';

interface User { id: string; email: string; name?: string; avatar?: string; }
interface FeedbackReply { id: string; content: string; createdAt: string; author: User; }
interface Feedback { id: string; content: string; createdAt: string; tester: User; replies: FeedbackReply[]; }
interface AppData {
  id: string;
  title: string;
  description: string;
  category: string;
  iconUrl: string;
  screenshots: string[];
  feedbacks: Feedback[];
}

const safeClone = <T,>(obj: T): T => {
  try {
    if (typeof structuredClone === 'function') return structuredClone(obj);
  } catch {}
  return JSON.parse(JSON.stringify(obj));
};

const ForumPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token, user } = useAuth();

  const [appData, setAppData] = useState<AppData | null>(null);
  const [newComment, setNewComment] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputBarRef = useRef<HTMLDivElement | null>(null);
  const leftShotsRef = useRef<HTMLDivElement | null>(null);
  const rightShotsRef = useRef<HTMLDivElement | null>(null);

  const [inputH, setInputH] = useState(0);
  const [leftW, setLeftW] = useState(0);
  const [rightW, setRightW] = useState(0);

  // -----------------------------
  // Cargar app y comentarios
  // -----------------------------
  useEffect(() => {
    const load = async () => {
      if (!id || !token) return;
      try {
        const res = await fetch(`http://localhost:5000/api/apps/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        // aseguramos que todos los testers tengan avatar (aunque sea fallback)
        data.feedbacks = data.feedbacks.map((fb: Feedback) => ({
          ...fb,
          tester: { ...fb.tester, avatar: fb.tester.avatar ?? '/images/default-avatar.png' },
        }));
        setAppData(safeClone(data));
      } catch (e) {
        console.error('ForumPage: error loading app data', e);
      }
    };
    load();
  }, [id, token]);

  // -----------------------------
  // Layout dinámico
  // -----------------------------
  useEffect(() => {
    const measure = () => {
      setInputH(inputBarRef.current?.offsetHeight ?? 0);

      if (leftShotsRef.current) {
        const rect = leftShotsRef.current.getBoundingClientRect();
        setLeftW(rect.width);
      } else setLeftW(0);

      if (rightShotsRef.current) {
        const rect = rightShotsRef.current.getBoundingClientRect();
        setRightW(rect.width);
      } else setRightW(0);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    if (!inputBarRef.current) return;
    const obs = new ResizeObserver(() => setInputH(inputBarRef.current?.offsetHeight ?? 0));
    obs.observe(inputBarRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--input-h', `${inputH}px`);
  }, [inputH]);

  // -----------------------------
  // Agrupar feedback por fecha
  // -----------------------------
  const groupByDate = (feedbacks: Feedback[]) => {
    const sorted = [...feedbacks].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    return sorted.reduce((groups: Record<string, Feedback[]>, fb) => {
      const dateKey = new Date(fb.createdAt).toLocaleDateString('es-ES', {
        day: 'numeric', month: 'long', year: 'numeric',
      });
      (groups[dateKey] ||= []).push(fb);
      return groups;
    }, {});
  };

  const ensureLastVisible = useCallback(() => {
    const c = containerRef.current;
    if (!c) return;
    c.scrollTop = c.scrollHeight;
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      containerRef.current!.scrollTop = containerRef.current!.scrollHeight;
    }));
  }, [appData?.feedbacks.length]);

  const handleAddComment = async () => {
    if (!newComment.trim() || !id) return;
    try {
      const res = await fetch(`http://localhost:5000/api/apps/${id}/forum`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ testerId: user?.id, content: newComment }),
      });
      const created = await res.json();
      if (!res.ok) return;

      // aseguramos avatar del nuevo comentario
      created.tester.avatar = created.tester.avatar ?? '/images/default-avatar.png';

      setAppData(prev =>
        prev ? { ...prev, feedbacks: [...(prev.feedbacks ?? []), safeClone(created)] } : prev
      );
      setNewComment('');
      setTimeout(ensureLastVisible, 60);
    } catch (e) {
      console.error('ForumPage: error posting comment', e);
    }
  };

  if (!appData) return <p className="p-6">Cargando foro...</p>;

  const dateGroups = groupByDate(appData.feedbacks ?? []);
  const groupEntries = Object.entries(dateGroups);

  const shots = appData.screenshots ?? [];
  const leftShots = shots.slice(0, 2);
  const rightShots = shots.slice(2, 4);

  const sidebarW = 'var(--sidebar-w,256px)';
  const leftCapturesWidth = leftW || 224;
  const rightCapturesWidth = rightW || 224;
  const gap = 24;
  const centerLeft = `calc(${sidebarW} + ${leftCapturesWidth}px + ${gap}px)`;
  const centerWidth = `calc(100% - ${sidebarW} - ${leftCapturesWidth}px - ${rightCapturesWidth}px - ${gap * 2}px)`;

  return (
    <div className="relative h-full w-full">
      {/* Título */}
      <div className="fixed top-0 left-0 w-full z-40 text-center bg-transparent pointer-events-none">
        <h2 className="text-4xl font-bold text-white py-2">{appData.title}</h2>
      </div>

      {/* Capturas izquierda */}
      <div
        ref={leftShotsRef}
        className="hidden lg:flex fixed top-[var(--nav-h,64px)] left-[var(--sidebar-w,256px)] flex-col gap-4 z-30"
        style={{ paddingTop: 4 }}
      >
        {leftShots.map((src, i) => (
          <img
            key={i}
            src={`http://localhost:5000${src}`}
            className="w-56 object-contain rounded shadow"
            onError={e => (e.currentTarget.style.display = 'none')}
            alt={`left-shot-${i}`}
          />
        ))}
      </div>

      {/* Capturas derecha */}
      <div
        ref={rightShotsRef}
        className="hidden lg:flex fixed top-[var(--nav-h,64px)] right-4 flex-col gap-4 z-20"
        style={{ paddingTop: 4 }}
      >
        {rightShots.map((src, i) => (
          <img
            key={i}
            src={`http://localhost:5000${src}`}
            className="w-56 object-contain rounded shadow"
            onError={e => (e.currentTarget.style.display = 'none')}
            alt={`right-shot-${i}`}
          />
        ))}
      </div>

      {/* Contenedor del foro */}
      <div
        ref={containerRef}
        className="absolute top-16px z-20"
        style={{
          left: centerLeft,
          width: centerWidth,
          paddingBottom: inputH + 48,
          maxHeight: `calc(100vh - var(--nav-h,0px) - var(--input-h,4px) - 16px)`,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
        }}
      >
        {groupEntries.map(([date, feedbacks]) => (
          <section key={date} className="space-y-4 px-2">
            <div className="sticky top-0 z-10">
              <div className="flex items-center gap-4 w-full bg-slate-900/90 py-1">
                <div className="flex-1 border-t-2 border-yellow-400" />
                <span className="bg-yellow-400/20 px-4 py-1 rounded-full text-yellow-300 font-semibold shadow">
                  {date}
                </span>
                <div className="flex-1 border-t-2 border-yellow-400" />
              </div>
            </div>

            {feedbacks.map((fb) => {
              const avatarSrc = fb.tester.avatar || '/images/default-avatar.png';
              return (
                <article key={fb.id} className="flex gap-3 p-3 bg-slate-700/80 rounded-lg shadow">
                  <div className="w-10 h-10 rounded-full flex-shrink-0">
                    <img
                      src={avatarSrc}
                      alt={fb.tester.name ? `${fb.tester.name} avatar` : fb.tester.email}
                      className="w-10 h-10 rounded-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (!img.dataset.fallback) {
                          img.dataset.fallback = '1';
                          img.src = '/images/default-avatar.png';
                        }
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm text-slate-300 mb-1">
                      <span className="font-semibold text-blue-400">
                        {fb.tester.name ?? fb.tester.email}
                      </span>
                      <span>·</span>
                      <span>
                        {new Date(fb.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-white break-words break-all whitespace-pre-wrap max-w-full">
                      {fb.content}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>
        ))}
      </div>

      {/* Input fijo inferior */}
      <div
        ref={inputBarRef}
        className="fixed bottom-0 left-[var(--sidebar-w,256px)] right-0 z-50 shadow-lg"
        style={{ background: 'transparent', backdropFilter: 'none' }}
      >
        <div className="mx-auto max-w-2xl p-4 flex items-center gap-3 relative">
          <img
            src={`http://localhost:5000${appData.iconUrl}`}
            className="w-10 h-10 rounded"
            onError={e => (e.currentTarget.style.display='none')}
            alt="Icono app"
          />

          <div className="flex-1 flex items-center gap-2">
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Escribe tu comentario..."
              className="flex-1 border rounded px-3 py-2 h-12 resize-none bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={() => setShowEmojiPicker(s => !s)}
              className="px-3 py-2 bg-slate-700/70 text-white rounded hover:bg-slate-600 transition"
              aria-label="Abrir selector de emojis"
            >
              🙂
            </button>

            <button
              onClick={handleAddComment}
              className="px-4 py-2 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 transition"
            >
              Enviar
            </button>
          </div>

          {showEmojiPicker && (
            <div className="absolute bottom-16 right-0 bg-white rounded shadow-lg z-[9999]">
              <EmojiPicker
                onEmojiClick={(emojiData: any) => {
                  setNewComment(v => v + emojiData.emoji);
                  setShowEmojiPicker(false);
                }}
                theme={Theme.DARK}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForumPage;
