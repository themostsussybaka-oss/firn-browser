'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const architecture = $('select.arch');
let selectedManually = false;

function selectOS(os) {
  const mac = os === 'mac';
  for (const b of all('[data-os]')) b.setAttribute('aria-pressed', b.dataset.os === os);
  architecture.hidden = mac;
  $('span.arch').hidden = !mac;
  const file = mac ? 'mac' : architecture.value;
  $('.get').href = $('[data-file=' + file + ']').href;
  const label = mac ? 'Apple Silicon, macOS 14 or later'
    : file === 'arm64' ? 'Windows 11 ARM64 preview' : 'Windows 11 x64';
  $('.get').setAttribute('aria-label', 'Download Fern for ' + label);
}
const platform = navigator.userAgentData?.platform || navigator.platform || '';
if (/Windows|Win32/i.test(platform) && /ARM64|aarch64/i.test(navigator.userAgent)) {
  architecture.value = 'arm64';
}
selectOS(/mac/i.test(platform) && !navigator.maxTouchPoints ? 'mac' : 'windows');
architecture.addEventListener('change', () => {
  selectedManually = true;
  selectOS('windows');
});
for (const b of all('[data-os]')) b.addEventListener('click', () => {
  selectedManually = true;
  selectOS(b.dataset.os);
});
// Only read the architecture hint locally. Browsers may decline to supply it.
if (platform === 'Windows' && navigator.userAgentData?.getHighEntropyValues) {
  navigator.userAgentData.getHighEntropyValues(['architecture']).then(info => {
    if (!selectedManually && /^arm(64)?$/i.test(info.architecture)) {
      architecture.value = 'arm64';
      selectOS('windows');
    }
  }).catch(() => {});
}

function menu(open) {
  $('nav').classList.toggle('open', open);
  $('.menu').setAttribute('aria-expanded', open);
}
$('.menu').onclick = () => menu(!$('nav').classList.contains('open'));
document.addEventListener('click', e => { if (!e.target.closest('.menu')) menu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('nav').classList.contains('open')) { menu(false); $('.menu').focus(); }
});

const demo = $('.browser');
const trial = $('#try');
const tabButtons = all('[data-tab]');
let stage = 'start', dragging;
const addresses = {start:'fern.local',map:'trails.local',guide:'fieldnotes.local',both:'Split view'};
function pointHint() {
  const target = $('.tabs .cue');
  if (!target) return;
  const hint = $('.hint');
  hint.style.left = (target.offsetLeft + target.offsetWidth + 5) + 'px';
  hint.style.top = (target.offsetTop + target.offsetHeight/2 - 10) + 'px';
}
new ResizeObserver(pointHint).observe($('.tabs'));
function showTab(next,reverse=false) {
  stage = demo.dataset.stage = next;
  demo.classList.toggle('reverse', reverse);
  $('.address').textContent = addresses[next];
  const cue = next === 'start' ? 'guide' : next === 'map' ? 'guide' : next === 'guide' ? 'map' : '';
  for (const btn of tabButtons) {
    const name = btn.dataset.tab;
    btn.setAttribute('aria-pressed', name === next || (next === 'both' && name !== 'start'));
    btn.classList.toggle('cue', name === cue);
  }
  pointHint();
  $('.hint span').textContent = next === 'start' ? 'Try this tab' : 'Drag this tab onto the page';
  $('.split').textContent = next === 'both' ? '◫　Close split' : '◫　Split view';
  $('.demo-foot span').textContent = next === 'both' ? 'Two tabs, side by side.' :
    next === 'start' ? 'Choose a tab to try Fern.' : 'Drag the other tab onto the page or select Split view.';
}
for (const btn of tabButtons) {
  btn.onclick = () => showTab(btn.dataset.tab);
  btn.addEventListener('dragstart', e => {
    dragging = btn.dataset.tab;
    e.dataTransfer.setData('text/plain', dragging);
    e.dataTransfer.effectAllowed = 'move';
  });
  btn.addEventListener('dragend', () => {dragging = null; demo.classList.remove('dragging');});
}
const pages = $('.pages');
pages.addEventListener('dragover', e => {
  if (!dragging) return;
  e.preventDefault();
  demo.classList.add('dragging');
  const rect = pages.getBoundingClientRect();
  $('.zone').classList.toggle('left', e.clientX < rect.left + rect.width/2);
});
pages.addEventListener('dragleave', e => {
  if (!pages.contains(e.relatedTarget)) demo.classList.remove('dragging');
});
pages.addEventListener('drop', e => {
  e.preventDefault();
  if (!dragging) return;
  const left = $('.zone').classList.contains('left');
  showTab('both', (dragging === 'map') === left);
  demo.classList.remove('dragging');
});
$('.split').onclick = () => showTab(stage === 'both' ? 'guide' : 'both');
$('.demo-foot button').onclick = () => showTab('start');
showTab(stage);
for (const swatch of all('.swatches button')) {
  swatch.onclick = () => {
    for (const b of all('.swatches button')) b.setAttribute('aria-pressed', b === swatch);
    document.documentElement.style.setProperty('--tint', swatch.style.getPropertyValue('--tint'));
  };
}

const nav = $('header');
const sections = all('.navlinks a[href^="#"]').map(a => [a, $(a.hash)]);
const viewport = $('.stage');
const runway = $('#home');
const controls = all('.pause,.scroll');
const clamp = n => Math.max(0, Math.min(1, n));
let layout, lastProgress;

// Measure the page once at rest, then invert its position and size to make
// that exact tab fill the viewport. Scrolling removes the inversion.
function measure() {
  demo.style.transform = 'none';
  const windowBox = demo.getBoundingClientRect();
  const pageBox = pages.getBoundingClientRect();
  const stageBox = viewport.getBoundingClientRect();
  layout = {
    travel: trial.offsetTop,
    x: windowBox.left - stageBox.left, y: windowBox.top - stageBox.top,
    insetX: pageBox.left - windowBox.left, insetY: pageBox.top - windowBox.top,
    sx: stageBox.width / pageBox.width, sy: stageBox.height / pageBox.height,
    mobile: matchMedia('(max-width:640px)').matches
  };
  demo.style.removeProperty('transform');
  lastProgress = null;
  onScroll();
}
function zoom(progress) {
  if (progress === lastProgress) return;
  lastProgress = progress;
  const {sx,sy,x,y,insetX,insetY,mobile} = layout;
  const remaining = 1 - progress;
  const scaleX = 1 + (sx-1)*remaining;
  const scaleY = 1 + (sy-1)*remaining;
  const dx = -(x + insetX*sx)*remaining;
  const dy = -(y + insetY*sy)*remaining;
  // Keep the painting proportional while the two axes of the demo scale independently.
  const aspect = pages.offsetWidth * scaleX / (pages.offsetHeight * scaleY);
  const photo = 2880 / 1993;
  viewport.style.setProperty('--painting', Math.max(1,photo/aspect)*100 + '% ' + Math.max(1,aspect/photo)*100 + '%');
  const inner = 1 - progress * (1 - (mobile ? .78 : 1/Math.max(sx,sy)));
  viewport.style.setProperty('--zoom', progress === 1 ? 'none' :
    'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + scaleX + ',' + scaleY + ')');
  viewport.style.setProperty('--fit-x', inner/scaleX);
  viewport.style.setProperty('--fit-y', inner/scaleY);
  viewport.style.setProperty('--round', 12*progress + 'px');
  viewport.style.setProperty('--controls', clamp(1-progress*5));
  viewport.style.setProperty('--reveal', clamp((progress-.72)/.28));
  controls.forEach(c => { c.inert = progress >= .2; });
  $('aside').inert = progress < .65;
  $('.demo-foot').inert = progress < .8;
  if (progress < .65 && stage !== 'start') showTab('start');
}
function onScroll() {
  const box = runway.getBoundingClientRect();
  const scroll = clamp(-box.top / layout.travel);
  const progress = reduced.matches ? Number(scroll >= .5) : scroll*scroll*(3-2*scroll);
  const night = progress > .12 && box.bottom > 74;
  nav.classList.toggle('night', night);
  nav.classList.toggle('solid', progress > .12);
  for (const [a, section] of sections) {
    const {top,bottom} = section.getBoundingClientRect();
    a.classList.toggle('active', section === trial ? night && progress > .65 :
      top < innerHeight*.45 && bottom > innerHeight*.45);
  }
  zoom(progress);
}
measure();
const observer = new ResizeObserver(measure);
[viewport, demo, pages, $('.demo-foot')].forEach(el => observer.observe(el));
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',measure);
document.fonts.ready.then(measure);

// Use a bounded, low-resolution transparent canvas only while the painting is in view.
const hero = $('.hero'), canvas = $('.scene canvas'), ctx = canvas.getContext('2d');
const pause = $('.pause');
let width, height, paused = reduced.matches, visible = true, frame, last = 0, tick = 0;
let trail = [], rings = [];
function resize() {
  width = hero.clientWidth;
  height = hero.clientHeight;
  const ratio = Math.min(devicePixelRatio * Math.max(layout.sx, layout.sy), 2.5, 1800 / width);
  canvas.width = Math.round(width*ratio); canvas.height = Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  trail = []; rings = [];
}
resize();
new ResizeObserver(resize).observe(hero);
function point(e) {
  if (paused || e.target.closest('a,button,.picker')) return;
  const rect = hero.getBoundingClientRect();
  const x = (e.clientX-rect.left)*width/rect.width;
  const y = (e.clientY-rect.top)*height/rect.height;
  if (y < height*.48) return;
  const prev = trail.at(-1);
  if (prev && tick - prev.t < .09 && Math.hypot(x-prev.x,y-prev.y) < 9) return;
  trail.push({x,y,t:tick,turn:Math.random()*3, side:Math.random()-.5});
  if (trail.length > 100) trail.shift();
  if ((x > width*.55 && y > height*.66 || e.type === 'pointerdown') && (!rings.length || tick-rings.at(-1).t > .18)) {
    rings.push({x,y,t:tick});
  }
}
hero.addEventListener('pointermove',point,{passive:true});
hero.addEventListener('pointerdown',point,{passive:true});
const motes = Array.from({length:30},() => [Math.random(),Math.random(),Math.random()*6.28]);
function paint(now) {
  frame = requestAnimationFrame(paint);
  if (now-last < 32) return;
  tick += Math.min(.056,(now-last)/1000); last=now;
  ctx.clearRect(0,0,width,height);
  for(const [u,v,p] of motes) {
    ctx.globalAlpha=.32+.28*Math.sin(tick*1.6+p);
    ctx.fillStyle='#fffeca';ctx.beginPath();
    ctx.arc(u*width+26*Math.cos(tick*.52+p),height*(.47+v*.5)+19*Math.sin(tick*.83+p),.8+v*1.7,0,7);ctx.fill();
  }
  rings = rings.filter(r => tick-r.t<1.4);
  for(const r of rings){
    const age = tick-r.t;
    ctx.globalAlpha = .84*(1-age/1.4);ctx.strokeStyle='#fff9c8';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(r.x,r.y,5+age*46,2+age*13,0,0,7);ctx.stroke();
  }
  trail = trail.filter(a => tick-a.t<2.2);
  for(const item of trail){
    const age=tick-item.t;
    ctx.save();ctx.globalAlpha=Math.min(1,(2.2-age)*.76);
    ctx.translate(item.x+age*15*item.side,item.y+age*age*9);
    ctx.rotate(item.turn+age*2*item.side);ctx.scale(1-age*.35,1-age*.35);
    ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(0,-8,8,0);ctx.quadraticCurveTo(0,7,-8,0);
    ctx.fillStyle=item.side>0?'#ffdb8d':'#d6b374';ctx.fill();ctx.restore();
  }
  ctx.globalAlpha=1;
}
function animate(){
  cancelAnimationFrame(frame);
  document.body.classList.toggle('paused',paused);
  pause.title = paused ? 'Play animations' : 'Pause animations';
  pause.setAttribute('aria-label',pause.title);
  if(visible && !paused && !document.hidden){last=performance.now();frame=requestAnimationFrame(paint);}
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;animate()}).observe(hero);
pause.onclick=()=>{paused=!paused;animate()};
document.addEventListener('visibilitychange',animate);
reduced.addEventListener('change',()=>{paused=reduced.matches;measure();animate();});
animate();
