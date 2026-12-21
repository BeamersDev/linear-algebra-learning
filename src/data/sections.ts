// @ts-nocheck
/* Linear algebra course: Parts 1-2 merge the 25 sections of the vectors
   course; Parts 3-5 are newly written chapters (matrix algebra, vector spaces,
   spectral theory). Each entry carries prose html (with data-tex formula
   markers, quizzes and reveal-answer blocks) plus an init(root) function that
   mounts the interactive canvas widgets. */

import { fmt, num, clamp, vecStr, Plot, __c, __rgba } from '../lib/plot';
import { Scene3 } from '../lib/scene3';
import { buildViz, buildScene, sliderRow, addSlider, addTabs, addToggle, addCaption } from '../lib/widgets';
import { algebra0Sections } from './algebra0';
import { algebra3Sections } from './algebra3';
import { algebra4Sections } from './algebra4';
import { algebra5Sections } from './algebra5';

export interface SectionDef {
  id: string;
  part: string;
  title: string;
  html: string;
  init?: (root: HTMLElement) => void;
}

export const sections: SectionDef[] = [];

function addSection(s: SectionDef) { sections.push(s); }

/* ============================================================
   Part 1 —— 向量基础
   ============================================================ */

/* 1-1 向量是什么 */
addSection({
  id: '1-1', part: '一 · 向量与几何直觉', title: '向量是什么',
  html: `
<p>一支带箭头的线段，只要同时记录了<strong>长度</strong>和<strong>方向</strong>，就叫做<strong>向量</strong>。写作 <span class="v">a</span> 或 <span class="m">AB</span>（从 <span class="m">A</span> 指向 <span class="m">B</span>）。线段的长度叫向量的<strong>模</strong>，记作 <span class="m">|<span class="v">a</span>|</span>；箭头指向就是它的方向。</p>
<div class="eq"><span class="tex" data-tex="|\\vec a| = \\text{向量的长度},\\quad \\text{方向} = \\text{箭头的指向}"></span> <span class="tag">长度 + 方向，缺一不可</span></div>
<p>只有大小没有方向的量叫<strong>标量</strong>，比如温度、质量、时间；力、速度、位移都是向量。判断一个量是不是向量，就看「换个方向它还成立吗」。</p>
<p>在数学里，我们通常把向量看成<strong>自由向量</strong>：只要长度相同、方向相同，就算同一个向量，起点放在哪里都无所谓。下图里绿色箭头可以拖动，蓝色箭头是它平移之后的一个「副本」——它们表示同一个向量。</p>
<div class="viz" data-viz="what"></div>
<div class="viz-cap">拖动绿色箭头的端点，改变它的长度和方向。</div>
<h3>几个特殊的向量</h3>
<ul>
  <li><strong>零向量</strong> <span class="m">0</span>：长度为 <span class="m">0</span>，方向任意，是唯一没有方向的向量。</li>
  <li><strong>单位向量</strong>：长度为 <span class="m">1</span> 的向量，常用来单独表示「方向」。</li>
  <li><strong>相反向量</strong> <span class="m">−<span class="v">a</span></span>：长度相同、方向正好相反。</li>
</ul>
<div class="note"><b>注意：</b>向量不能直接比较大小，「<span class="v">a</span> &gt; <span class="v">b</span>」没有意义；能比较的是它们的<strong>模</strong> <span class="m">|<span class="v">a</span>|</span> 与 <span class="m">|<span class="v">b</span>|</span>。</div>
<div class="quiz" data-explain="温度只有大小、没有方向，是标量；力、速度、位移都同时有大小和方向，是向量。">
  <p class="q"><span class="mark">小测</span>下列各量中，<strong>不是</strong>向量的是？</p>
  <div class="opts">
    <button type="button" data-ok="0">力</button>
    <button type="button" data-ok="0">速度</button>
    <button type="button" data-ok="1">温度</button>
    <button type="button" data-ok="0">位移</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="what"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { x: 1.7, y: 1.25 };
    p.c.style.cursor = 'crosshair';
    p.onDrag({
      move: function(x, y){ st.x = clamp(x, -3.4, 3.4); st.y = clamp(y, -2.1, 2.1); draw(); }
    });
    p.c.style.cursor = 'grab';
    function draw(){
      p.setDraw(function(){
        p.seg(-3, -1.5, -3 + st.x, -1.5 + st.y, { color: '#3a5f8a', width: 2.2 });
        p.arrow(-3, -1.5, -3 + st.x, -1.5 + st.y, { color: '#3a5f8a', width: 2.2 });
        p.dot(-3, -1.5, { r: 3 });
        p.text(-3, -1.5, '平移副本', { color: '#3a5f8a', dy: 18, dx: -10, italic: false, size: 11 });
        p.arrow(0, 0, st.x, st.y, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.dot(0, 0, { r: 3.5 });
        var mag = Math.hypot(st.x, st.y);
        p.text(st.x, st.y, 'a', { color: __c('--curve','#2f6b4f'), dx: 8, dy: -8, size: 15 });
        v.read.textContent = 'a = ' + vecStr(st.x, st.y) + '   |a| = ' + num(mag);
      });
    }
    draw();
  }
});

/* 1-2 加法与数乘 */
addSection({
  id: '1-2', part: '一 · 向量与几何直觉', title: '加法与数乘',
  html: `
<p>两个向量相加，用<strong>三角形法则</strong>：把 <span class="v">b</span> 的起点搬到 <span class="v">a</span> 的终点，再从 <span class="v">a</span> 的起点指到 <span class="v">b</span> 的终点，这条箭头就是 <span class="m"><span class="v">a</span> + <span class="v">b</span></span>。也可以把它们放在同一个起点，拼成<strong>平行四边形</strong>，对角线就是和。</p>
<div class="eq"><span class="tex" data-tex="\\vec a + \\vec b = \\vec b + \\vec a,\\quad (\\vec a+\\vec b)+\\vec c = \\vec a+(\\vec b+\\vec c)"></span> <span class="tag">交换律、结合律</span></div>
<p>数乘 <span class="m">k<span class="v">a</span></span> 是把 <span class="v">a</span> 沿原方向拉伸 <span class="m">|k|</span> 倍：<span class="m">k &gt; 0</span> 方向不变，<span class="m">k &lt; 0</span> 反向，<span class="m">k = 0</span> 得到零向量。长度按比例缩放：<span class="m">|k<span class="v">a</span>| = |k|·|<span class="v">a</span>|</span>。</p>
<div class="viz" data-viz="add"></div>
<div class="viz-cap">拖滑块调两个向量的长度、夹角，再看数乘 <span class="m">k b</span>（虚线）。</div>
<h3>运算律</h3>
<ul>
  <li><span class="m">k(<span class="v">a</span> + <span class="v">b</span>) = k<span class="v">a</span> + k<span class="v">b</span></span>，<span class="m">(k + l)<span class="v">a</span> = k<span class="v">a</span> + l<span class="v">a</span></span>：数乘对加法可分配。</li>
  <li><span class="m"><span class="v">a</span> + (−<span class="v">a</span>) = 0</span>：减法是加相反向量。</li>
</ul>
<div class="example">
  <span class="label">例 1</span>
  已知 <span class="m">|<span class="v">a</span>| = 3</span>，<span class="m">|<span class="v">b</span>| = 4</span>，且 <span class="v">a</span> 与 <span class="v">b</span> 同向，求 <span class="m">|2<span class="v">a</span> − <span class="v">b</span>|</span>。
  <br><button class="reveal" type="button" data-target="a12" aria-expanded="false">查看解答</button>
  <div class="answer" id="a12">
    <p>同向时可以把它们放在同一条射线上：<span class="m">2<span class="v">a</span></span> 长 <span class="m">6</span>，<span class="v">b</span> 长 <span class="m">4</span>，同向相减后剩余长度 <span class="m">6 − 4 = 2</span>，方向与 <span class="v">a</span> 相同。</p>
    <p>所以 <span class="m">|2<span class="v">a</span> − <span class="v">b</span>| = 2</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="同向时和的长度等于长度之和：3 + 4 = 7。只有方向相反时才会变成 4 − 3 = 1。">
  <p class="q"><span class="mark">小测</span><span class="m">|<span class="v">a</span>| = 3</span>，<span class="m">|<span class="v">b</span>| = 4</span>，<span class="v">a</span> 与 <span class="v">b</span> 同向，则 <span class="m">|<span class="v">a</span> + <span class="v">b</span>|</span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0">1</button>
    <button type="button" data-ok="0">5</button>
    <button type="button" data-ok="1">7</button>
    <button type="button" data-ok="0">12</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="add"]'), { xmin: -6.5, xmax: 6.5, ymin: -4.2, ymax: 4.2, equal: true });
    var p = v.plot;
    var st = { A: 3, B: 2.4, th: 55, k: 1.6, mode: 'para' };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '|a|', min: 0.5, max: 4.5, step: 0.1, value: st.A, onInput: function(x){ st.A = x; draw(); } });
    addSlider(row, { label: '|b|', min: 0.5, max: 4.5, step: 0.1, value: st.B, onInput: function(x){ st.B = x; draw(); } });
    addSlider(row, { label: '夹角 θ', min: 0, max: 180, step: 1, value: st.th, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.th = x; draw(); } });
    addSlider(row, { label: '数乘 k', min: -2, max: 2, step: 0.1, value: st.k, onInput: function(x){ st.k = x; draw(); } });
    var row2 = sliderRow(v.ctrl);
    addTabs(row2, [{ label: '平行四边形', value: 'para' }, { label: '三角形法则', value: 'tri' }], 0, function(val){ st.mode = val; draw(); });
    function draw(){
      var th = st.th * Math.PI / 180;
      var ax = st.A, ay = 0;
      var bx = st.B * Math.cos(th), by = st.B * Math.sin(th);
      var sx = ax + bx, sy = ay + by;
      p.setDraw(function(){
        if (st.mode === 'para'){
          p.seg(ax, ay, sx, sy, { color: __rgba('--ink',.35), dash: [4, 4] });
          p.seg(bx, by, sx, sy, { color: __rgba('--ink',.35), dash: [4, 4] });
        }
        p.arrow(0, 0, st.k * bx, st.k * by, { color: '#b08a1e', width: 2, dash: [6, 4] });
        p.arrow(0, 0, ax, ay, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.arrow(0, 0, bx, by, { color: '#3a5f8a', width: 2.6 });
        if (st.mode === 'tri') p.arrow(ax, ay, sx, sy, { color: '#3a5f8a', width: 2.2, dash: [5, 3] });
        p.arrow(0, 0, sx, sy, { color: '#a04b2c', width: 2.8 });
        p.text(ax, ay, 'a', { color: __c('--curve','#2f6b4f'), dx: 6, dy: 16, size: 15 });
        p.text(bx, by, 'b', { color: '#3a5f8a', dx: 6, dy: -8, size: 15 });
        p.text(sx, sy, 'a + b', { color: '#a04b2c', dx: 6, dy: -8, size: 14 });
        if (Math.abs(st.k) > 0.08) p.text(st.k * bx, st.k * by, 'k·b', { color: '#b08a1e', dx: -6, dy: 16, align: 'right', size: 13 });
        v.read.textContent = 'a+b = ' + vecStr(sx, sy) + '   |a+b| = ' + num(Math.hypot(sx, sy));
      });
    }
    draw();
  }
});

/* 1-3 坐标表示 */
addSection({
  id: '1-3', part: '一 · 向量与几何直觉', title: '坐标表示',
  html: `
<p>在平面上取两条互相垂直的数轴，配上一对单位向量 <span class="v">i</span>（沿 <span class="m">x</span> 轴）和 <span class="v">j</span>（沿 <span class="m">y</span> 轴）。任何向量 <span class="v">a</span> 都能唯一地拆成</p>
<div class="eq"><span class="tex" data-tex="\\vec a = x\\vec i + y\\vec j = (x,\\ y)"></span> <span class="tag">x 叫第一分量，y 叫第二分量</span></div>
<p>几何上，<span class="m">x</span> 是向量在 <span class="m">x</span> 轴上的「影子」长度，<span class="m">y</span> 是它在 <span class="m">y</span> 轴上的影子长度；<span class="m">(x, y)</span> 就是箭头终点的坐标（起点在原点时）。</p>
<div class="viz" data-viz="coord"></div>
<div class="viz-cap">拖动箭头端点，看它在两轴上的分量。</div>
<h3>坐标下的运算</h3>
<p>有了坐标，向量运算就是分量的普通运算，非常省事：</p>
<div class="eq"><span class="tex" data-tex="\\vec a + \\vec b = (x_1+x_2,\\ y_1+y_2),\\quad k\\,\\vec a = (kx,\\ ky)"></span></div>
<p>也就是说：<strong>加法逐分量相加，数乘逐分量相乘</strong>。这比画平行四边形快得多，而且可以直接推广到三维 <span class="m">(x, y, z)</span>。</p>
<div class="example">
  <span class="label">例 2</span>
  设 <span class="m"><span class="v">a</span> = (2, −3)</span>，<span class="m"><span class="v">b</span> = (−1, 4)</span>，求 <span class="m"><span class="v">a</span> + 2<span class="v">b</span></span> 与 <span class="m">2<span class="v">a</span> − <span class="v">b</span></span>。
  <br><button class="reveal" type="button" data-target="a13" aria-expanded="false">查看解答</button>
  <div class="answer" id="a13">
    <p><span class="m">2<span class="v">b</span> = (−2, 8)</span>，所以 <span class="m"><span class="v">a</span> + 2<span class="v">b</span> = (2 − 2, −3 + 8) = (0, 5)</span>。</p>
    <p><span class="m">2<span class="v">a</span> = (4, −6)</span>，减去 <span class="v">b</span> 得 <span class="m">(4 − (−1), −6 − 4) = (5, −10)</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="先算 2b = (−2, 8)，再逐分量相加：(2, −3) + (−2, 8) = (0, 5)。">
  <p class="q"><span class="mark">小测</span><span class="m"><span class="v">a</span> = (2, −3)</span>，<span class="m"><span class="v">b</span> = (−1, 4)</span>，则 <span class="m"><span class="v">a</span> + 2<span class="v">b</span></span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(3, −11)</span></button>
    <button type="button" data-ok="1"><span class="m">(0, 5)</span></button>
    <button type="button" data-ok="0"><span class="m">(1, 1)</span></button>
    <button type="button" data-ok="0"><span class="m">(−2, 8)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="coord"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { x: 2.2, y: 1.4 };
    p.onDrag({ move: function(x, y){ st.x = clamp(x, -3.4, 3.4); st.y = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    function draw(){
      p.setDraw(function(){
        p.seg(0, 0, st.x, 0, { color: __c('--accent','#f1d84a'), width: 7 });
        p.seg(0, 0, 0, st.y, { color: __c('--accent','#f1d84a'), width: 7 });
        p.seg(st.x, 0, st.x, st.y, { color: 'rgba(23,37,31,.3)', dash: [4, 4] });
        p.seg(0, st.y, st.x, st.y, { color: 'rgba(23,37,31,.3)', dash: [4, 4] });
        p.arrow(0, 0, 1, 0, { color: 'rgba(23,37,31,.5)', width: 1.4, head: 7 });
        p.arrow(0, 0, 0, 1, { color: 'rgba(23,37,31,.5)', width: 1.4, head: 7 });
        p.arrow(0, 0, st.x, st.y, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.dot(st.x, st.y, { color: __c('--curve','#2f6b4f'), r: 4.5 });
        p.dot(st.x, 0, { r: 3.5 });
        p.dot(0, st.y, { r: 3.5 });
        p.text(st.x, st.y, 'a', { color: __c('--curve','#2f6b4f'), dx: 8, dy: -8, size: 15 });
        v.read.textContent = 'a = ' + fmt(st.x, 2) + '·i + ' + fmt(st.y, 2) + '·j = (' + fmt(st.x, 2) + ', ' + fmt(st.y, 2) + ')   |a| = ' + num(Math.hypot(st.x, st.y));
      });
    }
    draw();
  }
});

/* 1-4 模长与单位向量 */
addSection({
  id: '1-4', part: '一 · 向量与几何直觉', title: '模长与单位向量',
  html: `
<p>用坐标算模长，靠的是勾股定理：</p>
<div class="eq"><span class="tex" data-tex="|\\vec a| = \\sqrt{x^2+y^2}\\qquad\\bigl(\\text{三维}: |\\vec a|=\\sqrt{x^2+y^2+z^2}\\bigr)"></span></div>
<p>两点 <span class="m">A(x₁, y₁)</span> 与 <span class="m">B(x₂, y₂)</span> 之间的距离，就是向量 <span class="m">AB = (x₂ − x₁, y₂ − y₁)</span> 的模：</p>
<div class="eq"><span class="tex" data-tex="|\\overrightarrow{AB}| = \\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}"></span></div>
<p>把任意非零向量除以自己的模，长度就变成 <span class="m">1</span>，方向不变。这个向量叫 <span class="v">a</span> 的<strong>单位向量</strong>（归一化）：</p>
<div class="eq"><span class="tex" data-tex="\\vec u = \\frac{\\vec a}{|\\vec a|},\\quad |\\vec u| = 1,\\quad \\vec a = |\\vec a|\\,\\vec u"></span> <span class="tag">任何向量 = 长度 × 方向</span></div>
<p>下面绿色是 <span class="v">a</span>，金色是它的单位向量 <span class="m">u</span>（落在单位圆上），箭头端点可以拖动。</p>
<div class="viz" data-viz="norm"></div>
<div class="viz-cap">拖动端点：长度变化时，金色单位向量只跟着转、不变长。</div>
<div class="example">
  <span class="label">例 3</span>
  已知 <span class="m"><span class="v">a</span> = (3, −4)</span>，求 <span class="m">|<span class="v">a</span>|</span> 与 <span class="m">u</span>。
  <br><button class="reveal" type="button" data-target="a14" aria-expanded="false">查看解答</button>
  <div class="answer" id="a14">
    <p><span class="m">|<span class="v">a</span>| = √(9 + 16) = √25 = 5</span>。</p>
    <p><span class="m">u = (3/5, −4/5) = (0.6, −0.8)</span>，可以验算 <span class="m">√(0.36 + 0.64) = 1</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="模长 √(3² + (−4)²) = 5；归一化即各分量除以 5，得 (3/5, −4/5)。">
  <p class="q"><span class="mark">小测</span><span class="m"><span class="v">a</span> = (3, −4)</span> 的单位向量是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(3, −4)</span></button>
    <button type="button" data-ok="0"><span class="m">(−3/5, 4/5)</span></button>
    <button type="button" data-ok="1"><span class="m">(3/5, −4/5)</span></button>
    <button type="button" data-ok="0"><span class="m">(3/25, −4/25)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="norm"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { x: 2.2, y: 1.3 };
    p.onDrag({ move: function(x, y){
      st.x = clamp(x, -3.4, 3.4); st.y = clamp(y, -2.1, 2.1);
      if (Math.hypot(st.x, st.y) < 0.25){ st.x = 0.25; st.y = 0; }
      draw();
    } });
    p.c.style.cursor = 'grab';
    function draw(){
      var mag = Math.hypot(st.x, st.y);
      var ux = st.x / mag, uy = st.y / mag;
      p.setDraw(function(){
        p.circle(0, 0, 1, { color: 'rgba(23,37,31,.28)', dash: [4, 4] });
        p.arrow(0, 0, st.x, st.y, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.arrow(0, 0, ux, uy, { color: '#b08a1e', width: 2.4 });
        p.dot(ux, uy, { color: '#b08a1e', r: 4 });
        p.text(st.x, st.y, 'a', { color: __c('--curve','#2f6b4f'), dx: 8, dy: -8, size: 15 });
        p.text(ux, uy, 'u', { color: '#b08a1e', dx: -8, dy: 16, align: 'right', size: 14 });
        v.read.textContent = 'a = ' + vecStr(st.x, st.y) + '   |a| = ' + num(mag) + '   u = ' + vecStr(ux, uy, 3);
      });
    }
    draw();
  }
});

/* 1-5 点积与夹角 */
addSection({
  id: '1-5', part: '一 · 向量与几何直觉', title: '点积与夹角',
  html: `
<p>两个向量可以「乘」出一个数，这个运算叫<strong>点积</strong>（数量积、内积）。它有两种等价写法：</p>
<div class="eq"><span class="tex" data-tex="\\vec a\\cdot\\vec b = |\\vec a|\\,|\\vec b|\\cos\\theta = x_1x_2+y_1y_2"></span> <span class="tag">θ 是两向量的夹角，0 ≤ θ ≤ π</span></div>
<p>左边从几何出发（长度 × 长度 × 夹角余弦），右边从坐标出发（分量对应相乘再相加）。两种算法结果永远相等，这是把几何问题交给代数的桥。</p>
<p>由此立刻得到夹角的计算公式：</p>
<div class="eq"><span class="tex" data-tex="\\cos\\theta = \\frac{\\vec a\\cdot\\vec b}{|\\vec a|\\,|\\vec b|}"></span></div>
<p>以及一个非常好用的判据：<strong>两向量垂直，当且仅当点积为零</strong>（<span class="m">θ = 90°</span> 时 <span class="m">cos θ = 0</span>）。点积为正说明夹角是锐角，为负说明是钝角。</p>
<div class="viz" data-viz="dot"></div>
<div class="viz-cap">拖动滑块改变两个向量的长度与夹角，读数里有坐标、点积与夹角。</div>
<h3>点积的运算律</h3>
<ul>
  <li><span class="m"><span class="v">a</span>·<span class="v">b</span> = <span class="v">b</span>·<span class="v">a</span></span>（交换律）；<span class="m">(k<span class="v">a</span>)·<span class="v">b</span> = k(<span class="v">a</span>·<span class="v">b</span>)</span>。</li>
  <li><span class="m"><span class="v">a</span>·(<span class="v">b</span> + <span class="v">c</span>) = <span class="v">a</span>·<span class="v">b</span> + <span class="v">a</span>·<span class="v">c</span></span>（分配律）。</li>
  <li><span class="m"><span class="v">a</span>·<span class="v">a</span> = |<span class="v">a</span>|²</span>：向量和自己的点积是模的平方。</li>
</ul>
<div class="note"><b>易错：</b>点积没有结合律，<span class="m">(<span class="v">a</span>·<span class="v">b</span>)·<span class="v">c</span></span> 根本没意义——左边是个数，数不能和向量做点积。</div>
<div class="quiz" data-explain="(1, 2)·(2, −1) = 1×2 + 2×(−1) = 0，点积为零，所以两向量垂直。">
  <p class="q"><span class="mark">小测</span>下列哪一对向量互相垂直？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(1, 2)</span> 与 <span class="m">(2, 1)</span></button>
    <button type="button" data-ok="1"><span class="m">(1, 2)</span> 与 <span class="m">(2, −1)</span></button>
    <button type="button" data-ok="0"><span class="m">(2, 3)</span> 与 <span class="m">(3, 2)</span></button>
    <button type="button" data-ok="0"><span class="m">(1, −1)</span> 与 <span class="m">(2, 3)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="dot"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { A: 2.6, B: 2.2, ta: 20, tb: 105 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '|a|', min: 0.6, max: 3.6, step: 0.1, value: st.A, onInput: function(x){ st.A = x; draw(); } });
    addSlider(row, { label: '|b|', min: 0.6, max: 3.6, step: 0.1, value: st.B, onInput: function(x){ st.B = x; draw(); } });
    addSlider(row, { label: 'a 的方向', min: -180, max: 180, step: 1, value: st.ta, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.ta = x; draw(); } });
    addSlider(row, { label: 'b 的方向', min: -180, max: 180, step: 1, value: st.tb, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.tb = x; draw(); } });
    function draw(){
      var a1 = st.ta * Math.PI / 180, a2 = st.tb * Math.PI / 180;
      var ax = st.A * Math.cos(a1), ay = st.A * Math.sin(a1);
      var bx = st.B * Math.cos(a2), by = st.B * Math.sin(a2);
      var dot = ax * bx + ay * by;
      var den = st.A * st.B;
      var cos = clamp(dot / den, -1, 1);
      var th = Math.acos(cos) * 180 / Math.PI;
      p.setDraw(function(){
        p.arrow(0, 0, ax, ay, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.arrow(0, 0, bx, by, { color: '#3a5f8a', width: 2.6 });
        p.angleArc(ax, ay, bx, by, { r: 30, label: fmt(th, 0) + '°' });
        p.text(ax, ay, 'a', { color: __c('--curve','#2f6b4f'), dx: 7, dy: -8, size: 15 });
        p.text(bx, by, 'b', { color: '#3a5f8a', dx: 7, dy: -8, size: 15 });
        v.read.textContent = 'a·b = ' + fmt(dot, 2) + '   |a||b| = ' + fmt(den, 2) + '   cos θ = ' + fmt(cos, 3) + '   θ = ' + fmt(th, 1) + '°';
      });
    }
    draw();
  }
});

/* 1-6 投影 */
addSection({
  id: '1-6', part: '一 · 向量与几何直觉', title: '投影',
  html: `
<p>把一束光沿垂直于 <span class="v">b</span> 的方向照过去，<span class="v">a</span> 在 <span class="v">b</span> 所在直线上的影子，就是 <span class="v">a</span> 在 <span class="v">b</span> 上的<strong>投影</strong>。影子的长度（带正负号）叫<strong>数量投影</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\text{a 在 b 上的数量投影} = |\\vec a|\\cos\\theta = \\frac{\\vec a\\cdot\\vec b}{|\\vec b|}"></span> <span class="tag">θ 为两向量夹角</span></div>
<p>把数量投影乘上 <span class="v">b</span> 方向的单位向量 <span class="m"><span class="v">b</span>/|<span class="v">b</span>|</span>，就得到真正的向量，叫<strong>向量投影</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\operatorname{proj}_{\\vec b}\\vec a = \\frac{\\vec a\\cdot\\vec b}{|\\vec b|^2}\\,\\vec b"></span> <span class="tag">结果与 b 共线</span></div>
<p>注意两个易错点：数量投影可以为负（夹角为钝角时影子落在反方向）；向量投影是一个<strong>向量</strong>，和 <span class="v">b</span> 共线。</p>
<div class="viz" data-viz="proj"></div>
<div class="viz-cap">黄色粗线是 <span class="v">a</span> 在 <span class="v">b</span> 上的投影向量，虚线是从 <span class="v">a</span> 端点落下的垂线。</div>
<h3>几何意义</h3>
<p>点积可以写成「一个向量的模 × 另一个向量在它方向上的数量投影」：<span class="m"><span class="v">a</span>·<span class="v">b</span> = |<span class="v">b</span>| · (数量投影)</span>。所以点积衡量的是「两个向量在对方方向上有多少份重合」，这也是力做功 <span class="m">W = <span class="v">F</span>·<span class="v">s</span></span> 的物理含义：只有沿位移方向的分力才做功。</p>
<div class="quiz" data-explain="b = (3, 0) 方向沿 x 轴、长度 3；数量投影 = (a·b)/|b| = (2×3 + 4×0)/3 = 2。">
  <p class="q"><span class="mark">小测</span><span class="m"><span class="v">a</span> = (2, 4)</span> 在 <span class="m"><span class="v">b</span> = (3, 0)</span> 上的数量投影等于？</p>
  <div class="opts">
    <button type="button" data-ok="0">4</button>
    <button type="button" data-ok="1">2</button>
    <button type="button" data-ok="0">6</button>
    <button type="button" data-ok="0">10</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="proj"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { A: 2.8, B: 2.8, th: 50 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '|a|', min: 0.6, max: 3.6, step: 0.1, value: st.A, onInput: function(x){ st.A = x; draw(); } });
    addSlider(row, { label: '|b|', min: 0.6, max: 3.6, step: 0.1, value: st.B, onInput: function(x){ st.B = x; draw(); } });
    addSlider(row, { label: '夹角 θ', min: 0, max: 180, step: 1, value: st.th, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.th = x; draw(); } });
    function draw(){
      var th = st.th * Math.PI / 180;
      var ax = st.A, ay = 0;
      var bx = st.B * Math.cos(th), by = st.B * Math.sin(th);
      var dot = ax * bx + ay * by;
      var sc = dot / st.B;                       // 数量投影
      var px = (dot / (st.B * st.B)) * bx, py = (dot / (st.B * st.B)) * by;
      p.setDraw(function(){
        p.seg(-4, 0, 4, 0, { color: 'rgba(23,37,31,.18)' });
        p.arrow(0, 0, bx, by, { color: '#3a5f8a', width: 2.4 });
        p.seg(ax, ay, px, py, { color: '#a04b2c', dash: [4, 4] });
        p.arrow(0, 0, px, py, { color: __c('--accent','#f1d84a'), width: 9 });
        p.arrow(0, 0, px, py, { color: __c('--curve','#2f6b4f'), width: 2 });
        p.arrow(0, 0, ax, ay, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.dot(px, py, { color: __c('--ink','#17251f'), r: 3.5 });
        p.text(ax, ay, 'a', { color: __c('--curve','#2f6b4f'), dx: 7, dy: 16, size: 15 });
        p.text(bx, by, 'b', { color: '#3a5f8a', dx: 6, dy: -8, size: 15 });
        p.text(px, py, 'proj', { color: __c('--ink','#17251f'), dx: 4, dy: -10, size: 12 });
        v.read.textContent = '数量投影 = ' + fmt(sc, 2) + '   proj = ' + vecStr(px, py) + '   a·b = ' + fmt(dot, 2);
      });
    }
    draw();
  }
});

/* 1-7 正交分解 */
addSection({
  id: '1-7', part: '一 · 向量与几何直觉', title: '正交分解',
  html: `
<p>如果一组单位向量两两垂直，比如旋转了一个角度 <span class="m">φ</span> 的</p>
<div class="eq"><span class="tex" data-tex="\\vec e_1 = (\\cos\\varphi,\\ \\sin\\varphi),\\quad \\vec e_2 = (-\\sin\\varphi,\\ \\cos\\varphi)"></span></div>
<p>就称它们为<strong>正交基</strong>（还是单位长度时叫<strong>标准正交基</strong>）。这时候任何向量都能用点积直接读出坐标：</p>
<div class="eq"><span class="tex" data-tex="\\vec a = (\\vec a\\cdot\\vec e_1)\\,\\vec e_1 + (\\vec a\\cdot\\vec e_2)\\,\\vec e_2"></span> <span class="tag">每个系数 = a 在该基向量上的数量投影</span></div>
<p>原因是点积和垂直向量「互不干扰」：<span class="m">e₁·e₂ = 0</span>，<span class="m">e₁·e₁ = 1</span>。把 <span class="m">a = c₁ e₁ + c₂ e₂</span> 两边点乘 <span class="m">e₁</span>，第二项就消失了，直接得到 <span class="m">c₁ = a·e₁</span>。</p>
<p>下图把坐标轴转了个角度：向量 <span class="v">a</span> 没动，但它在新的两个方向上的分量变了。拖动端点、转 φ 看看。</p>
<div class="viz" data-viz="ortho"></div>
<div class="viz-cap">金色箭头是分解出的 <span class="m">c₁e₁</span> 与 <span class="m">c₂e₂</span>，两者首尾相接正好合出 <span class="v">a</span>。</div>
<h3>标准基是特例</h3>
<p>取 <span class="m">φ = 0</span>，<span class="m">e₁ = <span class="v">i</span> = (1, 0)</span>，<span class="m">e₂ = <span class="v">j</span> = (0, 1)</span>，公式就退化成 <span class="m">a = x<span class="v">i</span> + y<span class="v">j</span></span>——上一节学的坐标表示，其实就是「在标准正交基下做正交分解」。换一组正交基，相当于换一个更合手的坐标系。</p>
<div class="quiz" data-explain="φ = 90° 时 e₁ = (0, 1)，e₂ = (−1, 0)。a = (1, 0) 与 e₁ 点积为 0，与 e₂ 点积 = −1，所以坐标是 (0, −1)。">
  <p class="q"><span class="mark">小测</span>取 <span class="m">φ = 90°</span> 的正交基，<span class="m"><span class="v">a</span> = (1, 0)</span> 在这组基下的坐标 <span class="m">(c₁, c₂)</span> 是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(1, 0)</span></button>
    <button type="button" data-ok="0"><span class="m">(0, 1)</span></button>
    <button type="button" data-ok="1"><span class="m">(0, −1)</span></button>
    <button type="button" data-ok="0"><span class="m">(−1, 0)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="ortho"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { x: 1.9, y: 1.1, phi: 28 };
    p.onDrag({ move: function(x, y){ st.x = clamp(x, -3.4, 3.4); st.y = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '基底转角 φ', min: 0, max: 180, step: 1, value: st.phi, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.phi = x; draw(); } });
    function draw(){
      var f = st.phi * Math.PI / 180;
      var e1x = Math.cos(f), e1y = Math.sin(f);
      var e2x = -Math.sin(f), e2y = Math.cos(f);
      var c1 = st.x * e1x + st.y * e1y;
      var c2 = st.x * e2x + st.y * e2y;
      p.setDraw(function(){
        p.seg(-3.2 * e1x, -3.2 * e1y, 3.2 * e1x, 3.2 * e1y, { color: 'rgba(23,37,31,.22)', dash: [5, 4] });
        p.seg(-3.2 * e2x, -3.2 * e2y, 3.2 * e2x, 3.2 * e2y, { color: 'rgba(23,37,31,.22)', dash: [5, 4] });
        p.arrow(0, 0, e1x, e1y, { color: 'rgba(23,37,31,.5)', width: 1.4, head: 7 });
        p.arrow(0, 0, e2x, e2y, { color: 'rgba(23,37,31,.5)', width: 1.4, head: 7 });
        p.arrow(0, 0, c1 * e1x, c1 * e1y, { color: '#b08a1e', width: 2.2 });
        p.arrow(c1 * e1x, c1 * e1y, st.x, st.y, { color: '#b08a1e', width: 2.2 });
        p.arrow(0, 0, st.x, st.y, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.text(e1x, e1y, 'e₁', { color: 'rgba(23,37,31,.7)', dx: 6, dy: -4, size: 13 });
        p.text(e2x, e2y, 'e₂', { color: 'rgba(23,37,31,.7)', dx: 6, dy: -4, size: 13 });
        p.text(st.x, st.y, 'a', { color: __c('--curve','#2f6b4f'), dx: 8, dy: -8, size: 15 });
        v.read.textContent = 'a = ' + vecStr(st.x, st.y) + '   (c₁, c₂) = ' + vecStr(c1, c2) + '   c₁e₁ + c₂e₂ 复原';
      });
    }
    draw();
  }
});
/* ============================================================
   Part 2 —— 向量与几何
   ============================================================ */

/* 2-1 平面向量与共线 */
addSection({
  id: '1-8', part: '一 · 向量与几何直觉', title: '平面向量与共线',
  html: `
<p>两个向量<strong>共线</strong>（平行），意思是它们躺在同一条直线上，方向相同或相反。代数上这就是「一个是另一个的数乘」：</p>
<div class="eq"><span class="tex" data-tex="\\vec a \\parallel \\vec b \\iff \\vec b = \\lambda\\vec a\\quad(\\lambda\\ \\text{为非零实数})"></span></div>
<p>用坐标判断，有一个极其好用的行列式（二阶十字相乘）：</p>
<div class="eq"><span class="tex" data-tex="\\vec a=(x_1,y_1),\\ \\vec b=(x_2,y_2)\\ \\text{共线} \\iff x_1y_2-x_2y_1 = 0"></span></div>
<p>这个量 <span class="m">x₁y₂ − x₂y₁</span> 叫两向量的<strong>行列式</strong>（或二维叉积），它的绝对值还是「<span class="v">a</span>、<span class="v">b</span> 张成的平行四边形面积」。面积为零，自然就共线了。</p>
<p>由此还能判断三点共线：<span class="m">A、B、C</span> 共线当且仅当 <span class="m">AB ∥ AC</span>，即 <span class="m">AB × AC = 0</span>。</p>
<div class="viz" data-viz="col"></div>
<div class="viz-cap">拖动蓝色向量 <span class="v">b</span>：当它与绿色 <span class="v">a</span> 平行时，行列式变成 0。</div>
<h3>分点与中点</h3>
<p>若 <span class="m">P</span> 在线段 <span class="m">AB</span> 上，且 <span class="m">AP : PB = m : n</span>，直接用向量比例就能写出</p>
<div class="eq"><span class="tex" data-tex="\\overrightarrow{OP} = \\frac{n\\,\\overrightarrow{OA} + m\\,\\overrightarrow{OB}}{m+n}"></span> <span class="tag">m = n 时就是中点公式</span></div>
<div class="quiz" data-explain="(2, −3) 与 (−4, 6) 满足 (−4, 6) = −2·(2, −3)，一个是另一个的数乘，所以共线。">
  <p class="q"><span class="mark">小测</span>下列哪一组向量共线？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(1, 2)</span> 与 <span class="m">(2, 1)</span></button>
    <button type="button" data-ok="0"><span class="m">(2, 1)</span> 与 <span class="m">(1, 3)</span></button>
    <button type="button" data-ok="1"><span class="m">(2, −3)</span> 与 <span class="m">(−4, 6)</span></button>
    <button type="button" data-ok="0"><span class="m">(1, 0)</span> 与 <span class="m">(1, 1)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="col"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { ax: 2.2, ay: 1.1, bx: 1.4, by: 1.9 };
    p.onDrag({ move: function(x, y){ st.bx = clamp(x, -3.4, 3.4); st.by = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    function draw(){
      var det = st.ax * st.by - st.ay * st.bx;
      var par = Math.abs(det) < 0.08;
      p.setDraw(function(){
        p.seg(-3.2 * st.ax, -3.2 * st.ay, 3.2 * st.ax, 3.2 * st.ay, { color: 'rgba(47,107,79,.28)', dash: [6, 4] });
        p.poly([[0, 0], [st.ax, st.ay], [st.ax + st.bx, st.ay + st.by], [st.bx, st.by]],
          { fill: par ? 'rgba(241,216,74,.3)' : 'rgba(47,107,79,.12)', stroke: par ? 'rgba(23,37,31,.5)' : 'rgba(47,107,79,.35)', dash: [4, 4] });
        p.arrow(0, 0, st.ax, st.ay, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.arrow(0, 0, st.bx, st.by, { color: par ? '#a04b2c' : '#3a5f8a', width: 2.6 });
        p.text(st.ax, st.ay, 'a', { color: __c('--curve','#2f6b4f'), dx: 7, dy: -8, size: 15 });
        p.text(st.bx, st.by, 'b', { color: par ? '#a04b2c' : '#3a5f8a', dx: 7, dy: -8, size: 15 });
        v.read.textContent = 'a = ' + vecStr(st.ax, st.ay) + '   b = ' + vecStr(st.bx, st.by) + '   行列式 = ' + fmt(det, 2) + (par ? '   → 共线' : '');
      });
    }
    draw();
  }
});

/* 2-2 直线的向量方程 */
addSection({
  id: '1-9', part: '一 · 向量与几何直觉', title: '直线的向量方程',
  html: `
<p>一条直线可以由「一个点 + 一个方向」唯一确定。设直线过点 <span class="m">P₀</span>，方向向量为 <span class="v">d</span>，那么线上任意一点 <span class="m">P</span> 的<strong>位置向量</strong>（从原点指向 <span class="m">P</span> 的向量）满足</p>
<div class="eq"><span class="tex" data-tex="\\vec r = \\vec r_0 + t\\,\\vec d,\\quad t\\in\\mathbb R"></span> <span class="tag">点向式（参数式）</span></div>
<p>参数 <span class="m">t</span> 每走一格，就沿 <span class="v">d</span> 移动一个 <span class="v">d</span> 的长度；<span class="m">t &gt; 0</span> 和 <span class="m">t &lt; 0</span> 分居 <span class="m">P₀</span> 两侧。</p>
<p>也可以从「垂直」的角度描述这条线：取一个和 <span class="v">d</span> 垂直的向量 <span class="v">n</span>（法向量），线上的点满足 <span class="m"><span class="v">n</span>·(<span class="v">r</span> − <span class="v">r</span>₀) = 0</span>，展开就是熟悉的一般式：</p>
<div class="eq"><span class="tex" data-tex="Ax+By+C = 0,\\quad \\vec n = (A,B)"></span></div>
<p>两种写法互相转换：给方向 <span class="m"><span class="v">d</span> = (p, q)</span>，法向量就是 <span class="m">(−q, p)</span>（转 90°）；反过来也一样。</p>
<div class="viz" data-viz="line"></div>
<div class="viz-cap">拖 <span class="m">t</span> 让点沿直线滑动，切换标签看方向向量与法向量。</div>
<div class="quiz" data-explain="r = (1, 2) + t(3, −1)，代入 t = 2：(1 + 6, 2 − 2) = (7, 0)。">
  <p class="q"><span class="mark">小测</span>直线 <span class="m"><span class="v">r</span> = (1, 2) + t(3, −1)</span> 上 <span class="m">t = 2</span> 处对应哪个点？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(5, 0)</span></button>
    <button type="button" data-ok="1"><span class="m">(7, 0)</span></button>
    <button type="button" data-ok="0"><span class="m">(7, 4)</span></button>
    <button type="button" data-ok="0"><span class="m">(6, −2)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="line"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { t: 1.2, mode: 'dir', p0x: 0.6, p0y: 0.8, dx: 1.6, dy: 0.9 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '参数 t', min: -3, max: 3, step: 0.05, value: st.t, onInput: function(x){ st.t = x; draw(); } });
    addTabs(row, [{ label: '点向式', value: 'dir' }, { label: '点法式', value: 'norm' }], 0, function(val){ st.mode = val; draw(); });
    function draw(){
      var d = st.dx * st.dx + st.dy * st.dy;
      var px = st.p0x + st.t * st.dx, py = st.p0y + st.t * st.dy;
      p.setDraw(function(){
        var k = 4 / Math.hypot(st.dx, st.dy);
        p.seg(st.p0x - k * st.dx, st.p0y - k * st.dy, st.p0x + k * st.dx, st.p0y + k * st.dy, { color: __rgba('--ink',.4), width: 1.6 });
        p.arrow(0, 0, st.p0x, st.p0y, { color: 'rgba(23,37,31,.45)', width: 1.5 });
        p.arrow(0, 0, px, py, { color: __c('--curve','#2f6b4f'), width: 2.4 });
        p.dot(st.p0x, st.p0y, { color: __c('--ink','#17251f'), r: 4 });
        p.dot(px, py, { color: '#a04b2c', r: 4.5 });
        p.text(st.p0x, st.p0y, 'P₀', { color: __c('--ink','#17251f'), dx: 6, dy: 16, size: 12 });
        p.text(px, py, 'P', { color: '#a04b2c', dx: 7, dy: -8, size: 14 });
        if (st.mode === 'dir'){
          p.arrow(st.p0x, st.p0y, st.p0x + st.dx, st.p0y + st.dy, { color: '#3a5f8a', width: 2.2 });
          p.text(st.p0x + st.dx, st.p0y + st.dy, 'd', { color: '#3a5f8a', dx: 6, dy: -8, size: 14 });
          v.read.textContent = 'r = (' + fmt(st.p0x, 2) + ', ' + fmt(st.p0y, 2) + ') + t·(' + fmt(st.dx, 2) + ', ' + fmt(st.dy, 2) + ')   t = ' + fmt(st.t, 2) + '   P = ' + vecStr(px, py);
        } else {
          var nx = -st.dy, ny = st.dx;
          p.arrow(px, py, px + nx, py + ny, { color: '#b08a1e', width: 2.2 });
          p.text(px + nx, py + ny, 'n', { color: '#b08a1e', dx: 4, dy: -8, size: 14 });
          v.read.textContent = 'n·(r − P₀) = 0   n = ' + vecStr(nx, ny) + '   ' + fmt(nx, 2) + 'x + ' + fmt(ny, 2) + 'y + c = 0';
        }
      });
    }
    draw();
  }
});

/* 2-3 平面的方程 */
addSection({
  id: '1-10', part: '一 · 向量与几何直觉', title: '平面的方程',
  html: `
<p>平面和直线一样，由「一个点 + 一个方向」描述，只不过平面的「方向」是一个垂直于它的向量——<strong>法向量</strong> <span class="v">n</span>。设平面过点 <span class="m">P₀</span>，法向量为 <span class="v">n</span>，则平面上任意一点 <span class="m">P</span> 满足</p>
<div class="eq"><span class="tex" data-tex="\\vec n\\cdot(\\vec r-\\vec r_0) = 0"></span> <span class="tag">点法式</span></div>
<p>展开成分量就是最常见的<strong>一般式</strong>：</p>
<div class="eq"><span class="tex" data-tex="Ax+By+Cz = D,\\quad \\vec n=(A,B,C),\\quad D = \\vec n\\cdot\\vec r_0"></span></div>
<p>为什么是垂直？因为 <span class="m"><span class="v">r</span> − <span class="v">r</span>₀</span> 是平面内任意一条从 <span class="m">P₀</span> 出发的向量，所有<strong>与 <span class="v">n</span> 垂直</strong>的向量铺开，正好是一张平面。</p>
<p>如果给了平面上三个点，先做两个平面内向量 <span class="m">AB</span>、<span class="m">AC</span>，再用叉积（下一节）求出法向量 <span class="m"><span class="v">n</span> = AB × AC</span>，就回到了点法式。</p>
<div class="viz" data-viz="plane"></div>
<div class="viz-cap">拖动画面可旋转视角；拖滑块改法向量与常数项，看平面如何倾斜、平移。</div>
<div class="quiz" data-explain="n = (1, 0, −1)，过点 (1, 1, 1)：1(x − 1) + 0(y − 1) − 1(z − 1) = 0，展开为 x − z = 0。">
  <p class="q"><span class="mark">小测</span>过点 <span class="m">(1, 1, 1)</span>、法向量 <span class="m">(1, 0, −1)</span> 的平面方程是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">x + z = 2</span></button>
    <button type="button" data-ok="1"><span class="m">x − z = 0</span></button>
    <button type="button" data-ok="0"><span class="m">x + z = 0</span></button>
    <button type="button" data-ok="0"><span class="m">x − y − z = 0</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildScene(root.querySelector('[data-viz="plane"]'), { range: 4.4 });
    var s = v.scene, st = { A: 1, B: 1.2, C: 1.4, D: 1.6 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'nₓ', min: -2, max: 2, step: 0.1, value: st.A, onInput: function(x){ st.A = x; draw(); } });
    addSlider(row, { label: 'n_y', min: -2, max: 2, step: 0.1, value: st.B, onInput: function(x){ st.B = x; draw(); } });
    addSlider(row, { label: 'n_z', min: -2, max: 2, step: 0.1, value: st.C, onInput: function(x){ st.C = x; draw(); } });
    addSlider(row, { label: '常数 D', min: -3, max: 3, step: 0.1, value: st.D, fmt: function(x){ return fmt(x, 1); }, onInput: function(x){ st.D = x; draw(); } });
    function draw(){
      var A = st.A, B = st.B, C = st.C, D = st.D;
      var nn = Math.hypot(A, B, C);
      s.setDraw(function(){
        s.axes3(2.8);
        if (nn < 0.05){
          v.read.textContent = '法向量不能为零向量';
          return;
        }
        var nx = A / nn, ny = B / nn, nz = C / nn;
        var p0 = [nx * D / nn, ny * D / nn, nz * D / nn];
        var ux, uy, uz;
        if (Math.abs(nz) < 0.9){ ux = -ny; uy = nx; uz = 0; }
        else { ux = 1; uy = 0; uz = -nx / nz; }
        var ul = Math.hypot(ux, uy, uz);
        ux /= ul; uy /= ul; uz /= ul;
        var vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
        var R = 2.4;
        function pt(a, b){ return [p0[0] + a * ux + b * vx, p0[1] + a * uy + b * vy, p0[2] + a * uz + b * vz]; }
        s.poly3([pt(-R, -R), pt(R, -R), pt(R, R), pt(-R, R)], { fill: 'rgba(241,216,74,.22)', stroke: 'rgba(23,37,31,.45)', width: 1.2 });
        [-R / 3, R / 3].forEach(function(q){
          s.line3(pt(q, -R), pt(q, R), { color: 'rgba(23,37,31,.14)' });
          s.line3(pt(-R, q), pt(R, q), { color: 'rgba(23,37,31,.14)' });
        });
        s.arrow3(p0, [p0[0] + A * 0.7, p0[1] + B * 0.7, p0[2] + C * 0.7], { color: '#a04b2c', width: 2.4 });
        s.point3(p0, { color: __c('--ink','#17251f'), r: 3.5 });
        s.text3([p0[0] + A * 0.8, p0[1] + B * 0.8, p0[2] + C * 0.8], 'n', { color: '#a04b2c', dx: 6, dy: -6, size: 14 });
        v.read.textContent = fmt(A, 1) + 'x + ' + fmt(B, 1) + 'y + ' + fmt(C, 1) + 'z = ' + fmt(D, 1) + '   原点到平面距离 = ' + fmt(Math.abs(D) / nn, 3);
      });
    }
    draw();
  }
});

/* 2-4 叉积 */
addSection({
  id: '1-11', part: '一 · 向量与几何直觉', title: '叉积',
  html: `
<p>在三维里，两个向量还有一种乘法，得到的<strong>还是向量</strong>，并且垂直于这两个向量——这就是<strong>叉积</strong>（向量积、外积）。</p>
<div class="eq"><span class="tex" data-tex="\\vec a\\times\\vec b = |\\vec a|\\,|\\vec b|\\sin\\theta\\;\\vec n"></span> <span class="tag">n 是垂直于 a、b 所在平面的单位向量，方向由右手定则确定</span></div>
<p>用坐标计算，写成三阶行列式的展开：</p>
<div class="eq"><span class="tex" data-tex="\\vec a\\times\\vec b = (y_1z_2-z_1y_2,\\ z_1x_2-x_1z_2,\\ x_1y_2-y_1x_2)"></span></div>
<p>三条性质值得记牢：</p>
<ul>
  <li><strong>反交换</strong>：<span class="m"><span class="v">b</span> × <span class="v">a</span> = −<span class="v">a</span> × <span class="v">b</span></span>（换顺序要变号）。</li>
  <li><strong>垂直于两者</strong>：<span class="m">(<span class="v">a</span>×<span class="v">b</span>)·<span class="v">a</span> = 0</span>，<span class="m">(<span class="v">a</span>×<span class="v">b</span>)·<span class="v">b</span> = 0</span>。</li>
  <li><strong>长度是面积</strong>：<span class="m">|<span class="v">a</span>×<span class="v">b</span>|</span> 等于 <span class="v">a</span>、<span class="v">b</span> 张成的平行四边形面积（<span class="m">= 底 × 高 = |<span class="v">a</span>|·|<span class="v">b</span>|sin θ</span>）。</li>
</ul>
<p>特别地，若 <span class="v">a</span>、<span class="v">b</span> 平行（<span class="m">θ = 0</span>），叉积为零向量；<span class="m"><span class="v">i</span>×<span class="v">j</span> = <span class="v">k</span></span>，<span class="m"><span class="v">j</span>×<span class="v">k</span> = <span class="v">i</span></span>，<span class="m"><span class="v">k</span>×<span class="v">i</span> = <span class="v">j</span></span>。</p>
<div class="viz" data-viz="cross"></div>
<div class="viz-cap">拖动画面旋转视角；黄色平行四边形面积 = <span class="m">|<span class="v">a</span>×<span class="v">b</span>|</span>，橙色箭头就是 <span class="m"><span class="v">a</span>×<span class="v">b</span></span>。</div>
<div class="quiz" data-explain="i × j：两个向量都是单位长度、夹角 90°，sin 90° = 1；按右手定则（或行列式）结果沿 z 轴正向，即 (0, 0, 1) = k。">
  <p class="q"><span class="mark">小测</span>单位向量 <span class="m"><span class="v">i</span> = (1, 0, 0)</span> 与 <span class="m"><span class="v">j</span> = (0, 1, 0)</span> 的叉积 <span class="m"><span class="v">i</span> × <span class="v">j</span></span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">0</span></button>
    <button type="button" data-ok="0"><span class="m">(0, 0, −1)</span></button>
    <button type="button" data-ok="1"><span class="m">(0, 0, 1)</span></button>
    <button type="button" data-ok="0"><span class="m">(1, 1, 0)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildScene(root.querySelector('[data-viz="cross"]'), { range: 4.2, yaw: -0.72, pitch: 0.46 });
    var s = v.scene, st = { A: 2.2, B: 2.0, beta: 45 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '|a|', min: 0.6, max: 2.6, step: 0.1, value: st.A, onInput: function(x){ st.A = x; draw(); } });
    addSlider(row, { label: '|b|', min: 0.6, max: 2.6, step: 0.1, value: st.B, onInput: function(x){ st.B = x; draw(); } });
    addSlider(row, { label: '夹角 β（xy 面内）', min: 0, max: 180, step: 1, value: st.beta, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.beta = x; draw(); } });
    function draw(){
      var th = st.beta * Math.PI / 180;
      var a = [st.A, 0, 0];
      var b = [st.B * Math.cos(th), st.B * Math.sin(th), 0];
      var cx = a[1] * b[2] - a[2] * b[1];
      var cy = a[2] * b[0] - a[0] * b[2];
      var cz = a[0] * b[1] - a[1] * b[0];
      var cm = Math.hypot(cx, cy, cz);
      s.setDraw(function(){
        s.axes3(2.6);
        s.poly3([[0, 0, 0], a, [a[0] + b[0], a[1] + b[1], a[2] + b[2]], b],
          { fill: 'rgba(241,216,74,.34)', stroke: __rgba('--ink',.4), width: 1.2, dash: [3, 3] });
        s.arrow3([0, 0, 0], a, { color: __c('--curve','#2f6b4f'), width: 2.4 });
        s.arrow3([0, 0, 0], b, { color: '#3a5f8a', width: 2.4 });
        if (cm > 0.05){
          s.arrow3([0, 0, 0], [cx, cy, cz], { color: '#a04b2c', width: 2.6 });
          s.text3([cx, cy, cz], 'a × b', { color: '#a04b2c', dx: 8, dy: -6, size: 13 });
        }
        s.text3(a, 'a', { color: __c('--curve','#2f6b4f'), dx: 6, dy: 10, size: 15 });
        s.text3(b, 'b', { color: '#3a5f8a', dx: 6, dy: 10, size: 15 });
        v.read.textContent = 'a × b = ' + vecStr(cx, cy, 2) + ', ' + fmt(cz, 2) + '   |a×b| = ' + fmt(cm, 3) + '（面积）';
      });
    }
    draw();
  }
});

/* 2-5 混合积与体积 */
addSection({
  id: '1-12', part: '一 · 向量与几何直觉', title: '混合积与体积',
  html: `
<p>把叉积和点积接起来：先用 <span class="m"><span class="v">a</span>×<span class="v">b</span></span> 得到一块底面的「面积向量」，再和 <span class="v">c</span> 做点积——得到的是一个数，叫<strong>混合积</strong>：</p>
<div class="eq"><span class="tex" data-tex="[\\vec a,\\vec b,\\vec c] = (\\vec a\\times\\vec b)\\cdot\\vec c = \\det\\begin{pmatrix}a_x&amp;a_y&amp;a_z\\\\ b_x&amp;b_y&amp;b_z\\\\ c_x&amp;c_y&amp;c_z\\end{pmatrix}"></span> <span class="tag">三阶行列式，三行分别是 a、b、c 的分量</span></div>
<p>几何上它是平行六面体的<strong>有向体积</strong>：底面积 <span class="m">|<span class="v">a</span>×<span class="v">b</span>|</span>，高是 <span class="v">c</span> 在法向上的投影 <span class="m">|<span class="v">c</span>| cos φ</span>，两者相乘正是点积。</p>
<ul>
  <li><strong>绝对值</strong> = 平行六面体的体积。</li>
  <li><strong>符号</strong> 表示 <span class="v">a</span>、<span class="v">b</span>、<span class="v">c</span> 的左右手系（定向）。</li>
  <li><strong>为零</strong> ⇔ 三个向量<strong>共面</strong>：压扁了，没有体积。</li>
</ul>
<p>还有一个漂亮的性质：把 <span class="v">c</span> 沿底面方向滑动（加 <span class="m">α<span class="v">a</span> + β<span class="v">b</span></span>），混合积不变——因为底和高都没变。下面拖动 <span class="m">c</span> 的三个分量，观察体积只随「竖直高度」<span class="m">c_z</span> 变化。</p>
<div class="viz" data-viz="box"></div>
<div class="viz-cap">拖动画面旋转视角：改变 <span class="m">c_x</span>、<span class="m">c_y</span> 时盒子歪了，但体积读数不变。</div>
<div class="quiz" data-explain="a×b = (0,0,2)×(0,2,0) = (0, 0, 4)，与 c = (1, 1, 3) 点积得 4×3 = 12；减去 c 的 x、y 分量不影响结果。答案 12。">
  <p class="q"><span class="mark">小测</span><span class="m"><span class="v">a</span> = (2, 0, 0)</span>，<span class="m"><span class="v">b</span> = (0, 2, 0)</span>，<span class="m"><span class="v">c</span> = (1, 1, 3)</span>，则 <span class="m">|(<span class="v">a</span>×<span class="v">b</span>)·<span class="v">c</span>|</span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0">4</button>
    <button type="button" data-ok="0">8</button>
    <button type="button" data-ok="1">12</button>
    <button type="button" data-ok="0">24</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildScene(root.querySelector('[data-viz="box"]'), { range: 4.6, yaw: -0.7, pitch: 0.42 });
    var s = v.scene, st = { cx: 0.6, cy: 0.4, cz: 1.8 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'cₓ', min: -2, max: 2, step: 0.1, value: st.cx, onInput: function(x){ st.cx = x; draw(); } });
    addSlider(row, { label: 'c_y', min: -2, max: 2, step: 0.1, value: st.cy, onInput: function(x){ st.cy = x; draw(); } });
    addSlider(row, { label: 'c_z（高度）', min: 0.2, max: 2.4, step: 0.1, value: st.cz, onInput: function(x){ st.cz = x; draw(); } });
    function draw(){
      var a = [2, 0, 0], b = [0, 2, 0], c = [st.cx, st.cy, st.cz];
      var vol = Math.abs(4 * c[2]);
      s.setDraw(function(){
        s.axes3(2.4);
        var p000 = [0, 0, 0], p100 = a, p010 = b, p001 = c;
        var p110 = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
        var p101 = [a[0] + c[0], a[1] + c[1], a[2] + c[2]];
        var p011 = [b[0] + c[0], b[1] + c[1], b[2] + c[2]];
        var p111 = [a[0] + b[0] + c[0], a[1] + b[1] + c[1], a[2] + b[2] + c[2]];
        s.poly3([p000, p100, p110, p010], { fill: 'rgba(241,216,74,.38)', stroke: 'rgba(23,37,31,.3)' });
        s.poly3([p000, p010, p011, p001], { fill: 'rgba(58,95,138,.16)', stroke: 'rgba(23,37,31,.25)' });
        s.poly3([p000, p100, p101, p001], { fill: 'rgba(47,107,79,.14)', stroke: 'rgba(23,37,31,.25)' });
        [[p100, p110, p111, p101], [p010, p110, p111, p011], [p001, p101, p111, p011]].forEach(function(f){
          s.poly3(f, { stroke: __rgba('--ink',.35), dash: [3, 3] });
        });
        s.arrow3([0, 0, 0], a, { color: __c('--curve','#2f6b4f'), width: 2.2 });
        s.arrow3([0, 0, 0], b, { color: '#3a5f8a', width: 2.2 });
        s.arrow3([0, 0, 0], c, { color: '#a04b2c', width: 2.4 });
        s.text3(a, 'a', { color: __c('--curve','#2f6b4f'), dx: 4, dy: 12, size: 14 });
        s.text3(b, 'b', { color: '#3a5f8a', dx: 4, dy: 12, size: 14 });
        s.text3(c, 'c', { color: '#a04b2c', dx: 6, dy: -8, size: 14 });
        v.read.textContent = '(a×b)·c = ' + fmt(4 * c[2], 2) + '   |体积| = ' + fmt(vol, 2) + '   （与 cₓ、c_y 无关）';
      });
    }
    draw();
  }
});

/* 2-6 解析几何应用 */
addSection({
  id: '1-13', part: '一 · 向量与几何直觉', title: '距离与面积',
  html: `
<p>有了点积和叉积，解析几何里那些「点到线、点到面」的距离公式，其实都是同一件事：<strong>投影</strong>。</p>
<h3>点到直线的距离</h3>
<p>直线过点 <span class="m">A</span>，方向 <span class="v">d</span>；平面上一点 <span class="m">P</span>。把 <span class="m">AP</span> 投影到 <span class="v">d</span> 的垂直方向上，就是距离：</p>
<div class="eq"><span class="tex" data-tex="\\operatorname{dist}(A,P) = \\frac{|\\overrightarrow{AP}\\times\\vec d|}{|\\vec d|}\\qquad\\Bigl(\\text{平面里} = \\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}\\Bigr)"></span></div>
<p>理解方式：<span class="m">|AP × <span class="v">d</span>|</span> 是以 <span class="m">AP</span>、<span class="v">d</span> 为边的平行四边形面积，除以底 <span class="m">|<span class="v">d</span>|</span> 就是高——也就是距离。</p>
<h3>点到平面的距离</h3>
<div class="eq"><span class="tex" data-tex="\\operatorname{dist}(P,\\text{平面}) = \\frac{|\\vec n\\cdot(\\vec P-\\vec P_0)|}{|\\vec n|}"></span></div>
<p>这正是 <span class="m">P − P₀</span> 在法向量方向上的投影长度。</p>
<h3>面积</h3>
<div class="eq"><span class="tex" data-tex="S_{\\triangle} = \\tfrac12|\\overrightarrow{AB}\\times\\overrightarrow{AC}|,\\qquad S_{\\square} = |\\overrightarrow{AB}\\times\\overrightarrow{AC}|"></span></div>
<p>下面是点到直线的距离演示：拖动红点 <span class="m">P</span>，观察垂足与距离。</p>
<div class="viz" data-viz="dist"></div>
<div class="viz-cap">直线 <span class="m">x + y = 2</span>；灰线是 <span class="m">P</span> 到直线的垂线段。</div>
<div class="quiz" data-explain="到直线 Ax + By + C = 0 的距离为 |Ax₀ + By₀ + C| / √(A² + B²)。代入 (0,0) 与 3x + 4y − 10 = 0：|−10| / 5 = 2。">
  <p class="q"><span class="mark">小测</span>点 <span class="m">(0, 0)</span> 到直线 <span class="m">3x + 4y − 10 = 0</span> 的距离是？</p>
  <div class="opts">
    <button type="button" data-ok="0">1</button>
    <button type="button" data-ok="1">2</button>
    <button type="button" data-ok="0">10</button>
    <button type="button" data-ok="0"><span class="m">10/7</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="dist"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { px: -1.4, py: 1.6 };
    p.onDrag({ move: function(x, y){ st.px = clamp(x, -3.4, 3.4); st.py = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    function draw(){
      var d = (st.px + st.py - 2) / 2;
      var fx = st.px - d, fy = st.py - d;
      var dist = Math.abs(st.px + st.py - 2) / Math.SQRT2;
      p.setDraw(function(){
        p.seg(-2, 4, 4, -2, { color: __rgba('--ink',.55), width: 1.6 });
        p.seg(st.px, st.py, fx, fy, { color: __rgba('--ink',.55), width: 1.6, dash: [5, 4] });
        p.dot(fx, fy, { color: __c('--ink','#17251f'), r: 3.5 });
        p.dot(st.px, st.py, { color: '#a04b2c', r: 5.5 });
        p.text(st.px, st.py, 'P', { color: '#a04b2c', dx: 8, dy: -8, size: 14 });
        p.text(fx, fy, '垂足', { color: __c('--ink','#17251f'), dx: 6, dy: 16, size: 11, italic: false });
        v.read.textContent = 'P = ' + vecStr(st.px, st.py) + '   距离 = ' + fmt(dist, 3) + '   = |x + y − 2| / √2';
      });
    }
    draw();
  }
});
/* ============================================================
   Part 3 —— 线性代数衔接
   ============================================================ */

/* 3-1 线性组合与张成 */
addSection({
  id: '2-1', part: '二 · 向量与线性代数衔接', title: '线性组合与张成',
  html: `
<p>把几个向量乘上系数再加起来，<span class="m">c₁<span class="v">a</span> + c₂<span class="v">b</span></span>，叫它们的<strong>线性组合</strong>。所有可能的系数取遍，得到的所有向量的集合，叫这组向量<strong>张成</strong>的空间。</p>
<ul>
  <li>一个非零向量张成一条过原点的<strong>直线</strong>（只能伸缩，不能转向）。</li>
  <li>两个<strong>不共线</strong>的向量张成整个<strong>平面</strong>：它们的线性组合能摆出平面上任何一点。</li>
  <li>两个共线向量张成的仍然只是一条直线。</li>
</ul>
<div class="eq"><span class="tex" data-tex="\\operatorname{span}\\{\\vec a,\\vec b\\} = \\{\\, c_1\\vec a + c_2\\vec b : c_1,c_2\\in\\mathbb R \\,\\}"></span></div>
<p>下面打开「格点」开关，会画出所有整数系数的组合 <span class="m">c₁<span class="v">a</span> + c₂<span class="v">b</span></span>：它们排成一张斜网格，网格越密，说明两个向量越「不成比例」。</p>
<div class="viz" data-viz="span"></div>
<div class="viz-cap">拖滑块改变 <span class="v">a</span>、<span class="v">b</span> 与系数 <span class="m">c₁, c₂</span>；打开格点看整张网格。</div>
<div class="quiz" data-explain="标准基 i = (1,0)、j = (0,1) 下，(3, 1) = 3i + 1j，系数就是它的坐标。">
  <p class="q"><span class="mark">小测</span>用 <span class="m"><span class="v">a</span> = (1, 0)</span> 与 <span class="m"><span class="v">b</span> = (0, 1)</span> 线性表示 <span class="m">(3, 1)</span>，系数 <span class="m">(c₁, c₂)</span> 是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(1, 3)</span></button>
    <button type="button" data-ok="1"><span class="m">(3, 1)</span></button>
    <button type="button" data-ok="0"><span class="m">(3, 3)</span></button>
    <button type="button" data-ok="0"><span class="m">(0, 1)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="span"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { A: 1.6, ta: 20, B: 1.5, tb: 105, c1: 1.2, c2: 0.8, grid: true };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '|a|', min: 0.5, max: 2.6, step: 0.1, value: st.A, onInput: function(x){ st.A = x; draw(); } });
    addSlider(row, { label: 'a 方向', min: -180, max: 180, step: 1, value: st.ta, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.ta = x; draw(); } });
    addSlider(row, { label: '|b|', min: 0.5, max: 2.6, step: 0.1, value: st.B, onInput: function(x){ st.B = x; draw(); } });
    addSlider(row, { label: 'b 方向', min: -180, max: 180, step: 1, value: st.tb, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.tb = x; draw(); } });
    var row2 = sliderRow(v.ctrl);
    addSlider(row2, { label: 'c₁', min: -3, max: 3, step: 0.1, value: st.c1, onInput: function(x){ st.c1 = x; draw(); } });
    addSlider(row2, { label: 'c₂', min: -3, max: 3, step: 0.1, value: st.c2, onInput: function(x){ st.c2 = x; draw(); } });
    addToggle(row2, '格点', true, function(on){ st.grid = on; draw(); });
    function draw(){
      var a1 = st.ta * Math.PI / 180, a2 = st.tb * Math.PI / 180;
      var ax = st.A * Math.cos(a1), ay = st.A * Math.sin(a1);
      var bx = st.B * Math.cos(a2), by = st.B * Math.sin(a2);
      var px = st.c1 * ax + st.c2 * bx, py = st.c1 * ay + st.c2 * by;
      p.setDraw(function(){
        if (st.grid){
          for (var i = -4; i <= 4; i++){
            for (var j = -4; j <= 4; j++){
              var gx = i * ax + j * bx, gy = i * ay + j * by;
              if (Math.abs(gx) < 4.1 && Math.abs(gy) < 2.7) p.dot(gx, gy, { r: 1.7, color: 'rgba(23,37,31,.3)' });
            }
          }
        }
        p.arrow(0, 0, st.c1 * ax, st.c1 * ay, { color: '#b08a1e', width: 2, dash: [5, 4] });
        p.arrow(st.c1 * ax, st.c1 * ay, px, py, { color: '#b08a1e', width: 2, dash: [5, 4] });
        p.arrow(0, 0, ax, ay, { color: __c('--curve','#2f6b4f'), width: 2.4 });
        p.arrow(0, 0, bx, by, { color: '#3a5f8a', width: 2.4 });
        p.dot(px, py, { color: '#a04b2c', r: 5 });
        p.text(ax, ay, 'a', { color: __c('--curve','#2f6b4f'), dx: 6, dy: -8, size: 14 });
        p.text(bx, by, 'b', { color: '#3a5f8a', dx: 6, dy: -8, size: 14 });
        p.text(px, py, 'c₁a + c₂b', { color: '#a04b2c', dx: 8, dy: -8, size: 12 });
        v.read.textContent = 'c₁a + c₂b = ' + vecStr(px, py) + '   det(a, b) = ' + fmt(ax * by - ay * bx, 2);
      });
    }
    draw();
  }
});

/* 3-2 线性相关与线性无关 */
addSection({
  id: '2-2', part: '二 · 向量与线性代数衔接', title: '线性相关与线性无关',
  html: `
<p>如果一组向量里，有某个向量能被其余向量线性表示，就说它们<strong>线性相关</strong>；否则叫<strong>线性无关</strong>。等价地说：</p>
<div class="eq"><span class="tex" data-tex="c_1\\vec a + c_2\\vec b = \\vec 0\\ \\text{只有零解}\\ (c_1=c_2=0) \\iff \\vec a,\\vec b\\ \\text{线性无关}"></span></div>
<p>在平面上，两个向量线性相关就是<strong>共线</strong>（行列式为零）；线性无关就是<strong>不共线</strong>（行列式不为零）。</p>
<p>而线性无关有一个非常重要的推论：<strong>表示是唯一的</strong>。若 <span class="m"><span class="v">a</span>、<span class="v">b</span></span> 不共线，那么平面里任何向量 <span class="v">t</span> 都能写成 <span class="m"><span class="v">t</span> = c₁<span class="v">a</span> + c₂<span class="v">b</span></span>，而且 <span class="m">c₁, c₂</span> 只有一组解（二元一次方程组行列式不为零，解唯一）。</p>
<div class="viz" data-viz="dep"></div>
<div class="viz-cap">拖动 <span class="v">b</span>：不共线时红点 <span class="v">t</span> 有唯一的组合系数（金色折线）；拖到与 <span class="v">a</span> 共线时，行列式归零，无法表示。</div>
<div class="note"><b>维数直觉：</b>平面上任意三个向量一定线性相关；空间里任意四个向量一定线性相关。因为「能张成的方向数」有限。</div>
<div class="quiz" data-explain="(2, 4) = 2·(1, 2)，后者是前者的数乘，所以线性相关。">
  <p class="q"><span class="mark">小测</span>下列哪一组向量线性相关？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(1, 0)</span> 与 <span class="m">(0, 1)</span></button>
    <button type="button" data-ok="1"><span class="m">(1, 2)</span> 与 <span class="m">(2, 4)</span></button>
    <button type="button" data-ok="0"><span class="m">(1, 1)</span> 与 <span class="m">(1, −1)</span></button>
    <button type="button" data-ok="0"><span class="m">(2, 3)</span> 与 <span class="m">(3, 5)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="dep"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { ax: 2.0, ay: 0.8, bx: 0.6, by: 1.9, tx: -1.6, ty: 1.5 };
    p.onDrag({ move: function(x, y){ st.bx = clamp(x, -3.4, 3.4); st.by = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    function draw(){
      var det = st.ax * st.by - st.ay * st.bx;
      var ok = Math.abs(det) > 0.12;
      var c1 = ok ? (st.tx * st.by - st.ty * st.bx) / det : 0;
      var c2 = ok ? (st.ax * st.ty - st.ay * st.tx) / det : 0;
      p.setDraw(function(){
        if (ok){
          p.seg(0, 0, c1 * st.ax, c1 * st.ay, { color: '#b08a1e', width: 2, dash: [5, 4] });
          p.seg(c1 * st.ax, c1 * st.ay, st.tx, st.ty, { color: '#b08a1e', width: 2, dash: [5, 4] });
        } else {
          p.seg(-3.2 * st.ax, -3.2 * st.ay, 3.2 * st.ax, 3.2 * st.ay, { color: 'rgba(160,75,44,.45)', dash: [6, 4], width: 1.4 });
        }
        p.arrow(0, 0, st.ax, st.ay, { color: __c('--curve','#2f6b4f'), width: 2.4 });
        p.arrow(0, 0, st.bx, st.by, { color: ok ? '#3a5f8a' : '#a04b2c', width: 2.4 });
        p.arrow(0, 0, st.tx, st.ty, { color: '#a04b2c', width: 2.2, dash: ok ? [] : [4, 4] });
        p.text(st.ax, st.ay, 'a', { color: __c('--curve','#2f6b4f'), dx: 6, dy: -8, size: 14 });
        p.text(st.bx, st.by, 'b', { color: ok ? '#3a5f8a' : '#a04b2c', dx: 6, dy: -8, size: 14 });
        p.text(st.tx, st.ty, 't', { color: '#a04b2c', dx: 7, dy: -8, size: 14 });
        v.read.textContent = ok
          ? 'det = ' + fmt(det, 2) + '   t = ' + fmt(c1, 2) + '·a + ' + fmt(c2, 2) + '·b   （唯一解）'
          : 'det = 0 → b 与 a 共线，线性相关，t 无法唯一表示';
      });
    }
    draw();
  }
});

/* 3-3 基底与维数 */
addSection({
  id: '2-3', part: '二 · 向量与线性代数衔接', title: '基底与维数',
  html: `
<p>一组<strong>线性无关</strong>、又能<strong>张成整个空间</strong>的向量，叫这个空间的一组<strong>基底</strong>。空间里基向量的个数叫<strong>维数</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\dim\\mathbb R^2 = 2,\\quad \\dim\\mathbb R^3 = 3,\\quad \\dim\\mathbb R^n = n"></span></div>
<p>在基底 <span class="m">{<span class="v">e</span>₁, <span class="v">e</span>₂}</span> 下，每个向量都有唯一的一组<strong>坐标</strong> <span class="m">(c₁, c₂)</span>，满足 <span class="m"><span class="v">a</span> = c₁<span class="v">e</span>₁ + c₂<span class="v">e</span>₂</span>。同一个向量，基底换了，坐标也跟着换——这就是「坐标是相对的」。</p>
<p>设基底 <span class="m"><span class="v">e</span>₁ = (1, 0)</span>，<span class="m"><span class="v">e</span>₂ = (s, 1)</span>（斜的阶梯形）。此时若 <span class="m"><span class="v">a</span> = (x, y)</span>，解方程组可得坐标</p>
<div class="eq"><span class="tex" data-tex="c_2 = y,\\quad c_1 = x - s\\,y"></span> <span class="tag">斜基底下的坐标</span></div>
<div class="viz" data-viz="basis"></div>
<div class="viz-cap">拖动向量 <span class="v">a</span>、拖滑块改变基向量 <span class="m">e₂</span> 的倾斜 <span class="m">s</span>：坐标跟着变，向量本身不动。</div>
<h3>标准基</h3>
<p><span class="m">{(1, 0), (0, 1)}</span> 是最常用的一组基底（标准基），它给出的坐标就是我们熟悉的 <span class="m">(x, y)</span>。选别的基底并不改变几何，只是换一套记账方式——选得巧，问题会变简单。</p>
<div class="quiz" data-explain="dim ℝ³ = 3。题目里四个向量 (1,0,0)、(0,1,0)、(0,0,1)、(1,1,1) 中前三个已张成整个空间，第四个是前三个之和，是多余的。张成空间维数为 3。">
  <p class="q"><span class="mark">小测</span><span class="m">(1, 0, 0)、(0, 1, 0)、(0, 0, 1)、(1, 1, 1)</span> 四个向量的张成空间维数是？</p>
  <div class="opts">
    <button type="button" data-ok="0">1</button>
    <button type="button" data-ok="0">2</button>
    <button type="button" data-ok="1">3</button>
    <button type="button" data-ok="0">4</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="basis"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { x: 1.8, y: 1.0, s: 1.2 };
    p.onDrag({ move: function(x, y){ st.x = clamp(x, -3.4, 3.4); st.y = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '基底倾斜 s', min: -2, max: 2, step: 0.05, value: st.s, onInput: function(x){ st.s = x; draw(); } });
    function draw(){
      var c1 = st.x - st.s * st.y, c2 = st.y;
      p.setDraw(function(){
        p.arrow(0, 0, 1, 0, { color: 'rgba(23,37,31,.5)', width: 1.5, head: 8 });
        p.arrow(0, 0, st.s, 1, { color: 'rgba(23,37,31,.5)', width: 1.5, head: 8 });
        p.text(1, 0, 'e₁', { color: 'rgba(23,37,31,.6)', dx: 5, dy: -7, size: 13 });
        p.text(st.s, 1, 'e₂', { color: 'rgba(23,37,31,.6)', dx: 6, dy: -8, size: 13 });
        p.seg(0, 0, c1, 0, { color: 'rgba(176,138,30,.75)', width: 2, dash: [5, 4] });
        p.seg(c1, 0, st.x, st.y, { color: 'rgba(176,138,30,.75)', width: 2, dash: [5, 4] });
        p.arrow(0, 0, st.x, st.y, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.text(st.x, st.y, 'a', { color: __c('--curve','#2f6b4f'), dx: 8, dy: -8, size: 15 });
        v.read.textContent = 'a = ' + vecStr(st.x, st.y) + '   在斜基下 (c₁, c₂) = ' + vecStr(c1, c2) + '   c₁e₁ + c₂e₂ = ' + vecStr(c1 + c2 * st.s, c2);
      });
    }
    draw();
  }
});

/* 3-4 矩阵 × 向量 */
addSection({
  id: '2-4', part: '二 · 向量与线性代数衔接', title: '矩阵 × 向量',
  html: `
<p>把一堆向量排成列，就得到<strong>矩阵</strong>。矩阵乘向量有一个最值得记住的看法：</p>
<div class="eq"><span class="tex" data-tex="A\\vec x = x_1\\,(A\\text{ 的第 1 列}) + x_2\\,(A\\text{ 的第 2 列})"></span> <span class="tag">矩阵乘向量 = 列向量的线性组合</span></div>
<p>也就是按行写出结果：</p>
<div class="eq"><span class="tex" data-tex="\\begin{pmatrix} a &amp; b \\\\ c &amp; d \\end{pmatrix}\\begin{pmatrix} x_1 \\\\ x_2 \\end{pmatrix} = \\begin{pmatrix} ax_1 + bx_2 \\\\ cx_1 + dx_2 \\end{pmatrix}"></span></div>
<p>换个角度看同一件事：矩阵 <span class="m">A</span> 是一个<strong>线性映射</strong>，它把输入向量 <span class="m"><span class="v">x</span></span> 送到输出 <span class="m">A<span class="v">x</span></span>。它是线性的，因为 <span class="m">A(<span class="v">x</span> + <span class="v">y</span>) = A<span class="v">x</span> + A<span class="v">y</span></span>、<span class="m">A(k<span class="v">x</span>) = kA<span class="v">x</span></span>——保持加法与数乘。</p>
<div class="viz" data-viz="mat"></div>
<div class="viz-cap">拖滑块改矩阵四个元素，拖动输入向量 <span class="v">x</span>：绿色是 <span class="m">x₁·col₁</span>，蓝色是 <span class="m">x₂·col₂</span>，橙色是它们的和 <span class="m">A<span class="v">x</span></span>。</div>
<h3>矩阵的列就是基向量的去向</h3>
<p>取 <span class="m"><span class="v">x</span> = (1, 0)</span>，得 <span class="m">A<span class="v">x</span></span> 恰好是第一列；取 <span class="m"><span class="v">x</span> = (0, 1)</span>，得第二列。所以「矩阵」其实就是「两个基向量被送到哪里」的记录，整张平面的变换由它们决定。</p>
<div class="quiz" data-explain="[[2, 1], [0, 3]]·(1, 2) = (2×1 + 1×2, 0×1 + 3×2) = (4, 6)。">
  <p class="q"><span class="mark">小测</span><span class="m">A = [[2, 1], [0, 3]]</span>，<span class="m"><span class="v">x</span> = (1, 2)</span>，则 <span class="m">A<span class="v">x</span></span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(2, 6)</span></button>
    <button type="button" data-ok="1"><span class="m">(4, 6)</span></button>
    <button type="button" data-ok="0"><span class="m">(3, 6)</span></button>
    <button type="button" data-ok="0"><span class="m">(4, 3)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="mat"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1.2, b: 0.6, c: -0.4, d: 1.1, x: 1.3, y: 0.8 };
    p.onDrag({ move: function(x, y){ st.x = clamp(x, -3.4, 3.4); st.y = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.05, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.05, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.05, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.05, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      var ox = st.a * st.x + st.b * st.y, oy = st.c * st.x + st.d * st.y;
      var p1x = st.a * st.x, p1y = st.c * st.x;
      var p2x = st.b * st.y, p2y = st.d * st.y;
      p.setDraw(function(){
        p.seg(0, 0, st.a, st.c, { color: 'rgba(23,37,31,.25)', dash: [4, 4] });
        p.seg(0, 0, st.b, st.d, { color: 'rgba(23,37,31,.25)', dash: [4, 4] });
        p.arrow(0, 0, p1x, p1y, { color: __c('--curve','#2f6b4f'), width: 2.2 });
        p.arrow(p1x, p1y, ox, oy, { color: '#3a5f8a', width: 2.2 });
        p.arrow(0, 0, st.x, st.y, { color: __rgba('--ink',.55), width: 2 });
        p.arrow(0, 0, ox, oy, { color: '#a04b2c', width: 2.8 });
        p.text(st.x, st.y, 'x', { color: 'rgba(23,37,31,.7)', dx: 6, dy: 16, size: 14 });
        p.text(ox, oy, 'Ax', { color: '#a04b2c', dx: 8, dy: -8, size: 15 });
        v.read.textContent = 'A = [[' + fmt(st.a, 2) + ', ' + fmt(st.b, 2) + '], [' + fmt(st.c, 2) + ', ' + fmt(st.d, 2) + ']]   x = ' + vecStr(st.x, st.y) + '   Ax = ' + vecStr(ox, oy) + '   det A = ' + fmt(st.a * st.d - st.b * st.c, 2);
      });
    }
    draw();
  }
});

/* 3-5 线性变换 */
addSection({
  id: '2-5', part: '二 · 向量与线性代数衔接', title: '线性变换',
  html: `
<p>矩阵 <span class="m">A</span> 作用到平面上，就是一个<strong>线性变换</strong>。几种最基本的变换都有招牌矩阵：</p>
<ul>
  <li><strong>旋转</strong> <span class="m">θ</span>：<span class="m">[[cos θ, −sin θ], [sin θ, cos θ]]</span>，把整个平面绕原点转 <span class="m">θ</span>。</li>
  <li><strong>剪切</strong>：<span class="m">[[1, k], [0, 1]]</span>，水平推一把，<span class="m">y</span> 越高推得越远。</li>
  <li><strong>投影</strong>到 <span class="m">x</span> 轴：<span class="m">[[1, 0], [0, 0]]</span>，把平面的高度压成 0。</li>
  <li><strong>反射</strong>（关于 <span class="m">x</span> 轴）：<span class="m">[[1, 0], [0, −1]]</span>，上下翻转。</li>
</ul>
<p>所有线性变换都把原点固定，并且把直线映成直线、把平行四边形映成平行四边形。面积的变化由<strong>行列式</strong>给出：</p>
<div class="eq"><span class="tex" data-tex="\\text{面积缩放倍数} = |\\det A|,\\qquad \\det A = 0 \\iff \\text{平面被压扁（降维）}"></span></div>
<p>下图里虚线是原来的单位正方形，实心是变换后的样子；<span class="m">det A</span> 为负时方向翻转（左右手互换）。</p>
<div class="viz" data-viz="lt"></div>
<div class="viz-cap">切换变换类型、拖滑块调角度或剪切量，观察单位正方形和基向量的去向。</div>
<div class="quiz" data-explain="投影到 x 轴的矩阵是 [[1, 0], [0, 0]]，det = 1·0 − 0·0 = 0：整个平面被压到一条直线上，面积归零。">
  <p class="q"><span class="mark">小测</span>下列哪种变换的行列式等于 0？</p>
  <div class="opts">
    <button type="button" data-ok="0">旋转 60°</button>
    <button type="button" data-ok="0">关于 x 轴反射</button>
    <button type="button" data-ok="1">投影到 x 轴</button>
    <button type="button" data-ok="0">剪切（k = 2）</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="lt"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { mode: 'rot', th: 35, k: 0.8 };
    var row = sliderRow(v.ctrl);
    addTabs(row, [
      { label: '旋转', value: 'rot' },
      { label: '剪切', value: 'shear' },
      { label: '投影', value: 'proj' },
      { label: '反射', value: 'refl' }
    ], 0, function(val){ st.mode = val; draw(); });
    var row2 = sliderRow(v.ctrl);
    addSlider(row2, { label: '旋转角 θ', min: -180, max: 180, step: 1, value: st.th, fmt: function(x){ return fmt(x, 0) + '°'; }, onInput: function(x){ st.th = x; draw(); } });
    addSlider(row2, { label: '剪切 k', min: -2, max: 2, step: 0.05, value: st.k, onInput: function(x){ st.k = x; draw(); } });
    function matrix(){
      if (st.mode === 'rot'){ var t = st.th * Math.PI / 180; return [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)]; }
      if (st.mode === 'shear') return [1, st.k, 0, 1];
      if (st.mode === 'proj') return [1, 0, 0, 0];
      return [1, 0, 0, -1];
    }
    function draw(){
      var m = matrix(), a = m[0], b = m[1], c = m[2], d = m[3];
      function T(x, y){ return [a * x + b * y, c * x + d * y]; }
      var det = a * d - b * c;
      p.setDraw(function(){
        p.poly([[0, 0], [1, 0], [1, 1], [0, 1]], { stroke: __rgba('--ink',.4), dash: [5, 4] });
        p.poly([[0, 0], T(1, 0), T(1, 1), T(0, 1)], { fill: 'rgba(241,216,74,.38)', stroke: '#a04b2c', width: 1.8 });
        p.arrow(0, 0, a, c, { color: __c('--curve','#2f6b4f'), width: 2.4 });
        p.arrow(0, 0, b, d, { color: '#3a5f8a', width: 2.4 });
        p.text(a, c, 'Ae₁', { color: __c('--curve','#2f6b4f'), dx: 6, dy: -6, size: 12 });
        p.text(b, d, 'Ae₂', { color: '#3a5f8a', dx: 6, dy: -6, size: 12 });
        v.read.textContent = 'det A = ' + fmt(det, 3) + '   面积缩放 = |det A| = ' + fmt(Math.abs(det), 3) + (Math.abs(det) < 1e-6 ? '   → 压成一条线' : '');
      });
    }
    draw();
  }
});

/* 3-6 特征值与特征向量 */
addSection({
  id: '2-6', part: '二 · 向量与线性代数衔接', title: '特征值直观',
  html: `
<p>矩阵会把大多数向量转歪，但总有那么一些「特殊方向」，变换之后方向不变，只是被拉长或压短（可能反向）。这些方向上的非零向量叫<strong>特征向量</strong>，对应的伸缩倍数叫<strong>特征值</strong>：</p>
<div class="eq"><span class="tex" data-tex="A\\vec v = \\lambda\\vec v,\\quad \\vec v\\ne\\vec 0"></span> <span class="tag">λ 为特征值，v 为对应特征向量</span></div>
<p>对一个 <span class="m">2×2</span> 矩阵，解方程 <span class="m">A<span class="v">v</span> = λ<span class="v">v</span></span> 等价于 <span class="m">(A − λI)<span class="v">v</span> = 0</span> 有非零解，也就是行列式为零：</p>
<div class="eq"><span class="tex" data-tex="\\det(A-\\lambda I) = \\lambda^2-(a+d)\\lambda+(ad-bc) = 0"></span> <span class="tag">特征方程：a + d 是迹，ad − bc 是行列式</span></div>
<p>解出 <span class="m">λ</span>（可能没有实数解，比如旋转矩阵），再代回去解出 <span class="v">v</span>。</p>
<p>下图里虚线是特征方向：拖滑块改矩阵，拖着红色 <span class="m"><span class="v">x</span></span> 转动——当它正好落在特征方向上时，<span class="m">A<span class="v">x</span></span>（橙色）与它共线。</p>
<div class="viz" data-viz="eig"></div>
<div class="viz-cap">拖动 <span class="v">x</span> 找共线方向；若判别式为负，说明只有旋转没有实特征方向。</div>
<h3>为什么有用</h3>
<p>特征方向是变换的「骨架」：在特征向量组成的坐标系里，矩阵变成简单的对角矩阵（只缩放、不旋转），求高次幂、解微分方程组都变容易。物理里，特征方向对应振动的主轴、应力主轴。</p>
<div class="quiz" data-explain="A = [[1, 2], [2, 1]]，A(1, 1) = (3, 3) = 3·(1, 1)，所以 (1, 1) 是特征向量，特征值 3。">
  <p class="q"><span class="mark">小测</span><span class="m">A = [[1, 2], [2, 1]]</span>，下列哪个是 <span class="m">A</span> 的特征向量？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(1, 0)</span></button>
    <button type="button" data-ok="0"><span class="m">(1, 2)</span></button>
    <button type="button" data-ok="1"><span class="m">(1, 1)</span></button>
    <button type="button" data-ok="0"><span class="m">(0, 1)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="eig"]'), { xmin: -4.2, xmax: 4.2, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1.6, b: 0.8, c: 0.8, d: 0.8, x: 1.4, y: 0.5 };
    p.onDrag({ move: function(x, y){ st.x = clamp(x, -3.4, 3.4); st.y = clamp(y, -2.1, 2.1); draw(); } });
    p.c.style.cursor = 'grab';
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.05, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.05, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.05, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.05, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function eigLines(){
      var a = st.a, b = st.b, c = st.c, d = st.d;
      var tr = a + d, det = a * d - b * c;
      var disc = tr * tr - 4 * det;
      if (disc < -1e-9) return { disc: disc };
      var s = Math.sqrt(Math.max(0, disc));
      var l1 = (tr + s) / 2, l2 = (tr - s) / 2;
      function vec(l){
        var vx, vy;
        if (Math.abs(b) > 1e-6){ vx = b; vy = l - a; }
        else if (Math.abs(c) > 1e-6){ vx = l - d; vy = c; }
        else { vx = 1; vy = 0; }
        var L = Math.hypot(vx, vy);
        return [vx / L, vy / L];
      }
      return { disc: disc, l1: l1, l2: l2, v1: vec(l1), v2: vec(l2) };
    }
    function draw(){
      var e = eigLines();
      var ax = st.a * st.x + st.b * st.y, ay = st.c * st.x + st.d * st.y;
      p.setDraw(function(){
        if (e.v1){
          p.seg(-3.4 * e.v1[0], -3.4 * e.v1[1], 3.4 * e.v1[0], 3.4 * e.v1[1], { color: __rgba('--curve',.5), dash: [6, 4], width: 1.4 });
          if (Math.abs(e.l1 - e.l2) > 1e-6)
            p.seg(-3.4 * e.v2[0], -3.4 * e.v2[1], 3.4 * e.v2[0], 3.4 * e.v2[1], { color: 'rgba(58,95,138,.5)', dash: [6, 4], width: 1.4 });
        }
        p.arrow(0, 0, st.x, st.y, { color: 'rgba(23,37,31,.6)', width: 2.2 });
        p.arrow(0, 0, ax, ay, { color: '#a04b2c', width: 2.6 });
        p.text(st.x, st.y, 'x', { color: 'rgba(23,37,31,.7)', dx: 6, dy: -8, size: 14 });
        p.text(ax, ay, 'Ax', { color: '#a04b2c', dx: 8, dy: -8, size: 14 });
        if (e.v1){
          v.read.textContent = 'λ₁ = ' + fmt(e.l1, 2) + '   λ₂ = ' + fmt(e.l2, 2) + '   x = ' + vecStr(st.x, st.y) + '   Ax = ' + vecStr(ax, ay);
        } else {
          v.read.textContent = '判别式 ' + fmt(e.disc, 2) + ' < 0   无实特征值（旋进旋出，方向全变）';
        }
      });
    }
    draw();
  }
});
/* ============================================================
   Part 4 —— 向量与微积分
   ============================================================ */

/* 4-1 位置向量、速度、加速度 */
addSection({
  id: '2-7', part: '二 · 向量与线性代数衔接', title: '位置、速度、加速度',
  html: `
<p>把质点在时刻 <span class="m">t</span> 的位置看成一个从原点指过去的向量，就得到<strong>位置向量</strong> <span class="m"><span class="v">r</span>(t)</span>。质点沿曲线运动，<span class="m"><span class="v">r</span>(t)</span> 的终点画出的轨迹就是它的路线。</p>
<p>位置对时间求导是<strong>速度</strong>，速度求导是<strong>加速度</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\vec v(t) = \\vec r'(t),\\quad \\vec a(t) = \\vec v'(t) = \\vec r''(t)"></span> <span class="tag">逐分量求导</span></div>
<p>最关键的一点是<strong>几何意义</strong>：速度向量 <span class="m"><span class="v">v</span>(t)</span> 总是<strong>沿着曲线的切线方向</strong>，其长度 <span class="m">|<span class="v">v</span>|</span> 是速率；而加速度 <span class="m"><span class="v">a</span></span> 描述速度向量本身的改变——它可以改变速率（沿切线方向的分量），也可以改变方向（垂直于切线的分量，即向心加速度）。</p>
<p>以匀速圆周运动 <span class="m"><span class="v">r</span>(t) = (R cos ωt, R sin ωt)</span> 为例：</p>
<div class="eq"><span class="tex" data-tex="\\vec v = (-R\\omega\\sin\\omega t,\\ R\\omega\\cos\\omega t),\\quad \\vec a = -\\omega^2\\vec r"></span> <span class="tag">加速度指向圆心，大小为 ω²R</span></div>
<div class="viz" data-viz="kin"></div>
<div class="viz-cap">拖 <span class="m">t</span> 让点沿曲线运动：黑是位置向量，绿是速度（切线），橙是加速度。</div>
<div class="quiz" data-explain="匀速圆周运动中速率不变但速度方向不断改变；加速度始终指向圆心（向心加速度），与位置向量反向，即 a = −ω²r。">
  <p class="q"><span class="mark">小测</span>匀速圆周运动中，加速度的方向是？</p>
  <div class="opts">
    <button type="button" data-ok="0">沿切线、指向运动方向</button>
    <button type="button" data-ok="0">沿切线、与运动方向相反</button>
    <button type="button" data-ok="1">垂直速度、指向圆心</button>
    <button type="button" data-ok="0">为零，因为速率不变</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="kin"]'), { xmin: -3.2, xmax: 3.2, ymin: -2, ymax: 2, equal: true });
    var p = v.plot;
    var st = { mode: 'circle', t: 0.9 };
    var row = sliderRow(v.ctrl);
    addTabs(row, [
      { label: '匀速圆周', value: 'circle' },
      { label: '椭圆', value: 'ellipse' },
      { label: '8 字形', value: 'eight' }
    ], 0, function(val){ st.mode = val; draw(); });
    var row2 = sliderRow(v.ctrl);
    addSlider(row2, { label: '时间 t', min: 0, max: 6.283, step: 0.01, value: st.t, fmt: function(x){ return fmt(x, 2) + ' rad'; }, onInput: function(x){ st.t = x; draw(); } });
    function r(t){
      if (st.mode === 'circle') return [1.6 * Math.cos(t), 1.6 * Math.sin(t)];
      if (st.mode === 'ellipse') return [2.2 * Math.cos(t), 1.1 * Math.sin(t)];
      return [2.0 * Math.cos(t), 1.3 * Math.sin(2 * t)];
    }
    function d1(t){
      if (st.mode === 'circle') return [-1.6 * Math.sin(t), 1.6 * Math.cos(t)];
      if (st.mode === 'ellipse') return [-2.2 * Math.sin(t), 1.1 * Math.cos(t)];
      return [-2.0 * Math.sin(t), 2.6 * Math.cos(2 * t)];
    }
    function d2(t){
      if (st.mode === 'circle') return [-1.6 * Math.cos(t), -1.6 * Math.sin(t)];
      if (st.mode === 'ellipse') return [-2.2 * Math.cos(t), -1.1 * Math.sin(t)];
      return [-2.0 * Math.cos(t), -5.2 * Math.sin(2 * t)];
    }
    function draw(){
      var t = st.t;
      var R = r(t), V = d1(t), A = d2(t);
      var pts = [];
      for (var i = 0; i <= 160; i++) pts.push(r(i / 160 * Math.PI * 2));
      p.setDraw(function(){
        p.path(pts, { color: 'rgba(23,37,31,.45)', width: 1.6 });
        p.arrow(0, 0, R[0], R[1], { color: 'rgba(23,37,31,.7)', width: 2 });
        p.arrow(R[0], R[1], R[0] + V[0] * 0.8, R[1] + V[1] * 0.8, { color: __c('--curve','#2f6b4f'), width: 2.4 });
        p.arrow(R[0], R[1], R[0] + A[0] * 0.4, R[1] + A[1] * 0.4, { color: '#a04b2c', width: 2.4 });
        p.dot(R[0], R[1], { color: __c('--ink','#17251f'), r: 5 });
        p.text(R[0], R[1], 'r', { dx: -12, dy: 14, size: 14 });
        p.text(R[0] + V[0] * 0.8, R[1] + V[1] * 0.8, 'v', { color: __c('--curve','#2f6b4f'), dx: 5, dy: -5, size: 13 });
        p.text(R[0] + A[0] * 0.4, R[1] + A[1] * 0.4, 'a', { color: '#a04b2c', dx: 5, dy: -5, size: 13 });
        v.read.textContent = 'r = ' + vecStr(R[0], R[1]) + '   v = ' + vecStr(V[0], V[1]) + '   |v| = ' + fmt(Math.hypot(V[0], V[1]), 2) + '   a = ' + vecStr(A[0], A[1]);
      });
    }
    draw();
  }
});

/* 4-2 向量值函数求导 */
addSection({
  id: '2-8', part: '二 · 向量与线性代数衔接', title: '向量值函数求导',
  html: `
<p>向量值函数 <span class="m"><span class="v">r</span>(t) = (x(t), y(t))</span> 的导数，就是对每个分量分别求导：</p>
<div class="eq"><span class="tex" data-tex="\\vec r'(t) = (x'(t),\\ y'(t))"></span> <span class="tag">逐分量求导</span></div>
<p>它的定义和标量函数一样，用差商取极限：</p>
<div class="eq"><span class="tex" data-tex="\\vec r'(t) = \\lim_{h\\to 0}\\frac{\\vec r(t+h)-\\vec r(t)}{h}"></span></div>
<p>几何上，<span class="m"><span class="v">r</span>(t + h) − <span class="v">r</span>(t)</span> 是曲线上的割线向量，除以 <span class="m">h</span> 只是缩放；当 <span class="m">h → 0</span>，割线变成<strong>切线</strong>。所以 <span class="m"><span class="v">r</span>′(t)</span> 永远沿曲线的切线方向。</p>
<div class="viz" data-viz="vder"></div>
<div class="viz-cap">拖小 <span class="m">h</span>：金色割线向量 <span class="m">[r(t+h) − r(t)]/h</span> 越来越贴近绿色切线 <span class="m">r′(t)</span>。</div>
<h3>求导法则</h3>
<ul>
  <li><strong>线性</strong>：<span class="m">(<span class="v">a</span><span class="v">r</span> + <span class="v">b</span><span class="v">s</span>)′ = <span class="v">a</span><span class="v">r</span>′ + <span class="v">b</span><span class="v">s</span>′</span>（<span class="m"><span class="v">a</span>, <span class="v">b</span></span> 为常向量）。</li>
  <li><strong>点积法则</strong>：<span class="m">(<span class="v">r</span>·<span class="v">s</span>)′ = <span class="v">r</span>′·<span class="v">s</span> + <span class="v">r</span>·<span class="v">s</span>′</span>。</li>
  <li><strong>叉积法则</strong>：<span class="m">(<span class="v">r</span>×<span class="v">s</span>)′ = <span class="v">r</span>′×<span class="v">s</span> + <span class="v">r</span>×<span class="v">s</span>′</span>（顺序不能换）。</li>
  <li><strong>长度平方</strong>：<span class="m">(|<span class="v">r</span>|²)′ = 2<span class="v">r</span>·<span class="v">r</span>′</span>。若长度恒定，则 <span class="m"><span class="v">r</span>·<span class="v">r</span>′ = 0</span>：<strong>长度不变时，导数垂直于自身</strong>。</li>
</ul>
<div class="quiz" data-explain="|r| 为常数时 |r|² = r·r 也是常数，两边求导得 0 = 2 r·r′，所以 r·r′ = 0。">
  <p class="q"><span class="mark">小测</span>若 <span class="m">|<span class="v">r</span>(t)|</span> 恒为常数，则 <span class="m"><span class="v">r</span>·<span class="v">r</span>′</span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="1">0</button>
    <button type="button" data-ok="0"><span class="m">|<span class="v">r</span>|</span></button>
    <button type="button" data-ok="0"><span class="m">|<span class="v">r</span>|²</span></button>
    <button type="button" data-ok="0">常数但不一定为 0</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="vder"]'), { xmin: -3.2, xmax: 3.2, ymin: -2, ymax: 2, equal: true });
    var p = v.plot;
    var st = { t: 1.1, h: 0.6 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 't', min: 0, max: 5.5, step: 0.02, value: st.t, onInput: function(x){ st.t = x; draw(); } });
    addSlider(row, { label: '步长 h', min: 0.06, max: 1.6, step: 0.02, value: st.h, onInput: function(x){ st.h = x; draw(); } });
    function r(t){ return [1.7 * Math.cos(t), 1.25 * Math.sin(t)]; }
    function d1(t){ return [-1.7 * Math.sin(t), 1.25 * Math.cos(t)]; }
    function draw(){
      var t = st.t, h = st.h;
      var P = r(t), Q = r(t + h), V = d1(t);
      var sx = (Q[0] - P[0]) / h, sy = (Q[1] - P[1]) / h;
      var pts = [];
      for (var i = 0; i <= 160; i++) pts.push(r(i / 160 * Math.PI * 2));
      p.setDraw(function(){
        p.path(pts, { color: 'rgba(23,37,31,.45)', width: 1.6 });
        p.dot(Q[0], Q[1], { r: 3.5, color: '#3a5f8a' });
        p.seg(P[0], P[1], Q[0], Q[1], { color: 'rgba(58,95,138,.5)', dash: [3, 3] });
        p.arrow(P[0], P[1], P[0] + sx, P[1] + sy, { color: '#b08a1e', width: 2.4 });
        p.arrow(P[0], P[1], P[0] + V[0], P[1] + V[1], { color: __c('--curve','#2f6b4f'), width: 2.4, dash: [5, 4] });
        p.dot(P[0], P[1], { color: __c('--ink','#17251f'), r: 4.5 });
        p.text(Q[0], Q[1], 'r(t+h)', { color: '#3a5f8a', dx: 5, dy: 16, size: 11, italic: false });
        p.text(P[0], P[1], 'r(t)', { dx: -8, dy: -8, size: 12 });
        v.read.textContent = '割线 [r(t+h)−r(t)]/h = ' + vecStr(sx, sy) + '   r′(t) = ' + vecStr(V[0], V[1]) + '   h = ' + fmt(h, 2);
      });
    }
    draw();
  }
});

/* 4-3 向量值函数积分 */
addSection({
  id: '2-9', part: '二 · 向量与线性代数衔接', title: '向量值函数积分',
  html: `
<p>积分同样是逐分量做的：</p>
<div class="eq"><span class="tex" data-tex="\\int_a^b \\vec r(t)\\,dt = \\left(\\int_a^b x(t)\\,dt,\\ \\int_a^b y(t)\\,dt\\right)"></span></div>
<p>它和导数互为逆运算（微积分基本定理）：</p>
<div class="eq"><span class="tex" data-tex="\\int_a^b \\vec r'(t)\\,dt = \\vec r(b)-\\vec r(a)"></span> <span class="tag">向量形式的基本定理</span></div>
<p>最直接的物理含义：对速度积分得到<strong>位移</strong>，</p>
<div class="eq"><span class="tex" data-tex="\\int_a^b \\vec v(t)\\,dt = \\vec r(b)-\\vec r(a)"></span></div>
<p>注意「速度的积分是位移」而不是「路程」——路程要对<strong>速率</strong>积分：<span class="m">∫|<span class="v">v</span>| dt</span>。</p>
<p>下图沿着曲线 <span class="m"><span class="v">r</span>(t) = (t − 2, 0.4t² − 1.2)</span> 从 <span class="m">t = 0</span> 走到 <span class="m">T</span>，小箭头是沿途的速度 <span class="m"><span class="v">v</span>(t) = (1, 0.8t)</span>，橙色粗箭头是累加结果——正好等于首尾的位置差。</p>
<div class="viz" data-viz="vint"></div>
<div class="viz-cap">拖 <span class="m">T</span>：走过的弧长在增加，而位移始终是起点到终点的直线。</div>
<div class="quiz" data-explain="v(t) = (2t, 1)，积分得 r(t) = (t² + C₁, t + C₂)。由 r(0) = (0, 0) 得 C₁ = C₂ = 0，所以 r(2) = (4, 2)。">
  <p class="q"><span class="mark">小测</span>速度 <span class="m"><span class="v">v</span>(t) = (2t, 1)</span>，且 <span class="m"><span class="v">r</span>(0) = (0, 0)</span>，则 <span class="m"><span class="v">r</span>(2)</span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">(2, 2)</span></button>
    <button type="button" data-ok="1"><span class="m">(4, 2)</span></button>
    <button type="button" data-ok="0"><span class="m">(4, 4)</span></button>
    <button type="button" data-ok="0"><span class="m">(2, 1)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="vint"]'), { xmin: -3, xmax: 3, ymin: -2, ymax: 2, equal: true });
    var p = v.plot;
    var st = { T: 2.2 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '终点 T', min: 0.2, max: 3, step: 0.05, value: st.T, onInput: function(x){ st.T = x; draw(); } });
    function r(t){ return [t - 2, 0.4 * t * t - 1.2]; }
    function vv(t){ return [1, 0.8 * t]; }
    function draw(){
      var T = st.T;
      var pts = [];
      for (var i = 0; i <= 120; i++) pts.push(r(i / 120 * 3));
      var P0 = r(0), P1 = r(T);
      p.setDraw(function(){
        p.path(pts, { color: 'rgba(23,37,31,.3)', width: 1.4, dash: [3, 3] });
        var ptsT = [];
        for (var j = 0; j <= 120; j++) ptsT.push(r(j / 120 * T));
        p.path(ptsT, { color: 'rgba(47,107,79,.55)', width: 3 });
        for (var k = 0; k <= 6; k++){
          var tt = T * k / 6;
          var q = r(tt), w = vv(tt);
          p.arrow(q[0], q[1], q[0] + w[0] * 0.32, q[1] + w[1] * 0.32, { color: 'rgba(58,95,138,.65)', width: 1.3, head: 7 });
        }
        p.arrow(P0[0], P0[1], P1[0], P1[1], { color: '#a04b2c', width: 2.6 });
        p.dot(P0[0], P0[1], { color: __c('--ink','#17251f'), r: 4 });
        p.dot(P1[0], P1[1], { color: '#a04b2c', r: 4.5 });
        p.text(P0[0], P0[1], 'r(a)', { dx: 4, dy: 16, size: 11 });
        p.text(P1[0], P1[1], 'r(b)', { color: '#a04b2c', dx: 6, dy: -8, size: 11 });
        v.read.textContent = 'r(0) = ' + vecStr(P0[0], P0[1]) + '   r(T) = ' + vecStr(P1[0], P1[1]) + '   ∫v dt = 位移 = ' + vecStr(P1[0] - P0[0], P1[1] - P0[1]);
      });
    }
    draw();
  }
});

/* 4-4 切向量与弧长 */
addSection({
  id: '2-10', part: '二 · 向量与线性代数衔接', title: '切向量与弧长',
  html: `
<p>沿曲线滑动时，速度 <span class="m"><span class="v">r</span>′(t)</span> 指向切线方向，但长度（速率）随参数变化。把它归一化，就得到纯粹表示方向的<strong>单位切向量</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\vec T(t) = \\frac{\\vec r'(t)}{|\\vec r'(t)|},\\quad |\\vec T| = 1"></span></div>
<p>速率的积分给出<strong>弧长</strong>，也就是沿曲线走过的路程：</p>
<div class="eq"><span class="tex" data-tex="L = \\int_a^b |\\vec r'(t)|\\,dt"></span></div>
<p>这个量还可以反过来用：把参数 <span class="m">t</span> 换成弧长 <span class="m">s</span>（<strong>弧长参数化</strong>），曲线就变成「以速度 1 匀速走」，此时 <span class="m">|<span class="v">r</span>′| = 1</span>、切向量就是导数本身，很多公式会变清爽。</p>
<p>平面曲线 <span class="m"><span class="v">r</span>(t) = (x(t), y(t))</span> 的速率可以直接由分量算出：</p>
<div class="eq"><span class="tex" data-tex="|\\vec r'(t)| = \\sqrt{x'(t)^2 + y'(t)^2}"></span></div>
<p>下图是一条抛物线，拖 <span class="m">t</span> 看点沿曲线的位置、单位切向量（绿色）、速率与从起点累计的弧长。</p>
<div class="viz" data-viz="arc"></div>
<div class="viz-cap">在顶点附近速率小、弧长增长慢；越往边上走速率越大。</div>
<div class="quiz" data-explain="圆 r(t) = (R cos t, R sin t) 的速率 |r′| = R 恒定，走完一整圈 t 从 0 到 2π，弧长 = R × 2π。">
  <p class="q"><span class="mark">小测</span>圆 <span class="m"><span class="v">r</span>(t) = (R cos t, R sin t)</span> 在 <span class="m">t ∈ [0, 2π]</span> 上的弧长是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">R</span></button>
    <button type="button" data-ok="1"><span class="m">2πR</span></button>
    <button type="button" data-ok="0"><span class="m">πR²</span></button>
    <button type="button" data-ok="0"><span class="m">2R</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="arc"]'), { xmin: -2.6, xmax: 2.6, ymin: -1.8, ymax: 1.8, equal: true });
    var p = v.plot;
    var st = { t: 1.2 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 't', min: -2.2, max: 2.2, step: 0.02, value: st.t, onInput: function(x){ st.t = x; draw(); } });
    function r(t){ return [t, 0.35 * t * t - 1.2]; }
    function d(t){ return [1, 0.7 * t]; }
    function arc(t){
      var n = 200, s = 0, prev = r(-2.2);
      for (var i = 1; i <= n; i++){
        var tt = -2.2 + (t + 2.2) * i / n;
        var q = r(tt);
        s += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
        prev = q;
      }
      return s;
    }
    function draw(){
      var t = st.t, R = r(t), D = d(t);
      var sp = Math.hypot(D[0], D[1]);
      var pts = [];
      for (var i = 0; i <= 120; i++) pts.push(r(-2.2 + 4.4 * i / 120));
      p.setDraw(function(){
        p.path(pts, { color: 'rgba(23,37,31,.45)', width: 1.6 });
        p.arrow(R[0], R[1], R[0] + D[0] / sp * 1.0, R[1] + D[1] / sp * 1.0, { color: __c('--curve','#2f6b4f'), width: 2.6 });
        p.dot(R[0], R[1], { color: __c('--ink','#17251f'), r: 4.5 });
        p.text(R[0], R[1], 'r(t)', { dx: 4, dy: 16, size: 11 });
        p.text(R[0] + D[0] / sp, R[1] + D[1] / sp, 'T', { color: __c('--curve','#2f6b4f'), dx: 5, dy: -5, size: 13 });
        v.read.textContent = 'r = ' + vecStr(R[0], R[1]) + '   r′ = ' + vecStr(D[0], D[1]) + '   |r′| = ' + fmt(sp, 3) + '   弧长 s = ' + fmt(arc(t), 3);
      });
    }
    draw();
  }
});

/* 4-5 曲率 */
addSection({
  id: '2-11', part: '二 · 向量与线性代数衔接', title: '曲率',
  html: `
<p>曲率描述曲线<strong>弯曲的程度</strong>：切向量转得越快，曲率越大。定义为单位弧长上切向量的转角，也就是单位切向量对弧长的导数长度：</p>
<div class="eq"><span class="tex" data-tex="\\kappa = \\left|\\frac{d\\vec T}{ds}\\right| = \\frac{|\\vec T'(t)|}{|\\vec r'(t)|}"></span></div>
<p>对平面曲线 <span class="m"><span class="v">r</span>(t) = (x(t), y(t))</span>，有一个非常好算的公式：</p>
<div class="eq"><span class="tex" data-tex="\\kappa = \\frac{|x'y'' - y'x''|}{(x'^2+y'^2)^{3/2}}"></span></div>
<p>几个基准情形：</p>
<ul>
  <li>直线：<span class="m">κ = 0</span>（完全不弯）。</li>
  <li>半径 <span class="m">R</span> 的圆：<span class="m">κ = 1/R</span>，处处相同；半径越小越弯。</li>
  <li>曲率半径 <span class="m">ρ = 1/κ</span>：曲线在该点最贴近的圆（<strong>密切圆</strong>）的半径。</li>
</ul>
<p>下图中金色圆就是当前位置的密切圆，它和曲线相切、弯曲程度一致；拖 <span class="m">t</span> 看曲率怎么变。</p>
<div class="viz" data-viz="curv"></div>
<div class="viz-cap">切换曲线与参数：抛物线在顶点最弯（κ 最大），远处几乎变直。</div>
<div class="quiz" data-explain="半径为 R 的圆曲率处处等于 1/R。R = 2 时 κ = 1/2 = 0.5。">
  <p class="q"><span class="mark">小测</span>半径为 <span class="m">2</span> 的圆，曲率是多少？</p>
  <div class="opts">
    <button type="button" data-ok="0">2</button>
    <button type="button" data-ok="1"><span class="m">1/2</span></button>
    <button type="button" data-ok="0"><span class="m">1/4</span></button>
    <button type="button" data-ok="0">0</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="curv"]'), { xmin: -3.2, xmax: 3.2, ymin: -2, ymax: 2, equal: true });
    var p = v.plot;
    var st = { mode: 'parab', t: 0.6 };
    var row = sliderRow(v.ctrl);
    addTabs(row, [
      { label: '抛物线', value: 'parab' },
      { label: '椭圆', value: 'ellipse' },
      { label: '圆', value: 'circle' }
    ], 0, function(val){ st.mode = val; draw(); });
    var row2 = sliderRow(v.ctrl);
    addSlider(row2, { label: '参数 t', min: 0, max: 6.283, step: 0.02, value: st.t, onInput: function(x){ st.t = x; draw(); } });
    function F(t){
      if (st.mode === 'parab'){ var s = t - Math.PI; return [s, 0.28 * s * s - 1.2]; }
      if (st.mode === 'ellipse') return [2.0 * Math.cos(t), 1.2 * Math.sin(t)];
      return [1.5 * Math.cos(t), 1.5 * Math.sin(t)];
    }
    function D(t){
      if (st.mode === 'parab') return [1, 0.56 * (t - Math.PI)];
      if (st.mode === 'ellipse') return [-2.0 * Math.sin(t), 1.2 * Math.cos(t)];
      return [-1.5 * Math.sin(t), 1.5 * Math.cos(t)];
    }
    function DD(t){
      if (st.mode === 'parab') return [0, 0.56];
      if (st.mode === 'ellipse') return [-2.0 * Math.cos(t), -1.2 * Math.sin(t)];
      return [-1.5 * Math.cos(t), -1.5 * Math.sin(t)];
    }
    function draw(){
      var t = st.t;
      var R = F(t), V = D(t), A = DD(t);
      var sp = Math.hypot(V[0], V[1]);
      var cross = V[0] * A[1] - V[1] * A[0];
      var k = Math.abs(cross) / Math.pow(sp, 3);
      var Tx = V[0] / sp, Ty = V[1] / sp;
      var Nx = -Ty, Ny = Tx;
      if (cross < 0){ Nx = -Nx; Ny = -Ny; }
      var rad = k > 1e-4 ? 1 / k : 50;
      var cx = R[0] + Nx * rad, cy = R[1] + Ny * rad;
      var pts = [];
      for (var i = 0; i <= 160; i++) pts.push(F(i / 160 * Math.PI * 2));
      p.setDraw(function(){
        p.path(pts, { color: 'rgba(23,37,31,.45)', width: 1.6 });
        if (k > 1e-4 && rad < 12) p.circle(cx, cy, rad, { color: 'rgba(176,138,30,.75)', width: 1.4, dash: [5, 4] });
        p.arrow(R[0], R[1], R[0] + Tx, R[1] + Ty, { color: __c('--curve','#2f6b4f'), width: 2.2, head: 9 });
        p.arrow(R[0], R[1], R[0] + Nx * 0.8, R[1] + Ny * 0.8, { color: '#3a5f8a', width: 2, head: 8 });
        p.dot(R[0], R[1], { color: __c('--ink','#17251f'), r: 4.5 });
        if (k > 1e-4 && rad < 12) p.dot(cx, cy, { color: '#b08a1e', r: 3 });
        p.text(R[0], R[1], 'r(t)', { dx: 4, dy: 16, size: 11 });
        v.read.textContent = 'r = ' + vecStr(R[0], R[1]) + '   κ = ' + fmt(k, 3) + '   曲率半径 ρ = ' + (k > 1e-4 ? fmt(rad, 2) : '∞');
      });
    }
    draw();
  }
});

/* 4-6 场：梯度、散度、旋度 */
addSection({
  id: '2-12', part: '二 · 向量与线性代数衔接', title: '场：梯度、散度、旋度',
  html: `
<p>给平面上每一点都指定一个数，得到<strong>标量场</strong> <span class="m">f(x, y)</span>（比如温度）；指定一个向量，得到<strong>向量场</strong> <span class="m"><span class="v">F</span>(x, y) = (P, Q)</span>（比如风速）。微分算子 <span class="m">∇ = (∂/∂x, ∂/∂y)</span> 给出三种基本的「探测」方式：</p>
<ul>
  <li><strong>梯度</strong> <span class="m">∇f = (∂f/∂x, ∂f/∂y)</span>：标量场 → 向量场。方向是<strong>上升最快</strong>的方向，垂直于等值线；长度是最大变化率。</li>
  <li><strong>散度</strong> <span class="m">∇·<span class="v">F</span> = ∂P/∂x + ∂Q/∂y</span>：向量场 → 标量场。衡量一点是「源」（&gt;0，向外涌）还是「汇」（&lt;0，向内吸）。</li>
  <li><strong>旋度</strong> <span class="m">∇×<span class="v">F</span> = ∂Q/∂x − ∂P/∂y</span>（平面里是一个数）：衡量场在一点附近「打转」的趋势。</li>
</ul>
<div class="eq"><span class="tex" data-tex="\\nabla f = (f_x, f_y),\\quad \\nabla \\cdot \\vec F = P_x + Q_y,\\quad \\nabla \\times \\vec F = Q_x - P_y"></span> <span class="tag">梯度 · 散度 · 旋度</span></div>
<p>把梯度再求散度，就是<strong>拉普拉斯</strong> <span class="m">∇·∇f = f<sub>xx</sub> + f<sub>yy</sub></span>，用来刻画扩散。</p>
<div class="viz" data-viz="field"></div>
<div class="viz-cap">切换场的类型，拖动红点探针：读数给出该点的散度与旋度。</div>
<h3>两个典型场</h3>
<p><span class="m"><span class="v">F</span> = (x, y)</span>：箭头从原点向外放射，散度 <span class="m">= 2</span>（处处是源），旋度 <span class="m">= 0</span>。<br><span class="m"><span class="v">F</span> = (−y, x)</span>：箭头绕原点逆时针旋转，散度 <span class="m">= 0</span>，旋度 <span class="m">= 2</span>（处处在转）。<br><span class="m"><span class="v">F</span> = (x, −y)</span>：沿 x 向外、沿 y 向内，散度旋度都是 0，是一个「鞍」。</p>
<div class="note"><b>记法：</b>散度是「点」出一个数，旋度是「叉」出一个向量（平面里只剩垂直分量的一个数）。三维里不能混。</div>
<div class="quiz" data-explain="F = (x, y) 中 P = x、Q = y，散度 ∂P/∂x + ∂Q/∂y = 1 + 1 = 2，处处是源。">
  <p class="q"><span class="mark">小测</span>向量场 <span class="m"><span class="v">F</span>(x, y) = (x, y)</span> 的散度是？</p>
  <div class="opts">
    <button type="button" data-ok="0">0</button>
    <button type="button" data-ok="1">2</button>
    <button type="button" data-ok="0"><span class="m">x + y</span></button>
    <button type="button" data-ok="0"><span class="m">−2</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="field"]'), { xmin: -3.2, xmax: 3.2, ymin: -2.1, ymax: 2.1, equal: true });
    var p = v.plot;
    var st = { mode: 'source', x: 1.3, y: 0.7 };
    p.onDrag({ move: function(x, y){ st.x = clamp(x, -2.9, 2.9); st.y = clamp(y, -1.9, 1.9); draw(); } });
    p.c.style.cursor = 'grab';
    var row = sliderRow(v.ctrl);
    addTabs(row, [
      { label: '源：F=(x,y)', value: 'source' },
      { label: '旋：F=(−y,x)', value: 'rot' },
      { label: '鞍：F=(x,−y)', value: 'saddle' },
      { label: '梯度：f=x²+2y²', value: 'grad' }
    ], 0, function(val){ st.mode = val; draw(); });
    function field(x, y){
      if (st.mode === 'source') return [x, y];
      if (st.mode === 'rot') return [-y, x];
      if (st.mode === 'saddle') return [x, -y];
      return [2 * x, 4 * y];
    }
    function divcurl(){
      if (st.mode === 'source') return [2, 0];
      if (st.mode === 'rot') return [0, 2];
      if (st.mode === 'saddle') return [0, 0];
      return [6, 0];
    }
    function draw(){
      var dc = divcurl();
      p.setDraw(function(){
        if (st.mode === 'grad'){
          [0.7, 1.6, 2.8].forEach(function(c){
            var rx = Math.sqrt(c), ry = Math.sqrt(c / 2);
            p.circle(0, 0, 1, { color: 'none' });
            p.path((function(){
              var arr = [];
              for (var i = 0; i <= 80; i++){ var a = i / 80 * Math.PI * 2; arr.push([rx * Math.cos(a), ry * Math.sin(a)]); }
              return arr;
            })(), { color: 'rgba(23,37,31,.22)', width: 1.2 });
          });
        }
        for (var gx = -2.8; gx <= 2.81; gx += 0.7){
          for (var gy = -1.85; gy <= 1.86; gy += 0.62){
            var F = field(gx, gy);
            var m = Math.hypot(F[0], F[1]);
            if (m < 0.05) continue;
            var L = Math.min(0.42, 0.16 + m * 0.1);
            var col = 'rgba(47,107,79,' + Math.min(0.7, 0.22 + m * 0.11).toFixed(2) + ')';
            p.arrow(gx, gy, gx + F[0] / m * L, gy + F[1] / m * L, { color: col, width: 1.4, head: 6 });
          }
        }
        var Fp = field(st.x, st.y);
        p.arrow(st.x, st.y, st.x + Fp[0] * 0.35, st.y + Fp[1] * 0.35, { color: '#a04b2c', width: 2.4 });
        p.dot(st.x, st.y, { color: '#a04b2c', r: 4.5 });
        v.read.textContent = '探针 ' + vecStr(st.x, st.y) + '   F = ' + vecStr(Fp[0], Fp[1]) + '   散度 = ' + fmt(dc[0], 1) + '   旋度 = ' + fmt(dc[1], 1);
      });
    }
    draw();
  }
});

/* ============================================================
   Parts 3-5 —— 新写的线性代数核心内容
   ============================================================ */
[...algebra3Sections, ...algebra4Sections, ...algebra5Sections].forEach(addSection);

/* Part 0 —— 预备知识，插在所有部分之前 */
sections.unshift.apply(sections, algebra0Sections);
