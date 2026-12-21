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
