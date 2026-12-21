# 线性代数 · 从箭头到空间，从矩阵到谱

交互式「线性代数」学习页面 —— 从一支有向线段出发，走到矩阵与方程组、向量空间与线性映射，最后到特征值、正交、二次型与 SVD。

React 19 + TypeScript + Vite 单文件构建（`vite-plugin-singlefile`）：路径路由、KaTeX 公式渲染、纯手写 Canvas 交互、可切换深色主题。

## 内容

53 节，6 部分：

| 部分 | 节数 | 内容 |
|---|---|---|
| 零 · 预备知识 | 2 | 数域、映射与求和符号 · 排列、逆序数与数学归纳法 |
| 向量与几何直觉 | 13 | 向量是什么 · 加法与数乘 · 坐标表示 · 模长与单位向量 · 点积与夹角 · 投影 · 正交分解 · 平面向量与共线 · 直线的向量方程 · 平面的方程 · 叉积 · 混合积与体积 · 距离与面积 |
| 向量与线性代数衔接 | 12 | 线性组合与张成 · 线性相关与线性无关 · 基底与维数 · 矩阵 × 向量 · 线性变换 · 特征值直观 · 位置/速度/加速度 · 向量值函数求导 · 向量值函数积分 · 切向量与弧长 · 曲率 · 场（梯度/散度/旋度） |
| 矩阵与方程组 | 8 | 矩阵：线性变换的表格 · 矩阵乘法与逆矩阵 · 高斯消元 · 行列式：面积的缩放 · 行列式：体积、性质与计算 · 秩与解的结构 · 转置、迹与对称矩阵 · 初等矩阵与 LU 分解 |
| 向量空间与线性映射 | 6 | 向量空间与子空间 · 基、维数与坐标 · 线性映射与矩阵表示 · 核与像 · 秩-零化度定理 · 基变换、过渡矩阵与相似矩阵 |
| 谱与正交 | 12 | 特征值与特征向量 · 对角化 · 正交与 Gram–Schmidt · 对称矩阵与谱定理 · 二次型与正定性 · SVD 与奇异值 · 线性代数与微积分衔接（梯度、Jacobian、Hessian）· 特征多项式、重数与不可对角化 · 复内积空间、Hermitian 与酉矩阵 · 最小二乘、QR 与 Schur 分解 · 矩阵范数、条件数与数值稳定性 · 应用：马尔可夫链、PageRank 与 SVD |

每节包含：讲解正文与 KaTeX 公式、Canvas 交互图（2D 可拖动 / 3D 可旋转视角，参数可调）、可点开答案的小测。

## 功能

- 路径路由 `/linear-algebra/<chapter>-<section>`（如 `/linear-algebra/3-4`），兼容旧的 `#/` 链接与 `/chapter/1/2` 形式
- 章节 TOC、上一节 / 下一节导航、移动端目录抽屉、浅色 / 深色主题
- 学习进度存 localStorage
- 响应式布局，键盘焦点样式，respect `prefers-reduced-motion`
- 草稿纸视觉：纸色 `#eef2ec` / 墨色 `#17251f` / 高亮黄 `#f1d84a` / 曲线绿 `#2f6b4f`

## 目录

```
src/
  main.tsx              # BrowserRouter basename=/linear-algebra
  App.tsx               # 路由：/、/:sectionId、/chapter/:c/:s 重定向
  index.css             # 草稿纸 tokens + 课程正文样式
  components/Layout.tsx # 侧栏（第一行返回入口）、TOC、进度、主题切换
  pages/Homepage.tsx    # 首页：学习路径 + 课程概览
  pages/SectionPage.tsx # 节正文渲染、KaTeX、quiz/reveal 交互委托、pager
  data/sections.ts      # 第 1–2 部分 25 节（合并自向量课程）+ 汇总入口
  data/algebra0.ts      # 第 0 部分：预备知识
  data/algebra3.ts      # 第 3 部分：矩阵与方程组
  data/algebra4.ts      # 第 4 部分：向量空间与线性映射
  data/algebra5.ts      # 第 5 部分：谱与正交
  lib/plot.ts           # 2D 数学坐标 Plot 类
  lib/scene3.ts         # 3D 正交投影 Scene3 类（拖动旋转）
  lib/widgets.ts        # 滑块 / 切换 / 图注等控件
  lib/progress.ts       # localStorage 学习进度 store
```

## 本地开发 / 构建

```bash
npm ci
npm run dev      # 本地开发
npm run build    # 产出单文件 dist/index.html（内联 favicon / CSS / JS / KaTeX 字体）
```

## 在线

https://beamersdev.github.io/linear-algebra-learning/

## License

MIT © BeamersDev
