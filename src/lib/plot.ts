// @ts-nocheck
/* 2D math-coordinate plot + shared formatting helpers, ported from the
   original single-file vectors course engine. */

export function __cv(n){try{return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}catch(e){return '';}}
export function __c(n,f){return __cv(n)||f;}
export function __rgba(n,a){var c=__cv(n);if(!c)return 'rgba(0,0,0,'+a+')';if(c.charAt(0)==='#'){var h=c.slice(1);if(h.length===3){h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];}return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+a+')';}return c;}

export function fmt(v, d){
  var p = Math.pow(10, d === undefined ? 2 : d);
  var r = Math.round(v * p) / p;
  if (Object.is(r, -0)) r = 0;
  return String(r);
}
export function num(v){ return fmt(v, 2); }
export function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
export function vecStr(x, y, d){ return '(' + fmt(x, d === undefined ? 2 : d) + ', ' + fmt(y, d === undefined ? 2 : d) + ')'; }

/* ---------- Plot (2D, math coords) ---------- */
export function Plot(canvas, o){
  this.c = canvas;
  this.ctx = canvas.getContext('2d');
  this.xmin = -5; this.xmax = 5; this.ymin = -4; this.ymax = 4;
  this.pad = 22;
  this.equal = false;
  if (o) for (var k in o) this[k] = o[k];
  if (this.equal) this._base = { xmin: this.xmin, xmax: this.xmax, ymin: this.ymin, ymax: this.ymax };
  this.drawFn = null;
  this.W = 0; this.H = 0;
  var self = this;
  if (window.ResizeObserver){
    this._ro = new ResizeObserver(function(){ self.resize(); });
    this._ro.observe(canvas.parentElement || canvas);
  } else {
    window.addEventListener('resize', function(){ self.resize(); });
  }
  this.resize();
}
Plot.prototype.resize = function(){
  var r = this.c.getBoundingClientRect();
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!r.width || !r.height) return;
  this.c.width = Math.round(r.width * dpr);
  this.c.height = Math.round(r.height * dpr);
  this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  this.W = r.width; this.H = r.height;
  if (this.equal && this._base){
    var b = this._base;
    var cx = (b.xmin + b.xmax) / 2, cy = (b.ymin + b.ymax) / 2;
    var w = b.xmax - b.xmin, h = b.ymax - b.ymin;
    var aw = this.W - 2 * this.pad, ah = this.H - 2 * this.pad;
    var sc = Math.min(aw / w, ah / h);
    var nw = aw / sc, nh = ah / sc;
    this.xmin = cx - nw / 2; this.xmax = cx + nw / 2;
    this.ymin = cy - nh / 2; this.ymax = cy + nh / 2;
  }
  this.render();
};
Plot.prototype.X = function(x){ return this.pad + (x - this.xmin) / (this.xmax - this.xmin) * (this.W - 2 * this.pad); };
Plot.prototype.Y = function(y){ return this.H - this.pad - (y - this.ymin) / (this.ymax - this.ymin) * (this.H - 2 * this.pad); };
Plot.prototype.xInv = function(px){ return this.xmin + (px - this.pad) / (this.W - 2 * this.pad) * (this.xmax - this.xmin); };
Plot.prototype.yInv = function(py){ return this.ymin + (this.H - 2 * this.pad - py) / (this.H - 2 * this.pad) * (this.ymax - this.ymin); };
Plot.prototype.setDraw = function(fn){ this.drawFn = fn; this.render(); };
Plot.prototype.render = function(){
  var ctx = this.ctx;
  if (!this.W || !this.H) return;
  ctx.clearRect(0, 0, this.W, this.H);
  this.grid();
  this.axes();
  if (this.drawFn) this.drawFn(this);
};

Plot.prototype.grid = function(){
  var ctx = this.ctx, p = this.pad;
  var xs = this.xmax - this.xmin;
  var step = xs > 18 ? 2 : 1;
  ctx.lineWidth = 1;
  ctx.strokeStyle = __rgba('--ink',.07);
  ctx.beginPath();
  var g;
  for (g = Math.ceil(this.xmin / step) * step; g <= this.xmax; g += step){
    var px = Math.round(this.X(g)) + .5;
    ctx.moveTo(px, p); ctx.lineTo(px, this.H - p);
  }
  for (g = Math.ceil(this.ymin / step) * step; g <= this.ymax; g += step){
    var py = Math.round(this.Y(g)) + .5;
    ctx.moveTo(p, py); ctx.lineTo(this.W - p, py);
  }
  ctx.stroke();
};
Plot.prototype.axes = function(){
  var ctx = this.ctx, p = this.pad;
  var x0 = this.X(0), y0 = this.Y(0);
  var step = (this.xmax - this.xmin) > 18 ? 2 : 1;
  ctx.strokeStyle = __rgba('--ink',.38);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(p, y0); ctx.lineTo(this.W - p, y0);
  ctx.moveTo(x0, p); ctx.lineTo(x0, this.H - p);
  ctx.stroke();
  ctx.fillStyle = __rgba('--ink',.56);
  ctx.font = '11px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  var t;
  for (t = Math.ceil(this.xmin / step) * step; t <= this.xmax; t += step){
    if (Math.abs(t) < 1e-9) continue;
    var px = this.X(t);
    if (px < p || px > this.W - p) continue;
    ctx.beginPath(); ctx.moveTo(px, y0 - 3); ctx.lineTo(px, y0 + 3); ctx.stroke();
    if (y0 < this.H - 16) ctx.fillText(fmt(t, 1), px, y0 + 6);
  }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (t = Math.ceil(this.ymin / step) * step; t <= this.ymax; t += step){
    if (Math.abs(t) < 1e-9) continue;
    var py = this.Y(t);
    if (py < p || py > this.H - p) continue;
    ctx.beginPath(); ctx.moveTo(x0 - 3, py); ctx.lineTo(x0 + 3, py); ctx.stroke();
    if (x0 > 22) ctx.fillText(fmt(t, 1), x0 - 6, py);
  }
  ctx.fillStyle = __rgba('--ink',.55);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText('x', this.W - p - 6, Math.min(Math.max(y0 + 6, p), this.H - p - 14));
  ctx.fillText('y', Math.max(x0 + 6, p + 2), p - 4);
};

Plot.prototype.clip = function(){
  var ctx = this.ctx, p = this.pad;
  ctx.save();
  ctx.beginPath();
  ctx.rect(p, p, this.W - 2 * p, this.H - 2 * p);
  ctx.clip();
};
Plot.prototype.unclip = function(){ this.ctx.restore(); };

Plot.prototype.curve = function(fn, opt){
  opt = opt || {};
  var ctx = this.ctx, p = this.pad;
  var a = opt.a !== undefined ? opt.a : this.xmin;
  var b = opt.b !== undefined ? opt.b : this.xmax;
  ctx.save();
  this.clip();
  ctx.strokeStyle = opt.color || __c('--curve','#2f6b4f');
  ctx.lineWidth = opt.width || 2;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (opt.dash) ctx.setLineDash(opt.dash);
  ctx.beginPath();
  var started = false;
  for (var px = this.X(a); px <= this.X(b) + .01; px += 1){
    var x = this.xInv(px);
    var y = fn(x);
    if (y === null || y === undefined || !isFinite(y)){ started = false; continue; }
    var py = this.Y(y);
    if (!started){ ctx.moveTo(px, py); started = true; }
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
};
Plot.prototype.path = function(pts, opt){
  opt = opt || {};
  var ctx = this.ctx;
  ctx.save();
  this.clip();
  ctx.strokeStyle = opt.color || __c('--curve','#2f6b4f');
  ctx.lineWidth = opt.width || 2;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (opt.dash) ctx.setLineDash(opt.dash);
  ctx.beginPath();
  pts.forEach(function(q, i){
    var px = this.X(q[0]), py = this.Y(q[1]);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }, this);
  ctx.stroke();
  ctx.restore();
};
Plot.prototype.seg = function(x1, y1, x2, y2, opt){
  opt = opt || {};
  var ctx = this.ctx;
  ctx.save();
  this.clip();
  ctx.strokeStyle = opt.color || __rgba('--ink',.35);
  ctx.lineWidth = opt.width || 1;
  if (opt.dash) ctx.setLineDash(opt.dash);
  ctx.beginPath();
  ctx.moveTo(this.X(x1), this.Y(y1));
  ctx.lineTo(this.X(x2), this.Y(y2));
  ctx.stroke();
  ctx.restore();
};
Plot.prototype.arrow = function(x1, y1, x2, y2, opt){
  opt = opt || {};
  var ctx = this.ctx;
  var X1 = this.X(x1), Y1 = this.Y(y1), X2 = this.X(x2), Y2 = this.Y(y2);
  var col = opt.color || __c('--ink','#17251f');
  var dx = X2 - X1, dy = Y2 - Y1, len = Math.hypot(dx, dy);
  if (len < 1.5) return;
  var ux = dx / len, uy = dy / len;
  var head = Math.min(opt.head || 11, Math.max(5, len * 0.38));
  ctx.save();
  this.clip();
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = opt.width || 2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(X1, Y1); ctx.lineTo(X2 - ux * head * .8, Y2 - uy * head * .8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(X2, Y2);
  ctx.lineTo(X2 - ux * head - uy * head * .42, Y2 - uy * head + ux * head * .42);
  ctx.lineTo(X2 - ux * head + uy * head * .42, Y2 - uy * head - ux * head * .42);
  ctx.closePath(); ctx.fill();
  ctx.restore();
};
Plot.prototype.dot = function(x, y, opt){
  opt = opt || {};
  var ctx = this.ctx;
  ctx.save();
  this.clip();
  ctx.beginPath();
  ctx.arc(this.X(x), this.Y(y), opt.r || 4, 0, Math.PI * 2);
  if (opt.open){
    ctx.fillStyle = __c('--paper','#eef2ec'); ctx.fill();
    ctx.strokeStyle = opt.color || __c('--ink','#17251f'); ctx.lineWidth = 1.8; ctx.stroke();
  } else {
    ctx.fillStyle = opt.color || __c('--ink','#17251f'); ctx.fill();
  }
  ctx.restore();
};
Plot.prototype.circle = function(cx, cy, r, opt){
  opt = opt || {};
  var ctx = this.ctx;
  var rx = Math.abs(this.X(cx + r) - this.X(cx));
  var ry = Math.abs(this.Y(cy + r) - this.Y(cy));
  ctx.save();
  this.clip();
  ctx.beginPath();
  ctx.ellipse(this.X(cx), this.Y(cy), rx, ry, 0, 0, Math.PI * 2);
  if (opt.dash) ctx.setLineDash(opt.dash);
  if (opt.fill){ ctx.fillStyle = opt.fill; ctx.fill(); }
  if (opt.color !== 'none'){ ctx.strokeStyle = opt.color || __rgba('--ink',.4); ctx.lineWidth = opt.width || 1.2; ctx.stroke(); }
  ctx.restore();
};
Plot.prototype.poly = function(pts, opt){
  opt = opt || {};
  var ctx = this.ctx;
  ctx.save();
  this.clip();
  ctx.beginPath();
  pts.forEach(function(q, i){
    var px = this.X(q[0]), py = this.Y(q[1]);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }, this);
  ctx.closePath();
  if (opt.fill){ ctx.fillStyle = opt.fill; ctx.fill(); }
  if (opt.stroke){
    ctx.strokeStyle = opt.stroke; ctx.lineWidth = opt.width || 1;
    if (opt.dash) ctx.setLineDash(opt.dash);
    ctx.stroke();
  }
  ctx.restore();
};
Plot.prototype.vline = function(x, opt){
  opt = opt || {};
  this.seg(x, this.ymin, x, this.ymax, { color: opt.color || __rgba('--ink',.4), dash: opt.dash || [4, 4], width: opt.width || 1 });
};
Plot.prototype.hline = function(y, opt){
  opt = opt || {};
  this.seg(this.xmin, y, this.xmax, y, { color: opt.color || __rgba('--ink',.4), dash: opt.dash || [4, 4], width: opt.width || 1 });
};
Plot.prototype.bandX = function(a, b, opt){
  opt = opt || {};
  var ctx = this.ctx;
  ctx.save();
  this.clip();
  ctx.globalAlpha = opt.alpha || .16;
  ctx.fillStyle = opt.color || __c('--accent','#f1d84a');
  ctx.fillRect(this.X(a), this.pad, Math.max(0, this.X(b) - this.X(a)), this.H - 2 * this.pad);
  ctx.restore();
};
Plot.prototype.rect = function(x1, y1, x2, y2, opt){
  opt = opt || {};
  var ctx = this.ctx;
  ctx.save();
  this.clip();
  var px = this.X(Math.min(x1, x2)), py = this.Y(Math.max(y1, y2));
  var w = Math.abs(this.X(x2) - this.X(x1)), h = Math.abs(this.Y(y1) - this.Y(y2));
  if (opt.fill){ ctx.fillStyle = opt.fill; ctx.fillRect(px, py, w, h); }
  if (opt.stroke){
    ctx.strokeStyle = opt.stroke; ctx.lineWidth = opt.width || 1;
    if (opt.dash) ctx.setLineDash(opt.dash);
    ctx.strokeRect(px + .5, py + .5, w, h);
  }
  ctx.restore();
};
Plot.prototype.text = function(x, y, str, opt){
  opt = opt || {};
  var ctx = this.ctx;
  ctx.save();
  this.clip();
  ctx.fillStyle = opt.color || __c('--ink','#17251f');
  ctx.font = (opt.italic === false ? '' : 'italic ') + (opt.size || 13) + 'px Georgia, "Times New Roman", serif';
  ctx.textAlign = opt.align || 'left';
  ctx.textBaseline = opt.baseline || 'bottom';
  ctx.fillText(str, this.X(x) + (opt.dx || 0), this.Y(y) + (opt.dy || 0));
  ctx.restore();
};
Plot.prototype.angleArc = function(ax, ay, bx, by, opt){
  opt = opt || {};
  var ctx = this.ctx, ox = this.X(0), oy = this.Y(0);
  var a1 = Math.atan2(-(this.Y(ay) - oy), this.X(ax) - ox);
  var a2 = Math.atan2(-(this.Y(by) - oy), this.X(bx) - ox);
  var diff = a2 - a1;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  var r = opt.r || 32;
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = opt.color || 'rgba(23,37,31,.5)';
  ctx.lineWidth = 1.3;
  ctx.arc(ox, oy, r, -a1, -a2, diff > 0);
  ctx.stroke();
  if (opt.label){
    var am = a1 + diff / 2;
    ctx.fillStyle = opt.color || 'rgba(23,37,31,.7)';
    ctx.font = '12px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(opt.label, ox + Math.cos(am) * (r + 15), oy - Math.sin(am) * (r + 15));
  }
  ctx.restore();
};
Plot.prototype.onDrag = function(o){
  var self = this, c = this.c, active = false;
  function pos(e){
    var r = c.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  c.addEventListener('pointerdown', function(e){
    var q = pos(e), x = self.xInv(q[0]), y = self.yInv(q[1]);
    if (!o.down || o.down(x, y, q[0], q[1])){
      active = true;
      try { c.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
      if (o.move) o.move(x, y);
    }
  });
  c.addEventListener('pointermove', function(e){
    if (!active) return;
    var q = pos(e);
    if (o.move) o.move(self.xInv(q[0]), self.yInv(q[1]));
  });
  function up(){ active = false; if (o.up) o.up(); }
  c.addEventListener('pointerup', up);
  c.addEventListener('pointercancel', up);
};
