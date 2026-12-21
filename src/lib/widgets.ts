// @ts-nocheck
import { Plot, num } from './plot';
import { Scene3 } from './scene3';

/* ---------- widget helpers ---------- */
export function buildViz(host, opts){
  host.classList.add('viz');
  host.innerHTML = '<div class="viz-frame"><canvas></canvas><div class="viz-read"></div></div><div class="viz-ctrl"></div>';
  var canvas = host.querySelector('canvas');
  var plot = new Plot(canvas, opts);
  return { host: host, canvas: canvas, plot: plot, read: host.querySelector('.viz-read'), ctrl: host.querySelector('.viz-ctrl') };
}
export function buildScene(host, opts){
  host.classList.add('viz');
  host.innerHTML = '<div class="viz-frame"><canvas></canvas><div class="viz-read"></div></div><div class="viz-ctrl"></div>';
  var canvas = host.querySelector('canvas');
  var scene = new Scene3(canvas, opts);
  return { host: host, canvas: canvas, scene: scene, read: host.querySelector('.viz-read'), ctrl: host.querySelector('.viz-ctrl') };
}
export function sliderRow(ctrl){
  var row = document.createElement('div');
  row.className = 'sl-row';
  ctrl.appendChild(row);
  return row;
}
export function addSlider(parent, o){
  var wrap = document.createElement('label');
  wrap.className = 'sl';
  wrap.innerHTML = '<span class="sl-name"></span><span class="sl-val"></span><input type="range">';
  wrap.querySelector('.sl-name').textContent = o.label;
  var val = wrap.querySelector('.sl-val');
  var input = wrap.querySelector('input');
  input.min = o.min; input.max = o.max; input.step = o.step; input.value = o.value;
  input.setAttribute('aria-label', o.label);
  function upd(){
    var v = parseFloat(input.value);
    val.textContent = o.fmt ? o.fmt(v) : num(v);
    o.onInput(v);
  }
  input.addEventListener('input', upd);
  parent.appendChild(wrap);
  o.onInput(parseFloat(input.value));
  return { input: input, set: function(v){ input.value = v; upd(); } };
}
export function addTabs(parent, items, active, onPick){
  var bar = document.createElement('div');
  bar.className = 'tabs';
  var btns = [];
  items.forEach(function(it, i){
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.label;
    b.setAttribute('aria-pressed', i === active ? 'true' : 'false');
    b.addEventListener('click', function(){
      btns.forEach(function(x){ x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      onPick(it.value, i);
    });
    bar.appendChild(b);
    btns.push(b);
  });
  parent.appendChild(bar);
  return btns;
}
export function addToggle(parent, label, initial, onChange){
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn';
  var on = initial;
  function paint(){ b.textContent = label + '：' + (on ? '开' : '关'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  b.addEventListener('click', function(){ on = !on; paint(); onChange(on); });
  paint();
  parent.appendChild(b);
  return b;
}
export function addCaption(parent, text){
  var d = document.createElement('div');
  d.className = 'viz-cap';
  d.textContent = text;
  parent.appendChild(d);
}
