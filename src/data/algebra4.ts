// @ts-nocheck
/* Part 4 —— 向量空间与线性映射（新写） */

import { fmt, num, clamp, vecStr, Plot, __c, __rgba } from '../lib/plot';
import { Scene3 } from '../lib/scene3';
import { buildViz, buildScene, sliderRow, addSlider, addTabs, addCaption } from '../lib/widgets';

export interface SectionDef {
  id: string;
  part: string;
  title: string;
  html: string;
  init?: (root: HTMLElement) => void;
}

const PART = '四 · 向量空间与线性映射';
export const algebra4Sections: SectionDef[] = [];

/* 4-1 向量空间与子空间 */
algebra4Sections.push({
  id: '4-1', part: PART, title: '向量空间与子空间',
  html: `
<p>把「向量」从箭头抽象出来：只要一个集合里的元素能相加、能数乘，并且满足八条运算法则（交换律、结合律、分配律、零元、负元、<span class="m">1v = v</span> 等），它就叫<strong>向量空间</strong>。多项式、矩阵、函数都可以是向量——线性代数关心的不是「长什么样」，而是这套结构。</p>
<div class="eq"><span class="tex" data-tex="u, v \\in V \\Rightarrow u+v \\in V;\\qquad k \\in \\mathbb{R},\\ u \\in V \\Rightarrow ku \\in V"></span> <span class="tag">对加法与数乘封闭</span></div>
<p>如果 <span class="m">V</span> 的一个非空子集 <span class="m">W</span> 对这两种运算也封闭（并且包含零向量），就称 <span class="m">W</span> 为<strong>子空间</strong>。子空间不必「填满」整个空间，但一定要<strong>过原点</strong>：不过原点的直线或平面不是子空间，因为拿它数乘 0 就掉出去了。</p>
<p>平面 <span class="m">ℝ²</span> 的子空间只有三类：<span class="m">{0}</span>、过原点的直线、整个 <span class="m">ℝ²</span>。下图演示「封闭」的含义：同一子空间里的向量无论怎么相加、数乘，结果都还在里面。切换标签看一维与二维子空间。</p>
<div class="viz" data-viz="subspace"></div>
<div class="viz-cap">调整 <span class="m">k₁, k₂</span> 改变两个向量；直线模式下改变直线方向，两个绿色箭头及其和始终落在同一条过原点的直线上。</div>
<div class="example">
  <span class="label">例 1</span>
  判断集合 <span class="m">W = {(x, y) ∈ ℝ² : y = 2x}</span> 是不是 <span class="m">ℝ²</span> 的子空间。
  <br><button class="reveal" type="button" data-target="a41" aria-expanded="false">查看解答</button>
  <div class="answer" id="a41">
    <p>取 <span class="m">u = (x₁, 2x₁)</span>、<span class="m">v = (x₂, 2x₂)</span>，则 <span class="m">u + v = (x₁ + x₂, 2(x₁ + x₂))</span> 仍在 <span class="m">W</span> 中；<span class="m">ku = (kx₁, 2kx₁)</span> 也仍在 <span class="m">W</span> 中。</p>
    <p>且 <span class="m">(0, 0) ∈ W</span>，所以 <span class="m">W</span> 是过原点、斜率为 2 的直线，是 <span class="m">ℝ²</span> 的一维子空间。</p>
  </div>
</div>
<div class="quiz" data-explain="子空间必须对加法和数乘封闭，且包含零向量。不过原点的直线数乘 0 后得到零向量，不在该直线上，所以不是子空间。">
  <p class="q"><span class="mark">小测</span>下列集合中，<strong>不是</strong> <span class="m">ℝ²</span> 的子空间的是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">{0}</span></button>
    <button type="button" data-ok="0">过原点的直线 <span class="m">y = 3x</span></button>
    <button type="button" data-ok="1">不过原点的直线 <span class="m">y = 3x + 1</span></button>
    <button type="button" data-ok="0">整个 <span class="m">ℝ²</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="subspace"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { th: 35, k1: 1.3, k2: 0.8, mode: 'line' };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'θ', min: 0, max: 180, step: 1, value: st.th, fmt: function(x){ return Math.round(x) + '°'; }, onInput: function(x){ st.th = x; draw(); } });
    addSlider(row, { label: 'k₁', min: -2, max: 2, step: 0.1, value: st.k1, onInput: function(x){ st.k1 = x; draw(); } });
    addSlider(row, { label: 'k₂', min: -2, max: 2, step: 0.1, value: st.k2, onInput: function(x){ st.k2 = x; draw(); } });
    addTabs(v.ctrl, [{ label: '直线（一维子空间）', value: 'line' }, { label: '平面（二维子空间）', value: 'plane' }], 0, function(val){ st.mode = val; draw(); });
    function draw(){
      p.setDraw(function(){
        var a = st.th * Math.PI / 180;
        var ux = Math.cos(a), uy = Math.sin(a);
        var vx, vy, wx, wy;
        if (st.mode === 'line'){
          vx = ux * st.k1; vy = uy * st.k1;
          wx = ux * st.k2; wy = uy * st.k2;
          p.seg(-3.2 * ux, -3.2 * uy, 3.2 * ux, 3.2 * uy, { color: __rgba('--ink', .35), dash: [5, 4], width: 1.4 });
          p.text(3.0 * ux, 3.0 * uy, 'W', { color: __rgba('--ink', .55), dx: 6, dy: -6, size: 13 });
        } else {
          var px = -uy, py = ux;
          vx = ux * st.k1; vy = uy * st.k1;
          wx = px * st.k2; wy = py * st.k2;
        }
        var sx = vx + wx, sy = vy + wy;
        p.arrow(0, 0, vx, vy, { color: __c('--curve', '#2f6b4f'), width: 2.4 });
        p.arrow(0, 0, wx, wy, { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
        p.arrow(0, 0, sx, sy, { color: __c('--curve-3', '#3a5f8a'), width: 2.2, dash: [6, 4] });
        p.text(vx, vy, 'v', { color: __c('--curve', '#2f6b4f'), dx: 7, dy: -7, size: 13 });
        p.text(wx, wy, 'w', { color: __c('--curve-2', '#a04b2c'), dx: 7, dy: -7, size: 13 });
        p.text(sx, sy, 'v+w', { color: __c('--curve-3', '#3a5f8a'), dx: 7, dy: 12, size: 12 });
        v.read.textContent = st.mode === 'line' ? 'dim W = 1   v, w, v+w 共线（都在 W 内）' : 'dim W = 2   W = ℝ²   任意组合仍在 ℝ²';
      });
    }
    draw();
  }
});

/* 4-2 基、维数与坐标 */
algebra4Sections.push({
  id: '4-2', part: PART, title: '基、维数与坐标',
  html: `
<p>向量空间里最省事的「骨架」叫<strong>基</strong>：一组<strong>线性无关</strong>又<strong>张成整个空间</strong>的向量。空间中向量的个数就是<strong>维数</strong>；基不唯一，但维数唯一。</p>
<p>选定基 <span class="m">b<sub>1</sub>, b<sub>2</sub></span> 后，每个向量都有唯一的<strong>坐标</strong> <span class="m">(c<sub>1</sub>, c<sub>2</sub>)</span>，满足</p>
<div class="eq"><span class="tex" data-tex="\\vec p = c_1\\vec b_1 + c_2\\vec b_2,\\qquad \\begin{bmatrix} c_1 \\\\ c_2 \\end{bmatrix} = B^{-1}\\vec p,\\quad B = [\\vec b_1\\ \\vec b_2]"></span> <span class="tag">坐标取决于基</span></div>
<p>同一个点，在不同的基下坐标完全不同。标准基 <span class="m">e<sub>1</sub>, e<sub>2</sub></span> 下的 <span class="m">(3, 2)</span>，换到斜 45° 的基下可能变成别的数字。下图里拖动点 <span class="m">p</span>、改变两个基向量的方向，观察平行四边形斜网格如何变形，以及坐标 <span class="m">(c<sub>1</sub>, c<sub>2</sub>)</span> 如何变化。</p>
<div class="viz" data-viz="basis"></div>
<div class="viz-cap">拖动绿色目标点；两个滑块控制基向量 <span class="m">b₁, b₂</span> 的方向。若两基向量共线，网格塌缩、坐标不再唯一（不再是基）。</div>
<div class="example">
  <span class="label">例 1</span>
  在基 <span class="m">b<sub>1</sub> = (1, 1)</span>、<span class="m">b<sub>2</sub> = (1, −1)</span> 下，求 <span class="m">p = (3, 1)</span> 的坐标。
  <br><button class="reveal" type="button" data-target="a42" aria-expanded="false">查看解答</button>
  <div class="answer" id="a42">
    <p>设 <span class="m">c₁(1, 1) + c₂(1, −1) = (3, 1)</span>，即 <span class="m">c₁ + c₂ = 3</span>，<span class="m">c₁ − c₂ = 1</span>。</p>
    <p>两式相加得 <span class="m">c₁ = 2</span>，代回得 <span class="m">c₂ = 1</span>，所以坐标是 <span class="m">(2, 1)</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="标准基下坐标就是分量本身，所以 p 的坐标是 (4, −2)；换成别的基才会变。">
  <p class="q"><span class="mark">小测</span>向量 <span class="m">(4, −2)</span> 在标准基 <span class="m">e₁ = (1, 0)</span>、<span class="m">e₂ = (0, 1)</span> 下的坐标是？</p>
  <div class="opts">
    <button type="button" data-ok="0">(2, −1)</button>
    <button type="button" data-ok="0">(4, 2)</button>
    <button type="button" data-ok="1">(4, −2)</button>
    <button type="button" data-ok="0">(−4, 2)</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="basis"]'), { xmin: -4, xmax: 4, ymin: -3.2, ymax: 3.2, equal: true });
    var p = v.plot;
    var st = { t1: 25, t2: 115, px: 2.2, py: 1.4 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'θ₁', min: 0, max: 180, step: 1, value: st.t1, fmt: function(x){ return Math.round(x) + '°'; }, onInput: function(x){ st.t1 = x; draw(); } });
    addSlider(row, { label: 'θ₂', min: 0, max: 180, step: 1, value: st.t2, fmt: function(x){ return Math.round(x) + '°'; }, onInput: function(x){ st.t2 = x; draw(); } });
    p.c.style.cursor = 'crosshair';
    p.onDrag({
      down: function(){ return true; },
      move: function(x, y){ st.px = clamp(x, -3.2, 3.2); st.py = clamp(y, -2.5, 2.5); draw(); }
    });
    function draw(){
      p.setDraw(function(){
        var a1 = st.t1 * Math.PI / 180, a2 = st.t2 * Math.PI / 180;
        var L = 1.5;
        var b1 = [Math.cos(a1) * L, Math.sin(a1) * L], b2 = [Math.cos(a2) * L, Math.sin(a2) * L];
        var det = b1[0] * b2[1] - b1[1] * b2[0];
        for (var i = -3; i <= 3; i++){
          p.seg(i * b1[0] - 3 * b2[0], i * b1[1] - 3 * b2[1], i * b1[0] + 3 * b2[0], i * b1[1] + 3 * b2[1], { color: __rgba('--ink', .09), width: 1 });
          p.seg(i * b2[0] - 3 * b1[0], i * b2[1] - 3 * b1[1], i * b2[0] + 3 * b1[0], i * b2[1] + 3 * b1[1], { color: __rgba('--ink', .09), width: 1 });
        }
        p.arrow(0, 0, b1[0], b1[1], { color: __c('--curve', '#2f6b4f'), width: 2.2 });
        p.arrow(0, 0, b2[0], b2[1], { color: __c('--curve-2', '#a04b2c'), width: 2.2 });
        p.text(b1[0], b1[1], 'b₁', { color: __c('--curve', '#2f6b4f'), dx: 6, dy: -6, size: 13 });
        p.text(b2[0], b2[1], 'b₂', { color: __c('--curve-2', '#a04b2c'), dx: 6, dy: -6, size: 13 });
        p.dot(st.px, st.py, { r: 5, color: __c('--ink', '#17251f') });
        var msg;
        if (Math.abs(det) < 1e-6){
          msg = 'b₁, b₂ 共线：不是基，坐标不唯一';
        } else {
          var c1 = (st.px * b2[1] - st.py * b2[0]) / det;
          var c2 = (b1[0] * st.py - b1[1] * st.px) / det;
          // 画出坐标平行四边形
          p.seg(0, 0, c1 * b1[0], c1 * b1[1], { color: __rgba('--curve', .6), dash: [4, 4], width: 1.4 });
          p.seg(c1 * b1[0], c1 * b1[1], st.px, st.py, { color: __rgba('--curve-2', .6), dash: [4, 4], width: 1.4 });
          p.seg(0, 0, c2 * b2[0], c2 * b2[1], { color: __rgba('--curve-2', .6), dash: [4, 4], width: 1.4 });
          p.seg(c2 * b2[0], c2 * b2[1], st.px, st.py, { color: __rgba('--curve', .6), dash: [4, 4], width: 1.4 });
          msg = 'p = ' + vecStr(st.px, st.py) + '   坐标 (c₁, c₂) = (' + num(c1) + ', ' + num(c2) + ')';
        }
        v.read.textContent = msg;
      });
    }
    draw();
  }
});

/* 4-3 线性映射与矩阵表示 */
algebra4Sections.push({
  id: '4-3', part: PART, title: '线性映射与矩阵表示',
  html: `
<p>映射 <span class="m">T: ℝ<sup>n</sup> → ℝ<sup>m</sup></span> 如果保持加法与数乘，就叫<strong>线性映射</strong>：</p>
<div class="eq"><span class="tex" data-tex="T(\\vec u + \\vec v) = T(\\vec u) + T(\\vec v),\\qquad T(k\\vec u) = k\\,T(\\vec u)"></span> <span class="tag">线性 = 保持组合</span></div>
<p>线性映射最惊人的性质：<strong>只要知道基向量去了哪里，整个映射就确定了</strong>。因为任意向量都能写成基的组合，而 <span class="m">T</span> 可以把组合原样搬过去。把这些像按列排起来，就得到这个映射的矩阵表示 <span class="m">A</span>：</p>
<div class="eq"><span class="tex" data-tex="T(\\vec x) = A\\vec x,\\qquad A = \\big[\\,T(\\vec e_1)\\;\\;T(\\vec e_2)\\,\\big]"></span> <span class="tag">矩阵 = 基向量像的清单</span></div>
<p>线性的几何后果是：<strong>直线映成直线，原点固定，网格线映成平行等距的网格线</strong>。下图拖动矩阵滑块，看整个网格如何被线性地「压扁、剪切、旋转」，再拖动向量 <span class="m">v</span> 看 <span class="m">Av</span> 随之移动。</p>
<div class="viz" data-viz="linmap"></div>
<div class="viz-cap">拖动画布改变 <span class="m">v</span>；四个滑块控制矩阵。虚线是原网格，实线是变换后的网格。</div>
<div class="example">
  <span class="label">例 1</span>
  设线性映射把 <span class="m">e₁ → (2, 1)</span>、<span class="m">e₂ → (−1, 3)</span>，求 <span class="m">T(1, 2)</span>。
  <br><button class="reveal" type="button" data-target="a43" aria-expanded="false">查看解答</button>
  <div class="answer" id="a43">
    <p>因为线性，<span class="m">T(1, 2) = T(e₁) + 2T(e₂) = (2, 1) + 2(−1, 3) = (0, 7)</span>。</p>
    <p>矩阵形式：<span class="m">A = [[2, −1], [1, 3]]</span>，<span class="m">A(1, 2) = (2 − 2, 1 + 6) = (0, 7)</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="线性映射原点必须固定：T(0) = T(0·0) = 0·T(0) = 0。平移 (x, y) → (x + 1, y) 把原点送走，因此不是线性的。">
  <p class="q"><span class="mark">小测</span>下列映射中，不是线性映射的是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">T(x, y) = (2x, −y)</span></button>
    <button type="button" data-ok="0"><span class="m">T(x, y) = (x + y, x − y)</span></button>
    <button type="button" data-ok="1"><span class="m">T(x, y) = (x + 1, y)</span></button>
    <button type="button" data-ok="0"><span class="m">T(x, y) = (0, 0)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="linmap"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1, b: 0.6, c: -0.4, d: 1.2, vx: 1.6, vy: 1 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    p.c.style.cursor = 'crosshair';
    p.onDrag({ down: function(){ return true; }, move: function(x, y){ st.vx = clamp(x, -3, 3); st.vy = clamp(y, -2.4, 2.4); draw(); } });
    function draw(){
      p.setDraw(function(){
        var i, t;
        for (i = -3; i <= 3; i++){
          p.seg(i, -3, i, 3, { color: __rgba('--ink', .10), width: 1 });
          p.seg(-3, i, 3, i, { color: __rgba('--ink', .10), width: 1 });
        }
        // 原网格以虚线淡淡显示（取几条关键线）
        p.seg(-3, 0, 3, 0, { color: __rgba('--ink', .18), dash: [3, 5], width: 1 });
        p.seg(0, -3, 0, 3, { color: __rgba('--ink', .18), dash: [3, 5], width: 1 });
        for (i = -3; i <= 3; i++){
          // 直线 x = i 的像：过 i*(a,c)，方向 (b,d)
          p.seg(i * st.a - 3 * st.b, i * st.c - 3 * st.d, i * st.a + 3 * st.b, i * st.c + 3 * st.d, { color: __rgba('--curve', .42), width: 1 });
          // 直线 y = i 的像：过 i*(b,d)，方向 (a,c)
          p.seg(i * st.b - 3 * st.a, i * st.d - 3 * st.c, i * st.b + 3 * st.a, i * st.d + 3 * st.c, { color: __rgba('--curve-2', .42), width: 1 });
        }
        p.arrow(0, 0, st.a, st.c, { color: __c('--curve', '#2f6b4f'), width: 2.2 });
        p.arrow(0, 0, st.b, st.d, { color: __c('--curve-2', '#a04b2c'), width: 2.2 });
        p.arrow(0, 0, st.vx, st.vy, { color: __rgba('--ink', .55), width: 2 });
        var ax = st.a * st.vx + st.b * st.vy, ay = st.c * st.vx + st.d * st.vy;
        p.arrow(0, 0, ax, ay, { color: __c('--curve-3', '#3a5f8a'), width: 2.6 });
        p.dot(st.vx, st.vy, { r: 4.5 });
        p.text(st.vx, st.vy, 'v', { dx: 7, dy: -7, size: 13 });
        p.text(ax, ay, 'T(v)', { color: __c('--curve-3', '#3a5f8a'), dx: 7, dy: -7, size: 13 });
        v.read.textContent = 'v = ' + vecStr(st.vx, st.vy) + '   T(v) = ' + vecStr(ax, ay);
      });
    }
    draw();
  }
});

/* 4-4 核与像 */
algebra4Sections.push({
  id: '4-4', part: PART, title: '核与像',
  html: `
<p>对线性映射 <span class="m">A: ℝ<sup>n</sup> → ℝ<sup>m</sup></span>，有两个特别重要的子空间：</p>
<ul>
  <li><strong>核</strong> <span class="m">ker A = {x : Ax = 0}</span>：被映射「压成零」的那些方向。</li>
  <li><strong>像</strong> <span class="m">im A = {Ax : x ∈ ℝ<sup>n</sup>}</span>：映射所有可能的输出，也就是矩阵列向量张成的空间。</li>
</ul>
<div class="eq"><span class="tex" data-tex="\\ker A \\subseteq \\mathbb{R}^n,\\qquad \\operatorname{im} A = \\operatorname{span}\\{\\text{列向量}\\} \\subseteq \\mathbb{R}^m"></span> <span class="tag">核在定义域，像在陪域</span></div>
<p>二阶矩阵在平面上的作用很容易看穿：<span class="m">det A ≠ 0</span> 时只有零向量映到零，核是 <span class="m">{0}</span>，像是整个平面；<span class="m">det A = 0</span> 时平面被压成一条线，核是那条被压扁方向上的直线，像就是压出来的那条直线。</p>
<p>下图里拖动四个滑块：红线是核（当它存在时），蓝色箭头是两列的像、它们张成像空间。读数给出 <span class="m">rank = dim(im A)</span> 与 <span class="m">nullity = dim(ker A)</span>。</p>
<div class="viz" data-viz="kernel"></div>
<div class="viz-cap">让 <span class="m">det A</span> 接近 0：当两列共线，核的那条红线立刻出现，像退化成一条直线。</div>
<div class="example">
  <span class="label">例 1</span>
  设 <span class="m">A = [[1, 2], [2, 4]]</span>，求 <span class="m">ker A</span> 与 <span class="m">im A</span>。
  <br><button class="reveal" type="button" data-target="a44" aria-expanded="false">查看解答</button>
  <div class="answer" id="a44">
    <p>第二列是第一列的 2 倍，<span class="m">det A = 0</span>。解 <span class="m">x + 2y = 0</span>，得 <span class="m">ker A = span{(−2, 1)}</span>，是一维直线。</p>
    <p>像由列向量张成：<span class="m">im A = span{(1, 2)}</span>，也是一维直线。所有输入都落在同一条输出线上。</p>
  </div>
</div>
<div class="quiz" data-explain="ker A 是齐次方程 Ax = 0 的解集，即被映到零的向量集合；它一定是定义域里的子空间。">
  <p class="q"><span class="mark">小测</span>线性映射 <span class="m">A: ℝ³ → ℝ²</span> 的核 <span class="m">ker A</span> 是？</p>
  <div class="opts">
    <button type="button" data-ok="1"><span class="m">ℝ³</span> 中满足 <span class="m">Ax = 0</span> 的向量构成的子空间</button>
    <button type="button" data-ok="0"><span class="m">ℝ²</span> 中所有可能的输出</button>
    <button type="button" data-ok="0">矩阵的两个列向量张成的空间</button>
    <button type="button" data-ok="0">矩阵的行空间</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="kernel"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1.4, b: 0.8, c: 0.7, d: 0.9 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var det = st.a * st.d - st.b * st.c;
        var col1 = Math.hypot(st.a, st.c), col2 = Math.hypot(st.b, st.d);
        p.arrow(0, 0, st.a, st.c, { color: __c('--curve', '#2f6b4f'), width: 2.4 });
        p.arrow(0, 0, st.b, st.d, { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
        p.text(st.a, st.c, 'col₁', { color: __c('--curve', '#2f6b4f'), dx: 6, dy: -6, size: 12 });
        p.text(st.b, st.d, 'col₂', { color: __c('--curve-2', '#a04b2c'), dx: 6, dy: -6, size: 12 });
        var msg;
        if (Math.abs(det) < 1e-6){
          // 核方向：与两列都垂直
          var kx = -st.c, ky = st.a;
          if (col1 < 1e-6){ kx = -st.d; ky = st.b; }
          var kl = Math.hypot(kx, ky) || 1;
          kx /= kl; ky /= kl;
          p.seg(-3.2 * kx, -3.2 * ky, 3.2 * kx, 3.2 * ky, { color: __rgba('--curve-2', .7), width: 1.8, dash: [6, 4] });
          p.text(2.6 * kx, 2.6 * ky, 'ker A', { color: __c('--curve-2', '#a04b2c'), dx: 6, dy: -8, size: 12 });
          // 像空间直线：沿第一个非零列
          var ix = col1 > col2 ? st.a : st.b, iy = col1 > col2 ? st.c : st.d;
          var il = Math.hypot(ix, iy);
          if (il > 1e-6){
            ix /= il; iy /= il;
            p.seg(-3.2 * ix, -3.2 * iy, 3.2 * ix, 3.2 * iy, { color: __rgba('--curve-3', .55), width: 1.6, dash: [2, 4] });
            p.text(2.7 * ix, 2.7 * iy, 'im A', { color: __c('--curve-3', '#3a5f8a'), dx: 6, dy: 10, size: 12 });
          }
          var rank = il > 1e-6 ? 1 : 0;
          msg = 'det A = 0   rank = ' + rank + '   nullity = ' + (2 - rank);
        } else {
          msg = 'det A = ' + num(det) + '   rank = 2   nullity = 0   ker A = {0}   im A = ℝ²';
        }
        v.read.textContent = msg;
      });
    }
    draw();
  }
});

/* 4-5 秩-零化度定理 */
algebra4Sections.push({
  id: '4-5', part: PART, title: '秩-零化度定理',
  html: `
<p>定义域的维数、核的维数、像的维数之间有一个守恒关系，它是整个线性代数的核心定理之一：</p>
<div class="eq"><span class="tex" data-tex="\\dim(\\ker A) + \\dim(\\operatorname{im} A) = n,\\qquad \\text{即}\\quad \\operatorname{nullity}(A) + \\operatorname{rank}(A) = n"></span> <span class="tag">秩-零化度定理</span></div>
<p>直觉解释：把 <span class="m">ℝ<sup>n</sup></span> 里被压成 0 的方向数出来（核），剩下的方向就一一对应到像空间里（像）。被压掉几维，像就少几维，两个数加起来永远等于出发空间的维数 <span class="m">n</span>。</p>
<div class="note"><b>推论：</b>没有「只损失一半」的怪事。如果 <span class="m">A: ℝ<sup>n</sup> → ℝ<sup>m</sup></span> 的 <span class="m">rank &lt; n</span>，那么核必然非平凡，方程 <span class="m">Ax = 0</span> 一定有非零解。特别地，方阵可逆 <span class="m">⇔ rank = n ⇔ nullity = 0</span>。</div>
<p>看一个三维定义域的例子：映射 <span class="m">A(x, y, z) = (x + az,\\; y + bz)</span>，即 <span class="m">A = [[1, 0, a], [0, 1, b]]</span>。像空间永远是 <span class="m">ℝ²</span>（<span class="m">rank = 2</span>），核是一条过原点的直线。拖动 <span class="m">a, b</span> 看这条核直线在 <span class="m">ℝ³</span> 里如何摆动，而 <span class="m">2 + 1 = 3</span> 始终成立。</p>
<div class="viz" data-viz="ranknull"></div>
<div class="viz-cap">拖动图形旋转视角；<span class="m">a, b</span> 滑块改变核直线 <span class="m">span{(−a, −b, 1)}</span> 的方向。</div>
<div class="example">
  <span class="label">例 1</span>
  设 <span class="m">A</span> 是 <span class="m">3 × 5</span> 矩阵且 <span class="m">rank A = 3</span>，求 <span class="m">dim(ker A)</span>。
  <br><button class="reveal" type="button" data-target="a45" aria-expanded="false">查看解答</button>
  <div class="answer" id="a45">
    <p>出发空间维数 <span class="m">n = 5</span>，由秩-零化度定理 <span class="m">dim(ker A) = 5 − 3 = 2</span>。</p>
    <p>齐次方程 <span class="m">Ax = 0</span> 有 5 个未知数、独立方程 3 个，所以解空间是 2 维平面。</p>
  </div>
</div>
<div class="quiz" data-explain="n = 4，rank = 2，所以 nullity = 4 − 2 = 2。">
  <p class="q"><span class="mark">小测</span>一个 <span class="m">2 × 4</span> 矩阵的秩为 2，其核的维数是？</p>
  <div class="opts">
    <button type="button" data-ok="0">0</button>
    <button type="button" data-ok="0">1</button>
    <button type="button" data-ok="1">2</button>
    <button type="button" data-ok="0">4</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildScene(root.querySelector('[data-viz="ranknull"]'), { range: 4.6, pitch: 0.42, yaw: -0.7 });
    var s = v.scene;
    var st = { a: 1, b: 0.5 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -1.8, max: 1.8, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -1.8, max: 1.8, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    function draw(){
      s.setDraw(function(){
        s.axes3(2.6);
        // 定义域 R^3 中画一个单位立方体的淡框，帮助感知三维
        var k = 0.9;
        var P = [[0,0,0],[k,0,0],[k,k,0],[0,k,0],[0,0,k],[k,0,k],[k,k,k],[0,k,k]];
        var E = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
        E.forEach(function(e){ s.line3(P[e[0]], P[e[1]], { color: __rgba('--ink', .16), width: 1 }); });
        // 核直线： span(-a,-b,1)
        var kd = [-st.a, -st.b, 1];
        var m = 2.0;
        s.line3([-m * kd[0], -m * kd[1], -m * kd[2]], [m * kd[0], m * kd[1], m * kd[2]], { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
        s.arrow3([0,0,0], [m * kd[0], m * kd[1], m * kd[2]], { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
        s.text3([m * kd[0], m * kd[1], m * kd[2]], 'ker A', { color: __c('--curve-2', '#a04b2c'), dx: 7 });
        // 像空间：用 x-y 平面上的网格片表示 R^2
        for (var i = -2; i <= 2; i++){
          s.line3([i * 0.6, -1.2, 0], [i * 0.6, 1.2, 0], { color: __rgba('--curve-3', .32), width: 1 });
          s.line3([-1.2, i * 0.6, 0], [1.2, i * 0.6, 0], { color: __rgba('--curve-3', .32), width: 1 });
        }
        s.poly3([[-1.2,-1.2,0],[1.2,-1.2,0],[1.2,1.2,0],[-1.2,1.2,0]], { fill: __rgba('--curve-3', .10), stroke: __rgba('--curve-3', .4) });
        v.read.textContent = 'n = 3   rank A = 2   nullity = 1   2 + 1 = 3   ker A = span(' + num(-st.a) + ', ' + num(-st.b) + ', 1)';
      });
    }
    draw();
  }
});

/* 4-6 基变换、过渡矩阵与相似矩阵 */
algebra4Sections.push({
  id: '4-6', part: PART, title: '基变换、过渡矩阵与相似矩阵',
  html: `
<p>向量本身是几何对象，<strong>坐标</strong>只是它在一组特定基下的读法。换一组基，同一个向量的数字会变，但它本身没动。设旧基是 <span class="m">e<sub>1</sub>, …, e<sub>n</sub></span>，新基是 <span class="m">b<sub>1</sub>, …, b<sub>n</sub></span>，把新基按列排成矩阵 <span class="m">P = [b<sub>1</sub> ⋯ b<sub>n</sub>]</span>（<strong>过渡矩阵</strong>，从新基坐标到旧基坐标的转换）：</p>
<div class="eq"><span class="tex" data-tex="v = P\\,[v]_B,\\qquad [v]_B = P^{-1} v,\\qquad [T]_B = P^{-1} A P"></span> <span class="tag">同一个映射，换一套坐标来看</span></div>
<p>第三式是重点：线性映射 <span class="m">T</span> 在旧基下是 <span class="m">A</span>，在新基下变成 <span class="m">P<sup>−1</sup>AP</span>。推导只要一行——先 <span class="m">P<sup>−1</sup></span> 把新坐标变回旧坐标，做 <span class="m">A</span>，再乘 <span class="m">P</span> 变回新坐标：<span class="m">[T]_B = P<sup>−1</sup> A P</span>。</p>
<p>如果两个 <span class="m">n × n</span> 矩阵 <span class="m">A</span> 与 <span class="m">B</span> 之间存在可逆 <span class="m">P</span> 使 <span class="m">B = P<sup>−1</sup>AP</span>，就称它们<strong>相似</strong>，记作 <span class="m">A ∼ B</span>。相似就是「同一个线性映射在不同基下的矩阵」。因此所有只依赖映射本身的东西在相似下都不变：</p>
<div class="eq"><span class="tex" data-tex="\\operatorname{tr}(P^{-1}AP) = \\operatorname{tr}A,\\quad \\det(P^{-1}AP) = \\det A,\\quad \\text{秩、特征多项式、特征值都一样}"></span> <span class="tag">相似不变量</span></div>
<p>于是「能不能选一组基，让 <span class="m">[T]_B</span> 变成对角矩阵」就等价于「找 <span class="m">T</span> 的一组特征向量基」——这就是下一章的对角化问题。下图里固定 <span class="m">A = [[2, 1], [1, 2]]</span>，拖动角度 <span class="m">θ</span> 旋转新基 <span class="m">b<sub>1</sub>, b<sub>2</sub></span>，观察 <span class="m">P<sup>−1</sup>AP</span> 的元素怎样随基变化——转到 <span class="m">θ = 45°</span> 时它变成对角阵 <span class="m">[[3, 0], [0, 1]]</span>，此时新基恰好是特征向量方向。</p>
<div class="viz" data-viz="changebasis"></div>
<div class="viz-cap">绿箭头是新基 <span class="m">b<sub>1</sub>, b<sub>2</sub></span>；黑箭头是 <span class="m">v</span>（可拖动），红箭头是 <span class="m">Av</span>。读数同时给出新坐标 <span class="m">[v]_B</span>、<span class="m">[Av]_B</span> 与 <span class="m">P<sup>−1</sup>AP</span>。</div>
<div class="example">
  <span class="label">例 1</span>
  取 <span class="m">A = [[2, 1], [1, 2]]</span>，<span class="m">b<sub>1</sub> = (1, 1)</span>，<span class="m">b<sub>2</sub> = (1, −1)</span>，求 <span class="m">P<sup>−1</sup>AP</span>。
  <br><button class="reveal" type="button" data-target="a46" aria-expanded="false">查看解答</button>
  <div class="answer" id="a46">
    <p><span class="m">P = [[1, 1], [1, −1]]</span>，<span class="m">P<sup>−1</sup> = ½[[1, 1], [1, −1]]</span>。</p>
    <p><span class="m">AP = [[3, 1], [3, −1]]</span>，于是 <span class="m">P<sup>−1</sup>AP = [[3, 0], [0, 1]]</span>。</p>
    <p>对角元 3 与 1 就是 <span class="m">A</span> 的特征值，两列 <span class="m">b<sub>1</sub>, b<sub>2</sub></span> 正是对应的特征向量。</p>
  </div>
</div>
<div class="quiz" data-explain="相似矩阵是同一个线性映射在不同基下的矩阵，迹、行列式、秩、特征值全部相同；但它们不一定相等（一般只是相似）。">
  <p class="q"><span class="mark">小测</span>若 <span class="m">B = P<sup>−1</sup>AP</span>，下列哪个<strong>不一定</strong>成立？</p>
  <div class="opts">
    <button type="button" data-ok="0">tr B = tr A</button>
    <button type="button" data-ok="0">det B = det A</button>
    <button type="button" data-ok="0">A 与 B 有相同的特征值</button>
    <button type="button" data-ok="1">A 与 B 相等</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="changebasis"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.6, ymax: 2.6, equal: true });
    var p = v.plot;
    var A = [[2, 1], [1, 2]];
    var st = { deg: 0, vx: 1.6, vy: 0.8 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'θ (°)', min: 0, max: 180, step: 5, value: st.deg, fmt: function(x){ return x + '°'; }, onInput: function(x){ st.deg = x; draw(); } });
    p.c.style.cursor = 'grab';
    p.onDrag({ move: function(x, y){ st.vx = clamp(x, -3.2, 3.2); st.vy = clamp(y, -2.4, 2.4); draw(); } });
    function draw(){
      p.setDraw(function(){
        var t = st.deg * Math.PI / 180;
        var c = Math.cos(t), s = Math.sin(t);
        var b1 = [c, s], b2 = [-s, c];
        p.arrow(0, 0, b1[0], b1[1], { color: __c('--curve', '#2f6b4f'), width: 2.2 });
        p.arrow(0, 0, b2[0], b2[1], { color: __c('--curve', '#2f6b4f'), width: 2.2 });
        p.text(b1[0], b1[1], 'b₁', { color: __c('--curve', '#2f6b4f'), dx: 5, dy: 4, size: 12 });
        p.text(b2[0], b2[1], 'b₂', { color: __c('--curve', '#2f6b4f'), dx: 5, dy: 4, size: 12 });
        var vx = st.vx, vy = st.vy;
        var c1 = c * vx + s * vy, c2 = -s * vx + c * vy;
        // v 在新基下的分解（虚线）
        p.seg(0, 0, c1 * b1[0], c1 * b1[1], { color: 'rgba(23,37,31,.35)', width: 1.2, dash: [4, 4] });
        p.seg(0, 0, c2 * b2[0], c2 * b2[1], { color: 'rgba(23,37,31,.35)', width: 1.2, dash: [4, 4] });
        p.arrow(0, 0, vx, vy, { color: __c('--ink', '#17251f'), width: 2.4 });
        p.dot(vx, vy, { color: __c('--ink', '#17251f'), r: 4 });
        var ax = A[0][0] * vx + A[0][1] * vy, ay = A[1][0] * vx + A[1][1] * vy;
        p.arrow(0, 0, ax, ay, { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
        p.dot(ax, ay, { color: __c('--curve-2', '#a04b2c'), r: 4 });
        // P^{-1} A P（P 正交，P⁻¹ = Pᵀ）
        var M = [[2 + 2 * c * s, c * c - s * s], [c * c - s * s, 2 - 2 * c * s]];
        var d1 = c1 * M[0][0] + c2 * M[0][1], d2 = c1 * M[1][0] + c2 * M[1][1];
        v.read.textContent = '[v]_B = ' + vecStr(c1, c2) + '   [Av]_B = ' + vecStr(d1, d2) +
          '   P⁻¹AP = [[' + num(M[0][0]) + ', ' + num(M[0][1]) + '], [' + num(M[1][0]) + ', ' + num(M[1][1]) + ']]';
      });
    }
    draw();
  }
});
