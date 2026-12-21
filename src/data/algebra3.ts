// @ts-nocheck
/* Part 3 —— 矩阵与方程组（新写） */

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

const PART = '三 · 矩阵与方程组';
export const algebra3Sections: SectionDef[] = [];

/* 3-1 矩阵：线性变换的表格 */
algebra3Sections.push({
  id: '3-1', part: PART, title: '矩阵：线性变换的表格',
  html: `
<p>把一组数排成矩形，就是<strong>矩阵</strong>。一个 <span class="m">m × n</span> 矩阵有 <span class="m">m</span> 行、<span class="m">n</span> 列。先别把它当成一堆数字：矩阵真正做的事，是<strong>记录一个线性变换</strong>——它的每一列，就是基向量被变换之后的落点。</p>
<div class="eq"><span class="tex" data-tex="A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix},\\qquad A\\begin{bmatrix} x \\\\ y \\end{bmatrix} = x\\begin{bmatrix} a \\\\ c \\end{bmatrix} + y\\begin{bmatrix} b \\\\ d \\end{bmatrix}"></span> <span class="tag">列 = 基向量的像</span></div>
<p>所以矩阵乘向量只是「把 <span class="m">e<sub>1</sub> = (1, 0)</span> 的像和 <span class="m">e<sub>2</sub> = (0, 1)</span> 的像按 <span class="m">x, y</span> 的比例加起来」。下图里拖动四个滑块，就是改这两条绿色箭头；虚线方格是原来的单位正方形，实线是它被变换后的样子。</p>
<div class="viz" data-viz="mat"></div>
<div class="viz-cap">四个滑块控制矩阵 <span class="m">A = [[a, b], [c, d]]</span> 的四个元素；注意 <span class="m">A(1, 0) = (a, c)</span> 是第一列。</div>
<h3>基本运算</h3>
<ul>
  <li><strong>加法</strong>：同型矩阵对应元素相加，满足交换律与结合律。</li>
  <li><strong>数乘</strong>：每个元素都乘 <span class="m">k</span>，相当于把变换的每条箭头拉长 <span class="m">|k|</span> 倍。</li>
  <li><strong>转置</strong> <span class="m">A<sup>T</sup></span>：行列互换，几何上常对应「换一套坐标来看同一个变换」。</li>
</ul>
<div class="note"><b>注意：</b>矩阵乘法<strong>不可交换</strong>。先拉伸再旋转，和先旋转再拉伸，得到的结果一般不同。下一节会从「复合变换」的角度把它说清楚。</div>
<div class="example">
  <span class="label">例 1</span>
  设 <span class="m">A = [[2, −1], [1, 3]]</span>，求 <span class="m">A(3, 2)</span>。
  <br><button class="reveal" type="button" data-target="a31" aria-expanded="false">查看解答</button>
  <div class="answer" id="a31">
    <p>按列组合：<span class="m">3·(2, 1) + 2·(−1, 3) = (6 − 2, 3 + 6) = (4, 9)</span>。</p>
    <p>直接逐行点乘同样得到 <span class="m">(2·3 − 1·2, 1·3 + 3·2) = (4, 9)</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="矩阵的第 j 列就是 e_j 被变换后的像，所以 A(0, 1) 取的正是第二列 (b, d)。">
  <p class="q"><span class="mark">小测</span>对 <span class="m">A = [[a, b], [c, d]]</span>，向量 <span class="m">A(0, 1)</span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0">(a, c)</button>
    <button type="button" data-ok="1">(b, d)</button>
    <button type="button" data-ok="0">(a, b)</button>
    <button type="button" data-ok="0">(c, d)</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="mat"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1.2, b: 0.6, c: -0.4, d: 1.1 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var A = [[st.a, st.b], [st.c, st.d]];
        var sq = [[0,0],[1,0],[1,1],[0,1]].map(function(q){ return [A[0][0]*q[0]+A[0][1]*q[1], A[1][0]*q[0]+A[1][1]*q[1]]; });
        p.poly([[0,0],[1,0],[1,1],[0,1]], { stroke: __rgba('--ink', .35), dash: [4,4], width: 1 });
        p.poly(sq, { fill: __rgba('--accent', .28), stroke: __c('--curve', '#2f6b4f'), width: 1.6 });
        p.arrow(0, 0, st.a, st.c, { color: __c('--curve', '#2f6b4f'), width: 2.4 });
        p.arrow(0, 0, st.b, st.d, { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
        p.text(st.a, st.c, 'Ae₁', { color: __c('--curve', '#2f6b4f'), dx: 6, dy: -6, size: 12 });
        p.text(st.b, st.d, 'Ae₂', { color: __c('--curve-2', '#a04b2c'), dx: 6, dy: -6, size: 12 });
        var det = st.a * st.d - st.b * st.c;
        v.read.textContent = 'A = [[' + num(st.a) + ', ' + num(st.b) + '], [' + num(st.c) + ', ' + num(st.d) + ']]   det A = ' + num(det);
      });
    }
    draw();
  }
});

/* 3-2 矩阵乘法与逆矩阵 */
algebra3Sections.push({
  id: '3-2', part: PART, title: '矩阵乘法与逆矩阵',
  html: `
<p>两个线性变换接连作用，得到的仍是线性变换，它的矩阵就是两个矩阵的<strong>乘积</strong>。注意顺序：<span class="m">AB</span> 表示<strong>先</strong>对向量作用 <span class="m">B</span>，<strong>再</strong>作用 <span class="m">A</span>。</p>
<div class="eq"><span class="tex" data-tex="(AB)\\vec x = A(B\\vec x),\\qquad (AB)_{ij} = \\sum_{k=1}^{n} a_{ik} b_{kj}"></span> <span class="tag">行乘列</span></div>
<p>乘法的合法条件是维度首尾相接：<span class="m">(m × n)(n × p) = m × p</span>。一般来说 <span class="m">AB \\ne BA</span>，这正是「变换的顺序不能随便换」的代数表达。</p>
<h3>逆矩阵</h3>
<p>如果存在 <span class="m">A<sup>−1</sup></span> 使 <span class="m">A<sup>−1</sup>A = AA<sup>−1</sup> = I</span>，就称 <span class="m">A</span> 可逆。几何上，可逆意味着变换<strong>没有把平面压扁</strong>，因此每个结果都能唯一地倒推回原像。对二阶矩阵有显式公式：</p>
<div class="eq"><span class="tex" data-tex="A^{-1} = \\frac{1}{ad-bc}\\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix},\\qquad A\\text{ 可逆} \\iff ad-bc \\ne 0"></span> <span class="tag">先交换主对角，再变副对角符号</span></div>
<p>下图里拖动滑块改变 <span class="m">A</span>，绿箭头是 <span class="m">v</span> 的像 <span class="m">Av</span>；当 <span class="m">det A ≠ 0</span> 时，读数栏会给出 <span class="m">A<sup>−1</sup></span> 与 <span class="m">A<sup>−1</sup>(Av)</span>，它必须回到 <span class="m">v</span>。</p>
<div class="viz" data-viz="inv"></div>
<div class="viz-cap">切换 <span class="m">v</span> 看不同向量的像；把 <span class="m">det A</span> 拖到 0 附近，图像会被压成一条线，此时矩阵不可逆。</div>
<div class="example">
  <span class="label">例 1</span>
  求 <span class="m">A = [[2, 1], [1, 1]]</span> 的逆矩阵，并验证 <span class="m">A<sup>−1</sup>(3, 2)</span>。
  <br><button class="reveal" type="button" data-target="a32" aria-expanded="false">查看解答</button>
  <div class="answer" id="a32">
    <p><span class="m">det A = 2·1 − 1·1 = 1</span>，所以 <span class="m">A<sup>−1</sup> = [[1, −1], [−1, 2]]</span>。</p>
    <p>验证：<span class="m">A<sup>−1</sup>(3, 2) = (3 − 2, −3 + 4) = (1, 1)</span>，而 <span class="m">A(1, 1) = (3, 2)</span>，确实还原。</p>
  </div>
</div>
<div class="quiz" data-explain="det = ad − bc ≠ 0 是可逆的充要条件；可逆意味着变换把平面双射地映到自身，没有降维。">
  <p class="q"><span class="mark">小测</span>二阶矩阵 <span class="m">A</span> 可逆的充要条件是？</p>
  <div class="opts">
    <button type="button" data-ok="0">所有元素都不为 0</button>
    <button type="button" data-ok="1"><span class="m">det A ≠ 0</span></button>
    <button type="button" data-ok="0"><span class="m">A</span> 是对称矩阵</button>
    <button type="button" data-ok="0"><span class="m">A</span> 的迹不为 0</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="inv"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1.2, b: 0.5, c: 0.3, d: 1.4, vx: 1, vy: 1 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    addTabs(v.ctrl, [{ label: '(1, 0)', value: [1, 0] }, { label: '(0, 1)', value: [0, 1] }, { label: '(1, 1)', value: [1, 1] }], 2, function(val){ st.vx = val[0]; st.vy = val[1]; draw(); });
    function draw(){
      p.setDraw(function(){
        var det = st.a * st.d - st.b * st.c;
        var ax = st.a * st.vx + st.b * st.vy, ay = st.c * st.vx + st.d * st.vy;
        p.arrow(0, 0, st.vx, st.vy, { color: __rgba('--ink', .55), width: 2 });
        p.arrow(0, 0, ax, ay, { color: __c('--curve', '#2f6b4f'), width: 2.6 });
        p.text(st.vx, st.vy, 'v', { color: __rgba('--ink', .65), dx: 7, dy: -7, size: 13 });
        p.text(ax, ay, 'Av', { color: __c('--curve', '#2f6b4f'), dx: 7, dy: -7, size: 13 });
        var invTxt;
        if (Math.abs(det) < 1e-6){
          invTxt = 'det A = 0，不可逆';
        } else {
          var ia = st.d / det, ib = -st.b / det, ic = -st.c / det, id = st.a / det;
          var rx = ia * ax + ib * ay, ry = ic * ax + id * ay;
          invTxt = 'det A = ' + num(det) + '   A⁻¹(Av) = ' + vecStr(rx, ry);
          p.arrow(0, 0, rx, ry, { color: __c('--curve-2', '#a04b2c'), width: 1.6, dash: [5, 4] });
        }
        v.read.textContent = invTxt;
      });
    }
    draw();
  }
});

/* 3-3 高斯消元 */
algebra3Sections.push({
  id: '3-3', part: PART, title: '高斯消元',
  html: `
<p>解线性方程组的标准办法是<strong>高斯消元</strong>：把方程组写成增广矩阵，只对方程做三种不改变解集的<strong>初等行变换</strong>，把它一步步化成上三角形的形状，再回代求解。</p>
<ul>
  <li>交换两行（换两个方程的顺序）；</li>
  <li>某一行乘非零常数（方程两边同乘一个数）；</li>
  <li>某一行加上另一行的倍数（两个方程相加减）。</li>
</ul>
<div class="eq"><span class="tex" data-tex="\\left[\\begin{array}{cc|c} a & b & e \\\\ c & d & f \\end{array}\\right]\\;\\xrightarrow{\\;R_2 \\leftarrow R_2 - \\frac{c}{a}R_1\\;}\\;\\left[\\begin{array}{cc|c} a & b & e \\\\ 0 & d-\\frac{bc}{a} & f-\\frac{ce}{a} \\end{array}\\right]"></span> <span class="tag">消去第二行的 x</span></div>
<p>二元情形有很直观的几何解释：每个方程是一条直线，方程组的解就是两条直线的交点。拖动滑块移动第二条直线，观察三条可能：唯一交点、平行无解、重合无数解——这正对应消元后最后一个系数为 0 与否。</p>
<div class="viz" data-viz="gauss"></div>
<div class="viz-cap">方程 1：<span class="m">x + y = 2</span>；方程 2：<span class="m">a x + b y = c</span>。拖动 <span class="m">a, b, c</span> 观察交点变化。</div>
<div class="example">
  <span class="label">例 1</span>
  解方程组 <span class="m">2x + y = 5</span>，<span class="m">x − y = 1</span>。
  <br><button class="reveal" type="button" data-target="a33" aria-expanded="false">查看解答</button>
  <div class="answer" id="a33">
    <p>增广矩阵 <span class="m">[[2, 1 | 5], [1, −1 | 1]]</span>。第二行乘以 2 再减第一行（或直接相加消元）：两式相加得 <span class="m">3x = 6</span>，所以 <span class="m">x = 2</span>。</p>
    <p>代回第一式：<span class="m">4 + y = 5</span>，得 <span class="m">y = 1</span>。解为 <span class="m">(2, 1)</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="两方程相加直接消去 y：3x = 6，x = 2，代回得 y = 1。">
  <p class="q"><span class="mark">小测</span>方程组 <span class="m">2x + y = 5</span>，<span class="m">x − y = 1</span> 的解是？</p>
  <div class="opts">
    <button type="button" data-ok="0">(1, 2)</button>
    <button type="button" data-ok="1">(2, 1)</button>
    <button type="button" data-ok="0">(2, −1)</button>
    <button type="button" data-ok="0">(3, −1)</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="gauss"]'), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true });
    var p = v.plot;
    var st = { a: 0.5, b: 1, c: 3 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -4, max: 8, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    function line(fn, color){
      p.curve(fn, { color: color, width: 2, a: p.xmin, b: p.xmax });
    }
    function draw(){
      p.setDraw(function(){
        line(function(x){ return 2 - x; }, __c('--ink', '#17251f'));
        var det = st.a * 1 - st.b * 1;
        if (Math.abs(st.b) > 1e-6) line(function(x){ return (st.c - st.a * x) / st.b; }, __c('--curve', '#2f6b4f'));
        else p.vline(st.a === 0 ? st.c : st.c / st.a, { color: __c('--curve', '#2f6b4f'), width: 2, dash: [] });
        var msg;
        if (Math.abs(det) > 1e-6){
          var x = (st.c - 2 * st.b) / det, y = 2 - x;
          p.dot(x, y, { r: 4.5, color: __c('--curve-2', '#a04b2c') });
          msg = '唯一解 (' + num(x) + ', ' + num(y) + ')';
        } else if (Math.abs(st.c - 2 * st.a) < 1e-6 && Math.abs(st.a - st.b) < 1e-6){
          msg = '两直线重合，无数解';
        } else {
          msg = '两直线平行，无解';
        }
        v.read.textContent = 'L1: x + y = 2   L2: ' + num(st.a) + 'x + ' + num(st.b) + 'y = ' + num(st.c) + '   ' + msg;
      });
    }
    draw();
  }
});

/* 3-4 行列式：面积的缩放 */
algebra3Sections.push({
  id: '3-4', part: PART, title: '行列式：面积的缩放',
  html: `
<p>行列式 <span class="m">det A</span> 回答一个几何问题：线性变换 <span class="m">A</span> 把面积放大了多少倍？二阶矩阵 <span class="m">A = [[a, b], [c, d]]</span> 把单位正方形映成一个平行四边形，而它的（有向）面积恰好就是</p>
<div class="eq"><span class="tex" data-tex="\\det A = ad - bc = \\text{平行四边形 } (a,c),\\,(b,d) \\text{ 的有向面积}"></span> <span class="tag">把单位正方形映成平行四边形</span></div>
<p>几条立即可读出的信息：</p>
<ul>
  <li><span class="m">|det A|</span> 是面积缩放倍数：<span class="m">2</span> 表示面积翻倍，<span class="m">0.5</span> 表示减半。</li>
  <li><span class="m">det A &lt; 0</span> 表示方向被翻转（例如镜像），面积取绝对值。</li>
  <li><span class="m">det A = 0</span> 表示整个平面被压到一条直线或一个点上，面积变成 0，矩阵不可逆。</li>
</ul>
<p>下图里四个滑块控制矩阵元素，黄色区域是两级正方形的像，读数给出 <span class="m">det A</span> 与面积。</p>
<div class="viz" data-viz="det"></div>
<div class="viz-cap">拖动 <span class="m">a</span> 使 <span class="m">a = 0</span> 并令 <span class="m">b, c</span> 成比例，观察平行四边形被压扁、<span class="m">det A</span> 趋于 0。</div>
<div class="example">
  <span class="label">例 1</span>
  求 <span class="m">A = [[3, 1], [1, 2]]</span> 的行列式，并说明几何意义。
  <br><button class="reveal" type="button" data-target="a34" aria-expanded="false">查看解答</button>
  <div class="answer" id="a34">
    <p><span class="m">det A = 3·2 − 1·1 = 5</span>。</p>
    <p>几何上，<span class="m">A</span> 把任意图形的面积放大为原来的 5 倍，并保持方向（因为 <span class="m">det A &gt; 0</span>）。</p>
  </div>
</div>
<div class="quiz" data-explain="det([[2, 4], [1, 3]]) = 2·3 − 4·1 = 2，面积放大为原来的 2 倍。">
  <p class="q"><span class="mark">小测</span><span class="m">A = [[2, 4], [1, 3]]</span> 把单位正方形的面积变为原来的多少倍？</p>
  <div class="opts">
    <button type="button" data-ok="0">1 倍</button>
    <button type="button" data-ok="1">2 倍</button>
    <button type="button" data-ok="0">6 倍</button>
    <button type="button" data-ok="0">0 倍</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="det"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1.5, b: 0.8, c: -0.3, d: 1.3 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        p.poly([[0,0],[1,0],[1,1],[0,1]], { stroke: __rgba('--ink', .35), dash: [4,4], width: 1 });
        p.poly([[0,0],[st.a, st.c],[st.a + st.b, st.c + st.d],[st.b, st.d]], { fill: __rgba('--accent', .34), stroke: __c('--ink', '#17251f'), width: 1.5 });
        p.arrow(0, 0, st.a, st.c, { color: __c('--curve', '#2f6b4f'), width: 2.4 });
        p.arrow(0, 0, st.b, st.d, { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
        p.text(st.a, st.c, 'col₁', { color: __c('--curve', '#2f6b4f'), dx: 6, dy: -6, size: 12 });
        p.text(st.b, st.d, 'col₂', { color: __c('--curve-2', '#a04b2c'), dx: 6, dy: -6, size: 12 });
        var det = st.a * st.d - st.b * st.c;
        v.read.textContent = 'det A = ' + num(det) + '   面积缩放 = ' + num(Math.abs(det)) + ' 倍' + (det < 0 ? '（方向翻转）' : '');
      });
    }
    draw();
  }
});

/* 3-5 行列式：体积、性质与计算 */
algebra3Sections.push({
  id: '3-5', part: PART, title: '行列式：体积、性质与计算',
  html: `
<p>三阶行列式衡量<strong>体积</strong>的缩放。把三个列向量 <span class="m">v<sub>1</sub>, v<sub>2</sub>, v<sub>3</sub></span> 放进矩阵，它们张成的平行六面体的有向体积就是行列式——这与上一节「平行四边形面积」完全同构。</p>
<div class="eq"><span class="tex" data-tex="\\det\\begin{bmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{bmatrix} = a(ei-fh) - b(di-fg) + c(dh-eg)"></span> <span class="tag">按第一行展开</span></div>
<p>行列式有三条好用的性质，都可以从「体积」直接理解：</p>
<ul>
  <li><strong>对每一行（列）线性</strong>：某一行乘以 <span class="m">k</span>，行列式也乘以 <span class="m">k</span>。</li>
  <li><strong>交换两行变号</strong>：交换两个向量会翻转定向。</li>
  <li><strong>乘法性</strong> <span class="m">det(AB) = det A · det B</span>：连续两次变换，体积倍数相乘。</li>
</ul>
<p>推论：三角矩阵的行列式等于主对角线乘积；若两行成比例，则行列式为 0（体积被压平）。下图是三个列向量张成的平行六面体，拖动滑块改变它们的长度，观察体积如何随 <span class="m">det</span> 线性缩放。</p>
<div class="viz" data-viz="det3"></div>
<div class="viz-cap">拖动图形可旋转视角；三个滑块分别缩放 <span class="m">v<sub>1</sub>, v<sub>2</sub>, v<sub>3</sub></span>。</div>
<div class="example">
  <span class="label">例 1</span>
  计算 <span class="m">det [[2, 1, 0], [1, 3, 1], [0, 1, 2]]</span>。
  <br><button class="reveal" type="button" data-target="a35" aria-expanded="false">查看解答</button>
  <div class="answer" id="a35">
    <p>按第一行展开：<span class="m">2·(3·2 − 1·1) − 1·(1·2 − 1·0) + 0 = 2·5 − 2 = 8</span>。</p>
    <p>所以它把单位立方体的体积放大为 8 倍。</p>
  </div>
</div>
<div class="quiz" data-explain="三角矩阵的行列式等于主对角线元素之积：2 × 3 × 4 = 24。">
  <p class="q"><span class="mark">小测</span>上三角矩阵 <span class="m">[[2, 7, 1], [0, 3, 5], [0, 0, 4]]</span> 的行列式是？</p>
  <div class="opts">
    <button type="button" data-ok="0">0</button>
    <button type="button" data-ok="0">9</button>
    <button type="button" data-ok="1">24</button>
    <button type="button" data-ok="0">12</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildScene(root.querySelector('[data-viz="det3"]'), { range: 4.6 });
    var s = v.scene;
    var st = { s1: 1, s2: 1, s3: 1 };
    var V1 = [1.8, 0.3, 0.2], V2 = [0.3, 1.7, 0.1], V3 = [0.2, 0.4, 1.6];
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: '|v₁|', min: 0.2, max: 1.6, step: 0.05, value: st.s1, onInput: function(x){ st.s1 = x; draw(); } });
    addSlider(row, { label: '|v₂|', min: 0.2, max: 1.6, step: 0.05, value: st.s2, onInput: function(x){ st.s2 = x; draw(); } });
    addSlider(row, { label: '|v₃|', min: 0.2, max: 1.6, step: 0.05, value: st.s3, onInput: function(x){ st.s3 = x; draw(); } });
    function det3(a, b, c){
      return a[0]*(b[1]*c[2]-b[2]*c[1]) - a[1]*(b[0]*c[2]-b[2]*c[0]) + a[2]*(b[0]*c[1]-b[1]*c[0]);
    }
    function draw(){
      s.setDraw(function(){
        var a = V1.map(function(x){ return x * st.s1; });
        var b = V2.map(function(x){ return x * st.s2; });
        var c = V3.map(function(x){ return x * st.s3; });
        s.axes3(2.4);
        var O = [0,0,0], AB = [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
        var AC = [a[0]+c[0], a[1]+c[1], a[2]+c[2]], BC = [b[0]+c[0], b[1]+c[1], b[2]+c[2]];
        var ABC = [a[0]+b[0]+c[0], a[1]+b[1]+c[1], a[2]+b[2]+c[2]];
        var fill = __rgba('--accent', .22), stroke = __rgba('--ink', .35);
        s.poly3([O, a, AB, b], { fill: fill, stroke: stroke });
        s.poly3([O, a, AC, c], { fill: fill, stroke: stroke });
        s.poly3([O, b, BC, c], { fill: fill, stroke: stroke });
        s.poly3([ABC, [a[0]+b[0], a[1]+b[1], a[2]+b[2]], [a[0]+c[0], a[1]+c[1], a[2]+c[2]], a], { fill: __rgba('--accent', .16), stroke: stroke });
        s.arrow3(O, a, { color: __c('--curve', '#2f6b4f'), width: 2.2 });
        s.arrow3(O, b, { color: __c('--curve-2', '#a04b2c'), width: 2.2 });
        s.arrow3(O, c, { color: __c('--curve-3', '#3a5f8a'), width: 2.2 });
        s.text3(a, 'v₁', { color: __c('--curve', '#2f6b4f'), dx: 7 });
        s.text3(b, 'v₂', { color: __c('--curve-2', '#a04b2c'), dx: 7 });
        s.text3(c, 'v₃', { color: __c('--curve-3', '#3a5f8a'), dx: 7 });
        var d = det3(a, b, c);
        v.read.textContent = 'det A = ' + num(d) + '   体积 = |det A| = ' + num(Math.abs(d));
      });
    }
    draw();
  }
});

/* 3-6 秩与线性方程组解的结构 */
algebra3Sections.push({
  id: '3-6', part: PART, title: '秩与解的结构',
  html: `
<p>矩阵的<strong>秩</strong> <span class="m">r(A)</span> 是它线性无关的列（或行）的最大个数，也就是变换后像空间的维数。说人话：<span class="m">2 × 2</span> 矩阵秩为 2 时平面被完整保留，秩为 1 时整个平面被压成一条线。</p>
<p>对 <span class="m">m × n</span> 的方程组 <span class="m">Ax = b</span>，解的个数完全由两个秩决定（<strong>Rouché–Capelli 定理</strong>）：</p>
<div class="eq"><span class="tex" data-tex="r(A) \\ne r(A \\mid b) \\Rightarrow \\text{无解};\\qquad r(A) = r(A \\mid b) = n \\Rightarrow \\text{唯一解};\\qquad r(A) = r(A \\mid b) &lt; n \\Rightarrow \\text{无穷多解}"></span> <span class="tag">n 是未知数个数</span></div>
<p>而且当解存在时，全部解可以写成「一个特解 + 齐次解空间 <span class="m">ker A</span>」：自由变量的个数为 <span class="m">n − r(A)</span>，每多一个自由变量，解集就多一个方向的自由度。</p>
<p>下图从几何上演示这一点：固定直线 <span class="m">L<sub>1</sub>: x + 2y = 4</span>，用滑块移动 <span class="m">L<sub>2</sub>: ax + by = c</span>。读数实时给出系数矩阵与增广矩阵的秩，以及解的情况。</p>
<div class="viz" data-viz="rank"></div>
<div class="viz-cap">把 <span class="m">a, b</span> 调成 <span class="m">1 : 2</span>（两直线平行）；再把 <span class="m">c</span> 调到 <span class="m">4a</span>，两条线就重合，秩降为 1 而解变成一整条直线。</div>
<div class="example">
  <span class="label">例 1</span>
  判断 <span class="m">x + y + z = 1</span>，<span class="m">2x + 2y + 2z = 2</span>，<span class="m">x − y = 0</span> 的解的情况。
  <br><button class="reveal" type="button" data-target="a36" aria-expanded="false">查看解答</button>
  <div class="answer" id="a36">
    <p>第二行恰好是第一行的 2 倍，第三个方程与它们独立，所以 <span class="m">r(A) = 2</span>，增广矩阵秩同样为 2（第二行方程与第一行兼容）。</p>
    <p>未知数 <span class="m">n = 3</span> 大于秩 2，因此有无穷多解，自由变量 1 个：令 <span class="m">y = t</span>，得 <span class="m">x = t</span>，<span class="m">z = 1 − 2t</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="系数矩阵秩为 2，增广矩阵秩也为 2，而未知数是 3 个，所以有无穷多解，自由度为 3 − 2 = 1。">
  <p class="q"><span class="mark">小测</span>某个 <span class="m">3 × 3</span> 方程组满足 <span class="m">r(A) = r(A | b) = 2</span>，则它的解是？</p>
  <div class="opts">
    <button type="button" data-ok="0">无解</button>
    <button type="button" data-ok="0">唯一解</button>
    <button type="button" data-ok="1">无穷多解，自由变量 1 个</button>
    <button type="button" data-ok="0">无穷多解，自由变量 2 个</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="rank"]'), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true });
    var p = v.plot;
    var st = { a: 1, b: 0.5, c: 2 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -4, max: 6, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        p.curve(function(x){ return (4 - x) / 2; }, { color: __c('--ink', '#17251f'), width: 2, a: p.xmin, b: p.xmax });
        var det = 1 * st.b - 2 * st.a;
        if (Math.abs(st.b) > 1e-6) p.curve(function(x){ return (st.c - st.a * x) / st.b; }, { color: __c('--curve', '#2f6b4f'), width: 2, a: p.xmin, b: p.xmax });
        else if (Math.abs(st.a) > 1e-6) p.vline(st.c / st.a, { color: __c('--curve', '#2f6b4f'), width: 2, dash: [] });
        var rA = Math.abs(det) > 1e-6 ? 2 : 1;
        var consistent = Math.abs(det) > 1e-6 || (Math.abs(st.a - st.b) < 1e-6 && Math.abs(st.c - 2 * st.a) < 1e-6) || (Math.abs(st.b - 2 * st.a) < 1e-6 && Math.abs(st.c - 2 * st.a) < 1e-6);
        // 平行条件： (a,b) 与 (1,2) 成比例
        var parallel = Math.abs(st.b - 2 * st.a) < 1e-6;
        var rAb = parallel ? (Math.abs(st.c - 2 * st.a) < 1e-6 ? 1 : 2) : 2;
        var msg;
        if (parallel && rAb === 2) msg = 'r(A)=1, r(A|b)=2 → 无解';
        else if (rA === 2 && rAb === 2) {
          var x = (4 * st.b - 2 * st.c) / (2 * det), y = (st.c - st.a * x) / st.b;
          p.dot(x, y, { r: 4.5, color: __c('--curve-2', '#a04b2c') });
          msg = 'r(A)=2, r(A|b)=2 → 唯一解 (' + num(x) + ', ' + num(y) + ')';
        } else msg = 'r(A)=1, r(A|b)=1 → 无穷多解（两线重合）';
        v.read.textContent = msg;
      });
    }
    draw();
  }
});

/* 3-7 转置、迹与对称矩阵 */
algebra3Sections.push({
  id: '3-7', part: PART, title: '转置、迹与对称矩阵',
  html: `
<p>把矩阵沿主对角线翻个面，就是<strong>转置</strong> <span class="m">A<sup>T</sup></span>：<span class="m">(A<sup>T</sup>)<sub>ij</sub> = a<sub>ji</sub></span>。它满足两条好用的法则：</p>
<div class="eq"><span class="tex" data-tex="(A^T)^T = A,\\qquad (AB)^T = B^T A^T,\\qquad (A^{-1})^T = (A^T)^{-1}"></span> <span class="tag">转置把乘积的顺序倒过来</span></div>
<p>注意 <span class="m">(AB)<sup>T</sup> = B<sup>T</sup>A<sup>T</sup></span> 而不是 <span class="m">A<sup>T</sup>B<sup>T</sup></span>——顺序必须反。从线性映射看，转置对应于「把对偶空间的映射拉回来」，顺序反转是必然的。</p>
<p><strong>迹</strong> <span class="m">tr A = Σ<sub>i</sub> a<sub>ii</sub></span>（主对角线元素之和）。它最妙的两条性质是：</p>
<div class="eq"><span class="tex" data-tex="\\operatorname{tr}(AB) = \\operatorname{tr}(BA),\\qquad \\operatorname{tr}(A) = \\sum_i \\lambda_i"></span> <span class="tag">迹 = 特征值之和，与基的选取无关</span></div>
<p>由 <span class="m">tr(AB) = tr(BA)</span> 立刻得到 <span class="m">tr(P<sup>−1</sup>AP) = tr(AP P<sup>−1</sup>) = tr A</span>：<strong>迹在相似变换下不变</strong>，因此它一定是特征值之和。</p>
<p>若 <span class="m">A<sup>T</sup> = A</span>，称 <span class="m">A</span> 为<strong>对称矩阵</strong>；若 <span class="m">A<sup>T</sup> = −A</span>，称<strong>反对称矩阵</strong>（主对角元必为 0）。任何一个方阵都能唯一地拆成对称与反对称两半：</p>
<div class="eq"><span class="tex" data-tex="A = \\underbrace{\\tfrac{A + A^T}{2}}_{S,\\; S^T = S} + \\underbrace{\\tfrac{A - A^T}{2}}_{K,\\; K^T = -K}"></span> <span class="tag">对称部分 + 旋转部分</span></div>
<p>几何上，<span class="m">S</span> 只在互相垂直的方向上伸缩，<span class="m">K</span> 只做「旋转 + 缩放」——二维反对称矩阵恰好是 <span class="m">s·[[0, −1], [1, 0]]</span>，也就是缩放 <span class="m">s</span> 的 90° 旋转。拖动滑块改 <span class="m">A = [[a, b], [c, d]]</span>，看单位正方形被 <span class="m">A</span> 变成的平行四边形，以及它分解出的绿（对称）与红（反对称）两副「箭头骨架」。</p>
<div class="viz" data-viz="sym"></div>
<div class="viz-cap">黑箭头是 <span class="m">A</span> 的两列；绿箭头是 <span class="m">S</span> 的两列，红箭头是 <span class="m">K</span> 的两列。把 <span class="m">b</span> 调成与 <span class="m">c</span> 相等，红箭头就归零，<span class="m">A</span> 变成对称矩阵。</div>
<div class="example">
  <span class="label">例 1</span>
  设 <span class="m">A = [[3, 1], [2, 3]]</span>，求 <span class="m">tr A</span>、<span class="m">det A</span> 与它的对称/反对称分解。
  <br><button class="reveal" type="button" data-target="a37" aria-expanded="false">查看解答</button>
  <div class="answer" id="a37">
    <p><span class="m">tr A = 3 + 3 = 6</span>，<span class="m">det A = 9 − 2 = 7</span>。</p>
    <p><span class="m">S = (A + A<sup>T</sup>)/2 = [[3, 1.5], [1.5, 3]]</span>，<span class="m">K = (A − A<sup>T</sup>)/2 = [[0, −0.5], [0.5, 0]]</span>（顺时针 0.5 的旋转）。</p>
    <p>验证：<span class="m">S + K = A</span>，<span class="m">tr S = 6 = tr A</span>，<span class="m">tr K = 0</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="主对角元之和 tr A = 3 + 5 = 8，它是相似变换下的不变量，所以特征值之和必为 8，无论怎么换基。">
  <p class="q"><span class="mark">小测</span>矩阵 <span class="m">A</span> 与 <span class="m">B = P<sup>−1</sup>AP</span> 相似，若 <span class="m">tr A = 8</span>，则 <span class="m">tr B</span> 等于？</p>
  <div class="opts">
    <button type="button" data-ok="0">无法确定</button>
    <button type="button" data-ok="1">8</button>
    <button type="button" data-ok="0">64</button>
    <button type="button" data-ok="0">0</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="sym"]'), { xmin: -3, xmax: 3, ymin: -2.6, ymax: 2.6, equal: true });
    var p = v.plot;
    var st = { a: 1.2, b: 0.9, c: -0.4, d: 1.1 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var A = [[st.a, st.b], [st.c, st.d]];
        var S = [[st.a, (st.b + st.c) / 2], [(st.b + st.c) / 2, st.d]];
        var K = [[0, (st.b - st.c) / 2], [(st.c - st.b) / 2, 0]];
        p.poly([[0, 0], [st.a, st.c], [st.a + st.b, st.c + st.d], [st.b, st.d]], { fill: __rgba('--curve', 0.1), stroke: __c('--curve', '#2f6b4f'), width: 1.6 });
        p.arrow(0, 0, S[0][0], S[1][0], { color: __c('--curve', '#2f6b4f'), width: 2 });
        p.arrow(0, 0, S[0][1], S[1][1], { color: __c('--curve', '#2f6b4f'), width: 2 });
        p.arrow(0, 0, K[0][0], K[1][0], { color: __c('--curve-2', '#a04b2c'), width: 2, dash: [4, 3] });
        p.arrow(0, 0, K[0][1], K[1][1], { color: __c('--curve-2', '#a04b2c'), width: 2, dash: [4, 3] });
        p.arrow(0, 0, st.a, st.c, { color: __c('--ink', '#17251f'), width: 2.6 });
        p.arrow(0, 0, st.b, st.d, { color: __c('--ink', '#17251f'), width: 2.6 });
        var tr = st.a + st.d, det = st.a * st.d - st.b * st.c;
        var symm = Math.abs(st.b - st.c) < 1e-9;
        v.read.textContent = 'tr A = ' + num(tr) + '   det A = ' + num(det) + (symm ? '   对称矩阵（K = 0）' : '   S 列=绿，K 列=红');
      });
    }
    draw();
  }
});

/* 3-8 初等矩阵与 LU 分解 */
algebra3Sections.push({
  id: '3-8', part: PART, title: '初等矩阵与 LU 分解',
  html: `
<p>高斯消元里「把第 2 行减去第 1 行的 <span class="m">l</span> 倍」这一步，本身可以写成一个矩阵：左乘一个<strong>初等矩阵</strong> <span class="m">E</span>，就等于做一次初等行变换。三种初等矩阵分别是：倍乘（某行乘 <span class="m">k ≠ 0</span>）、对换（两行互换）、倍加（某行加上另一行的 <span class="m">k</span> 倍）。</p>
<div class="eq"><span class="tex" data-tex="E = \\begin{bmatrix} 1 & 0 \\\\ -l & 1 \\end{bmatrix}:\\quad E\\begin{bmatrix} 2 & 1 \\\\ 4 & 3 \\end{bmatrix} = \\begin{bmatrix} 2 & 1 \\\\ 4 - 2l & 3 - l \\end{bmatrix}"></span> <span class="tag">左乘 = 行变换；初等矩阵都可逆</span></div>
<p>关键理由是：行变换可以「倒着做」回去（把减掉的加回来、把换的行换回去、把乘的除回去），所以每个 <span class="m">E</span> 都可逆，且逆矩阵还是同类型的初等矩阵。于是<strong>「<span class="m">A</span> 可逆 ⇔ <span class="m">A</span> 是若干初等矩阵的乘积」</strong>；这也是用增广矩阵 <span class="m">[A | I]</span> 求 <span class="m">A<sup>−1</sup></span> 的根据：把 <span class="m">A</span> 消成 <span class="m">I</span> 的那些行变换，作用在 <span class="m">I</span> 上就得到 <span class="m">A<sup>−1</sup></span>。</p>
<p>把这些行变换记下来，就得到线性代数最常用的矩阵分解——<strong>LU 分解</strong>。若消元过程中不用换行，消元矩阵乘起来得到下三角 <span class="m">L</span>（对角元全为 1，元素就是各步的乘数 <span class="m">l</span>），消元结果是上三角 <span class="m">U</span>：</p>
<div class="eq"><span class="tex" data-tex="A = LU,\\qquad L:\\ \\text{单位下三角},\\quad U:\\ \\text{上三角};\\qquad PA = LU\\ \\text{（需要换行时）}"></span> <span class="tag">消元一次，反复求解</span></div>
<p>为什么要拆？因为三角方程组一个回代就解完。同一个 <span class="m">A</span> 要解许多个右端项时，只需分解一次，之后每个 <span class="m">b</span> 的代价从 <span class="m">O(n³)</span> 降到 <span class="m">O(n²)</span>。此外 <span class="m">det A = det L · det U = 1 · u<sub>11</sub>u<sub>22</sub>⋯u<sub>nn</sub></span>：<strong>行列式就是主元之积</strong>（若换过行再乘 <span class="m">−1</span>）。</p>
<p>下图让 <span class="m">E</span> 的乘数 <span class="m">l</span> 连续变化，看 <span class="m">EA</span> 如何从 <span class="m">A</span> 变成上三角 <span class="m">U</span>，而 <span class="m">det</span> 始终不变。</p>
<div class="viz" data-viz="lu"></div>
<div class="viz-cap">固定 <span class="m">A = [[2, 1], [4, 3]]</span>；拖 <span class="m">l</span> 把第二条箭头的 <span class="m">y</span> 分量降到 0（<span class="m">l = 2</span> 时），左边就是 <span class="m">U</span>，而 <span class="m">L = [[1, 0], [2, 1]]</span>。</div>
<div class="example">
  <span class="label">例 1</span>
  对 <span class="m">A = [[2, 1], [4, 3]]</span> 做 LU 分解。
  <br><button class="reveal" type="button" data-target="a38" aria-expanded="false">查看解答</button>
  <div class="answer" id="a38">
    <p>消元：<span class="m">r₂ ← r₂ − 2r₁</span>，乘数 <span class="m">l = 2</span>，得 <span class="m">U = [[2, 1], [0, 1]]</span>。</p>
    <p>把乘数照抄到单位下三角的对应位置：<span class="m">L = [[1, 0], [2, 1]]</span>。验证 <span class="m">LU = [[2, 1], [4, 3]] = A</span>。</p>
    <p><span class="m">det A = 2·3 − 1·4 = 2</span>，正好等于 <span class="m">u₁₁u₂₂ = 2·1 = 2</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="初等行变换不改变行列式（倍加型 det E = 1），所以 det(EA) = det A；当 l = 2 消出上三角后 U 的对角元乘积仍是 2。">
  <p class="q"><span class="mark">小测</span>对 <span class="m">A</span> 左乘倍加型初等矩阵 <span class="m">E</span>（<span class="m">r₂ ← r₂ − l r₁</span>）后，<span class="m">det(EA)</span> 与 <span class="m">det A</span> 的关系是？</p>
  <div class="opts">
    <button type="button" data-ok="0">变成 det A − l</button>
    <button type="button" data-ok="1">相等，等于 det A</button>
    <button type="button" data-ok="0">变成 l·det A</button>
    <button type="button" data-ok="0">变成 −det A</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="lu"]'), { xmin: 0, xmax: 12, ymin: 0, ymax: 4.2 });
    var p = v.plot;
    var st = { l: 0 };
    p.grid = function(){}; p.axes = function(){};
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'l', min: 0, max: 3, step: 0.05, value: st.l, onInput: function(x){ st.l = x; draw(); } });
    function mat(ox, oy, M, label){
      var sizes = { size: 15, color: __c('--ink', '#17251f'), baseline: 'middle' };
      p.text(ox, oy + 1.25, label, { size: 11, color: __c('--ink-soft', '#4c5f56'), baseline: 'middle', italic: false });
      p.path([[ox + 0.1, oy + 0.85], [ox - 0.15, oy + 0.85], [ox - 0.15, oy - 0.85], [ox + 0.1, oy - 0.85]], { color: __c('--ink', '#17251f'), width: 1.4 });
      p.path([[ox + 1.25, oy + 0.85], [ox + 1.5, oy + 0.85], [ox + 1.5, oy - 0.85], [ox + 1.25, oy - 0.85]], { color: __c('--ink', '#17251f'), width: 1.4 });
      for (var i = 0; i < 2; i++){
        for (var j = 0; j < 2; j++){
          p.text(ox + 0.3 + j * 0.55, oy + 0.42 - i * 0.8, fmt(M[i][j], 2), sizes);
        }
      }
    }
    function draw(){
      p.setDraw(function(){
        var l = st.l;
        var A = [[2, 1], [4, 3]];
        var E = [[1, 0], [-l, 1]];
        var EA = [[2, 1], [4 - 2 * l, 3 - l]];
        var detA = 2 * 3 - 1 * 4, detEA = EA[0][0] * EA[1][1] - EA[0][1] * EA[1][0];
        mat(1.2, 2.2, A, 'A');
        p.text(3.4, 2.2, '→', { size: 18, baseline: 'middle' });
        mat(4.8, 2.2, E, 'E（左乘）');
        p.text(7.1, 2.2, '→', { size: 18, baseline: 'middle' });
        mat(8.4, 2.2, EA, l === 0 ? 'EA = A' : 'EA');
        v.read.textContent = 'det A = ' + num(detA) + '   det(EA) = ' + num(detEA) + (Math.abs(EA[1][0]) < 0.06 ? '   ✓ 已消成上三角 U，l = 2' : '   目标：把左下角消成 0');
      });
    }
    draw();
  }
});
