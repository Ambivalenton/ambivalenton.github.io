// Lebende Sonnen: Plasma, Korona und Protuberanzen rechnet ein kleiner Shader, davor arbeitet der Allgorithmus.
// Alle Sonnen einer Seite teilen sich eine einzige WebGL-Fläche. Ohne WebGL oder bei „Bewegung reduzieren“
// bleiben die gerenderten Bilder aus der App stehen, die ohnehin im HTML liegen.
(() => {
  const hosts = [...document.querySelectorAll('[data-sun]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!hosts.length || !('IntersectionObserver' in window)) return;

  // Grundton, die drei verwandten Fensterfarben, Zahl der Programmschritte, Nummer in der App und wie sich die Dinge
  // in seinem Fenster bewegen, alles wie in der App
  const works = {
    herz: ['#ffc85a', ['#ffc85a', '#c5ff52', '#ff497a', '#6dd1f2'], 5, -1, 'kreist'],
    skonto: ['#ffdc4a', ['#ffdc4a', '#a5ff41', '#ff3851', '#60b9f2'], 4, 0, 'regnet'],
    krake: ['#86d8ff', ['#86d8ff', '#8081ff', '#7affae', '#f2919a'], 4, 3, 'steigt'],
    latenz: ['#4585ff', ['#4585ff', '#7b3cff', '#32ffc6', '#f2805c'], 6, 5, 'schwebt'],
    abo: ['#3ccb68', ['#3ccb68', '#35cbc7', '#90cb2e', '#b44dc1'], 4, 24, 'kreist']
  };
  const DISC = 0.43; // so groß ist die Scheibe im Verhältnis zum Bild
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(',')},${a.toFixed(3)})`;
  const WHITE = [255, 255, 255], DEEP = [7, 9, 20], MILK = [245, 242, 255], INK = [30, 25, 55];
  const mod = (a, b) => ((a % b) + b) % b;
  const ease = (v) => smooth(0, 1, v);
  const loose = (i) => mod(Math.sin(i * 127.1 + 11.7) * 43758.547, 1);

  const vertex = 'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}';
  const fragment = `
precision highp float;
varying vec2 p;
uniform sampler2D map;
uniform float t,lv,seed,px,beat,own;
uniform vec3 tone;
const float R=${DISC};
float sq(float x){return x*x;}
float h(vec3 q){q=fract(q*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 hue(float a){return .62+.38*cos(6.2832*(a+vec3(0.,.33,.67)));}
void main(){
  float r=R*(1.+.03*beat);
  float d=length(p),out_=(d-r)/R,on=smoothstep(.45,1.,lv);
  vec2 dir=p/max(d,.0001);
  vec3 c=vec3(0.);float al=0.;
  if(out_>-.06){
    // Strahlenkranz: lange, ungleich weite Bahnen, die nach außen strömen
    float o=max(out_,0.);
    float bend=.35*(n(vec3(dir*2.4,t*.10+seed))-.5)*o;
    vec2 dd=mat2(cos(bend),-sin(bend),sin(bend),cos(bend))*dir;
    float far=mix(.16,.62,n(vec3(dd*2.1+seed,t*.09)));
    float a1=n(vec3(dd*9.,o*1.7-t*.42+seed)),a2=n(vec3(dd*24.,o*2.6-t*.75)),a3=n(vec3(dd*52.,o*3.4-t*1.05+seed));
    float ray=a1*.45+a2*.35+a3*.20;
    float thin=pow(1.-abs(2.*ray-1.),3.);
    float g=exp(-o/far*1.9)*(.16+1.05*thin*thin+.42*ray*ray)+.50*exp(-o*13.)+.17*exp(-o*3.4);
    g*=1.-smoothstep(.62,1.0,d);
    float ang=atan(dir.y,dir.x)/6.2832;
    vec3 tint=mix(vec3(1.,.95,.86),hue(ang*2.+.35*n(vec3(dd*1.6,t*.06+seed))+t*.013),smoothstep(.02,.55,o)*.62+.14);
    c+=tint*g*on;
    // Protuberanzen: Bögen steigen auf, stehen einen Moment und sinken zurück
    for(int i=0;i<5;i++){
      float k=float(i),time=t*(.085+.017*mod(k*3.+seed,4.))+k*.37+seed*.21,lap=floor(time),life=sin(3.1416*(time-lap));
      float at=6.2832*fract(k*.2+lap*.271+seed*.137);
      vec2 up=vec2(cos(at),sin(at)),side=vec2(-up.y,up.x);
      float w=R*(.13+.10*fract(k*.63+lap*.31)),hi=R*(.24+.30*fract(k*.37+lap*.53))*(.25+.75*life);
      vec2 q=vec2(dot(p,side)/w,(dot(p,up)-R*.965)/hi);
      if(abs(q.x)<1.9&&q.y>-.4&&q.y<1.7){
        q.x+=.32*(n(vec3(q*1.6,t*.35+k*7.))-.5);q.y+=.26*(n(vec3(q.yx*1.9,t*.30+k*3.))-.5);
        float l=length(q),s=0.;
        float wob=n(vec3(q*4.2,t*.7+k*4.))-.5;for(int j=0;j<3;j++){float jj=float(j);float e=(l-(.68+.15*jj)-.16*wob*(.6+jj*.5))/(.045+.02*jj);s+=exp(-e*e)*(.10+1.05*sq(n(vec3(q*3.4+jj*3.,t*1.1+jj*5.))));}
        s+=.34*exp(-sq((l-.82)/.26))*(.5+wob);
        s*=smoothstep(-.12,.10,q.y)*min(1.,life*1.7)*on;
        c+=mix(mix(tone,vec3(1.),.30),hue(k*.31+seed*.1),step(.5,fract(k*.5)))*s*.66;
      }
    }
    c+=mix(tone,vec3(.75,.74,.82),.6)*.10*exp(-o*5.)*(1.-on)*(.6+.4*sin(t*1.1));
    al=clamp(max(c.r,max(c.g,c.b)),0.,1.);
    c=min(c,vec3(1.));
  }
  float inside=1.-smoothstep(-px*1.2,px*1.2,d-r);
  if(inside>0.){
    vec2 q=p/r;float z=sqrt(max(0.,1.-dot(q,q)));
    vec3 N=vec3(q.x,q.y*.98-z*.199,z*.98+q.y*.199);
    float slow=t*.035*mix(.25,1.,on)+seed*.31;
    vec2 uv=vec2(atan(N.x,N.z)/6.2832,.5+asin(clamp(N.y,-1.,1.))/3.1416);
    float w1=n(N*3.2+vec3(0.,t*.13,seed)),w2=n(N*3.2+vec3(seed,9.,-t*.12));
    vec2 boil=(vec2(w1,w2)-.5)*mix(.03,.12,on);
    vec3 a=texture2D(map,uv+boil+vec2(slow,0.)).rgb,b=texture2D(map,vec2(-uv.x,uv.y*.86+.05)-boil*1.3+vec2(slow*1.3+.4,0.)).rgb;
    vec3 hot=mix(a,b,.40+.12*sin(t*.6));
    float ridge=1.-abs(2.*n(N*5.+vec3(boil*9.,t*.20))-1.),fine=1.-abs(2.*n(N*13.+vec3(t*.12,boil*20.))-1.);
    hot=pow(hot,vec3(1.35))*(.74+.30*ridge)+vec3(1.,.93,.80)*(pow(ridge,9.)*.22+pow(fine,10.)*.11);
    hot+=vec3(1.,.95,.88)*(.12*exp(-dot(q,q)*2.4)+.16*pow(1.-z,6.));
    hot=mix(hot,hue(atan(q.y,q.x)/6.2832+.1),smoothstep(.90,1.,length(q))*.45);
    // In jeder Sonne brennen alle Farben, ihre eigene am stärksten
    hot=min(hot,vec3(1.));
    hot=mix(hot,mix(2.*hot*tone,1.-2.*(1.-hot)*(1.-tone),step(.5,hot)),own);
    // Schlafend: erkaltete Kruste, darunter glimmt es im Takt des Atems
    float ash=dot(a,vec3(.3,.5,.2));
    vec3 cold=vec3(.50,.51,.56)*(.30+.55*ash)*(.35+.75*z);
    float vein=pow(1.-abs(2.*n(N*4.2+vec3(seed,boil*7.))-1.),11.)+.6*pow(1.-abs(2.*n(N*8.5+vec3(boil*14.,seed))-1.),13.);
    cold+=mix(hue(uv.x*2.+uv.y),vec3(1.,.72,.42),.45)*vein*(.42+.30*sin(t*1.1))*(.4+.9*lv);
    // Die Farbe steigt wie Öl von unten
    float line=mix(-1.2,1.25,lv)+(.05*sin(q.x*5.+t*2.1)+.03*sin(q.x*9.-t*2.9))*(1.-on*.6);
    float full=smoothstep(.02,-.02,q.y-line);
    vec3 s=mix(cold,hot,full);
    s+=vec3(1.,.97,.9)*exp(-sq((q.y-line)/.022))*.55*step(.01,lv)*(1.-smoothstep(.9,1.,lv));
    c=mix(c,min(s,vec3(1.)),inside);al=mix(al,1.,inside);
  }
  gl_FragColor=vec4(c,al);
}`;

  let gl, program, uniforms, surface;
  function prepare() {
    surface = document.createElement('canvas');
    gl = surface.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const shader = (type, source) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'Shader');
      return s;
    };
    program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    uniforms = Object.fromEntries(['t', 'lv', 'seed', 'px', 'beat', 'tone', 'own'].map((name) => [name, gl.getUniformLocation(program, name)]));
    return true;
  }
  const picture = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  // Dieselben Teile ohne Farbe, für alles, was noch schläft
  const greyed = (img) => {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'saturation';
    g.fillStyle = '#777';
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(img, 0, 0);
    return c;
  };

  const suns = hosts.map((host, i) => {
    const id = works[host.dataset.sun] ? host.dataset.sun : 'herz';
    const [tone, , steps, num, drift] = works[id];
    const canvas = document.createElement('canvas');
    canvas.className = 'sun-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    return { host, id, num, drift, tone: rgb(tone), steps, canvas, pen: canvas.getContext('2d'), seed: 3 + i * 2.7, level: 0, want: host.dataset.level === undefined ? 1 : Number(host.dataset.level), turn: 0.4 + i, beat: 0, side: 0, near: false, seen: 0, clock: 20 + i * 7 };
  });
  // Schnittstelle für die übrige Seite: Sonne wecken, einschlafen lassen, anstupsen
  const find = (el) => suns.find((s) => s.host === el);
  window.sonnen = {
    level(el, value, atOnce) { const s = find(el); if (!s) return; s.want = clamp(value, 0, 1); if (atOnce) s.level = s.want; if (s.near) wake(); },
    poke(el) { const s = find(el); if (s) s.beat = 1; },
    look(x, y) { eyes.x = x; eyes.y = y; },
    busy(on) { hurried = on; }
  };
  const eyes = { x: 0, y: 0 };
  let hurried = false;
  let quality = 1;
  let ready = false, running = false, last = 0, drawn = 0, slow = 0, count = 0;

  const measure = (s) => {
    const box = s.host.offsetWidth;
    if (!box) return false;
    const size = Math.round(Math.min(box * Math.min(devicePixelRatio || 1, 2), 640) * quality);
    if (size !== s.canvas.width) s.canvas.width = s.canvas.height = size;
    return size > 0;
  };

  function shape(g, kind, s) {
    g.beginPath();
    if (kind === 0) { g.moveTo(-s * 0.43, -s * 0.72); g.arc(s * 0.43, 0, s * 0.72, -Math.PI / 2, Math.PI / 2); g.arc(-s * 0.43, 0, s * 0.72, Math.PI / 2, Math.PI * 1.5); }
    else if (kind === 1) g.rect(-s * 1.05, -s * 0.72, s * 2.1, s * 1.44);
    else if (kind === 2) { g.moveTo(0, -s * 1.05); g.lineTo(s * 1.05, 0); g.lineTo(0, s * 1.05); g.lineTo(-s * 1.05, 0); }
    else { g.moveTo(-s * 0.75, -s * 0.72); g.lineTo(s * 1.25, -s * 0.72); g.lineTo(s * 0.75, s * 0.72); g.lineTo(-s * 1.25, s * 0.72); }
    g.closePath();
  }

  // Die Dinge im Fenster hinter ihm: weit hinten klein und dunkel, vorn größer
  function things(s, stamp, t, life) {
    for (let k = 0; k < 9; k++) {
      const depth = (k + 0.5) / 9, go = s.turn * (0.1 + 0.1 * depth) + t * 0.012, own = loose(k * 7 + s.num * 3 + 5), other = loose(k * 13 + s.num + 2);
      let x, y, fade = 1, lean = 0.28 * Math.sin(t * 0.4 + k * 2);
      if (s.drift === 'regnet' || s.drift === 'steigt') {
        const falls = s.drift === 'regnet', p = mod(go * (falls ? 0.55 : 0.45) + own, 1);
        fade = ease(Math.min(p, 1 - p) * 7);
        x = -38 + 76 * mod(k * 0.618 + other * 0.1, 1) + (falls ? 3 * Math.sin(t * 0.5 + k) : 5 * Math.sin(p * 9 + k * 2));
        y = falls ? -48 + 96 * p : 48 - 96 * p;
        lean = 0.42 * Math.sin(go * 3 + k * 2);
      } else {
        const rings = s.drift === 'kreist', a = k * TAU / 9 + (rings ? go * 1.4 : 0.3 * Math.sin(go * 2 + k));
        const far = rings ? 35.5 + 4.5 * Math.sin(k * 2.4) : 36 + 4 * Math.sin(go * 3 + k * 1.7);
        x = Math.cos(a) * far;
        y = Math.sin(a) * far;
      }
      stamp(k, x, y, (0.52 + 0.46 * depth) * (0.4 + 0.6 * fade), lean, fade * (0.55 + 0.45 * life));
    }
  }

  // Zwei Hände an kurzen Armen, gerechnet im Maß der App. Schlafend liegen sie auf dem Bauch, wach winkt er,
  // wirft eins seiner Dinge hin und her, freut sich oder zeigt etwas vor. Beim Antippen reißt er die Arme hoch.
  function hands(s, g, t, awake, tone, stamp) {
    const on = ease(awake), clock = t + mod(s.num, 7) * 1.9, lap = Math.floor(clock / 5.6), since = clock - lap * 5.6;
    const now = mod(lap + mod(s.num, 4), 4), before = mod(now + 3, 4), into = ease(since / 0.55), joy = Math.min(1, s.beat * 3);
    const habit = (which, side) => {
      if (which === 0) return side > 0 ? [93 + 4.5 * Math.sin(t * 7), 24 - 1.5 * Math.cos(t * 7)] : [17, 82 + Math.sin(t * 2)];
      if (which === 1) return [50 + side * 30, 89 - 3 * Math.abs(Math.sin(t * 3.2 + (side > 0 ? 0 : Math.PI / 2)))];
      if (which === 2) return [50 + side * (44 + 2 * Math.sin(t * 5)), 27 + 4 * Math.sin(t * 5 + (side > 0 ? 0 : 1.2))];
      return side < 0 ? [12, 66 + 1.6 * Math.sin(t * 2.4)] : [35 + 1.5 * Math.sin(t * 4.8), 88];
    };
    const place = (side) => mix([50 + side * 9.5, 84.5 + 0.9 * Math.sin(t * 1.1)], mix(mix(habit(before, side), habit(now, side), into), habit(2, side), joy), on);
    const edge = css(mix(tone, INK, 0.42)), arm = css(mix(tone, INK, 0.16)), skin = css(mix(tone, MILK, 0.5));
    const dot = (x, y, rx, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, rx, 0, TAU); g.fill(); };
    g.lineCap = 'round';
    for (const side of [-1, 1]) {
      const [x, y] = place(side), rx = 50 + side * 28, ry = 72;
      for (const [color, wide] of [[edge, 6.4], [arm, 4]]) {
        g.strokeStyle = color;
        g.lineWidth = wide;
        g.beginPath();
        g.moveTo(rx, ry);
        g.quadraticCurveTo((rx + x) / 2 + side * (5 + 5 * on), (ry + y) / 2 + 3, x, y);
        g.stroke();
      }
      // Ein Fäustling, der Daumen zeigt zur Mitte
      g.save();
      g.translate(x, y);
      g.rotate(side * (y < 50 ? 0.31 : -0.24));
      dot(0, 0, 6.9, edge);
      dot(-side * 6.6, -1.5, 3.3, edge);
      dot(-side * 6.6, -1.5, 2.2, skin);
      dot(0, 0, 5.8, skin);
      g.restore();
    }
    const show = (which, much) => {
      if (much < 0.02) return;
      if (which === 1) {
        const p = mod(t * 3.2 / Math.PI, 2), q = p < 1 ? p : 2 - p;
        stamp(8, 77 - 54 * q, 85 - 20 * q * (1 - q), 1.12 * much, t * 2.8, 1);
      } else if (which === 3) {
        const [x, y] = place(-1);
        stamp(8, x - 1, y - 11, 1.12 * much, 0.1 * Math.sin(t * 2.4), 1);
      }
    };
    show(now, on * into * (1 - joy));
    show(before, on * (1 - into) * (1 - joy));
  }

  // Drei kleine Z steigen auf, solange er schläft
  function dreams(g, t, sleep) {
    if (sleep < 0.02) return;
    g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const p = mod(t * 0.16 + i / 3, 1), z = 1.7 + 2.6 * p;
      g.save();
      g.translate(20 + 13 * p + 2.2 * Math.sin(p * 7 + i), -12 - 27 * p);
      g.rotate(0.17 * Math.sin(t * 0.8 + i * 2));
      g.strokeStyle = css(MILK, 0.92 * sleep * ease(Math.min(p * 4, (1 - p) * 2.4)));
      g.lineWidth = 1.5 + 0.4 * p;
      g.beginPath();
      g.moveTo(-z, -z);
      g.lineTo(z, -z);
      g.lineTo(-z, z);
      g.lineTo(z, z);
      g.stroke();
      g.restore();
    }
  }

  function draw(s) {
    const size = s.canvas.width, t = s.clock, lv = s.level;
    // Plasma und Korona
    if (surface.width < size || surface.height < size) { surface.width = surface.height = size; }
    gl.viewport(0, 0, size, size);
    gl.uniform1f(uniforms.t, t);
    gl.uniform1f(uniforms.lv, lv);
    gl.uniform1f(uniforms.seed, s.seed);
    gl.uniform1f(uniforms.px, 2 / size);
    gl.uniform1f(uniforms.beat, s.beat * Math.sin(s.beat * 9));
    gl.uniform3f(uniforms.tone, ...s.tone.map((v) => v / 255));
    gl.uniform1f(uniforms.own, s.num < 0 ? 0 : 0.34);
    gl.disable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, size, size);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const g = s.pen;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, size, size);
    g.drawImage(surface, 0, surface.height - size, size, size, 0, 0, size, size);
    if (!s.parts) return;

    // Der Allgorithmus im Fenster: eine Einheit wie in der App, das Fenster misst rund 101 davon
    const k = size / 2 * DISC * 0.66 / 50 * (1 + 0.05 * s.beat);
    const tile = s.parts.height, wide = 140;
    const life = clamp(0.22 * s.want * (1 - lv) + lv, 0, 1), awake = smooth(0.82, 1, lv);
    const part = (n) => {
      g.drawImage(s.parts, n * tile, 0, tile, tile, -wide / 2, -wide / 2, wide, wide);
      if (life < 1) { g.globalAlpha = 1 - life; g.drawImage(s.grey, n * tile, 0, tile, tile, -wide / 2, -wide / 2, wide, wide); g.globalAlpha = 1; }
    };
    // Ein einzelnes Ding aus dem Bildstreifen; das neunte ist das helle, mit dem er spielt
    const cell = tile / 3;
    const stamp = (n, x, y, scale, angle, alpha) => {
      const box = 17.95 * scale, at = [5 * tile + (n % 3) * cell, Math.floor(n / 3) * cell, cell, cell, -box / 2, -box / 2, box, box];
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      if (life > 0) { g.globalAlpha = alpha * life; g.drawImage(s.parts, ...at); }
      if (life < 1) { g.globalAlpha = alpha * (1 - life); g.drawImage(s.grey, ...at); }
      g.restore();
    };
    g.setTransform(k, 0, 0, k, size / 2, size / 2);
    g.save();
    g.rotate(Math.sin(t * 0.33) * 0.10);
    g.scale(1 + 0.012 * Math.sin(t * 0.9), 1 + 0.012 * Math.cos(t * 0.8));
    part(0);
    g.beginPath();
    g.arc(0, 0, 48.6, 0, TAU);
    g.clip();
    things(s, stamp, t, life);
    g.restore();

    // Das Programm läuft im Kreis, Schritt für Schritt
    const tone = mix([150, 152, 164], s.tone, life);
    const clock = s.turn * 1.5, now = Math.floor(clock), rest = clock - now;
    const spot = (at) => { const a = s.turn * 0.35 + at * TAU / s.steps; return [Math.cos(a) * 44.5, Math.sin(a) * 44.5]; };
    if (life > 0.05) {
      for (let j = 12; j >= 0; j--) {
        const q = j / 13, [x, y] = spot(now + rest - j * 0.05);
        g.fillStyle = css(mix(WHITE, s.tone, q), Math.min(1, life * 1.6) * (1 - q) * (1 - q));
        g.beginPath();
        g.arc(x, y, 2.6 * (1 - 0.7 * q), 0, TAU);
        g.fill();
      }
    }
    for (let i = 0; i < s.steps; i++) {
      const since = ((now - i) % s.steps + s.steps) % s.steps + rest, lit = Math.max(0, 1 - since * 0.8) * Math.min(1, life * 1.6);
      const [x, y] = spot(i);
      g.save();
      g.translate(x, y);
      if (lit > 0.02) {
        const glow = g.createRadialGradient(0, 0, 0, 0, 0, 14);
        glow.addColorStop(0, css(tone, 0.75 * lit));
        glow.addColorStop(1, css(tone, 0));
        g.fillStyle = glow;
        g.fillRect(-14, -14, 28, 28);
      }
      shape(g, i % 4, 5.4);
      g.lineJoin = 'round';
      g.lineWidth = 3.2;
      g.strokeStyle = css(DEEP);
      g.stroke();
      g.fillStyle = css(mix(mix(DEEP, tone, 0.42), mix(tone, WHITE, 0.55), lit));
      g.fill();
      g.lineWidth = 1.15;
      g.strokeStyle = css(mix(tone, WHITE, 0.25 + 0.6 * lit));
      g.stroke();
      g.restore();
    }

    // Die Figur steht auf ihrem Platz, atmet, hüpft leise und blickt dorthin, wohin sich das Bild neigt
    const breath = 0.012 * Math.sin(t * (1.1 + awake)), hop = -1.5 * Math.abs(Math.sin(t * 2.1)) * awake - 7 * s.beat * Math.abs(Math.sin(s.beat * 7));
    g.translate(s.side * 1.5, hop);
    g.translate(0, 26);
    g.scale(1 - breath, 1 + breath);
    g.translate(0, -26);
    const spin = (n, angle) => { g.save(); g.translate(0, 5.72); g.rotate(angle); g.translate(0, -5.72); part(n); g.restore(); };
    spin(1, s.id === 'latenz' ? s.turn * 0.8 : 0.07 * Math.sin(t * 1.3) * life);
    spin(2, -s.turn * 0.8);
    g.translate(eyes.x * 1.3, eyes.y * 0.9);
    g.save();
    g.translate(0, 8);
    g.rotate(0.05 * Math.sin(t * 0.7) * awake);
    g.translate(0, -8);
    part(3);
    // Er schaut sich um, blinzelt beim Wechsel, und ab und zu strahlt er einfach
    const mood = t + mod(s.num, 11) * 1.3, look = Math.floor(mood / 1.9);
    const aim = (i) => (loose(i + s.num * 5) < 0.35 ? 0 : loose(i * 3 + s.num) < 0.5 ? 6 : 7);
    if (awake < 0.6) part(4);
    else if (mood % 9.4 > 7.9 || s.beat > 0.25) part(8);
    else if (mood % 4.3 < 0.14 || (aim(look) !== aim(look - 1) && mood - look * 1.9 < 0.13)) part(4);
    else if (aim(look)) part(aim(look));
    g.translate(0, 26);
    g.scale(0.78, 0.78);
    g.translate(-50, -76);
    hands(s, g, t, awake, tone, stamp);
    g.restore();
    // Die Sonnen zum Antippen haben ihr „Z“ schon neben sich stehen.
    if (!s.host.closest('.sleepy')) dreams(g, t, 1 - smooth(0, 0.5, lv));
  }

  function frame(now) {
    if (!running) return;
    const open = suns.filter((s) => s.near);
    if (!open.length || document.hidden || reduce.matches) { running = false; last = 0; return; }
    requestAnimationFrame(frame);
    const gap = last ? now - last : 16;
    last = now;
    // Beim schnellen Scrollen hat die Seite Vorrang, sonst reichen gut dreißig Bilder je Sekunde.
    // Je Bild kommt höchstens eine Sonne dran, und zwar die, die am längsten wartet.
    if (now - drawn < (hurried ? 90 / open.length : 12)) return;
    const s = open.reduce((a, b) => (b.seen < a.seen ? b : a));
    if (now - s.seen < (hurried ? 90 : 27)) return;
    const dt = Math.min(0.12, s.seen ? (now - s.seen) / 1000 : 0.03);
    drawn = s.seen = now;
    // Kommt das Gerät nicht nach, werden die Flächen kleiner, nicht die Bewegung ruckeliger.
    slow += gap;
    if (++count >= 40) {
      if (!hurried && slow / count > 30 && quality > 0.5) { quality *= 0.8; open.forEach(measure); }
      slow = count = 0;
    }
    s.clock += dt;
    const towards = s.want - s.level;
    s.level = Math.abs(towards) < 0.002 ? s.want : s.level + clamp(towards * dt * 2.2, -dt * 0.9, dt * 0.62) + Math.sign(towards) * Math.min(Math.abs(towards), dt * 0.04);
    s.turn += dt * (0.10 * s.want + 1.15 * smooth(0.3, 1, s.level) + 2.4 * s.beat);
    s.beat = Math.max(0, s.beat - dt * 1.1);
    s.side += (eyes.x - s.side) * 0.12;
    draw(s);
    if (!s.shown) { s.shown = true; s.host.append(s.canvas); s.host.classList.add('sun-live'); }
  }
  function wake() {
    if (!ready || running || reduce.matches || document.hidden) return;
    running = true;
    last = 0;
    requestAnimationFrame(frame);
  }
  const stop = () => {
    running = ready = false;
    suns.forEach((s) => { s.host.classList.remove('sun-live'); s.canvas.remove(); s.shown = false; });
  };

  const strips = new Map();
  const strip = (id) => {
    if (!strips.has(id)) strips.set(id, picture(`/allgorithmus/assets/welt/werk-${id}.webp`).then((img) => ({ img, grey: greyed(img) })));
    return strips.get(id);
  };
  let starting = null;
  const start = () => starting ||= picture('/assets/welt/plasma.webp').then((plasma) => {
    if (!prepare()) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, plasma);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    surface.addEventListener('webglcontextlost', stop);
    ready = true;
    wake();
  }).catch((error) => console.info('Sonnen bleiben Bilder:', error.message));

  const watch = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const s = find(entry.target);
      s.near = false;
      if (!entry.isIntersecting || reduce.matches) continue;
      // Erst wenn die Teile da sind, löst die lebende Sonne das Bild ab.
      strip(s.id).then(({ img, grey }) => {
        s.parts = img;
        s.grey = grey;
        s.near = watching.has(s.host) && measure(s);
        wake();
      }).catch(() => {});
      start();
    }
    entries.forEach((e) => (e.isIntersecting ? watching.add(e.target) : watching.delete(e.target)));
  }, { rootMargin: '80px 0px' });
  const watching = new Set();
  suns.forEach((s) => watch.observe(s.host));
  addEventListener('resize', () => suns.forEach((s) => { if (s.near) measure(s); }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  reduce.addEventListener('change', () => { if (reduce.matches) stop(); else location.reload(); });
  // Diese Sonnen schlafen, bis man sie zum ersten Mal sieht, und wachen dann von selbst auf.
  const first = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    first.unobserve(entry.target);
    setTimeout(() => window.sonnen.level(entry.target, 1), Number(entry.target.dataset.wakes) || 900);
  }), { threshold: 0.4 });
  hosts.filter((host) => host.dataset.wakes).forEach((host) => first.observe(host));
})();
