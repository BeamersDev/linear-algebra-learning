// @ts-nocheck
/* Part 0 —— 预备知识（新写）：数域、映射、求和符号、排列与逆序数、归纳法 */

import { fmt, num, clamp, vecStr, Plot, __c, __rgba } from '../lib/plot';
import { buildViz, sliderRow, addSlider, addTabs, addCaption } from '../lib/widgets';

export interface SectionDef {
  id: string;
  part: string;
  title: string;
  html: string;
  init?: (root: HTMLElement) => void;
}

const PART = '零 · 预备知识';
export const algebra0Sections: SectionDef[] = [];

/* 0-1 数域、映射与求和符号 */
algebra0Sections.push({
  id: '0-1', part: PART, title: '数域、映射与求和符号',
  html: `
<p>线性代数的一切结论都建立在两样东西上：<strong>可以加减乘的数</strong>，和<strong>把数带进带出的规则</strong>。在正式开课之前，先把这两样说清楚。</p>
<p><strong>数域</strong>：一个数的集合 <span class="m">F</span> 如果对加、减、乘、除（除数不为 0）都封闭，就叫数域。我们只用两个：</p>
<ul>
  <li>实数域 <span class="m">ℝ</span>：平时做图、算距离都在这里；</li>
  <li>复数域 <span class="m">ℂ</span>：解特征方程 <span class="m">λ² + 1 = 0</span> 时非用它不可。</li>
</ul>
<p>本书凡是定理写成 <span class="m">F = ℝ 或 ℂ</span>，意思是对两者都成立——所以你可以放心地把眼下所有「实数」的结论延拓到复数，后面讲复内积空间时会真正用上。</p>
<p><strong>映射</strong>：<span class="m">T : V → W</span> 给每个 <span class="m">v ∈ V</span> 指定唯一的 <span class="m">T(v) ∈ W</span>。若不同的 <span class="m">v</span> 必有不同的像，叫<strong>单射</strong>；若 <span class="m">W</span> 中每个元素都被取到，叫<strong>满射</strong>；两者兼备叫<strong>双射</strong>（可逆）。第四章的「线性映射」只是给映射再加两条：保加法、保数乘。</p>
<p><strong>求和符号</strong> <span class="m">Σ</span> 是矩阵语言里的标点符号。<span class="m">Σ<sub>j=1</sub><sup>n</sup> a<sub>j</sub></span> 就是「把 <span class="m">j</span> 从 1 到 <span class="m">n</span> 的 <span class="m">a<sub>j</sub></span> 全部加起来」。双重求和按「先固定一个指标、再走另一个」的顺序进行：</p>
<div class="eq"><span class="tex" data-tex="\\sum_{i=1}^{m}\\sum_{j=1}^{n} a_{ij} x_j \\;=\\; \\sum_{i=1}^{m}\\Big(\\sum_{j=1}^{n} a_{ij} x_j\\Big),\\qquad (AB)_{ij} = \\sum_{k=1}^{n} a_{ik} b_{kj}"></span> <span class="tag">矩阵乘法的指标写法</span></div>
<p>右边那个式子请记牢：<strong>矩阵乘法的每一个元素，都是一串乘积的和</strong>。下面这个一维数轴上的图，就是把一行 <span class="m">Σ<sub>j</sub> a<sub>ij</sub> x<sub>j</sub></span> 画成首尾相接的箭头：第一段是 <span class="m">a<sub>i1</sub>x<sub>1</sub></span>，第二段从第一段的终点接着画 <span class="m">a<sub>i2</sub>x<sub>2</sub></span>，合起来落到的位置就是那一行的乘积和。</p>
<div class="viz" data-viz="sigma"></div>
<div class="viz-cap">拖动 <span class="m">x₁, x₂</span>，看两行 <span class="m">A = [[2, −1], [1, 3]]</span> 各自的「箭头接力」如何伸缩；读数给出最终的乘积和。</div>
<div class="example">
  <span class="label">例 1</span>
  用 <span class="m">Σ</span> 写出 <span class="m">A = [[2, −1], [1, 3]]</span> 与 <span class="m">x = (1, 2)</span> 的乘积，并验证。
  <br><button class="reveal" type="button" data-target="a01" aria-expanded="false">查看解答</button>
  <div class="answer" id="a01">
    <p>第 <span class="m">i</span> 个分量为 <span class="m">(Ax)<sub>i</sub> = Σ<sub>j=1</sub><sup>2</sup> a<sub>ij</sub>x<sub>j</sub></span>。</p>
    <p><span class="m">i = 1</span>: <span class="m">2·1 + (−1)·2 = 0</span>；<span class="m">i = 2</span>: <span class="m">1·1 + 3·2 = 7</span>。所以 <span class="m">Ax = (0, 7)</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="双重求和的指标各自独立地对 1…m 与 1…n 取值，一共 m·n 项；每一项都是 a_ij 与 x_j 配对相乘。">
  <p class="q"><span class="mark">小测</span><span class="m">Σ<sub>i=1</sub><sup>3</sup> Σ<sub>j=1</sub><sup>4</sup> a<sub>ij</sub></span> 展开后一共有多少项？</p>
  <div class="opts">
    <button type="button" data-ok="0">7 项</button>
    <button type="button" data-ok="1">12 项</button>
    <button type="button" data-ok="0">3 项</button>
    <button type="button" data-ok="0">4 项</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="sigma"]'), { xmin: -10, xmax: 10, ymin: -1.2, ymax: 3.2 });
    var p = v.plot;
    var A = [[2, -1], [1, 3]];
    var st = { x1: 1, x2: 2 };
    var row = sliderRow(v.ctrl);
    addSlider(row, { label: 'x₁', min: -2, max: 2, step: 0.1, value: st.x1, onInput: function(x){ st.x1 = x; draw(); } });
    addSlider(row, { label: 'x₂', min: -2, max: 2, step: 0.1, value: st.x2, onInput: function(x){ st.x2 = x; draw(); } });
    function draw(){
      p.setDraw(function(){
        var ys = [2.2, 0.6];
        var sums = [0, 0];
        for (var i = 0; i < 2; i++){
          var y = ys[i];
          p.hline(y, { color: 'rgba(23,37,31,.18)', width: 1 });
          p.text(-9.6, y + 0.3, '第 ' + (i + 1) + ' 行', { size: 11, color: __c('--ink-soft', '#4c5f56') });
          var a = A[i][0] * st.x1, b = A[i][1] * st.x2;
          p.arrow(0, y, a, y, { color: __c('--curve', '#2f6b4f'), width: 2.2 });
          p.arrow(a, y, a + b, y, { color: __c('--curve-2', '#a04b2c'), width: 2.2 });
          p.dot(0, y, { color: __c('--ink', '#17251f'), r: 3 });
          p.dot(a, y, { color: __c('--ink', '#17251f'), r: 3 });
          sums[i] = a + b;
          p.dot(sums[i], y, { color: __c('--ink', '#17251f'), r: 4.5 });
          p.text(sums[i], y - 0.42, fmt(sums[i], 2), { size: 11 });
        }
        v.read.textContent = 'Ax = ' + vecStr(sums[0], sums[1]);
      });
    }
    draw();
  }
});

/* 0-2 排列、逆序数与数学归纳法 */
algebra0Sections.push({
  id: '0-2', part: PART, title: '排列、逆序数与数学归纳法',
  html: `
<p>行列式的严格定义要用到<strong>排列</strong>。把 <span class="m">1, 2, …, n</span> 这 <span class="m">n</span> 个数重新排一队，叫做一个 <span class="m">n</span> 元排列，一共有 <span class="m">n!</span> 个。</p>
<p>在排列 <span class="m">π = (π(1), π(2), …, π(n))</span> 中，如果一对数 <span class="m">i &lt; j</span> 却满足 <span class="m">π(i) &gt; π(j)</span>，就说它们构成一个<strong>逆序</strong>。逆序的总个数记作 <span class="m">N(π)</span>，称为<strong>逆序数</strong>；<span class="m">N(π)</span> 为偶数时叫偶排列，奇数时叫奇排列，其奇偶性用 <span class="m">sgn(π) = (−1)<sup>N(π)</sup></span> 表示。</p>
<p>两条基本事实（都能用归纳法证明）：</p>
<ul>
  <li>任意两个数对换一次，排列的奇偶性改变（<span class="m">N</span> 的奇偶性翻转）；</li>
  <li>当 <span class="m">n ≥ 2</span> 时，偶排列与奇排列各占一半，都是 <span class="m">n!/2</span> 个。</li>
</ul>
<p>有了它，<span class="m">n × n</span> 矩阵的行列式就有了不依赖任何几何图像的<strong>Leibniz 定义</strong>：</p>
<div class="eq"><span class="tex" data-tex="\\det A = \\sum_{\\pi \\in S_n} \\operatorname{sgn}(\\pi)\\, a_{1\\pi(1)} a_{2\\pi(2)} \\cdots a_{n\\pi(n)}"></span> <span class="tag">n! 项，每行每列各取一个元素</span></div>
<p>每一项都从每一行、每一列恰好取一个元素相乘，符号由逆序数的奇偶决定。下图把排列画成「上下两排点之间的连线」：连线交叉的次数正好等于逆序数。切换 3 元排列，观察交叉数与 <span class="m">sgn</span> 的关系。</p>
<div class="viz" data-viz="perm"></div>
<div class="viz-cap">上排是位置 <span class="m">i</span>，下排是 <span class="m">π(i)</span>；两条连线交叉 ⇔ 对应一对逆序。3 元排列共 6 个：3 偶 3 奇。</div>
<p><strong>数学归纳法</strong>是证明「对一切 <span class="m">n</span> 成立」的标准工具，分两步：<strong>奠基</strong>——验证 <span class="m">n = 1</span>（或最小的 <span class="m">n₀</span>）时命题成立；<strong>递推</strong>——假设 <span class="m">n = k</span> 成立，推出 <span class="m">n = k + 1</span> 也成立。两步合起来就覆盖了全部正整数。后面证明「对换改变奇偶性」「<span class="m">n</span> 维空间里 <span class="m">n + 1</span> 个向量必线性相关」这类命题时，都会用到它。</p>
<div class="example">
  <span class="label">例 1</span>
  求排列 <span class="m">π = (3, 1, 4, 2)</span> 的逆序数与奇偶性。
  <br><button class="reveal" type="button" data-target="a02" aria-expanded="false">查看解答</button>
  <div class="answer" id="a02">
    <p>逐个数对：<span class="m">(3,1)</span>、<span class="m">(3,2)</span>、<span class="m">(4,2)</span> 是逆序，共 <span class="m">N = 3</span> 个。</p>
    <p><span class="m">N</span> 为奇数，所以它是<strong>奇排列</strong>，<span class="m">sgn(π) = −1</span>。</p>
  </div>
</div>
<div class="quiz" data-explain="全排列 (1,2,3) 的逆序数是 0（偶），(1,3,2)(2,1,3)(3,2,1) 的逆序数是 1,1,3（奇），(2,3,1)(3,1,2) 的逆序数是 2,2（偶）——正好 3 偶 3 奇。">
  <p class="q"><span class="mark">小测</span>排列 <span class="m">(2, 3, 1)</span> 的逆序数与奇偶性是？</p>
  <div class="opts">
    <button type="button" data-ok="0">1 个，奇排列</button>
    <button type="button" data-ok="1">2 个，偶排列</button>
    <button type="button" data-ok="0">3 个，奇排列</button>
    <button type="button" data-ok="0">0 个，偶排列</button>
  </div>
  <p class="fb"></p>
</div>
`,
  init: function(root){
    var v = buildViz(root.querySelector('[data-viz="perm"]'), { xmin: -0.6, xmax: 3.6, ymin: -0.6, ymax: 3.6 });
    var p = v.plot;
    var perms = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
    var st = { idx: 0 };
    var row = sliderRow(v.ctrl);
    addTabs(row, perms.map(function(q, i){ return { label: q.join(''), value: i }; }), 0, function(val){ st.idx = +val; draw(); });
    function invCount(q){
      var c = 0;
      for (var i = 0; i < q.length; i++) for (var j = i + 1; j < q.length; j++) if (q[i] > q[j]) c++;
      return c;
    }
    function draw(){
      p.setDraw(function(){
        var q = perms[st.idx];
        var ys = [3.2, 0.4];
        // 上下两排点
        for (var i = 0; i < 3; i++){
          p.text(i + 1, ys[0] + 0.35, String(i + 1), { size: 12, color: __c('--ink', '#17251f') });
          p.text(i + 1, ys[1] - 0.42, String(q[i]), { size: 12, color: __c('--ink-soft', '#4c5f56') });
          p.dot(i + 1, ys[0], { color: __c('--ink', '#17251f'), r: 3.2 });
          p.dot(i + 1, ys[1], { color: __c('--ink-soft', '#4c5f56'), r: 3.2 });
          p.seg(i + 1, ys[0], q[i], ys[1], { color: __c('--curve', '#2f6b4f'), width: 1.8 });
          p.text(i + 1, ys[0] + 0.62, 'i=' + (i + 1), { size: 10, color: __c('--ink-soft', '#4c5f56') });
        }
        var n = invCount(q);
        v.read.textContent = 'π = (' + q.join(', ') + ')   N(π) = ' + n + '   sgn = ' + (n % 2 ? '−1（奇）' : '+1（偶）');
      });
    }
    draw();
  }
});
