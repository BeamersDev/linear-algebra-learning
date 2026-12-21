import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { sections } from '../data/sections';

export default function Homepage() {
  const navigate = useNavigate();
  const parts: { name: string; items: typeof sections; first: string }[] = [];
  for (const s of sections) {
    let p = parts.find((x) => x.name === s.part);
    if (!p) {
      p = { name: s.part, items: [], first: s.id };
      parts.push(p);
    }
    p.items.push(s);
  }
  const first = sections[0].id;
  const total = sections.length;
  const vizCount = sections.filter((s) => s.init).length;

  return (
    <div className="max-w-3xl">
      <header className="pt-4 pb-10">
        <h1 className="text-4xl sm:text-5xl leading-tight mb-5">线性代数</h1>
        <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl">
          从一支箭头出发，一路走到矩阵、向量空间、特征值与奇异值。{total} 节交互课程、{vizCount} 个 2D/3D Canvas 可视化、每节一道小测，先建立几何直觉，再把线性代数的主干定理补齐。
        </p>
        <div className="flex flex-wrap items-center gap-4 mt-7">
          <button
            onClick={() => navigate(`/${first}`)}
            className="px-5 py-2.5 bg-[#17251f] text-[#f8faf5] hover:bg-[#2f6b4f] transition-colors font-medium"
          >
            开始学习
          </button>
          <button
            onClick={() => navigate('/3-1')}
            className="px-1 py-2 font-medium underline underline-offset-4 decoration-2 decoration-[#f1d84a] hover:decoration-[#17251f] transition-colors"
          >
            跳到矩阵与方程组
          </button>
        </div>
      </header>

      <section>
        <h2 className="text-xl mb-4">学习路径</h2>
        <ul className="border-t border-[#c6d2c6]">
          {parts.map((p) => (
            <li key={p.name} className="border-b border-[#c6d2c6]">
              <button onClick={() => navigate(`/${p.first}`)} className="w-full text-left py-4 flex items-start gap-4 group">
                <ArrowRight size={18} className="mt-1 flex-shrink-0 text-[#2f6b4f]" aria-hidden="true" />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold group-hover:underline underline-offset-4 decoration-2 decoration-[#f1d84a]">
                    {p.name} · {p.items.length} 节
                  </span>
                  <span className="block text-sm text-gray-600 mt-1 leading-relaxed">
                    {p.items.map((s) => s.title).join('、')}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-xl mb-4">课程概览</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          {sections.map((s) => (
            <li key={s.id}>
              <button onClick={() => navigate(`/${s.id}`)} className="text-left group w-full">
                <span className="block font-semibold group-hover:underline underline-offset-4 decoration-2 decoration-[#f1d84a]">
                  <span className="sec-num">{s.id}</span> {s.title}
                </span>
                <span className="block text-sm text-gray-600 leading-relaxed mt-1">{s.part}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
