// @ts-nocheck
import { __c, __rgba } from './plot';

/* ---------- Scene3 (simple orthographic 3D, drag to orbit) ---------- */
export function Scene3(canvas, o){
  this.c = canvas;
  this.ctx = canvas.getContext('2d');
  this.yaw = -0.62; this.pitch = 0.52; this.range = 4.3;
  this.drawFn = null;
  this.W = 0; this.H = 0;
  if (o) for (var k in o) this[k] = o[k];
  var self = this;
  if (window.ResizeObserver){
    this._ro = new ResizeObserver(function(){ self.resize(); });
    this._ro.observe(canvas.parentElement || canvas);
  } else {
    window.addEventListener('resize', function(){ self.resize(); });
  }
  this._bind();
  this.resize();
}
Scene3.prototype._bind = function(){
  var self = this, c = this.c, last = null;
  c.style.cursor = 'grab';
  c.addEventListener('pointerdown', function(e){
    last = [e.clientX, e.clientY];
    try { c.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  c.addEventListener('pointermove', function(e){
    if (!last) return;
    var dx = e.clientX - last[0], dy = e.clientY - last[1];
    last = [e.clientX, e.clientY];
    self.yaw += dx * 0.011;
    self.pitch = Math.max(-1.3, Math.min(1.3, self.pitch + dy * 0.011));
    self.render();
  });
  function up(){ last = null; }
  c.addEventListener('pointerup', up);
  c.addEventListener('pointercancel', up);
};
Scene3.prototype.resize = function(){
  var r = this.c.getBoundingClientRect();
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!r.width || !r.height) return;
  this.c.width = Math.round(r.width * dpr);
  this.c.height = Math.round(r.height * dpr);
  this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  this.W = r.width; this.H = r.height;
  this.render();
};
Scene3.prototype.setDraw = function(fn){ this.drawFn = fn; this.render(); };
Scene3.prototype.render = function(){
  var ctx = this.ctx;
  if (!this.W || !this.H) return;
  ctx.clearRect(0, 0, this.W, this.H);
  if (this.drawFn) this.drawFn(this);
};
Scene3.prototype.project = function(x, y, z){
  var cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
  var x1 = x * cy - y * sy, y1 = x * sy + y * cy;
  var cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
  var y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;
  var s = Math.min(this.W, this.H) / (2 * this.range);
  return [this.W / 2 + x1 * s, this.H / 2 - z2 * s, y2];
};
Scene3.prototype.line3 = function(a, b, o){
  o = o || {};
  var ctx = this.ctx;
  var A = this.project(a[0], a[1], a[2]), B = this.project(b[0], b[1], b[2]);
  ctx.save();
  ctx.strokeStyle = o.color || __rgba('--ink',.35);
  ctx.lineWidth = o.width || 1.3;
  if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
  ctx.restore();
};
Scene3.prototype.arrow3 = function(a, b, o){
  o = o || {};
  var ctx = this.ctx;
  var A = this.project(a[0], a[1], a[2]), B = this.project(b[0], b[1], b[2]);
  var col = o.color || __c('--ink','#17251f');
  var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
  if (len < 1.2) return;
  var ux = dx / len, uy = dy / len;
  var head = Math.min(o.head || 11, Math.max(5, len * 0.4));
  ctx.save();
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = o.width || 2; ctx.lineCap = 'round';
  if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0] - ux * head * .8, B[1] - uy * head * .8); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(B[0], B[1]);
  ctx.lineTo(B[0] - ux * head - uy * head * .42, B[1] - uy * head + ux * head * .42);
  ctx.lineTo(B[0] - ux * head + uy * head * .42, B[1] - uy * head - ux * head * .42);
  ctx.closePath(); ctx.fill();
  ctx.restore();
};
Scene3.prototype.poly3 = function(pts, o){
  o = o || {};
  var ctx = this.ctx;
  ctx.save();
  ctx.beginPath();
  pts.forEach(function(p, i){
    var P = this.project(p[0], p[1], p[2]);
    if (i === 0) ctx.moveTo(P[0], P[1]); else ctx.lineTo(P[0], P[1]);
  }, this);
  ctx.closePath();
  if (o.fill){ ctx.fillStyle = o.fill; ctx.fill(); }
  if (o.stroke){
    ctx.strokeStyle = o.stroke; ctx.lineWidth = o.width || 1;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.stroke();
  }
  ctx.restore();
};
Scene3.prototype.point3 = function(p, o){
  o = o || {};
  var ctx = this.ctx, P = this.project(p[0], p[1], p[2]);
  ctx.save();
  ctx.beginPath();
  ctx.arc(P[0], P[1], o.r || 4, 0, Math.PI * 2);
  ctx.fillStyle = o.color || __c('--ink','#17251f'); ctx.fill();
  ctx.restore();
};
Scene3.prototype.text3 = function(p, s, o){
  o = o || {};
  var ctx = this.ctx, P = this.project(p[0], p[1], p[2]);
  ctx.save();
  ctx.fillStyle = o.color || __c('--ink','#17251f');
  ctx.font = (o.italic === false ? '' : 'italic ') + (o.size || 13) + 'px Georgia, "Times New Roman", serif';
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.baseline || 'middle';
  ctx.fillText(s, P[0] + (o.dx || 0), P[1] + (o.dy || 0));
  ctx.restore();
};
Scene3.prototype.axes3 = function(L, o){
  L = L || 3;
  o = o || {};
  var col = o.color || 'rgba(23,37,31,.42)';
  this.line3([-L, 0, 0], [0, 0, 0], { color: 'rgba(23,37,31,.25)' });
  this.line3([0, -L, 0], [0, 0, 0], { color: 'rgba(23,37,31,.25)' });
  this.line3([0, 0, -L], [0, 0, 0], { color: 'rgba(23,37,31,.25)' });
  this.arrow3([0, 0, 0], [L, 0, 0], { color: col, width: 1.3, head: 8 });
  this.arrow3([0, 0, 0], [0, L, 0], { color: col, width: 1.3, head: 8 });
  this.arrow3([0, 0, 0], [0, 0, L], { color: col, width: 1.3, head: 8 });
  this.text3([L, 0, 0], 'x', { dx: 9, dy: 3 });
  this.text3([0, L, 0], 'y', { dx: 9, dy: 3 });
  this.text3([0, 0, L], 'z', { dx: 4, dy: -9 });
};
