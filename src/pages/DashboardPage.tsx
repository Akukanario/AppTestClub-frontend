import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import EmojiPicker, { Theme } from 'emoji-picker-react';
import '../styles/Styles.css';

interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  role?: 'DEVELOPER' | 'TESTER';
  developerRating?: number;
  testerRating?: number;
}
interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: User;
}

const safeClone = <T,>(obj: T): T => {
  try {
    if (typeof (structuredClone as any) === 'function') return (structuredClone as any)(obj);
  } catch {}
  return JSON.parse(JSON.stringify(obj));
};

const DashboardPage: React.FC = () => {
  const { token, user, isLoading } = useAuth();

  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingForum, setLoadingForum] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);

  const headerRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputBarRef = useRef<HTMLDivElement | null>(null);
  const [navH, setNavH] = useState(64);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/forum/general', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setComments(safeClone(data));
      } catch (e) {
        console.error('DashboardPage: error loading forum', e);
      } finally {
        setLoadingForum(false);
      }
    };
    load();
  }, [token]);

  useEffect(() => {
    if (!user?.id) return;
    const key = `forum_welcome_seen_${user.id}`;
    const seen = localStorage.getItem(key);
    setShowWelcome(!seen);
  }, [user?.id]);

  const markWelcomeSeen = useCallback(() => {
    if (!user?.id) return;
    localStorage.setItem(`forum_welcome_seen_${user.id}`, '1');
    setShowWelcome(false);
  }, [user?.id]);

  const ensureLastFullyVisible = useCallback(() => {
    const c = containerRef.current;
    const inputEl = inputBarRef.current;
    if (!c) return;
    const items = c.querySelectorAll<HTMLElement>('[id^="comment-"]');
    if (!items.length) return;
    const last = items[items.length - 1];

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try { last.scrollIntoView({ block: 'end', behavior: 'auto' }); } catch {}
        const lastRect = last.getBoundingClientRect();
        const containerRect = c.getBoundingClientRect();
        const inputH = inputEl?.offsetHeight ?? 0;
        const MARGIN = 12;
        const allowedBottom = containerRect.bottom - inputH - MARGIN;
        if (lastRect.bottom > allowedBottom) {
          c.scrollTop += Math.ceil(lastRect.bottom - allowedBottom);
        } else if (lastRect.top < containerRect.top + MARGIN) {
          c.scrollTop -= Math.ceil((containerRect.top + MARGIN) - lastRect.top);
        }
      });
    });
  }, []);

  const handleAddComment = async () => {
    setErrorMsg(null);
    const content = newComment.trim();
    if (!content) {
      setErrorMsg('Escribe algo antes de enviar.');
      return;
    }
    if (!user?.id) {
      setErrorMsg('No hay usuario autenticado.');
      return;
    }
    if (!token) {
      setErrorMsg('Sesión no válida. Vuelve a iniciar sesión.');
      return;
    }

    try {
      setSending(true);
      const res = await fetch('http://localhost:5000/api/forum/general', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ authorId: user.id, content }),
      });
      const created = await res.json();
      if (!res.ok) {
        setErrorMsg(created?.message || `Error ${res.status} al publicar`);
        return;
      }
      if (!created?.id) {
        setErrorMsg('Respuesta sin ID. Revisa el backend.');
        return;
      }

      setComments(prev => [...prev, safeClone(created)]);
      setNewComment('');
      markWelcomeSeen();
      setTimeout(() => ensureLastFullyVisible(), 40);
    } catch (e) {
      console.error('POST /forum/general error', e);
      setErrorMsg('No se pudo conectar con el servidor.');
    } finally {
      setSending(false);
    }
  };

  const scrollToLastVisible = useCallback(() => {
    const c = containerRef.current;
    if (!c) return;
    c.scrollTop = c.scrollHeight - c.clientHeight;
  }, []);

  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const navVar = css.getPropertyValue('--nav-h').trim();
    const parsePx = (v: string, fallback: number) =>
      v.endsWith('px') ? parseFloat(v) : (Number(v) || fallback);
    const parsedNav = parsePx(navVar || '', navH);
    if (!Number.isNaN(parsedNav)) setNavH(parsedNav);
  }, [navH]);

  // Layout y sticky headers
  useEffect(() => {
    const MIN_PADDING_BOTTOM = 120;
    const EXTRA_MARGIN = 80;

    const updateLayout = () => {
      const headerEl = headerRef.current;
      const containerEl = containerRef.current;
      const inputEl = inputBarRef.current;
      if (!headerEl || !containerEl || !inputEl) return;

      const headerBottom = Math.round(headerEl.getBoundingClientRect().bottom);
      const inputHLocal = inputEl.offsetHeight || 0;
      const availableH = Math.max(160, window.innerHeight - headerBottom - inputHLocal);

      const maxContainerPx = 48 * 16; // 48rem
      const viewportW = window.innerWidth;
      const extra = 64;
      const computedWidth = viewportW < (maxContainerPx + extra)
        ? `calc(100% - ${extra}px)`
        : `${maxContainerPx}px`;

      containerEl.style.boxSizing = 'border-box';
      containerEl.style.height = `${availableH}px`;
      containerEl.style.overflowY = 'auto';
      containerEl.style.width = computedWidth;
      containerEl.style.marginLeft = 'auto';
      containerEl.style.marginRight = 'auto';

      const pb = Math.max(inputHLocal + EXTRA_MARGIN, MIN_PADDING_BOTTOM);
      containerEl.style.paddingBottom = `${pb}px`;
      (containerEl as any).style.scrollPaddingBottom = `${pb}px`;

      const containerRect = containerEl.getBoundingClientRect();
      const topRelative = Math.max(0, headerBottom - Math.round(containerRect.top));

      const STICKY_Z = 60;
      containerEl.querySelectorAll<HTMLElement>('.sticky').forEach(s => {
        s.style.position = 'sticky';
        s.style.top = `${topRelative}px`;
        s.style.zIndex = `${STICKY_Z}`;
        s.style.background = s.style.background || 'rgba(15,23,42,0.95)';
      });

      (containerEl as any).style.scrollPaddingTop = `${topRelative + 8}px`;
      document.documentElement.style.setProperty('--forum-sticky-top', `${topRelative}px`);
      document.documentElement.style.setProperty('--forum-content-width', computedWidth);

      setTimeout(() => ensureLastFullyVisible(), 20);
    };

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    updateLayout();
    window.addEventListener('resize', updateLayout);
    const ro = new ResizeObserver(updateLayout);
    if (headerRef.current) ro.observe(headerRef.current);
    if (inputBarRef.current) ro.observe(inputBarRef.current);
    setTimeout(scrollToLastVisible, 60);

    return () => {
      window.removeEventListener('resize', updateLayout);
      ro.disconnect();
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [ensureLastFullyVisible, scrollToLastVisible]);

  // Agrupar comentarios por fecha
  const groupByDate = (list: Comment[]) => {
    const sorted = [...list].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    return sorted.reduce((groups: Record<string, Comment[]>, c) => {
      const dateKey = new Date(c.createdAt).toLocaleDateString('es-ES', {
        day: 'numeric', month: 'long', year: 'numeric',
      });
      (groups[dateKey] ||= []).push(c);
      return groups;
    }, {});
  };
  const dateGroups = groupByDate(comments);
  const groupEntries = Object.entries(dateGroups);

  if (isLoading || !user) return <p className="text-slate-400 p-6">Cargando perfil...</p>;

  return (
    <div className="w-full overflow-hidden relative text-white">
      <div className="fixed inset-0 -z-10 bg-dashboard bg-cover bg-center " />

      <div
        ref={headerRef}
        data-forum-header="true"
        className="fixed z-40 w-full bg-slate-900/85 backdrop-blur shadow-lg"
        style={{ top: `${navH}px` }}
      >
        <div style={{ width: 'var(--forum-content-width, 48rem)', margin: '0 auto', padding: '0 8px', boxSizing: 'border-box' }}>
          <h2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-12 text-4xl font-bold text-white pointer-events-none z-[9999]">
            Foro General 🚀
          </h2>
        </div>
      </div>

      {showWelcome && (
        <div className="mx-auto" style={{ width: 'var(--forum-content-width, 48rem)' }}>
          <div className="mt-4 mb-4 rounded-xl bg-sky-900/70 backdrop-blur-sm border border-sky-500/40 shadow-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-700 flex items-center justify-center text-white font-bold">
                👋
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-sky-100">Bienvenido al Foro General</h3>
                <p className="text-sky-200 mt-1">
                  Este es tu espacio para compartir ideas, feedback y descubrimientos. Sé amable, claro y disfruta la conversación.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={markWelcomeSeen}
                    className="px-3 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded font-medium transition"
                  >
                    Entendido
                  </button>
                  <span className="text-slate-300 text-sm">
                    Consejo: usa el botón 🙂 para enriquecer tus mensajes.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="w-full flex justify-center overflow-hidden" style={{ height: `calc(100vh - ${navH}px)` }}>
        <div ref={containerRef} data-forum-container="true" className="mx-auto h-full overflow-y-auto" style={{ width: '48rem', boxSizing: 'border-box' }}>
          {loadingForum ? (
            <p className="text-slate-300 p-4">Cargando foro...</p>
          ) : groupEntries.length === 0 ? (
            <p className="text-slate-300 p-4">No hay comentarios todavía. ¡Estrena el foro!</p>
          ) : (
            groupEntries.map(([date, list]) => (
              <section key={date} className="space-y-4">
                <div className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur border-b">
                  <div className="flex items-center gap-4 w-full py-1">
                    <div className="flex-1 border-t-2 border-yellow-400"></div>
                    <span className="bg-yellow-400/20 px-4 py-1 rounded-full text-yellow-300 font-semibold shadow">{date}</span>
                    <div className="flex-1 border-t-2 border-yellow-400"></div>
                  </div>
                </div>

                {list.map((c) => (
                  <article key={c.id} id={`comment-${c.id}`} className="flex gap-3 items-start p-3 bg-slate-700/80 rounded-lg shadow">
                    <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center text-white font-bold">
                      {c.author.avatar ? <img src={c.author.avatar} alt="Avatar" className="w-10 h-10 rounded-full object-cover" /> : c.author.name?.[0]?.toUpperCase() ?? c.author.email[0].toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-sm text-slate-300 mb-1">
                        <span className="font-semibold text-blue-400">{c.author.name ?? c.author.email}</span>
                        <span>·</span>
                        <span>{new Date(c.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-white text-base">{c.content}</p>
                    </div>
                  </article>
                ))}
              </section>
            ))
          )}
        </div>
      </div>

      <div ref={inputBarRef} data-forum-input="true" className="fixed bottom-0 left-0 right-0 bg-slate-900 backdrop-blur-sm border-t border-slate-700 z-50">
        <div className="mx-auto max-w-2xl p-4 flex items-center gap-3 relative">
          <img src={user.avatar || '/images/default-avatar.png'} alt="Avatar" className="w-10 h-10 rounded" />
          <div className="flex-1 flex items-center gap-2">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Escribe tu comentario..."
              className="flex-1 border rounded px-3 py-2 h-12 resize-none bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => setShowEmojiPicker((s) => !s)}
              className="px-3 py-2 bg-slate-700 text-white rounded hover:bg-slate-600 transition"
              title="Emoji"
              type="button"
            >
              🙂
            </button>
            <button
              onClick={handleAddComment}
              disabled={sending}
              className="px-4 py-2 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
              type="button"
            >
              {sending ? 'Enviando…' : 'Enviar'}
            </button>
          </div>

          {errorMsg && <p className="absolute -top-6 left-0 text-red-400 text-sm">{errorMsg}</p>}

          {showEmojiPicker && (
            <div className="absolute bottom-16 right-0 bg-white rounded shadow-lg z-[9999]">
              <EmojiPicker
                theme={Theme.DARK}
                onEmojiClick={(emojiData) => {
                  setNewComment((p) => p + emojiData.emoji);
                  setShowEmojiPicker(false);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
