// The photo you can push from the PC to the phone. What has left the PC's right edge comes out of the phone's left edge.
(() => {
  const play = document.querySelector('.play'), pc = play.querySelector('.pc'), phone = play.querySelector('.phone');
  const photo = document.getElementById('photo'), ghost = document.getElementById('ghost'), tip = document.getElementById('tip'), push = document.getElementById('push');
  const glass = [...document.querySelectorAll('#glass path')], pill = document.getElementById('pill');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 0, y = 0, vx = 0, tx = 0, ty = 0, hold = null, there = false, raf = 0;
  const box = e => ({l: e.offsetLeft, t: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight, r: e.offsetLeft + e.offsetWidth});
  const home = () => { const b = box(pc), w = photo.offsetWidth, h = photo.offsetHeight; return [b.l + b.w * .42 - w / 2, b.t + b.h * .44 - h / 2]; };
  // Beyond the PC's edge the way goes on inside the phone, without the gap between them.
  const goal = () => { const b = box(phone), w = photo.offsetWidth; return [box(pc).r + (b.w - w) / 2, b.t + b.h * .44 - photo.offsetHeight / 2]; };
  // The glass that swells around the photo at an edge. side 1 is the PC's right edge, -1 the phone's left edge.
  function swell(path, edge, inner, side, top, bot) {
    const d = side * (edge - inner), r = Math.min(22, d / 2), k = Math.min(34, d / 2), at = n => edge - side * n;
    if (d < 2) return path.setAttribute('d', '');
    path.setAttribute('d', `M${edge} ${top - k}Q${edge} ${top} ${at(k)} ${top}L${at(d - r)} ${top}Q${at(d)} ${top} ${at(d)} ${top + r}L${at(d)} ${bot - r}Q${at(d)} ${bot} ${at(d - r)} ${bot}L${at(k)} ${bot}Q${edge} ${bot} ${edge} ${bot + k}`);
  }
  // Both screens show the water of the app. A click sends a wave through one; a photo that crosses sends one through each.
  const seas = [], space = new Image();
  space.onload = () => { for (const e of [pc, phone]) seas.push(Water.screen(e.firstElementChild, space)); };
  space.src = 'img/space.jpg';
  for (const [i, e] of [pc, phone].entries()) {
    let at = null;
    e.addEventListener('pointerdown', v => { at = [v.clientX, v.clientY]; });
    e.addEventListener('pointerup', v => { if (!at || Math.hypot(v.clientX - at[0], v.clientY - at[1]) > 8) return; const b = e.getBoundingClientRect(); seas[i]?.ring(v.clientX - b.left, v.clientY - b.top, 9, 56, 460, .7); });
  }
  let beyond = false;
  function cross(p, f) {
    const now = x + photo.offsetWidth / 2 > p.r;
    if (now === beyond) return;
    beyond = now;
    const m = y + photo.offsetHeight / 2;
    seas[0]?.ring(p.w, m - p.t, 11, 80, 560, .7); seas[1]?.ring(0, m - f.t, 11, 80, 560, .7);
  }
  function draw() {
    const p = box(pc), f = box(phone), w = photo.offsetWidth, over = Math.max(0, x + w - p.r), gap = f.l - p.r;
    photo.style.transform = `translate(${x}px,${y}px)`;
    photo.style.clipPath = over ? `inset(-60px ${Math.min(w, over)}px -60px -60px)` : 'none';
    photo.style.visibility = over >= w ? 'hidden' : 'visible';
    ghost.style.transform = `translate(${x + gap}px,${y}px)`;
    const into = Math.max(0, p.r - x);
    ghost.style.clipPath = into ? `inset(-60px -60px -60px ${Math.min(w, into)}px)` : 'none';
    ghost.style.visibility = over ? 'visible' : 'hidden';
    cross(p, f);
    const h = photo.offsetHeight, m = 9, on = over > 0 && over < w;
    swell(glass[0], p.r, on ? x - m : p.r, 1, y - m, y + h + m);
    swell(glass[1], f.l, on ? x + gap + w + m : f.l, -1, y - m, y + h + m);
    pill.style.opacity = on ? 1 : 0;
    pill.style.transform = `translate(${p.r - pill.offsetWidth - 14}px,${y - pill.offsetHeight - 24}px)`;
    ghost.style.pointerEvents = there ? 'auto' : 'none';
  }
  function step() {
    const k = calm ? 1 : .16;
    x += (tx - x) * k; y += (ty - y) * k;
    draw();
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(step) : 0;
  }
  const go = (to, landed) => {
    [tx, ty] = to; there = landed;
    tip.textContent = landed ? 'It landed on the phone.' : 'Drag the cat to the phone.';
    push.textContent = landed ? 'Bring it back' : 'Push it for me';
    if (!raf) raf = requestAnimationFrame(step);
  };
  for (const e of [photo, ghost]) {
    e.addEventListener('pointerdown', v => { cancelAnimationFrame(raf); raf = 0; hold = {id: v.pointerId, x: v.clientX - x, y: v.clientY - y, last: v.clientX}; vx = 0; e.setPointerCapture(v.pointerId); v.preventDefault(); });
    e.addEventListener('pointermove', v => { if (!hold || v.pointerId !== hold.id) return; vx = v.clientX - hold.last; hold.last = v.clientX; x = v.clientX - hold.x; y = v.clientY - hold.y; draw(); });
    const end = () => { if (!hold) return; hold = null; const across = x + photo.offsetWidth / 2 + vx * 6 > box(pc).r; go(across ? goal() : home(), across); };
    e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
  }
  push.addEventListener('click', () => go(there ? home() : goal(), !there));
  const place = () => { [x, y] = [tx, ty] = there ? goal() : home(); draw(); };
  addEventListener('resize', place); place();
})();
