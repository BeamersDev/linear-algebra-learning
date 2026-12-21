// @ts-nocheck
/* Part 5 —— 谱与正交（新写） */

import { fmt, num, clamp, vecStr, Plot, __c, __rgba } from '../lib/plot';
import { Scene3 } from '../lib/scene3';
import { buildViz, buildScene, sliderRow, addSlider, addTabs, addToggle, addCaption } from '../lib/widgets';

export interface SectionDef {
  id: string;
  part: string;
  title: string;
  html: string;
  init?: (root: HTMLElement) => void;
}

const PART = '五 · 谱与正交';
export const algebra5Sections: SectionDef[] = [];

/* 5-1 特征值与特征向量 */
algebra5Sections.push({
  id: '5-1', part: PART, title: '特征值与特征向量',
  html: `
<p>一般向量被矩阵 <span class="m">A</span> 作用后，方向会改变。但总有某些特殊方向，变换后<strong>方向不变，只被拉长或缩短</strong>——这就是<strong>特征向量</strong>，对应的缩放倍数叫<strong>特征值</strong>：</p>
<div class="eq"><span class="tex" data-tex="A\\vec v = \\lambda \\vec v,\\qquad \\vec v \\ne \\vec 0"></span> <span class="tag">方向不变，只有长度改变</span></div>
<p>把 <span class="m">(A − λI)v = 0</span> 有非零解的条件写出来，就得到特征方程：</p>
<div class="eq"><span class="tex" data-tex="\\det(A - \\lambda I) = \\lambda^2 - (\\operatorname{tr}A)\\lambda + \\det A = 0"></span> <span class="tag">二阶：特征值 = (迹 ± √判别式)/2</span></div>
<p>特征值可能是复数（例如旋转矩阵，没有实方向保持不变），也可能重根。下图里单位圆在 <span class="m">A</span> 下变成椭圆：椭圆的两条轴方向就是特征向量（实特征值时），半轴长就是 <span class="m">|λ|</span>。拖动滑块改变矩阵，并拖动圆周上的点看 <span class="m">Av</span> 何时与 <span class="m">v</span> 共线。</p>
<div class="viz" data-viz="eigen"></div>
<div class="viz-cap">拖动画布上的点改变单位向量 <span class="m">v</span> 的方向；当 <span class="m">v</span> 与 <span class="m">Av</span> 共线时，该方向就是特征向量。</div>
<div class="example">
  <span class="label">例 1</span>
  求 <span class="m">A = [[2, 1], [1, 2]]</span> 的特征值与特征向量。
  <br><button class="reveal" type="button" data-target="a51" aria-expanded="false">查看解答</button>
  <div class="answer" id="a51">
    <p>迹为 4，行列式为 3，特征方程 <span class="m">λ² − 4λ + 3 = 0</span>，得 <span class="m">λ₁ = 3</span>，<span class="m">λ₂ = 1</span>。</p>
    <p><span class="m">λ = 3</span> 时解 <span class="m">(A − 3I)v = 0</span> 得 <span class="m">v₁ = (1, 1)</span>；<span class="m">λ = 1</span> 时得 <span class="m">v₂ = (1, −1)</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="特征向量的定义就是 Av = λv：方向不变、只缩放 λ 倍。零向量按定义不算特征向量。">
  <p class="q"><span class="mark">小测</span>关于特征向量，下列说法正确的是？</p>
  <div class="opts">
    <button type="button" data-ok="1"><span class="m">Av</span> 与 <span class="m">v</span> 共线且 <span class="m">v ≠ 0</span></button>
    <button type="button" data-ok="0"><span class="m">Av</span> 总是 <span class="m">v</span> 的旋转 90°</button>
    <button type="button" data-ok="0">零向量也是特征向量</button>
    <button type="button" data-ok="0">特征向量一定是单位向量</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="eigen"]'), { xmin: -3.2, xmax: 3.2, ymin: -2.6, ymax: 2.6, equal: true });
    var p = v.plot;
    var st = { a: 1.6, b: 0.8, c: 0.6, d: 0.6, th: 40 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    addSlider(row, { label: 'θ', min: 0, max: 360, step: 1, value: st.th, fmt: function(x){ return Math.round(x) + '°'; }, onInput: function(x){ st.th = x; draw(); } });
    p.onDrag({ down: function(x, y){ return Math.hypot(x, y) > 0.15; }, move: function(x, y){ st.th = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; draw(); } });
    function eigvec(lam){
      var vx, vy;
      if (Math.abs(st.b) > 1e-6){ vx = st.b; vy = lam - st.a; }
      else if (Math.abs(st.c) > 1e-6){ vx = lam - st.d; vy = st.c; }
      else { vx = lam === st.a ? 1 : 0; vy = lam === st.a ? 0 : 1; }
      var l = Math.hypot(vx, vy) || 1;
      return [vx / l, vy / l];
    }
    function draw(){
      p.setDraw(function(){
        var tr = st.a + st.d, det = st.a * st.d - st.b * st.c;
        var disc = tr * tr - 4 * det;
        // 单位圆及其像
        var pts = [];
        for (var i = 0; i <= 72; i++){
          var t = i / 72 * Math.PI * 2;
          var x = Math.cos(t), y = Math.sin(t);
          pts.push([st.a * x + st.b * y, st.c * x + st.d * y]);
        }
        p.poly(pts, { stroke: __rgba('--curve', .75), width: 1.8 });
        p.circle(0, 0, 1, { color: __rgba('--ink', .3), dash: [4, 4], width: 1.2 });
        var msg;
        if (disc >= -1e-9){
          var d = Math.sqrt(Math.max(0, disc));
          var l1 = (tr + d) / 2, l2 = (tr - d) / 2;
          var e1 = eigvec(l1), e2 = eigvec(l2);
          [e1, e2].forEach(function(e){
            p.seg(-3 * e[0], -3 * e[1], 3 * e[0], 3 * e[1], { color: __rgba('--curve-2', .5), width: 1.4, dash: [5, 4] });
          });
          p.arrow(0, 0, e1[0] * l1, e1[1] * l1, { color: __c('--curve-2', '#a04b2c'), width: 2 });
          p.arrow(0, 0, e2[0] * l2, e2[1] * l2, { color: __c('--curve-2', '#a04b2c'), width: 2 });
          msg = 'λ = ' + num(l1) + ', ' + num(l2) + '   特征方向 (' + num(e1[0]) + ', ' + num(e1[1]) + '), (' + num(e2[0]) + ', ' + num(e2[1]) + ')';
        } else {
          msg = '判别式 = ' + num(disc) + ' < 0：无实特征值（旋转 + 缩放）';
        }
        var t = st.th * Math.PI / 180;
        var vx = Math.cos(t), vy = Math.sin(t);
        var ax = st.a * vx + st.b * vy, ay = st.c * vx + st.d * vy;
        p.arrow(0, 0, vx, vy, { color: __rgba('--ink', .6), width: 2 });
        p.arrow(0, 0, ax, ay, { color: __c('--curve-3', '#3a5f8a'), width: 2.4 });
        p.text(vx, vy, 'v', { dx: 7, dy: -7, size: 13, color: __rgba('--ink', .7) });
        p.text(ax, ay, 'Av', { dx: 7, dy: -7, size: 13, color: __c('--curve-3', '#3a5f8a') });
        v.read.textContent = msg;
      });
    }
    draw();
  }
});

/* 5-2 对角化 */
algebra5Sections.push({
  id: '5-2', part: PART, title: '对角化',
  html: `
<p>如果 <span class="m">n × n</span> 矩阵有 <span class="m">n</span> 个线性无关的特征向量，把它们按列排成 <span class="m">P</span>，就得到</p>
<div class="eq"><span class="tex" data-tex="A = P D P^{-1},\\qquad D = \\operatorname{diag}(\\lambda_1, \\dots, \\lambda_n)"></span> <span class="tag">换到特征基下，变换只是各自拉伸</span></div>
<p>意义：对角化换了一套「跟着特征方向走」的坐标，在这个坐标里，复杂的矩阵乘法变成每个分量各自乘一个数。于是幂次极其好算：</p>
<div class="eq"><span class="tex" data-tex="A^k = P D^k P^{-1},\\qquad A^k\\vec v = \\sum_i c_i \\lambda_i^k \\vec v_i"></span> <span class="tag">迭代 = 特征方向上的指数增长</span></div>
<p>这正是动力系统、马尔可夫链、PageRank 的数学基础：长期行为由<strong>最大特征值</strong>对应的特征方向主导。看一个例子 <span class="m">A = [[2, 1], [1, 2]]</span>（特征值 3 与 1，特征向量 <span class="m">(1, 1)</span> 与 <span class="m">(1, −1)</span>）。拖动 <span class="m">k</span> 反复作用，向量会越来越贴近 <span class="m">(1, 1)</span> 方向——那是 <span class="m">λ = 3</span> 的主特征方向。</p>
<div class="viz" data-viz="diag"></div>
<div class="viz-cap">切换初始向量 <span class="m">v</span>，拖动 <span class="m">k</span> 看 <span class="m">A<sup>k</sup>v</span> 的迭代轨迹；虚线是两条特征方向。</div>
<div class="example">
  <span class="label">例 1</span>
  对 <span class="m">A = [[2, 1], [1, 2]]</span>，写出 <span class="m">A = PDP<sup>−1</sup></span>。
  <br><button class="reveal" type="button" data-target="a52" aria-expanded="false">查看解答</button>
  <div class="answer" id="a52">
    <p><span class="m">λ₁ = 3</span> 对应 <span class="m">v₁ = (1, 1)</span>，<span class="m">λ₂ = 1</span> 对应 <span class="m">v₂ = (1, −1)</span>。</p>
    <p>取 <span class="m">P = [[1, 1], [1, −1]]</span>，则 <span class="m">P<sup>−1</sup> = ½[[1, 1], [1, −1]]</span>，<span class="m">D = diag(3, 1)</span>，容易验证 <span class="m">PDP<sup>−1</sup> = A</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="对角化的前提是有 n 个线性无关的特征向量；可对角化矩阵不一定是实对称的，但有重根时要看特征空间维数是否足够。">
  <p class="q"><span class="mark">小测</span>一个 <span class="m">2 × 2</span> 实矩阵可对角化的充分条件是？</p>
  <div class="opts">
    <button type="button" data-ok="1">有两个线性无关的特征向量</button>
    <button type="button" data-ok="0">有两个相等的特征值</button>
    <button type="button" data-ok="0">行列式等于 1</button>
    <button type="button" data-ok="0">某个特征值为 0</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="diag"]'), { xmin: -3.6, xmax: 3.6, ymin: -3, ymax: 3, equal: true });
    var p = v.plot;
    var A = [[2, 1], [1, 2]];
    var st = { k: 2, v: [1, 0] };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'k', min: 0, max: 6, step: 1, value: st.k, fmt: function(x){ return Math.round(x); }, onInput: function(x){ st.k = Math.round(x); draw(); } });
    addTabs(v.ctrl, [{ label: '(1, 0)', value: [1, 0] }, { label: '(1, −0.5)', value: [1, -0.5] }, { label: '(1, 1)', value: [1, 1] }], 0, function(val){ st.v = val; draw(); });
    function powA(k){
      var M = [[1, 0], [0, 1]];
      for (var i = 0; i < k; i++){
        M = [[A[0][0] * M[0][0] + A[0][1] * M[1][0], A[0][0] * M[0][1] + A[0][1] * M[1][1]],
             [A[1][0] * M[0][0] + A[1][1] * M[1][0], A[1][0] * M[0][1] + A[1][1] * M[1][1]]];
      }
      return M;
    }
    function draw(){
      p.setDraw(function(){
        p.seg(-3.4, -3.4, 3.4, 3.4, { color: __rgba('--curve-2', .45), width: 1.3, dash: [5, 4] });
        p.seg(-3.4, 3.4, 3.4, -3.4, { color: __rgba('--curve-2', .45), width: 1.3, dash: [5, 4] });
        p.text(2.9, 2.9, 'λ=3', { color: __c('--curve-2', '#a04b2c'), dx: 6, dy: -6, size: 12 });
        p.text(2.9, -2.9, 'λ=1', { color: __c('--curve-2', '#a04b2c'), dx: 6, dy: 14, size: 12 });
        // 轨迹
        var cur = [st.v[0], st.v[1]];
        var prevPx = cur[0], prevPy = cur[1];
        var k = st.k;
        for (var i = 0; i < k; i++){
          var nx = A[0][0] * cur[0] + A[0][1] * cur[1];
          var ny = A[1][0] * cur[0] + A[1][1] * cur[1];
          var sc = 10; // 缩小显示，避免出界
          var sx = prevPx / sc, sy = prevPy / sc, ex = nx / sc, ey = ny / sc;
          p.arrow(sx, sy, ex, ey, { color: __rgba('--curve-3', .35 + .1 * i), width: 1.6 });
          prevPx = nx; prevPy = ny; cur = [nx, ny];
        }
        var M = powA(k);
        var rx = M[0][0] * st.v[0] + M[0][1] * st.v[1];
        var ry = M[1][0] * st.v[0] + M[1][1] * st.v[1];
        // 真实向量按比例缩放显示
        var norm = Math.hypot(rx, ry) || 1;
        var disp = Math.min(1, 2.6 / norm);
        p.arrow(0, 0, rx * disp, ry * disp, { color: __c('--curve', '#2f6b4f'), width: 2.6 });
        p.text(rx * disp, ry * disp, 'Aᵏv', { color: __c('--curve', '#2f6b4f'), dx: 7, dy: -7, size: 13 });
        v.read.textContent = 'k = ' + k + '   Aᵏv = (' + fmt(rx, 1) + ', ' + fmt(ry, 1) + ')' + (k >= 4 ? '   方向逼近 (1, 1)' : '');
      });
    }
    draw();
  }
});

/* 5-3 正交与 Gram–Schmidt */
algebra5Sections.push({
  id: '5-3', part: PART, title: '正交与 Gram–Schmidt',
  html: `
<p>如果一组向量<strong>两两垂直</strong>且都是<strong>单位向量</strong>，它就是<strong>标准正交组</strong>。在标准正交基下面，坐标、投影、长度都特别简单：只需做点积。</p>
<div class="eq"><span class="tex" data-tex="\\vec v = \\sum_i (\\vec v \\cdot \\vec e_i)\\,\\vec e_i,\\qquad \\|\\vec v\\|^2 = \\sum_i (\\vec v \\cdot \\vec e_i)^2"></span> <span class="tag">标准正交基 = 坐标就是投影</span></div>
<p>把任意一组线性无关的向量变成标准正交组，用 <strong>Gram–Schmidt 正交化</strong>：第一个向量直接单位化；之后每个向量先减去它在已得方向上的<strong>投影</strong>，再单位化。</p>
<div class="eq"><span class="tex" data-tex="\\vec e_1 = \\frac{\\vec u_1}{\\|\\vec u_1\\|},\\qquad \\vec w = \\vec u_2 - (\\vec u_2 \\cdot \\vec e_1)\\,\\vec e_1,\\qquad \\vec e_2 = \\frac{\\vec w}{\\|\\vec w\\|}"></span> <span class="tag">减去投影 = 只留垂直分量</span></div>
<p>下图固定 <span class="m">u₁</span>（下方那条箭头），拖动 <span class="m">u₂</span>：虚线是 <span class="m">u₂</span> 在 <span class="m">e₁</span> 上的投影，红色箭头是垂直余量 <span class="m">w = u₂ − proj</span>，它就是 <span class="m">e₂</span> 的方向。读数会显示 <span class="m">u₂ · e₁</span> 与 <span class="m">w · e₁</span>（后者恒为 0）。</p>
<div class="viz" data-viz="gs"></div>
<div class="viz-cap">尝试把 <span class="m">u₂</span> 拖到与 <span class="m">u₁</span> 共线：余量 <span class="m">w</span> 缩为 0，说明两者线性相关，无法构成正交基。</div>
<div class="example">
  <span class="label">例 1</span>
  对 <span class="m">u₁ = (3, 4)</span>、<span class="m">u₂ = (1, 0)</span> 做 Gram–Schmidt。
  <br><button class="reveal" type="button" data-target="a53" aria-expanded="false">查看解答</button>
  <div class="answer" id="a53">
    <p><span class="m">‖u₁‖ = 5</span>，所以 <span class="m">e₁ = (3/5, 4/5)</span>。</p>
    <p><span class="m">u₂ · e₁ = 3/5</span>，<span class="m">w = u₂ − (3/5)e₁ = (1 − 9/25, −12/25) = (16/25, −12/25)</span>，<span class="m">‖w‖ = 4/5</span>，故 <span class="m">e₂ = (4/5, −3/5)</span>。验证 <span class="m">e₁ · e₂ = 12/25 − 12/25 = 0</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="减去投影 (v·e)e 后，余量 w 与 e 的点积为 v·e − (v·e)(e·e) = 0，所以一定是正交的。">
  <p class="q"><span class="mark">小测</span>Gram–Schmidt 中 <span class="m">w = u₂ − (u₂ · e₁)e₁</span> 与 <span class="m">e₁</span> 的关系是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">w</span> 与 <span class="m">e₁</span> 平行</button>
    <button type="button" data-ok="1"><span class="m">w</span> 与 <span class="m">e₁</span> 正交</button>
    <button type="button" data-ok="0"><span class="m">w = e₁</span></button>
    <button type="button" data-ok="0"><span class="m">w</span> 与 <span class="m">u₁</span> 成 45°</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="gs"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { ux: 2.4, uy: 0.8, vx: 1.2, vy: 2 };
    p.c.style.cursor = 'crosshair';
    p.onDrag({ down: function(){ return true; }, move: function(x, y){ st.vx = clamp(x, -3, 3); st.vy = clamp(y, -2.4, 2.4); draw(); } });
    function draw(){
      p.setDraw(function(){
        var ul = Math.hypot(st.ux, st.uy) || 1;
        var e1x = st.ux / ul, e1y = st.uy / ul;
        var dot = st.vx * e1x + st.vy * e1y;
        var prx = dot * e1x, pry = dot * e1y;
        var wx = st.vx - prx, wy = st.vy - pry;
        var wl = Math.hypot(wx, wy);
        p.arrow(0, 0, st.ux, st.uy, { color: __rgba('--ink', .6), width: 2 });
        p.text(st.ux, st.uy, 'u₁', { dx: 7, dy: -7, size: 13, color: __rgba('--ink', .7) });
        p.arrow(0, 0, st.vx, st.vy, { color: __c('--curve', '#2f6b4f'), width: 2.4 });
        p.text(st.vx, st.vy, 'u₂', { dx: 7, dy: -7, size: 13, color: __c('--curve', '#2f6b4f') });
        p.seg(0, 0, prx, pry, { color: __rgba('--curve-3', .8), width: 1.8, dash: [5, 4] });
        p.seg(prx, pry, st.vx, st.vy, { color: __rgba('--curve-2', .5), width: 1.2, dash: [2, 4] });
        if (wl > 1e-3){
          p.arrow(0, 0, wx, wy, { color: __c('--curve-2', '#a04b2c'), width: 2.4 });
          p.text(wx, wy, 'w', { dx: 7, dy: 10, size: 13, color: __c('--curve-2', '#a04b2c') });
          v.read.textContent = 'e₁ = (' + num(e1x) + ', ' + num(e1y) + ')   u₂·e₁ = ' + num(dot) + '   w·e₁ = ' + num(wx * e1x + wy * e1y) + '   ‖w‖ = ' + num(wl);
        } else {
          v.read.textContent = 'u₂ 与 u₁ 共线：w = 0，Gram–Schmidt 失效（向量组线性相关）';
        }
      });
    }
    draw();
  }
});

/* 5-4 对称矩阵与谱定理 */
algebra5Sections.push({
  id: '5-4', part: PART, title: '对称矩阵与谱定理',
  html: `
<p>实<strong>对称矩阵</strong>（<span class="m">A<sup>T</sup> = A</span>）拥有一切你能想到的好性质，这就是<strong>谱定理</strong>：</p>
<ul>
  <li>特征值全部是<strong>实数</strong>；</li>
  <li>属于不同特征值的特征向量<strong>自动正交</strong>；</li>
  <li>因此存在<strong>正交矩阵</strong> <span class="m">Q</span> 使 <span class="m">A = QΛQ<sup>T</sup></span>，即一定能被正交对角化。</li>
</ul>
<div class="eq"><span class="tex" data-tex="A = A^T \\;\\Longrightarrow\\; A = Q\\Lambda Q^T,\\qquad Q^TQ = I,\\quad \\Lambda = \\operatorname{diag}(\\lambda_1,\\dots,\\lambda_n)"></span> <span class="tag">谱定理</span></div>
<p>几何上，对称矩阵的作用就是<strong>沿两条互相垂直的轴分别拉伸</strong>，没有旋转扭曲。单位圆在它作用下变成的椭圆，两条轴正好垂直，半轴长是 <span class="m">|λ₁|, |λ₂|</span>。</p>
<p>下图把矩阵固定为 <span class="m">A = [[a, b], [b, d]]</span>，拖动滑块观察椭圆：无论怎么调，两条特征轴（橙色）始终保持垂直；当特征值一正一负时椭圆变成双曲线方向的「翻面」。</p>
<div class="viz" data-viz="spectral"></div>
<div class="viz-cap">拖动 <span class="m">a, b, d</span> 改变对称矩阵，看两条正交轴与半轴长度 <span class="m">|λ|</span>。</div>
<div class="example">
  <span class="label">例 1</span>
  求 <span class="m">A = [[3, 2], [2, 3]]</span> 的谱分解。
  <br><button class="reveal" type="button" data-target="a54" aria-expanded="false">查看解答</button>
  <div class="answer" id="a54">
    <p>迹为 6，行列式为 5，特征值 <span class="m">λ = 3 ± 2</span>，即 <span class="m">λ₁ = 5</span>，<span class="m">λ₂ = 1</span>。</p>
    <p><span class="m">λ₁ = 5</span> 对应 <span class="m">(1, 1)/√2</span>，<span class="m">λ₂ = 1</span> 对应 <span class="m">(1, −1)/√2</span>，两者正交。所以 <span class="m">A = 5 q₁q₁<sup>T</sup> + 1 q₂q₂<sup>T</sup></span>。</p>
  </div>
</div>
<div class="quiz" data-explain="实对称矩阵的谱定理保证：特征值全为实数，且存在标准正交的特征向量基，因此一定可以正交对角化。">
  <p class="q"><span class="mark">小测</span>关于实对称矩阵，下列哪条<strong>不</strong>成立？</p>
  <div class="opts">
    <button type="button" data-ok="0">特征值都是实数</button>
    <button type="button" data-ok="0">不同特征值的特征向量正交</button>
    <button type="button" data-ok="1">一定要靠复数才能对角化</button>
    <button type="button" data-ok="0">可以被正交矩阵对角化</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="spectral"]'), { xmin: -3.2, xmax: 3.2, ymin: -2.6, ymax: 2.6, equal: true });
    var p = v.plot;
    var st = { a: 1.6, b: 0.7, d: 0.6 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var pts = [];
        for (var i = 0; i <= 72; i++){
          var t = i / 72 * Math.PI * 2;
          var x = Math.cos(t), y = Math.sin(t);
          pts.push([st.a * x + st.b * y, st.b * x + st.d * y]);
        }
        p.poly(pts, { stroke: __rgba('--curve', .8), width: 1.8 });
        p.circle(0, 0, 1, { color: __rgba('--ink', .28), dash: [4, 4], width: 1.2 });
        var tr = st.a + st.d, det = st.a * st.d - st.b * st.b;
        var disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
        var l1 = (tr + disc) / 2, l2 = (tr - disc) / 2;
        var q1, q2;
        if (Math.abs(st.b) > 1e-6){
          q1 = [st.b, l1 - st.a]; q2 = [st.b, l2 - st.a];
        } else {
          q1 = l1 >= l2 ? [1, 0] : [0, 1];
          q2 = l1 >= l2 ? [0, 1] : [1, 0];
        }
        var n1 = Math.hypot(q1[0], q1[1]) || 1, n2 = Math.hypot(q2[0], q2[1]) || 1;
        q1 = [q1[0] / n1, q1[1] / n1]; q2 = [q2[0] / n2, q2[1] / n2];
        [q1, q2].forEach(function(q){
          p.seg(-3 * q[0], -3 * q[1], 3 * q[0], 3 * q[1], { color: __rgba('--curve-2', .5), width: 1.4, dash: [5, 4] });
        });
        p.arrow(0, 0, q1[0] * l1, q1[1] * l1, { color: __c('--curve-2', '#a04b2c'), width: 2 });
        p.arrow(0, 0, q2[0] * l2, q2[1] * l2, { color: __c('--curve-2', '#a04b2c'), width: 2 });
        p.text(q1[0] * l1, q1[1] * l1, 'λ₁q₁', { dx: 7, dy: -7, size: 12, color: __c('--curve-2', '#a04b2c') });
        p.text(q2[0] * l2, q2[1] * l2, 'λ₂q₂', { dx: 7, dy: 12, size: 12, color: __c('--curve-2', '#a04b2c') });
        v.read.textContent = 'λ₁ = ' + num(l1) + ', λ₂ = ' + num(l2) + '   q₁·q₂ = ' + num(q1[0] * q2[0] + q1[1] * q2[1]);
      });
    }
    draw();
  }
});

/* 5-5 二次型与正定性 */
algebra5Sections.push({
  id: '5-5', part: PART, title: '二次型与正定性',
  html: `
<p>形如 <span class="m">q(x, y) = ax² + 2bxy + dy²</span> 的二次齐次式叫<strong>二次型</strong>，它总能写成对称矩阵的形式 <span class="m">q(x) = x<sup>T</sup>Ax</span>，其中 <span class="m">A = [[a, b], [b, d]]</span>。二次型的形状完全由 <span class="m">A</span> 的特征值符号决定：</p>
<div class="eq"><span class="tex" data-tex="q(\\vec x) = \\vec x^T A \\vec x,\\qquad \\text{正定} \\iff \\lambda_1, \\lambda_2 &gt; 0 \\iff a &gt; 0,\\ ad - b^2 &gt; 0"></span> <span class="tag">Sylvester 判据（二阶）</span></div>
<ul>
  <li><strong>正定</strong>：特征值全正，图像是开口朝上的碗，<span class="m">q(x) &gt; 0</span> 对所有 <span class="m">x ≠ 0</span> 成立；</li>
  <li><strong>负定</strong>：全负，开口朝下；</li>
  <li><strong>不定</strong>：一正一负，图像是马鞍面，有方向上升也有方向下降。</li>
</ul>
<p>这个分类在优化里非常关键：多元函数极值的二阶条件，看的就是 Hessian 矩阵是否正定。下图画出 <span class="m">z = q(x, y)</span> 的网格曲面，拖动滑块改变 <span class="m">a, b, d</span>，从碗变成马鞍再变成倒扣的碗。</p>
<div class="viz" data-viz="quad"></div>
<div class="viz-cap">拖动图形旋转视角；三个滑块控制 <span class="m">q = ax² + 2bxy + dy²</span>。</div>
<div class="example">
  <span class="label">例 1</span>
  判断 <span class="m">q(x, y) = 2x² + 2xy + 3y²</span> 是否正定。
  <br><button class="reveal" type="button" data-target="a55" aria-expanded="false">查看解答</button>
  <div class="answer" id="a55">
    <p>矩阵 <span class="m">A = [[2, 1], [1, 3]]</span>。顺序主子式 <span class="m">a = 2 &gt; 0</span>，<span class="m">det A = 6 − 1 = 5 &gt; 0</span>。</p>
    <p>由 Sylvester 判据它正定；也可算出特征值 <span class="m">(5 ± √5)/2</span>，两者都为正。</p>
  </div>
</div>
<div class="quiz" data-explain="A = [[1, 2], [2, 1]] 的行列式 = 1 − 4 = −3 < 0，特征值一正一负，是不定型（马鞍面）。">
  <p class="q"><span class="mark">小测</span>二次型 <span class="m">x² + 4xy + y²</span> 是？</p>
  <div class="opts">
    <button type="button" data-ok="0">正定</button>
    <button type="button" data-ok="0">负定</button>
    <button type="button" data-ok="1">不定</button>
    <button type="button" data-ok="0">半正定</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildScene(root.querySelector('[data-viz="quad"]'), { range: 4.8, pitch: 0.5, yaw: -0.65 });
    var s = v.scene;
    var st = { a: 1.2, b: 0.3, d: 1 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      s.setDraw(function(){
        var N = 12, L = 1.3;
        var f = function(x, y){ return (st.a * x * x + 2 * st.b * x * y + st.d * y * y) * 0.55; };
        for (var i = 0; i <= N; i++){
          var t = -L + 2 * L * i / N;
          var pts1 = [], pts2 = [];
          for (var j = 0; j <= N; j++){
            var u = -L + 2 * L * j / N;
            pts1.push([t, u, clamp(f(t, u), -2.6, 2.6)]);
            pts2.push([u, t, clamp(f(u, t), -2.6, 2.6)]);
          }
          for (var j = 0; j < N; j++){
            s.line3(pts1[j], pts1[j + 1], { color: __rgba('--curve', .45), width: 1 });
            s.line3(pts2[j], pts2[j + 1], { color: __rgba('--curve-2', .45), width: 1 });
          }
        }
        s.axes3(2.2);
        var tr = st.a + st.d, det = st.a * st.d - st.b * st.b;
        var disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
        var l1 = (tr + disc) / 2, l2 = (tr - disc) / 2;
        var type = (l1 > 1e-6 && l2 > 1e-6) ? '正定（碗）' : (l1 < -1e-6 && l2 < -1e-6) ? '负定（倒碗）' : (Math.abs(l1) < 1e-6 || Math.abs(l2) < 1e-6) ? '半正定 / 半负定（退化）' : '不定（马鞍面）';
        v.read.textContent = 'λ = ' + num(l1) + ', ' + num(l2) + '   ' + type;
      });
    }
    draw();
  }
});

/* 5-6 SVD 与奇异值 */
algebra5Sections.push({
  id: '5-6', part: PART, title: 'SVD 与奇异值',
  html: `
<p>不是每个矩阵都能对角化，但<strong>每个实矩阵</strong>都有奇异值分解（SVD）。它把任意线性变换拆成三件事：旋转 → 沿坐标轴拉伸 → 再旋转。</p>
<div class="eq"><span class="tex" data-tex="A = U\\Sigma V^T,\\qquad \\Sigma = \\operatorname{diag}(\\sigma_1, \\sigma_2),\\quad \\sigma_1 \\ge \\sigma_2 \\ge 0"></span> <span class="tag">旋转 · 拉伸 · 旋转</span></div>
<p>奇异值 <span class="m">σ<sub>i</sub></span> 是 <span class="m">A<sup>T</sup>A</span> 特征值的平方根，几何上就是单位圆被 <span class="m">A</span> 映成椭圆后的<strong>半轴长</strong>；右奇异向量 <span class="m">v<sub>i</sub></span> 是输入圆上的轴，左奇异向量 <span class="m">u<sub>i</sub></span> 是输出椭圆上的轴。特别地：</p>
<ul>
  <li><span class="m">σ<sub>1</sub></span> = 最大拉伸倍数（算子范数）；</li>
  <li><span class="m">σ<sub>1</sub>σ<sub>2</sub> = |det A|</span>（两轴相乘 = 面积缩放）；</li>
  <li><span class="m">σ<sub>1</sub>/σ<sub>2</sub></span> = 条件数，衡量矩阵「接近奇异」的程度。</li>
</ul>
<p>下图画出单位圆（虚线）与它在 <span class="m">A</span> 下的像椭圆，橙色箭头是两条奇异轴 <span class="m">σ<sub>i</sub>u<sub>i</sub></span>。拖动滑块改变矩阵，观察奇异值如何变化。</p>
<div class="viz" data-viz="svd"></div>
<div class="viz-cap">拖 <span class="m">a, b, c, d</span> 改变矩阵；让 <span class="m">det A</span> 趋向 0，较小的奇异值也会趋向 0，椭圆被压扁。</div>
<div class="example">
  <span class="label">例 1</span>
  求 <span class="m">A = [[2, 0], [0, 1]]</span> 的奇异值。
  <br><button class="reveal" type="button" data-target="a56" aria-expanded="false">查看解答</button>
  <div class="answer" id="a56">
    <p><span class="m">A<sup>T</sup>A = [[4, 0], [0, 1]]</span>，特征值为 4 与 1，开方得 <span class="m">σ₁ = 2</span>，<span class="m">σ₂ = 1</span>。</p>
    <p>几何上就是单位圆沿 x 方向拉长 2 倍变成椭圆，条件数 <span class="m">σ₁/σ₂ = 2</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="奇异值是 AᵀA 特征值的非负平方根，且 σ₁σ₂ = |det A| = 面积缩放倍数。">
  <p class="q"><span class="mark">小测</span>对任意 <span class="m">2 × 2</span> 矩阵 <span class="m">A</span>，下列哪条<strong>不</strong>一定成立？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">σ₁σ₂ = |det A|</span></button>
    <button type="button" data-ok="0"><span class="m">σᵢ ≥ 0</span></button>
    <button type="button" data-ok="1">奇异值一定是 <span class="m">A</span> 的特征值</button>
    <button type="button" data-ok="0">存在 <span class="m">U, V</span> 为正交矩阵使 <span class="m">A = UΣV<sup>T</sup></span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="svd"]'), { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, equal: true });
    var p = v.plot;
    var st = { a: 1.4, b: 0.8, c: -0.3, d: 1.1 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var pts = [];
        for (var i = 0; i <= 72; i++){
          var t = i / 72 * Math.PI * 2;
          var x = Math.cos(t), y = Math.sin(t);
          pts.push([st.a * x + st.b * y, st.c * x + st.d * y]);
        }
        p.poly(pts, { stroke: __rgba('--curve', .8), width: 1.8 });
        p.circle(0, 0, 1, { color: __rgba('--ink', .3), dash: [4, 4], width: 1.2 });
        // A^T A
        var e00 = st.a * st.a + st.c * st.c, e01 = st.a * st.b + st.c * st.d, e11 = st.b * st.b + st.d * st.d;
        var tr = e00 + e11, det = e00 * e11 - e01 * e01;
        var disc = Math.sqrt(Math.max(0, (e00 - e11) * (e00 - e11) + 4 * e01 * e01));
        var mu1 = (tr + disc) / 2, mu2 = (tr - disc) / 2;
        var s1 = Math.sqrt(Math.max(0, mu1)), s2 = Math.sqrt(Math.max(0, mu2));
        // 右奇异向量 v1（A^T A 最大特征值的特征向量）
        var v1x, v1y;
        if (Math.abs(e01) > 1e-6){ v1x = e01; v1y = mu1 - e00; }
        else { v1x = e00 >= e11 ? 1 : 0; v1y = e00 >= e11 ? 0 : 1; }
        var n1 = Math.hypot(v1x, v1y) || 1; v1x /= n1; v1y /= n1;
        var v2x = -v1y, v2y = v1x;
        var ax1 = st.a * v1x + st.b * v1y, ay1 = st.c * v1x + st.d * v1y;
        var ax2 = st.a * v2x + st.b * v2y, ay2 = st.c * v2x + st.d * v2y;
        var nl1 = Math.hypot(ax1, ay1) || 1, nl2 = Math.hypot(ax2, ay2) || 1;
        p.arrow(0, 0, ax1, ay1, { color: __c('--curve-2', '#a04b2c'), width: 2.2 });
        p.arrow(0, 0, ax2, ay2, { color: __c('--curve-2', '#a04b2c'), width: 2.2 });
        p.text(ax1, ay1, 'σ₁u₁', { dx: 7, dy: -7, size: 12, color: __c('--curve-2', '#a04b2c') });
        p.text(ax2, ay2, 'σ₂u₂', { dx: 7, dy: 12, size: 12, color: __c('--curve-2', '#a04b2c') });
        v.read.textContent = 'σ₁ = ' + num(s1) + ', σ₂ = ' + num(s2) + '   条件数 = ' + (s2 > 1e-6 ? num(s1 / s2) : '∞');
      });
    }
    draw();
  }
});

/* 5-7 线性代数与微积分衔接（梯度、Jacobian、Hessian） */
algebra5Sections.push({
  id: '5-7', part: PART, title: '线性代数与微积分衔接',
  html: `
<p>微积分里的导数，到了多元情形就变成<strong>矩阵</strong>。三种最常见的对象是：</p>
<ul>
  <li><strong>梯度</strong> <span class="m">∇f</span>：标量函数的导数，是向量，指向上升最快的方向；</li>
  <li><strong>Jacobian</strong> <span class="m">J<sub>f</sub></span>：向量值函数的导数，是矩阵，第 <span class="m">i</span> 行是第 <span class="m">i</span> 个分量的梯度；</li>
  <li><strong>Hessian</strong> <span class="m">H<sub>f</sub></span>：二阶导数，是对称矩阵，描述函数在各个方向上的弯曲程度。</li>
</ul>
<div class="eq"><span class="tex" data-tex="f(\\vec x+\\vec h) \\approx f(\\vec x) + \\nabla f(\\vec x)^T\\vec h + \\tfrac12\\, \\vec h^T H_f(\\vec x)\\,\\vec h"></span> <span class="tag">二阶 Taylor 展开</span></div>
<p>对二次函数 <span class="m">f(x, y) = ½(a x² + 2bxy + d y²)</span>，梯度就是 <span class="m">∇f = A x</span>（<span class="m">A</span> 是对称矩阵），Hessian 就是常数矩阵 <span class="m">A</span>。这就把前面所有内容接了起来：<strong>极值点判据</strong>是 <span class="m">∇f = 0</span>，<strong>极小值的二阶条件</strong>是 Hessian 正定，而<strong>梯度下降</strong> <span class="m">x ← x − η∇f</span> 的收敛快慢由 <span class="m">A</span> 的特征值（条件数）决定。</p>
<p>下图是 <span class="m">f</span> 的等高线，拖动点 <span class="m">p</span> 看梯度箭头（始终垂直于等高线、指向上升最快方向）；拖动滑块改变 <span class="m">a, b, d</span>，观察等高线从椭圆变成双曲线。</p>
<div class="viz" data-viz="grad"></div>
<div class="viz-cap">拖动画布上的点；虚线等高线对应 <span class="m">f</span> 的不同数值，绿色箭头是梯度 <span class="m">∇f(p) = Ap</span>。</div>
<div class="example">
  <span class="label">例 1</span>
  设 <span class="m">f(x, y) = ½(2x² + 2xy + 3y²)</span>，求 <span class="m">∇f</span> 与 Hessian，并判断 <span class="m">(0, 0)</span> 的类型。
  <br><button class="reveal" type="button" data-target="a57" aria-expanded="false">查看解答</button>
  <div class="answer" id="a57">
    <p><span class="m">∂f/∂x = 2x + y</span>，<span class="m">∂f/∂y = x + 3y</span>，所以 <span class="m">∇f = (2x + y, x + 3y)</span>，Hessian <span class="m">H = [[2, 1], [1, 3]]</span>。</p>
    <p>在原点 <span class="m">∇f = 0</span>，且 <span class="m">H</span> 的顺序主子式为 2 与 5，均正，所以 <span class="m">H</span> 正定，<span class="m">(0, 0)</span> 是严格极小值点。</p>
  </div>
</div>
<div class="quiz" data-explain="Hessian 正定 ⇔ 特征值全正 ⇔ 二次近似在所有方向向上弯曲，因此该驻点是严格极小值点。">
  <p class="q"><span class="mark">小测</span>若 <span class="m">f</span> 在驻点处的 Hessian 正定，则这个驻点是？</p>
  <div class="opts">
    <button type="button" data-ok="1">严格极小值点</button>
    <button type="button" data-ok="0">严格极大值点</button>
    <button type="button" data-ok="0">鞍点</button>
    <button type="button" data-ok="0">无法判断，需要更高阶导数</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="grad"]'), { xmin: -3, xmax: 3, ymin: -2.5, ymax: 2.5, equal: true });
    var p = v.plot;
    var st = { a: 1.4, b: 0.4, d: 1, px: 1.4, py: 1 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'd', min: -2, max: 2, step: 0.1, value: st.d, onInput: function(x){ st.d = x; draw(); } });
    p.c.style.cursor = 'crosshair';
    p.onDrag({ down: function(){ return true; }, move: function(x, y){ st.px = clamp(x, -2.8, 2.8); st.py = clamp(y, -2.3, 2.3); draw(); } });
    function f(x, y){ return 0.5 * (st.a * x * x + 2 * st.b * x * y + st.d * y * y); }
    function contours(levels){
      var n = 32, x0 = -3, x1 = 3, y0 = -2.5, y1 = 2.5;
      var dx = (x1 - x0) / n, dy = (y1 - y0) / n;
      levels.forEach(function(L){
        for (var i = 0; i < n; i++){
          for (var j = 0; j < n; j++){
            var xa = x0 + i * dx, xb = xa + dx, ya = y0 + j * dy, yb = ya + dy;
            var v00 = f(xa, ya), v10 = f(xb, ya), v11 = f(xb, yb), v01 = f(xa, yb);
            var idx = (v00 > L ? 1 : 0) + (v10 > L ? 2 : 0) + (v11 > L ? 4 : 0) + (v01 > L ? 8 : 0);
            if (idx === 0 || idx === 15) continue;
            var pts = [];
            if ((idx & 1) !== ((idx >> 1) & 1)) pts.push([xa + (L - v00) / (v10 - v00) * dx, ya]);
            if (((idx >> 1) & 1) !== ((idx >> 2) & 1)) pts.push([xb, ya + (L - v10) / (v11 - v10) * dy]);
            if (((idx >> 2) & 1) !== ((idx >> 3) & 1)) pts.push([xa + (L - v01) / (v11 - v01) * dx, yb]);
            if (((idx >> 3) & 1) !== (idx & 1)) pts.push([xa, ya + (L - v00) / (v01 - v00) * dy]);
            if (pts.length >= 2) p.seg(pts[0][0], pts[0][1], pts[1][0], pts[1][1], { color: __rgba('--ink', .26), width: 1 });
          }
        }
      });
    }
    function draw(){
      p.setDraw(function(){
        contours([-3, -1.5, -0.5, 0.5, 1.5, 3]);
        var gx = st.a * st.px + st.b * st.py, gy = st.b * st.px + st.d * st.py;
        p.dot(st.px, st.py, { r: 5, color: __c('--ink', '#17251f') });
        p.arrow(st.px, st.py, st.px + gx * 0.35, st.py + gy * 0.35, { color: __c('--curve', '#2f6b4f'), width: 2.6 });
        p.text(st.px + gx * 0.35, st.py + gy * 0.35, '∇f', { color: __c('--curve', '#2f6b4f'), dx: 6, dy: -7, size: 13 });
        v.read.textContent = 'p = ' + vecStr(st.px, st.py) + '   f = ' + num(f(st.px, st.py)) + '   ∇f = ' + vecStr(gx, gy);
      });
    }
    draw();
  }
});

/* 5-8 特征多项式、重数与不可对角化 */
algebra5Sections.push({
  id: '5-8', part: PART, title: '特征多项式、重数与不可对角化',
  html: `
<p>把特征方程写成多项式，就得到一个只依赖 <span class="m">A</span> 的对象：<strong>特征多项式</strong> <span class="m">p(λ) = det(λI − A)</span>。它是 <span class="m">n</span> 次首一多项式，展开后首项系数、次项系数与常数项直接编码了迹与行列式：</p>
<div class="eq"><span class="tex" data-tex="p(\\lambda) = \\lambda^n - (\\operatorname{tr}A)\\,\\lambda^{n-1} + \\cdots + (-1)^n \\det A"></span> <span class="tag">特征值 = p(λ) 的根（含重数）</span></div>
<p>特征值作为根的<strong>重数</strong>叫<strong>代数重数</strong> <span class="m">m<sub>a</sub>(λ)</span>；而特征子空间 <span class="m">ker(A − λI)</span> 的维数叫<strong>几何重数</strong> <span class="m">m<sub>g</sub>(λ) = n − r(A − λI)</span>，也就是「这个方向上真正独立的特征向量有几个」。两者总有</p>
<div class="eq"><span class="tex" data-tex="1 \\leq m_g(\\lambda) \\leq m_a(\\lambda),\\qquad A \\text{ 可对角化} \\iff \\forall \\lambda:\\ m_g(\\lambda) = m_a(\\lambda)"></span> <span class="tag">数特征向量，不要数根</span></div>
<p>看最经典的反例 <span class="m">A = [[1, 1], [0, 1]]</span>：<span class="m">p(λ) = (λ − 1)²</span>，<span class="m">λ = 1</span> 的代数重数是 2；但 <span class="m">A − I = [[0, 1], [0, 0]]</span> 的秩为 1，故几何重数只有 1——只有一个独立特征向量 <span class="m">e<sub>1</sub></span>。特征向量不够，就无法对角化。它的幂次 <span class="m">A<sup>k</sup> = [[1, k], [0, 1]]</span> 只做<strong>线性</strong>增长，方阵不能像对角阵那样「指数式」地演化。</p>
<p>不能对角化的矩阵能被化到多简单的形状？答案是<strong>Jordan 标准形</strong>：在某个基下 <span class="m">A = J</span>，<span class="m">J</span> 分块对角，每块对角元是某个 <span class="m">λ</span>、上对角线上是 1（<strong>Jordan 块</strong>），其余为 0。上面那个例子就是 <span class="m">J<sub>2</sub>(1)</span> 本身。任何复矩阵都相似于它的 Jordan 标准形（除块的排列顺序外唯一）；本书不展开其证明，但记住「代数重数 = 块的总尺寸，几何重数 = 块的个数」。</p>
<div class="eq"><span class="tex" data-tex="(A \\text{ 可对角化}) \\iff (\\text{最小多项式无重根}) \\iff (\\text{所有 Jordan 块都是 } 1\\times 1)"></span> <span class="tag">三种等价说法</span></div>
<p>下图对比 <span class="m">A<sup>k</sup>v</span> 的行为：切换两种矩阵、拖动 <span class="m">k</span>，看迭代点 <span class="m">v, Av, A²v, …</span> 的轨迹。</p>
<div class="viz" data-viz="jordan"></div>
<div class="viz-cap">不可对角化的 <span class="m">[[1, 1], [0, 1]]</span>：点沿水平方向等距滑走（线性增长 <span class="m">(0.5 + k, 1)</span>）；可对角化的 <span class="m">[[1.5, 0], [0, 1]]</span>：点只沿 y 轴老老实实不动。</div>
<div class="example">
  <span class="label">例 1</span>
  判断 <span class="m">A = [[2, 1], [0, 2]]</span> 是否可对角化。
  <br><button class="reveal" type="button" data-target="a58" aria-expanded="false">查看解答</button>
  <div class="answer" id="a58">
    <p>上三角，特征值就是对角元：<span class="m">λ = 2</span>，<span class="m">p(λ) = (λ − 2)²</span>，代数重数 2。</p>
    <p><span class="m">A − 2I = [[0, 1], [0, 0]]</span>，秩为 1，故 <span class="m">m<sub>g</sub> = 2 − 1 = 1 &lt; 2</span>。</p>
    <p>特征向量只有 <span class="m">span{(1, 0)}</span> 一个方向，<strong>不可对角化</strong>；Jordan 形为 <span class="m">[[2, 1], [0, 2]]</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="A − λI 的秩为 2，于是几何重数 = n − r = 3 − 2 = 1；而代数重数是特征方程的根重数，可以是 1 或 2，只须满足 m_g ≤ m_a。">
  <p class="q"><span class="mark">小测</span>某 <span class="m">3 × 3</span> 矩阵满足 <span class="m">r(A − 2I) = 2</span>，则 <span class="m">λ = 2</span> 的几何重数是？</p>
  <div class="opts">
    <button type="button" data-ok="0">2</button>
    <button type="button" data-ok="1">1</button>
    <button type="button" data-ok="0">3</button>
    <button type="button" data-ok="0">无法确定</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="jordan"]'), { xmin: -1, xmax: 10, ymin: -0.5, ymax: 3 });
    var p = v.plot;
    var st = { mode: 'jordan', k: 3 };
    var row = sliderRow(v.ctrl);
    addTabs(row, [
      { label: '[[1,1],[0,1]]', value: 'jordan' },
      { label: '[[1.5,0],[0,1]]', value: 'diag' }
    ], 0, function(val){ st.mode = val; draw(); });
    var row2 = sliderRow(v.ctrl);
    addSlider(row2, { label: 'k', min: 0, max: 8, step: 1, value: st.k, fmt: function(x){ return String(Math.round(x)); }, onInput: function(x){ st.k = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var q = [[0.5, 1]];
        for (var i = 0; i < 8; i++){
          var a = q[q.length - 1];
          if (st.mode === 'jordan') q.push([a[0] + 1, a[1]]);
          else q.push([1.5 * a[0], 1]);
        }
        var cur = q[Math.round(st.k)];
        for (var j = 0; j < q.length; j++) p.dot(q[j][0], q[j][1], { color: 'rgba(23,37,31,.35)', r: 2.6 });
        p.arrow(0, 0, cur[0], cur[1], { color: __c('--curve-2', '#a04b2c'), width: 2.2 });
        p.dot(cur[0], cur[1], { color: __c('--curve-2', '#a04b2c'), r: 4.5 });
        v.read.textContent = 'A^k v = (' + num(cur[0]) + ', ' + num(cur[1]) + ')   ' +
          (st.mode === 'jordan' ? '|A^k| 线性增长（不可对角化）' : '沿 y 不变，沿 x 指数增长（可对角化）');
      });
    }
    draw();
  }
});

/* 5-9 复内积空间、Hermitian 与酉矩阵 */
algebra5Sections.push({
  id: '5-9', part: PART, title: '复内积空间、Hermitian 与酉矩阵',
  html: `
<p>把数域从 <span class="m">ℝ</span> 换成 <span class="m">ℂ</span>，向量本身不过是一对复数的列表，但内积必须调整，否则「长度」会变成复数。设 <span class="m">u, v ∈ ℂ<sup>n</sup></span>，定义<strong>复内积</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\langle u, v\\rangle = u^H v = \\sum_{i=1}^{n} \\overline{u_i}\\, v_i,\\qquad \\overline{\\langle u, v\\rangle} = \\langle v, u\\rangle,\\qquad \\|u\\|^2 = \\langle u, u\\rangle \\ge 0"></span> <span class="tag">共轭对称：另一边要把顺序翻过来</span></div>
<p>其中 <span class="m">u<sup>H</sup> = \bar{u}<sup>T</sup></span> 是<strong>共轭转置</strong>（Hermitian 转置）。有了它，<span class="m">‖u‖</span> 永远是实的非负数，勾股定理、Cauchy–Schwarz 不等式原样成立。</p>
<p>把实对称矩阵对应到复数域，就是<strong>Hermitian 矩阵</strong>：<span class="m">A<sup>H</sup> = A</span>（对角元是实数，右上与左下互为共轭）。它继承了对称矩阵的全部好性质：</p>
<ul>
  <li>特征值全为<strong>实数</strong>（即使矩阵元素是复的）；</li>
  <li>属于不同特征值的特征向量（关于复内积）<strong>正交</strong>；</li>
  <li>存在<strong>酉矩阵</strong> <span class="m">U</span> 使 <span class="m">A = UΛU<sup>H</sup></span>——酉对角化，是谱定理的复版本。</li>
</ul>
<p><strong>酉矩阵</strong> <span class="m">U<sup>H</sup>U = UU<sup>H</sup> = I</span> 是「复空间里的旋转/反射」：它的列是标准正交组，乘上去保持复内积与长度（<span class="m">‖Uv‖ = ‖v‖</span>），特征值都在单位圆上（<span class="m">|λ| = 1</span>）。最后记一个统一的概念：<strong>正规矩阵</strong>指 <span class="m">A<sup>H</sup>A = AA<sup>H</sup></span>。它是「能被酉矩阵对角化」的充要条件——Hermitian、反对称、酉矩阵、实对称、实正交，全都是正规矩阵的特例。</p>
<p>下图把实矩阵的<strong>复特征值</strong>画在复平面上：一般实矩阵 <span class="m">[[a, −b], [b, a]]</span> 是「旋转 + 缩放」，特征值 <span class="m">a ± bi</span> 成共轭对落在复平面上；切到 Hermitian 页签，<span class="m">[[a, b+ci], [b−ci, a]]</span> 的特征值永远是实数，正好落在实轴上。</p>
<div class="viz" data-viz="complexspec"></div>
<div class="viz-cap">复平面：横轴 Re、纵轴 Im。拖 <span class="m">a, b</span> 让旋转部分变化；切到 Hermitian，无论 <span class="m">c</span> 取多少，两个特征值都贴在实轴上。</div>
<div class="example">
  <span class="label">例 1</span>
  求 <span class="m">A = [[1, −1], [1, 1]]</span> 的特征值，并说明其几何意义。
  <br><button class="reveal" type="button" data-target="a59" aria-expanded="false">查看解答</button>
  <div class="answer" id="a59">
    <p><span class="m">p(λ) = (λ − 1)² + 1</span>，所以 <span class="m">λ = 1 ± i</span>——一对共轭复根。</p>
    <p>几何上 <span class="m">A</span> 是「缩放 <span class="m">√2</span> 倍 + 旋转 45°」：模 <span class="m">|λ| = √2</span> 给出缩放，辐角 <span class="m">arg λ = ±45°</span> 给出旋转。这就是「实矩阵没有实特征向量，但复数域里有特征向量」的典型例子。</p>
  </div>
</div>
<div class="quiz" data-explain="Hermitian 矩阵的特征值必为实数，且不同特征值的特征向量关于复内积正交；酉矩阵的列才是标准正交组，两者不要混。">
  <p class="q"><span class="mark">小测</span>关于 Hermitian 矩阵，下列说法正确的是？</p>
  <div class="opts">
    <button type="button" data-ok="0">特征值一定是纯虚数</button>
    <button type="button" data-ok="1">特征值一定是实数，且可被酉矩阵对角化</button>
    <button type="button" data-ok="0">特征向量一定两两正交（不管特征值是否相同）</button>
    <button type="button" data-ok="0">只能被实正交矩阵对角化</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="complexspec"]'), { xmin: -3, xmax: 3, ymin: -3, ymax: 3, equal: true });
    var p = v.plot;
    var st = { mode: 'rot', a: 1, b: 1, c: 0.6 };
    var row = sliderRow(v.ctrl);
    addTabs(row, [
      { label: '实矩阵（旋转）', value: 'rot' },
      { label: 'Hermitian', value: 'herm' }
    ], 0, function(val){ st.mode = val; draw(); });
    addSlider(row, { label: 'a', min: -2, max: 2, step: 0.1, value: st.a, onInput: function(x){ st.a = x; draw(); } });
    addSlider(row, { label: 'b', min: -2, max: 2, step: 0.1, value: st.b, onInput: function(x){ st.b = x; draw(); } });
    addSlider(row, { label: 'c', min: -2, max: 2, step: 0.1, value: st.c, onInput: function(x){ st.c = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var eigs;
        if (st.mode === 'rot'){
          eigs = [[st.a, st.b], [st.a, -st.b]];
          v.read.textContent = 'A = [[' + num(st.a) + ', ' + num(-st.b) + '], [' + num(st.b) + ', ' + num(st.a) + ']]   λ = ' + num(st.a) + ' ± ' + num(Math.abs(st.b)) + 'i   实旋转 → 复共轭谱';
        } else {
          // Hermitian [[a, b+ci],[b-ci, a]]：谱 = a ± sqrt(b²+c²)（实）
          var r = Math.sqrt(st.b * st.b + st.c * st.c);
          eigs = [[st.a + r, 0], [st.a - r, 0]];
          v.read.textContent = 'H = [[a, b+ci],[b−ci, a]]   λ = ' + num(eigs[0][0]) + ', ' + num(eigs[1][0]) + '（全在实轴上，c 不影响特征值）';
        }
        // 单位圆辅助
        var circle = [];
        for (var i = 0; i <= 90; i++){ var ang = i / 90 * Math.PI * 2; circle.push([Math.cos(ang), Math.sin(ang)]); }
        p.path(circle, { color: 'rgba(23,37,31,.16)', width: 1, dash: [3, 4] });
        eigs.forEach(function(e, i){
          p.dot(e[0], e[1], { color: i === 0 ? __c('--curve', '#2f6b4f') : __c('--curve-2', '#a04b2c'), r: 5 });
          p.text(e[0], e[1], (st.mode === 'rot' ? 'λ' + (i + 1) : 'λ' + (i + 1)), { size: 12, dx: 6, dy: -6 });
        });
      });
    }
    draw();
  }
});

/* 5-10 最小二乘、QR 与 Schur 分解 */
algebra5Sections.push({
  id: '5-10', part: PART, title: '最小二乘、QR 与 Schur 分解',
  html: `
<p>方程个数多于未知数时（<span class="m">A</span> 是 <span class="m">m × n</span>，<span class="m">m &gt; n</span>），<span class="m">Ax = b</span> 一般无解。这时最好的做法是找<strong>误差平方和最小</strong>的近似解，也就是最小二乘：</p>
<div class="eq"><span class="tex" data-tex="\\hat{x} = \\arg\\min_x \\|Ax - b\\|_2^2 \\quad\\Longleftrightarrow\\quad A^T A\\,\\hat{x} = A^T b,\\qquad A^T(b - A\\hat{x}) = 0"></span> <span class="tag">残差与 A 的列空间正交</span></div>
<p>这就是<strong>正规方程</strong>。几何意义最清楚：<span class="m">A\\hat x</span> 是 <span class="m">b</span> 在 <span class="m">A</span> 列空间上的正交投影——垂直距离就是残差 <span class="m">b − A\\hat x</span>，它必须与 <span class="m">A</span> 的每一列正交，这正是 <span class="m">A<sup>T</sup>(b − A\\hat x) = 0</span>。下图拖动五个数据点，看这些「竖直残差段」在最小二乘意义下如何分布。</p>
<div class="viz" data-viz="lsq"></div>
<div class="viz-cap">拖动任意一个点，直线会自动重算；青色竖段是残差，读数给出斜率、截距与残差平方和 <span class="m">Σr²</span>。</div>
<p>实践里解正规方程并不聪明：<span class="m">A<sup>T</sup>A</span> 的条件数是 <span class="m">A</span> 的平方（<span class="m">κ(A<sup>T</sup>A) = κ(A)²</span>），容易丢掉一半精度。更稳的办法是先做 <strong>QR 分解</strong>：用 Gram–Schmidt 把 <span class="m">A</span> 的列标准正交化，</p>
<div class="eq"><span class="tex" data-tex="A = QR,\\qquad Q^T Q = I,\\quad R \\text{ 上三角};\\qquad \\|Ax - b\\| = \\|Rx - Q^T b\\| + \\text{const}"></span> <span class="tag">最小二乘化为一个上三角回代</span></div>
<p>因为 <span class="m">Q</span> 保持长度（正交），残差的平方里 <span class="m">Q^T b</span> 以外的部分改不掉，于是最小二乘解只需解 <span class="m">R\\hat x = Q<sup>T</sup>b</span>，而且 <span class="m">R</span> 的条件数就是 <span class="m">A</span> 的条件数，没有平方损失。这就是为什么数值库都优先用 QR 而不是正规方程。</p>
<p>最后一个统一视角是 <strong>Schur 分解</strong>：任何复方阵都能写成</p>
<div class="eq"><span class="tex" data-tex="A = Q\\,T\\,Q^H,\\qquad Q \\text{ 酉},\\ T \\text{ 上三角}"></span> <span class="tag">上三角的对角线就是全部特征值</span></div>
<p>实矩阵用实正交 <span class="m">Q</span> 时可得到准上三角（允许 <span class="m">2 × 2</span> 的旋转块，对应复共轭特征值）。Schur 分解不要求可对角化，也不要求矩阵对称，所以它是「把矩阵变三角」的最普适形式，也是数值求特征值的 QR 算法（不断 QR 迭代，对角化 <span class="m">T</span>）的理论基础。正规矩阵是恰好能取 <span class="m">T</span> 为对角阵的情形——于是一切都接上了。</p>
<div class="quiz" data-explain="残差 r = b − Ax̂ 与 col(A) 中的任何向量正交，也就是与 A 的每一列内积为 0，写成矩阵就是 Aᵀr = 0，展开即正规方程。">
  <p class="q"><span class="mark">小测</span>最小二乘解 <span class="m">x̂</span> 的残差 <span class="m">r = b − Ax̂</span> 满足什么条件？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">r = 0</span></button>
    <button type="button" data-ok="0"><span class="m">r</span> 与 <span class="m">b</span> 正交</button>
    <button type="button" data-ok="1"><span class="m">r</span> 与 <span class="m">A</span> 的每一列正交</button>
    <button type="button" data-ok="0"><span class="m">r</span> 与 <span class="m">A</span> 的每一行正交</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="lsq"]'), { xmin: -0.5, xmax: 5.5, ymin: -0.5, ymax: 5.5 });
    var p = v.plot;
    var st = { pts: [[0.5, 1.0], [1.5, 2.1], [2.5, 2.4], [3.5, 3.6], [4.5, 4.2]], drag: -1 };
    p.c.style.cursor = 'grab';
    p.onDrag({
      down: function(x, y){
        var best = -1, bd = 1e9;
        st.pts.forEach(function(q, i){
          var d = Math.hypot(q[0] - x, q[1] - y);
          if (d < bd){ bd = d; best = i; }
        });
        st.drag = bd < 0.8 ? best : -1;
        return bd < 0.8;
      },
      move: function(x, y){
        if (st.drag < 0) return;
        st.pts[st.drag] = [clamp(x, -0.4, 5.4), clamp(y, -0.4, 5.4)];
        draw();
      },
      up: function(){ st.drag = -1; }
    });
    function draw(){
      p.setDraw(function(){
        var n = st.pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0;
        st.pts.forEach(function(q){ sx += q[0]; sy += q[1]; sxx += q[0] * q[0]; sxy += q[0] * q[1]; });
        var slope = (n * sxy - sx * sy) / Math.max(1e-9, n * sxx - sx * sx);
        var icept = (sy - slope * sx) / n;
        var sse = 0;
        st.pts.forEach(function(q){
          var yh = slope * q[0] + icept;
          var r = q[1] - yh;
          sse += r * r;
          p.seg(q[0], q[1], q[0], yh, { color: __c('--curve-2', '#a04b2c'), width: 1.6, dash: [4, 3] });
          p.dot(q[0], q[1], { color: __c('--ink', '#17251f'), r: 4 });
        });
        p.curve(function(x){ return slope * x + icept; }, { color: __c('--curve', '#2f6b4f'), width: 2.2, a: p.xmin, b: p.xmax });
        v.read.textContent = 'ŷ = ' + num(slope) + ' x + ' + num(icept) + '   Σr² = ' + num(sse);
      });
    }
    draw();
  }
});

/* 5-11 矩阵范数、条件数与数值稳定性 */
algebra5Sections.push({
  id: '5-11', part: PART, title: '矩阵范数、条件数与数值稳定性',
  html: `
<p>向量有多长，用<strong>范数</strong>度量：常用三种 <span class="m">‖x‖<sub>1</sub> = Σ|x<sub>i</sub>|</span>、<span class="m">‖x‖<sub>2</sub> = √(Σx<sub>i</sub>²)</span>、<span class="m">‖x‖<sub>∞</sub> = max|x<sub>i</sub>|</span>。矩阵的「大小」则由它把单位向量放大多少倍来定义——<strong>算子范数</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\|A\\| = \\max_{\\|x\\|=1} \\|Ax\\|,\\qquad \\|A\\|_2 = \\sigma_{\\max}(A),\\qquad \\|A\\|_F = \\sqrt{\\textstyle\\sum_{i,j} a_{ij}^2}"></span> <span class="tag">2-范数 = 最大奇异值</span></div>
<p>衡量「解方程组对误差有多敏感」，要用<strong>条件数</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\kappa(A) = \\|A\\|\\,\\|A^{-1}\\| = \\frac{\\sigma_{\\max}}{\\sigma_{\\min}},\\qquad \\frac{\\|\\Delta x\\|}{\\|x\\|} \\leq \\kappa(A)\\,\\frac{\\|\\Delta b\\|}{\\|b\\|}"></span> <span class="tag">输入误差被放大 κ(A) 倍</span></div>
<p>这条不等式说的是：<span class="m">b</span> 里相对误差 <span class="m">ε</span>，解 <span class="m">x</span> 里的相对误差最坏可以到 <span class="m">κ(A)·ε</span>。正交矩阵的 <span class="m">κ = 1</span>（最完美）；对称正定矩阵的 <span class="m">κ = λ<sub>max</sub>/λ<sub>min</sub></span>；接近奇异的矩阵 <span class="m">σ<sub>min</sub> → 0</span>，<span class="m">κ → ∞</span>，这时浮点舍入的小扰动会被放大成完全错误的解。这也解释了为什么解正规方程要小心：<span class="m">κ(A<sup>T</sup>A) = κ(A)²</span>，<span class="m">κ = 10³</span> 的矩阵平方后 <span class="m">10⁶</span>，双精度（约 <span class="m">10<sup>−16</sup></span>）也只剩 10 位有效数字。</p>
<p>下图是接近平行的两条直线：<span class="m">x + y = 1</span> 与 <span class="m">x + (1+ε)y = 2</span>。拖动 <span class="m">ε</span> 使两线几乎平行，再拖动 <span class="m">δ</span> 给第二个右端项加一点扰动（<span class="m">2 → 2 + δ</span>），看交点 <span class="m">x</span> 怎样剧烈地跑掉。</p>
<div class="viz" data-viz="cond"></div>
<div class="viz-cap">ε 越小，两条线越平行，条件数 <span class="m">κ</span> 越大；同样的 <span class="m">δ</span> 造成的 <span class="m">Δx</span> 就越大。这就是「病态」的几何图像。</div>
<div class="example">
  <span class="label">例 1</span>
  求 <span class="m">A = [[1, 0], [0, 100]]</span> 的条件数（2-范数）。
  <br><button class="reveal" type="button" data-target="a511" aria-expanded="false">查看解答</button>
  <div class="answer" id="a511">
    <p><span class="m">A</span> 是对角阵，奇异值就是 <span class="m">|A|</span> 的对角元：<span class="m">σ<sub>max</sub> = 100</span>，<span class="m">σ<sub>min</sub> = 1</span>。</p>
    <p><span class="m">κ(A) = 100/1 = 100</span>。若 <span class="m">κ(A<sup>T</sup>A) = κ(A)² = 10<sup>4</sup></span>——正规方程把精度风险放大了 100 倍。</p>
  </div>
</div>
<div class="quiz" data-explain="κ(A) = σ_max/σ_min。正交矩阵所有奇异值都是 1，所以 κ = 1，是条件数的最优值；κ 大表示接近奇异，误差会被放大。">
  <p class="q"><span class="mark">小测</span>下列关于条件数 <span class="m">κ(A)</span> 的说法正确的是？</p>
  <div class="opts">
    <button type="button" data-ok="0"><span class="m">κ(A)</span> 总是小于 1</button>
    <button type="button" data-ok="1">正交矩阵的 <span class="m">κ = 1</span>，是最小的可能值</button>
    <button type="button" data-ok="0"><span class="m">κ(A)</span> 越大越稳定</button>
    <button type="button" data-ok="0"><span class="m">κ(A<sup>T</sup>A) = κ(A)</span></button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="cond"]'), { xmin: -4, xmax: 6, ymin: -4, ymax: 6 });
    var p = v.plot;
    var st = { eps: 0.15, delta: 0.0 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'ε', min: 0.02, max: 1, step: 0.02, value: st.eps, onInput: function(x){ st.eps = x; draw(); } });
    addSlider(row, { label: 'δ', min: -0.5, max: 0.5, step: 0.05, value: st.delta, onInput: function(x){ st.delta = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var a = 1, b = 1, c = 1, d = 1 + st.eps;
        var det = a * d - b * c;
        // L1: x + y = 1  → y = 1 - x ; L2: x + (1+eps)y = 2+delta → y = (2+delta-x)/(1+eps)
        p.curve(function(x){ return 1 - x; }, { color: __c('--ink', '#17251f'), width: 2, a: -4, b: 6 });
        p.curve(function(x){ return (2 + st.delta - x) / d; }, { color: __c('--curve', '#2f6b4f'), width: 2, a: -4, b: 6 });
        p.curve(function(x){ return (2 - x) / d; }, { color: 'rgba(47,107,79,.35)', width: 1.4, dash: [4, 4], a: -4, b: 6 });
        var x0 = (1 * d - b * (2 + st.delta)) / det;
        var y0 = (a * (2 + st.delta) - c * 1) / det;
        var xp = (1 * d - b * 2) / det;
        var yp = (a * 2 - c * 1) / det;
        p.dot(xp, yp, { color: __c('--ink-soft', '#4c5f56'), r: 3.5 });
        p.arrow(xp, yp, x0, y0, { color: __c('--curve-2', '#a04b2c'), width: 1.2 });
        p.dot(x0, y0, { color: __c('--curve-2', '#a04b2c'), r: 4.5 });
        // 2-范数条件数：A 固定为 [[1,1],[1,1+eps]] 对称 → κ = λmax/λmin
        var tr = a + d, dd = det;
        var disc = Math.sqrt(Math.max(0, tr * tr / 4 - dd));
        var l1 = tr / 2 + disc, l2 = Math.max(1e-6, tr / 2 - disc);
        v.read.textContent = '交点 (' + num(x0) + ', ' + num(y0) + ')   Δx = ' + num(x0 - xp) +
          '   κ(A) ≈ ' + num(l1 / l2, 1) + '   虚线 = δ=0 时的位置';
      });
    }
    draw();
  }
});

/* 5-12 应用：马尔可夫链、PageRank 与 SVD 压缩 */
algebra5Sections.push({
  id: '5-12', part: PART, title: '应用：马尔可夫链、PageRank 与 SVD',
  html: `
<p>前面所有工具在这里汇成三个真实应用，它们本质上是同一件事：<strong>用特征向量描述「反复作用之后的稳定状态」</strong>。</p>
<p><strong>1. 马尔可夫链。</strong>一个<strong>马尔可夫（随机）矩阵</strong> <span class="m">P</span> 的每一列非负、且列和为 1（<span class="m">p<sub>ij</sub></span> 表示从状态 <span class="m">j</span> 转移到 <span class="m">i</span> 的概率）。于是 <span class="m">1<sup>T</sup>P = 1<sup>T</sup></span>，而列和为 1 保证 <span class="m">λ = 1</span> 一定是特征值：它对应一个非负的<strong>平稳分布</strong> <span class="m">π</span>，满足 <span class="m">Pπ = π</span>。反复乘 <span class="m">P</span>（幂迭代）几乎总会收敛到 <span class="m">π</span>——这就是「长时间之后系统处在各状态的比例」。</p>
<div class="eq"><span class="tex" data-tex="P\\pi = \\pi,\\qquad \\pi_i \\ge 0,\\quad \\sum_i \\pi_i = 1,\\qquad \\lim_{k\\to\\infty} P^k x_0 = \\pi"></span> <span class="tag">平稳分布 = 特征值 1 的特征向量</span></div>
<p><strong>2. PageRank。</strong>把网页看成有向图，<span class="m">S</span> 是「按链接均匀跳转」的随机矩阵。直接求 <span class="m">S</span> 的平稳分布会遇到死胡同与周期问题，于是加入随机跳转（阻尼系数 <span class="m">α</span>，通常 0.85）：</p>
<div class="eq"><span class="tex" data-tex="G = \\alpha S + \\frac{1-\\alpha}{n}\\,\\mathbf{1}\\mathbf{1}^T,\\qquad \\pi = G\\pi"></span> <span class="tag">Google 矩阵：特征值 1 的右特征向量就是排名</span></div>
<p>这个矩阵每一列都是正数，Perron–Frobenius 定理保证主特征值 1 唯一、相应的 <span class="m">π</span> 全正，幂迭代必定收敛。下图是四个页面的小图：拖 <span class="m">α</span> 看排名如何从「只信链接」变成「趋近均匀」。</p>
<div class="viz" data-viz="pagerank"></div>
<div class="viz-cap">四个节点：A → B, C；B → C；C → A；D → C。柱子高度是幂迭代收敛后的 PageRank 值（总和为 1）。<span class="m">α = 1</span> 时看链接结构，<span class="m">α → 0</span> 时趋于均匀分布 1/4。</div>
<p><strong>3. SVD 图像压缩。</strong>一张灰度图就是一个矩阵 <span class="m">A</span>。SVD 把它拆成按重要性降序排列的「秩 1 图」之和：</p>
<div class="eq"><span class="tex" data-tex="A = \\sum_{i=1}^{r} \\sigma_i\\, u_i v_i^T,\\qquad A_k = \\sum_{i=1}^{k} \\sigma_i\\, u_i v_i^T,\\qquad \\|A - A_k\\|_2 = \\sigma_{k+1}"></span> <span class="tag">只存前 k 项：秩 k 的最佳逼近</span></div>
<p>奇异值衰减很快时，取前 <span class="m">k</span>（比如 <span class="m">k = 10</span>）项就能保住大部分视觉信息，存储量从 <span class="m">m × n</span> 降到 <span class="m">k(m + n)</span>。Eckart–Young 定理保证：在所有秩不超过 <span class="m">k</span> 的矩阵中，<span class="m">A<sub>k</sub></span> 的 2-范数误差最小，正好等于下一个奇异值 <span class="m">σ<sub>k+1</sub></span>——「丢弃一个小奇异值，只损失那么一点」。</p>
<div class="example">
  <span class="label">例 1</span>
  一个随机矩阵 <span class="m">P = [[0.9, 0.5], [0.1, 0.5]]</span>，求平稳分布。
  <br><button class="reveal" type="button" data-target="a512" aria-expanded="false">查看解答</button>
  <div class="answer" id="a512">
    <p>解 <span class="m">Pπ = π</span>：<span class="m">0.9π₁ + 0.5π₂ = π₁</span>，即 <span class="m">0.1π₁ = 0.5π₂</span>，所以 <span class="m">π₁ = 5π₂</span>。</p>
    <p>归一化 <span class="m">π₁ + π₂ = 1</span> 得 <span class="m">π = (5/6, 1/6)</span>。</p>
    <p>验证：<span class="m">Pπ = (0.9·5/6 + 0.5·1/6, 0.1·5/6 + 0.5·1/6) = (5/6, 1/6)</span>。列和都是 1，所以特征值 1 存在。</p>
  </div>
</div>
<div class="quiz" data-explain="随机矩阵（列和为 1）的主特征值是 1，对应的非负归一化特征向量就是平稳分布 π；反复乘 P 即幂迭代，收敛到 π。">
  <p class="q"><span class="mark">小测</span>随机矩阵 <span class="m">P</span> 的平稳分布 <span class="m">π</span> 对应哪个特征值的特征向量？</p>
  <div class="opts">
    <button type="button" data-ok="0">最小特征值</button>
    <button type="button" data-ok="1"><span class="m">λ = 1</span></button>
    <button type="button" data-ok="0"><span class="m">λ = 0</span></button>
    <button type="button" data-ok="0">最大奇异值对应的左奇异向量</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="pagerank"]'), { xmin: -0.4, xmax: 4.2, ymin: -0.16, ymax: 0.62 });
    var p = v.plot;
    var st = { alpha: 0.85 };
    // S：列随机的链接矩阵（A→B,C; B→C; C→A; D→C）
    var S = [
      [0, 0, 1, 0],
      [1 / 2, 0, 0, 0],
      [1 / 2, 1, 0, 1],
      [0, 0, 0, 0]
    ];
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'α', min: 0, max: 1, step: 0.05, value: st.alpha, onInput: function(x){ st.alpha = x; draw(); } });
    function pr(alpha){
      var n = 4;
      var G = [];
      for (var i = 0; i < n; i++){
        G.push([]);
        for (var j = 0; j < n; j++) G[i].push(alpha * S[i][j] + (1 - alpha) / n);
      }
      var x = [0.25, 0.25, 0.25, 0.25];
      for (var it = 0; it < 120; it++){
        var y = [0, 0, 0, 0];
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) y[r] += G[r][c] * x[c];
        x = y;
      }
      return x;
    }
    function draw(){
      p.setDraw(function(){
        var x = pr(st.alpha);
        var names = ['A', 'B', 'C', 'D'];
        var cols = [__c('--ink', '#17251f'), __c('--curve', '#2f6b4f'), __c('--curve-2', '#a04b2c'), '#5b6f9e'];
        for (var i = 0; i < 4; i++){
          // 柱子从 x=i 到 i+0.6
          p.rect(i + 0.05, 0, i + 0.62, x[i], { fill: __rgba('--curve', 0.25), stroke: cols[i], width: 1.6 });
          p.text(i + 0.33, x[i] + 0.03, num(x[i]) + '', { size: 11, align: 'center', baseline: 'bottom' });
          p.text(i + 0.33, -0.04, names[i], { size: 12, align: 'center', baseline: 'top' });
        }
        p.text(4.0, 0.56, 'Σ = 1', { size: 11, align: 'right', baseline: 'middle' });
        v.read.textContent = 'α = ' + num(st.alpha) +
          '   π = (' + x.map(function(t){ return num(t); }).join(', ') + ')';
      });
    }
    draw();
  }
});
