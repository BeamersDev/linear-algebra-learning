import { useMemo, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUp, Moon, Sun, Home } from 'lucide-react';
import { sections } from '../data/sections';
import { clearProgress, useProgress } from '../lib/progress';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const t = localStorage.getItem('study-theme');
      if (t === 'dark' || t === 'light') return t;
    } catch { /* ignore */ }
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('study-theme', theme); } catch { /* ignore */ }
  }, [theme]);

  const completed = useProgress();
  const totalSections = sections.length;
  const doneCount = sections.filter((s) => completed.has(s.id)).length;
  const pct = totalSections ? Math.round((doneCount / totalSections) * 100) : 0;

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const tag = ((e.target as HTMLElement | null)?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      const id = location.pathname.replace(/^\//, '');
      const idx = sections.findIndex((s) => s.id === id);
      if (idx < 0) return;
      if (e.key === 'ArrowLeft' && idx > 0) navigate(`/${sections[idx - 1].id}`);
      if (e.key === 'ArrowRight' && idx < sections.length - 1) navigate(`/${sections[idx + 1].id}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [location.pathname, navigate]);

  const groups = useMemo(() => {
    const out: { name: string; items: typeof sections }[] = [];
    for (const s of sections) {
      let g = out.find((x) => x.name === s.part);
      if (!g) {
        g = { name: s.part, items: [] };
        out.push(g);
      }
      g.items.push(s);
    }
    return out;
  }, []);

  const currentId = location.pathname === '/' ? null : location.pathname.replace(/^\//, '');

  const handleNav = (id: string) => {
    navigate(`/${id}`);
    setSidebarOpen(false);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-30 h-screen w-64 flex flex-col bg-white border-r border-gray-200 shadow-sm transform transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-4 pt-3.5 flex items-center justify-between gap-2">
          <a
            href="/"
            className="text-xs text-[#4c5f56] hover:underline underline-offset-4 decoration-2 decoration-[#f1d84a]"
          >
            ← study.kafe11.cn
          </a>
          <span className="flex items-center gap-1">
            <button
              type="button"
              className="theme-btn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? '切换到浅色' : '切换到深色'}
              title={theme === 'dark' ? '切换到浅色' : '切换到深色'}
            >
              <Moon className="icon-moon" size={15} />
              <Sun className="icon-sun" size={15} />
            </button>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 hover:bg-black/5 rounded" aria-label="关闭目录">
              <X size={18} />
            </button>
          </span>
        </div>

        <div className="px-4 pt-4">
          <h1 className="side-name">线性代数</h1>
          <p className="side-sub">从箭头到空间，从矩阵到谱</p>
          <div className="prog" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
          <div className="prog-txt">已读 {doneCount} / {totalSections} 节 · {pct}%</div>
        </div>

        <nav className="flex-1 overflow-y-auto sidebar-scroll pb-4 px-3" aria-label="课程目录">
          <button
            onClick={() => { navigate('/'); setSidebarOpen(false); }}
            className={`toc-link w-full ${location.pathname === '/' ? 'is-active' : ''}`}
            aria-current={location.pathname === '/' ? 'true' : undefined}
          >
            <Home size={14} className="flex-none" />
            <span>首页</span>
          </button>

          {groups.map((g) => (
            <div key={g.name} className="toc-group">
              <div className="toc-group-title">{g.name}</div>
              {g.items.map((s) => {
                const isActive = currentId === s.id;
                const done = completed.has(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => handleNav(s.id)}
                    className={`toc-link w-full ${done ? 'is-done' : ''} ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="toc-no">{s.id}</span>
                    <span className="truncate">{s.title}</span>
                  </button>
                );
              })}
            </div>
          ))}

          <div className="side-foot">
            <span>进度存在本机浏览器。 </span>
            <button type="button" onClick={clearProgress}>清除进度</button>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Mobile header */}
        <div className="sticky top-0 z-10 lg:hidden bg-white border-b border-gray-200 h-14 flex items-center px-4 shadow-sm">
          <button onClick={() => setSidebarOpen(true)} className="p-1.5 hover:bg-gray-100 rounded-md text-gray-700" aria-label="打开目录">
            <Menu size={22} />
          </button>
          <span className="ml-3 font-medium text-[#17251f]">线性代数</span>
        </div>

        <div className="page">
          <main id="content">
            {children}
          </main>
          <footer>
            <span>study.kafe11.cn · 线性代数</span>
            <span>拖动图形、调滑块、做小题</span>
          </footer>
        </div>

        {/* Back to top button */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-40 w-10 h-10 bg-[#17251f] text-[#f8faf5] rounded-md hover:bg-[#2f6b4f] transition-all flex items-center justify-center"
            aria-label="回到顶部"
          >
            <ArrowUp size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
