// The light and the waves of the Neonslip app, drawn with the app's own formulas.
// "rays": the light behind the page. "waves": rings over the page. "screen": a picture that has both, and that the rings bend.
const Water = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VS = '#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}';
  const FS = `#version 300 es
precision highp float; precision highp int;
out vec4 o; uniform vec2 SIZE, PIC; uniform float TIME, STEP, POWER; uniform int KIND, N; uniform vec4 A[4], B[4]; uniform sampler2D T;
float hash(ivec2 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u;n=(n^(n>>15))*2246822519u;n=(n^(n>>13))*3266489917u;return float((n^(n>>16))>>8)/16777215.;}
float noise(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=p-floor(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+ivec2(1,0)),f.x),mix(hash(i+ivec2(0,1)),hash(i+ivec2(1,1)),f.x),f.y);}
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
float caustic(vec2 p,float t){float s=0.;for(int i=0;i<3;i++){float k=float(i);p+=.62*vec2(sin(p.y*1.25+t*(.55+.12*k)+k*2.1),cos(p.x*1.1-t*(.47+.1*k)+k*1.3));
  s+=pow(max(1.-abs(sin(p.x+p.y*.35)),0.),7.)+pow(max(1.-abs(sin(p.y*.9-p.x*.28+1.7)),0.),7.);}return s/3.;}
vec3 rays(vec2 px){
  vec2 q=vec2((px.x/SIZE.x-.5)*SIZE.x/SIZE.y,px.y/SIZE.y);float d=q.y;
  vec2 v=q-vec2(.06+.02*sin(TIME*.11),-.42);float g=v.x/v.y;
  float shaft=noise(vec2(g*9.+TIME*.06,TIME*.09))*.65+noise(vec2(g*21.-TIME*.05,7.+TIME*.13))*.35;
  shaft=smoothstep(.3,1.05,shaft)*exp(-d*1.7)*(1.-smoothstep(.05,1.05,abs(g-.04*sin(TIME*.07))));
  float web=caustic(q*vec2(8.5,12.)+vec2(0,-TIME*.05),TIME*.8)*exp(-d*6.5);
  return vec3(.74,.84,.96)*(shaft*.62+web*.2+exp(-d*7.5)*exp(-q.x*q.x*7.)*.2)*POWER;}
vec3 rings(vec2 p,inout float glow){
  vec3 s=vec3(0);const vec2 L=vec2(-.301,-.953);
  for(int i=0;i<N;i++){vec2 v=p-A[i].xy;float r=length(v);vec2 dir=v/max(r,1.);float x=(A[i].z-r)/B[i].x;
    float env=smoothstep(-.5,.15,x)*exp(-max(x,0.)*.95)*smoothstep(0.,B[i].x*.35,r),sl=cos(x*6.2831853)*env;
    float crest=pow(clamp(sin(x*6.2831853)*.5+.5,0.,1.),7.)*env,rel=-dot(dir,L)*sl,gl=pow(clamp(rel,0.,1.),5.);
    s.xy+=dir*sl*A[i].w;s.z+=(rel*.16+gl*.55+crest*.1)*B[i].y;glow+=(crest*.55+gl*.35)*B[i].y;}
  return s;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,SIZE.y/STEP-gl_FragCoord.y)*STEP;float glow=0.;vec3 w=rings(p,glow);
  vec3 tint=vec3(.85,.92,1.);
  if(KIND==1){float hi=clamp(w.z*1.2,0.,1.);vec3 lit=1.-(1.-hi)*(1.-clamp(tint*glow,0.,1.));o=vec4(lit,max(lit.b,clamp(-w.z*1.3,0.,1.)));return;}
  vec3 c=vec3(0);
  if(KIND==2){float k=max(SIZE.x/PIC.x,SIZE.y/PIC.y);vec2 off=(SIZE-PIC*k)*.5;
    c=vec3(texture(T,(p+w.xy*.9-off)/(PIC*k)).r,texture(T,(p+w.xy-off)/(PIC*k)).g,texture(T,(p+w.xy*1.12-off)/(PIC*k)).b);}
  c+=(1.-c)*clamp(rays(p+w.xy*2.),0.,1.);
  if(KIND==2){c=w.z>0.?c+(1.-c)*min(w.z,1.):c*(1.+max(w.z,-.6)*1.1);c+=(1.-c)*clamp(tint*glow,0.,1.);}
  o=vec4(c+grain(gl_FragCoord.xy)/170.,1);}`;
  const all = [], smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  function surface(canvas, kind, step, power, pic) {
    const gl = canvas.getContext('webgl2', {alpha: kind === 1, antialias: false, powerPreference: 'low-power'});
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(prog, x); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
    gl.useProgram(prog);
    const u = n => gl.getUniformLocation(prog, n), at = Object.fromEntries(['SIZE', 'PIC', 'TIME', 'STEP', 'POWER', 'KIND', 'N', 'A', 'B'].map(n => [n, u(n)]));
    if (pic) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    const s = {canvas, waves: [], seen: true, clear: false, lost: false,
      ring(x, y, amp, wave, speed, light) { if (calm) return; if (s.waves.length > 3) s.waves.shift(); s.waves.push({x, y, amp, wave, speed, light, t: performance.now()}); wake(); },
      draw(now) {
        const W = canvas.clientWidth, H = canvas.clientHeight, w = Math.round(W / step), h = Math.round(H / step);
        if (!w || !h || s.lost) return;
        s.waves = s.waves.filter(r => { const l = (now - r.t) / 1000; return l < 2.6 && r.speed * l - 3 * r.wave < Math.hypot(W, H); });
        if (kind === 1 && !s.waves.length) { if (!s.clear) { gl.clear(gl.COLOR_BUFFER_BIT); s.clear = true; } return; }
        s.clear = false;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        const a = [], b = [];
        for (const r of s.waves) {
          const l = Math.max(0, (now - r.t) / 1000);
          a.push(r.x, r.y, r.speed * l * (1 - .1 * Math.min(l, 2)), r.amp * Math.exp(-l * 1.9) * smooth(0, .07, l));
          b.push(r.wave * (1 + .55 * l), r.light * Math.exp(-l * 1.5) * (1 - smooth(2, 2.6, l)), 0, 0);
        }
        if (a.length) { gl.uniform4fv(at.A, a); gl.uniform4fv(at.B, b); }
        gl.uniform2f(at.SIZE, W, H); if (pic) gl.uniform2f(at.PIC, pic.naturalWidth, pic.naturalHeight);
        gl.uniform1f(at.TIME, calm ? 20 : now / 1000 + 20); gl.uniform1f(at.STEP, H / h); gl.uniform1i(at.KIND, kind); gl.uniform1i(at.N, s.waves.length);
        // Further down the page there is less light.
        gl.uniform1f(at.POWER, kind ? power : power * (1 - .5 * Math.min(1, scrollY / 1600)));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }};
    canvas.addEventListener('webglcontextlost', () => { s.lost = true; canvas.hidden = true; });
    if (window.IntersectionObserver) new IntersectionObserver(e => { s.seen = e[e.length - 1].isIntersecting; }).observe(canvas);
    all.push(s); wake();
    return s;
  }

  // 30 pictures a second for the slow light, every one while a wave runs.
  let on = false, last = 0;
  function frame(now) {
    const busy = all.some(s => s.waves.length);
    if (busy || calm || now - last > 32) { last = now; for (const s of all) if (s.seen) s.draw(now); }
    if (calm) { on = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() { if (!on) { on = true; requestAnimationFrame(frame); } }
  if (calm) for (const e of ['resize', 'scroll']) addEventListener(e, wake, {passive: true});

  const layer = c => { const e = document.createElement('canvas'); e.className = c; e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e; };
  const back = surface(layer('rays'), 0, 2, .62), over = calm ? null : surface(layer('waves'), 1, 1);

  // A tap or click, not a scroll, sends a wave over the page.
  let from = null;
  addEventListener('pointerdown', e => { from = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null; }, true);
  addEventListener('pointerup', e => {
    if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8 || e.target.closest?.('.pc,.phone,.photo')) return;
    for (const s of [back, over]) s?.ring(e.clientX, e.clientY, 9, 64, 620, .5);
  }, true);

  return {screen: (canvas, pic) => surface(canvas, 2, 1 / Math.min(2, devicePixelRatio || 1), .5, pic)};
})();
