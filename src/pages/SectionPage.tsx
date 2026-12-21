import { useEffect, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import katex from 'katex';
import { sections } from '../data/sections';
import { markCompleted } from '../lib/progress';

/** Render all [data-tex] placeholders inside the section body with KaTeX. */
function renderTex(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-tex]').forEach((el) => {
    const tex = el.getAttribute('data-tex') || '';
    try {
      katex.render(tex, el, {
        displayMode: el.getAttribute('data-display') !== 'inline',
        throwOnError: false,
      });
    } catch (err) {
      console.error('tex', err);
    }
  });
}

export default function SectionPage() {
  const { sectionId } = useParams();
  const bodyRef = useRef<HTMLDivElement>(null);
  const idx = sections.findIndex((s) => s.id === sectionId);
  const sec = idx >= 0 ? sections[idx] : null;

  useEffect(() => {
    if (!sec || !bodyRef.current) return;
    markCompleted(sec.id);
    const root = bodyRef.current;
    renderTex(root);
    if (sec.init) {
      try {
        sec.init(root);
      } catch (err) {
        console.error('init ' + sec.id, err);
      }
    }
  }, [sec]);

  if (!sec) return <Navigate to="/" replace />;

  const prev = idx > 0 ? sections[idx - 1] : null;
  const next = idx < sections.length - 1 ? sections[idx + 1] : null;

  /** Delegated handling for reveal-answer buttons and quizzes inside the
   *  section HTML (same behaviour as the original single-file page). */
  const onBodyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    const reveal = target.closest('.reveal') as HTMLButtonElement | null;
    if (reveal) {
      const ans = document.getElementById(reveal.dataset.target || '');
      if (!ans) return;
      const open = ans.classList.toggle('open');
      reveal.textContent = open ? '收起解答' : '查看解答';
      reveal.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }

    const opt = target.closest('.opts button') as HTMLButtonElement | null;
    if (opt && !opt.disabled) {
      const quiz = opt.closest('.quiz');
      if (!quiz) return;
      const opts = Array.from(quiz.querySelectorAll<HTMLButtonElement>('.opts button'));
      const fb = quiz.querySelector<HTMLElement>('.fb');
      const explain = quiz.getAttribute('data-explain') || '';
      if (!fb) return;
      if (opt.dataset.ok === '1') {
        opts.forEach((x) => {
          x.disabled = true;
          if (x.dataset.ok === '1') x.classList.add('right');
        });
        fb.innerHTML = '<span class="ok">对。</span>' + explain;
      } else {
        opt.classList.add('wrong');
        opt.disabled = true;
        fb.innerHTML = '<span class="no">再想想。</span>';
      }
    }
  };

  return (
    <div>
      <div className="sec-head">
        <span className="sec-no">{sec.id}</span>
        <h1>{sec.title}</h1>
      </div>

      <div
        className="body"
        ref={bodyRef}
        onClick={onBodyClick}
        dangerouslySetInnerHTML={{ __html: sec.html }}
      />

      <div className="pager">
        {prev ? (
          <Link to={`/${prev.id}`} className="prev">
            <small>上一节</small>
            {prev.id} {prev.title}
          </Link>
        ) : (
          <span className="spacer" />
        )}
        {next && (
          <Link to={`/${next.id}`} className="next">
            <small>下一节</small>
            {next.id} {next.title} →
          </Link>
        )}
      </div>
    </div>
  );
}
