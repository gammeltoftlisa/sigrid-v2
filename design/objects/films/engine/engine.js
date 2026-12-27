// The film studio: cloth, thread and drawn tools in one room, measured in millimetres. x right, y away from us, h up from the table.
// Oblique view: a plane facing us is never squeezed, so the drawn tools stand in the room exactly as they are drawn.
export const W = 1280, H = 960, SS = 2;
export const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const bez = (x1, y1, x2, y2) => (x) => { x = cl(x); let a = 0, b = 1, t = x; for (let i = 0; i < 24; i++) { t = (a + b) / 2; const q = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3; if (q < x) a = t; else b = t; } return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3; };
export const hand = bez(.45, 0, .55, 1), settle = bez(.22, 1, .36, 1);
export const seg = (t, a, b, e = hand) => { const v = (t - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : e(v); };
export const rng = (sd) => () => { sd = (sd + 0x6D2B79F5) | 0; let q = Math.imul(sd ^ (sd >>> 15), 1 | sd); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };

const COMMON = `#version 300 es
precision highp float;`;
const VS = `${COMMON}
layout(location=0) in vec3 P; layout(location=1) in vec3 N; layout(location=2) in vec3 U;
uniform vec4 cam, cen; uniform mat4 LM; uniform bool light; out vec3 p, n, uv; out vec4 l;
void main(){ p=P; n=N; uv=U; l=LM*vec4(P,1.);
  if(light){ gl_Position=l; return; }
  // cam: scale, shear, depth scale, height scale; cen: middle of the picture, half its size
  vec2 s=vec2(P.x+cam.y*P.y, cam.z*P.y+cam.w*P.z)*cam.x-cen.xy; float d=P.y*cam.w-P.z*cam.z;
  gl_Position=vec4(s/cen.zw, d/600., 1.); }`;
const FS = `${COMMON}
in vec3 p, n, uv; in vec4 l; out vec4 o;
uniform int kind, stuff; uniform bool light; uniform sampler2D sh, img; uniform vec3 L; uniform vec4 mat, line, line2; uniform float cut, texel, soft, wrong, seed, deep, tone;
float hs(vec2 q){ q=fract(q*vec2(123.34,456.21)); q+=dot(q,q+45.32); return fract(q.x*q.y); }
float ns(vec2 q){ vec2 i=floor(q), f=q-i; f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y)-.5; }
float fb(vec2 q){ return ns(q)+.5*ns(q*2.03+5.1)+.25*ns(q*4.1+1.7); }
const vec2 PD[20]=vec2[](vec2(.05,.1),vec2(-.6,.2),vec2(.4,-.5),vec2(-.2,-.75),vec2(.8,.1),vec2(-.35,.6),vec2(.3,.8),vec2(-.9,-.2),vec2(.65,.6),vec2(-.6,-.6),vec2(.1,-.35),vec2(-.25,.25),vec2(.45,.2),vec2(.9,-.35),vec2(-.05,.95),vec2(.35,-.92),vec2(-.8,.5),vec2(-.4,-.2),vec2(.2,.45),vec2(-.1,-1.));
float shade(float bias, float wide){ vec3 s=l.xyz*.5+.5; float a=hs(gl_FragCoord.xy*.013)*6.283; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); float b=0., m=0.;
  for(int i=0;i<20;i++){ float d=texture(sh,s.xy+R*PD[i]*texel*wide*3.).r; float q=s.z-d; if(q>bias){ b+=q; m+=1.; } }
  if(m<.5) return 0.; float r=clamp(b/m*soft,.12,1.)*wide*3.2, c=0.;
  for(int i=0;i<20;i++){ float d=texture(sh,s.xy+R*PD[i]*texel*r).r; c+=smoothstep(bias,bias*1.6,s.z-d); } return c/20.; }
// a plain weave: round threads going over and under, uneven as real yarn; gives its slope and height
vec3 weave(vec2 q){ vec2 w=q*mat.x; w+=1.1*vec2(fb(vec2(w.x*.045,w.y*.02)+seed),fb(vec2(w.x*.02,w.y*.045)+seed+9.)); vec2 i=floor(w), f=w-i-.5; float s=mod(i.x+i.y,2.)<.5?1.:-1.;
  float wu=.53*(1.+.42*ns(vec2(i.x*7.3+seed,w.y*.13))+.16*ns(vec2(i.x*3.1,w.y*.9))), wv=.53*(1.+.42*ns(vec2(w.x*.13,i.y*7.3+seed))+.16*ns(vec2(w.x*.9,i.y*3.1)));
  float pu=1.-f.x*f.x/wu/wu, pv=1.-f.y*f.y/wv/wv; float hu=pu>0.?sqrt(pu)*.5+s*.24*cos(3.1416*f.y):-1., hv=pv>0.?sqrt(pv)*.5-s*.24*cos(3.1416*f.x):-1.;
  float t=.10*sin((f.y*1.+f.x*3.+i.y)*6.283*1.0), t2=.10*sin((f.x*1.+f.y*3.+i.x)*6.283);
  if(hu>hv) return vec3(-f.x/wu/wu*.5/max(.35,sqrt(max(pu,0.)))+t, -s*.24*3.1416*sin(3.1416*f.y), hu);
  if(hv>-1.) return vec3(s*.24*3.1416*sin(3.1416*f.x), -f.y/wv/wv*.5/max(.35,sqrt(max(pv,0.)))+t2, hv); return vec3(0,0,-.4); }
// leather: rounded pebbles with fine creases between them
vec2 h2(vec2 q){ return vec2(hs(q),hs(q+37.7)); }
float peb(vec2 q){ q+=.35*vec2(ns(q*.6),ns(q*.6+7.)); vec2 i=floor(q), f=q-i; float a=9., b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), d=g+.12+.76*h2(i+g)-f; float e=dot(d,d); if(e<a){ b=a; a=e; } else if(e<b) b=e; } float c=sqrt(b)-sqrt(a); return smoothstep(-.12,.62,c); }
// felted fibres: short soft strands in every direction
float fib(vec2 q){ float s=0.; for(int k=0;k<5;k++){ float a=float(k)*.628+.3; vec2 d=vec2(cos(a),sin(a)); s+=pow(1.-abs(ns(vec2(dot(q,d)*.16,dot(q,vec2(-d.y,d.x))*1.5)+float(k)*17.3))*2.,5.); } return s*.3; }
// height of the surface of every cloth but the woven cotton, in the cloth's own millimetres
float relief(vec2 q, float side){ if(stuff==2) return side<-.5?.5*fb(q*1.1):.62*peb(q*mat.x)+.2*fb(q*.12)+.1*fb(q*.9);
  if(stuff==3) return .55*fb(q*.07+seed)+.32*fb(q*.3)+.62*fib(q*.8); if(stuff==4) return .6*fib(q*1.1)+.25*fb(q*.5); return .1*ns(vec2(q.x*.35,q.y*3.)); }
float dashy(float d,float w){ return 1.-smoothstep(w*.6,w,abs(d)); }
void main(){
  if(kind==3){ vec4 c=texture(img,uv.xy); if(light){ if(c.a<.5) discard; o=vec4(1); return; } if(c.a<.004) discard; o=c; return; }
  vec4 pic=vec4(1); if(cut!=0.){ vec2 iq=vec2((uv.x-line2.x)/line2.y,1.-(uv.y-line2.z)/line2.w); if(cut>2.5) iq.x=clamp(iq.x,.001,.999)*.5+(uv.z<0.?.5:0.); pic=texture(img,iq); if(pic.a<.5) discard; pic.rgb/=pic.a; if(abs(uv.z)<.5||(abs(cut)<1.5&&cut*uv.z<0.)) pic=vec4(1); }
  if(light){ o=vec4(1); return; }
  if(kind==5){ // paper: smooth and even, what is printed on it is on its right side; shows very faintly from behind
    vec3 M=normalize(n); float d=max(0.,dot(M,L)), s=shade(.0016,.8), v=(.72+.302*pow(d,.8))*(1.-.27*s); if(abs(uv.z)<.5) v*=.9; else if(uv.z<0.) v*=wrong;
    o=vec4(min(vec3(v)*vec3(.996,1.,1.003)*pic.rgb,vec3(1)),1)*mat.w; return; } // mat.w under 1: clear, like tape
  if(kind==0){ float s=shade(.0012,1.); float a=mat.y*s*mat.z; o=vec4(vec3(.11,.125,.15)*a,a); return; }
  vec3 N=normalize(n);
  if(kind==2){ // thread: three plies twisted together
    float a=uv.y, tw=fract(a/2.0944+uv.x*mat.x); float r=1.-pow(abs(tw-.5)*2.,3.); float d=max(0.,dot(N,L)); float s=shade(.002,.7);
    float v=.075+.13*r*(.35+.9*d)*(1.-.4*s)+.16*pow(max(0.,dot(reflect(-L,N),normalize(vec3(-.1,-.6,.75)))),9.)*r; v=mix(v,.36+.22*r*(.4+.6*d)*(1.-.4*s),mat.y); o=vec4(vec3(v,v*1.04,v*1.09),1); if(mat.y<.5) o=vec4(vec3(v,v*1.06,v*1.17),1); return; }
  // cloth: uv in mm, uv.z 1 on the right side, -1 on the wrong side, 0 on the cut edge
  vec3 w=weave(uv.xy); float e=abs(uv.z), side=uv.z; vec3 T=normalize(vec3(1,0,0)-N*N.x), B=cross(N,T); if(kind==4){ w=vec3(0,0,.4); }
  float mic=mat.z*(side<-.5?.62:1.); vec2 br=vec2(fb(uv.xy*.021*mat.w+seed)-fb(uv.xy*.021*mat.w+seed+vec2(.06,0)),fb(uv.xy*.021*mat.w+seed)-fb(uv.xy*.021*mat.w+seed+vec2(0,.06)))*1.15*min(1.,mat.w)*(side<-.5?.7:1.);
  vec3 M=normalize(N-(T*w.x+B*w.y)*mic*-1.*vec3(1)*step(.5,e)+T*br.x+B*br.y);
  if(stuff>0 && e>.5){ float t0=relief(uv.xy,side), dx=relief(uv.xy+vec2(.3,0),side)-t0, dy=relief(uv.xy+vec2(0,.3),side)-t0; M=normalize(N-(T*dx+B*dy)*mat.z*3.3+(T*br.x+B*br.y)); w=vec3(0,0,.5);
    if(stuff==1){ // the lining's light lies in long soft bands on the slant
      vec2 q=vec2(dot(uv.xy,vec2(.80,-.60))*.030, dot(uv.xy,vec2(.60,.80))*.0055)+seed; float b0=ns(q), b1=ns(q+vec2(.05,0)); M=normalize(N-(T*dx+B*dy)*mat.z*3.3+(T*.8-B*.6)*(b0-b1)*2.6); } }
  float d=max(0.,dot(M,L)); float s=shade(.0022,1.); float ao=1.-mat.z*smoothstep(.45,-.35,w.z)*step(.5,e)*(side<-.5?.8:1.);
  float am=side<-.5?.60:.52, v=(am+(.985-am)*pow(d,.8)*(1.-.5*s))*ao*(1.-.08*s); if(e<.5) v=mix(.70,.90,d)*(1.-.16*s)*(.985+.03*ns(uv.xy*3.)); vec3 c=vec3(v)*vec3(.995,1.,1.004);
  vec3 E=normalize(vec3(-.1,-.62,.78)); float gl=max(0.,dot(reflect(-L,M),E));
  if(stuff==1 && e>.5){ // lining: smooth and fluid, light runs in soft bands along the folds
    float k=side>0.?1.:.35, turn=1.-abs(dot(N,E)); c=vec3(mix(v*.93,.5+.5*pow(d,1.5),.5*k))*(1.-.10*s); c-=.13*k*smoothstep(.12,.6,turn); c+=k*(.13*pow(gl,5.)+.12*pow(gl,22.)); if(side>0.) c=mix(c,vec3(1),mat.y); }
  if(stuff==2 && e>.5){ float q=relief(uv.xy,side); if(side>0.){ c*=.95+.05*smoothstep(.1,.6,q); c+=.10*pow(gl,10.); } else c*=1.+.07*fb(uv.xy*.9); }
  if(stuff==3){ float q=relief(uv.xy,1.); v=.70+.29*pow(d*.5+.5,1.7); c=vec3(v)*(1.-.17*s)*(.985+.03*clamp(q,-1.,1.)); if(e<.5) c*=.95; }
  if(stuff==4 && e>.5){ float q=relief(uv.xy,side); c=mix(c,vec3(1),.42)*(.97+.05*q); if(side>0.){ // the glue: small shiny dots in even rows
    vec2 g=uv.xy/vec2(9.2,8.); g.x+=mod(floor(g.y),2.)*.5; vec2 f=fract(g)-.5; f*=vec2(9.2,8.); float a=length(f), dot1=1.-smoothstep(1.15,1.75,a); c=mix(c,c*.80,dot1); c+=.42*(1.-smoothstep(.15,.8,length(f-vec2(-.45,.5)))); } }
  if(side<-.5) c*=wrong; // the wrong side is a tone greyer
  if(side>.5) c*=1.-tone; // tone: a cloth a shade greyer than what is laid on it
  if(deep*side>0.) c*=1.-.42*smoothstep(-4.,abs(deep),uv.y); // darker further into an opening: deep mm, + on the right side, − on the wrong
  // chalk lines lie on the wrong side or on the side the clip says
  if(line.w!=0. && (line.w>0.)==(side>0.) && e>.5){ float q=dashy(uv.y-line.x-.08*ns(uv.xy*.3),line.y)*(.74+.3*ns(uv.xy*2.3))*step(line.z,uv.x); c=mix(c,vec3(.42,.43,.45),clamp(q,0.,.78)); }
  o=vec4(min(c,vec3(1))*pic.rgb,1);
}`;

export class Studio {
  constructor(view) {
    this.view = view; this.out = document.createElement('canvas'); this.out.width = W; this.out.height = H; this.ctx = this.out.getContext('2d', { willReadFrequently: true });
    const c = this.c = document.createElement('canvas'); c.width = W * SS; c.height = H * SS;
    const g = this.g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
    const sh = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); return q; };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); g.useProgram(p);
    this.u = new Proxy({}, { get: (o, k) => o[k] ??= g.getUniformLocation(p, k) });
    this.vao = g.createVertexArray(); g.bindVertexArray(this.vao); this.buf = g.createBuffer(); this.idx = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.buf); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.idx);
    for (let i = 0; i < 3; i++) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 36, i * 12); }
    const Z = this.Z = 4096, t = this.st = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT32F, Z, Z, 0, g.DEPTH_COMPONENT, g.FLOAT, null);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    this.fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER, null);
    this.sun();
    this.k = 1; this.items = [];
  }
  // the light, round view.at; call again when the picture has moved
  sun() { const { view } = this;
    // light from the top left, away from us
    const L = view.light || [-.5, .42, .95], n = Math.hypot(...L); this.L = L.map((v) => v / n);
    const [lx, ly, lz] = this.L, r = Math.hypot(lx, ly), X = [-ly / r, lx / r, 0], Y = [-lz * lx / r, -lz * ly / r, r], S = 1 / (view.reach || view.mm * .95), C = view.at || [0, 0, 0], D = 1 / 400;
    this.LM = new Float32Array([X[0] * S, Y[0] * S, -lx * D, 0, X[1] * S, Y[1] * S, -ly * D, 0, X[2] * S, Y[2] * S, -lz * D, 0, -S * (X[0] * C[0] + X[1] * C[1]), -S * (Y[0] * C[0] + Y[1] * C[1]), D * (lx * C[0] + ly * C[1]), 1]);
  }
  // where a point in the room lands in the picture, in pixels
  at(x, y, h) { const v = this.view, q = W / v.mm; return [W / 2 + (x + v.sh * y - v.cx) * q, H / 2 - (v.ky * y + v.kz * h - v.cy) * q]; }
  mesh(v, i, o) { this.items.push({ v, i, ...o }); }
  begin() { this.items = []; }
  // a grid of points as cloth with thickness: P(i, j) -> [x, y, h], uv(i, j) -> mm on the cloth
  cloth(nx, ny, P, uv, o = {}) {
    const t = (o.t ?? .9) / 2, M = nx + 1, n = M * (ny + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), q = new Float32Array(n * 2);
    for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { const a = P(i, j), b = uv(i, j); pos.set(a, k * 3); q.set(b, k * 2); }
    const g = (i, j, c) => pos[(cl(j, 0, ny) * M + cl(i, 0, nx)) * 3 + c];
    for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k += 3) { const a = [0, 1, 2].map((c) => g(i + 1, j, c) - g(i - 1, j, c)), b = [0, 1, 2].map((c) => g(i, j + 1, c) - g(i, j - 1, c)); const N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...N) || 1; for (let c = 0; c < 3; c++) nor[k + c] = N[c] / l; }
    // thick, soft cloth gets round edges: thinner and leaning outwards over the last few millimetres
    const fat = new Float32Array(n).fill(1), lean = new Float32Array(n * 3); if (o.round) for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) for (const [a, b, e] of [[0, j, i - 0], [nx, j, nx - i], [i, 0, j], [i, ny, ny - j]]) { if (e > 9) continue; const d = [0, 1, 2].map((c) => g(a, b, c) - g(i, j, c)), l = Math.hypot(...d), q = 1 - Math.min(1, l / o.round); if (!q) continue; fat[k] *= .5 + .5 * Math.sqrt(1 - q * q); const inn = e ? d.map((v) => v / l) : [0, 1, 2].map((c) => g(i, j, c) - g(a ? (a === nx && b === j ? nx - 1 : i) : (a === 0 && b === j && e === i ? 1 : i), b === ny && a === i ? ny - 1 : b === 0 && a === i ? 1 : j, c)), m = Math.hypot(...inn) || 1; for (let c = 0; c < 3; c++) lean[k * 3 + c] += inn[c] / m * q * 1.1; }
    const V = [], I = [], sgn = o.flip ? -1 : 1; const add = (k, s, side, nn) => { const a = k * 3, z = t * s * fat[k]; V.push(pos[a] + nor[a] * z, pos[a + 1] + nor[a + 1] * z, pos[a + 2] + nor[a + 2] * z, ...(nn || [nor[a] * s + lean[a], nor[a + 1] * s + lean[a + 1], nor[a + 2] * s + lean[a + 2]]), q[k * 2], q[k * 2 + 1], side); return V.length / 9 - 1; };
    for (const s of [1, -1]) { const b = V.length / 9; for (let k = 0; k < n; k++) add(k, s, s * sgn); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * M + i; I.push(a, a + 1, a + M, a + 1, a + M + 1, a + M); } }
    // the cut edge all the way round, and loose ends of thread along it
    const ring = []; for (let i = 0; i < nx; i++) ring.push([i, i + M, 0]); for (let j = 0; j < ny; j++) ring.push([j * M + nx, j * M + nx - 1, 1]); for (let i = nx; i > 0; i--) ring.push([ny * M + i, (ny - 1) * M + i, 2]); for (let j = ny; j > 0; j--) ring.push([j * M, j * M + 1, 3]);
    const outw = ring.map(([a, b]) => { const d = [0, 1, 2].map((c) => pos[a * 3 + c] - pos[b * 3 + c]), l = Math.hypot(...d) || 1; return d.map((v) => v / l); });
    ring.forEach(([a], r) => { const [b] = ring[(r + 1) % ring.length], x = add(a, 1, 0, outw[r]), y = add(b, 1, 0, outw[r]), z = add(a, -1, 0, outw[r]), w = add(b, -1, 0, outw[r]); I.push(x, y, z, y, w, z); });
    const R = rng(o.seed || 5), fr = o.fray ?? 1; ring.forEach(([a, , side], r) => { const [b] = ring[(r + 1) % ring.length], f = fr * (o.frays ? o.frays[side] : 1), L = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]), m = Math.max(1, Math.round((o.den || 1.1) * L)); for (let e = 0; e < m; e++) { const u = R(), z = R(), go = R(), wa = (R() - .5) * 1.1, len = f * (.25 + 2.3 * z * z * z * z) ; if (go < .35 || !f) continue; const w = o.fw || .11, d = outw[r], p = [0, 1, 2].map((c) => mix(pos[a * 3 + c], pos[b * 3 + c], u)), tn = [0, 1, 2].map((c) => (pos[b * 3 + c] - pos[a * 3 + c]) / (L || 1)); const s0 = V.length / 9, N = [nor[a * 3], nor[a * 3 + 1], nor[a * 3 + 2]].map((v) => v * (nor[a * 3 + 2] < 0 ? -1 : 1));
      for (let k = 0; k <= 3; k++) { const g = k / 3 * len, bend = wa * g * (.4 + k * .3); for (const s of [-1, 1]) V.push(...[0, 1, 2].map((c) => p[c] + d[c] * g + tn[c] * (bend + s * w * (1 - .25 * k))), ...N, 0, 0, 0); if (k) { const q0 = s0 + k * 2; I.push(q0 - 2, q0 - 1, q0, q0 - 1, q0 + 1, q0); } } } });
    this.mesh(new Float32Array(V), new Uint32Array(I), { kind: o.paper ? 5 : 1, tex: o.print?.tex, line2: o.print?.box, cut: o.print ? (o.print.back === 'two' ? 3 : o.print.back === 'both' ? 2 : o.print.back ? -1 : 1) : 0, mat: [1 / (o.pitch || .55), o.lift || 0, o.micro ?? .3, o.broad ?? 1], line: o.line || [0, 0, 0, 0], wrong: o.wrong ?? .84, seed: o.seed || 5, stuff: o.stuff, deep: o.deep, tone: o.tone });
  }
  thread(pts, r, o = {}) {
    const V = [], I = [], m = 8; let s = 0; pts.forEach((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], d = [0, 1, 2].map((c) => b[c] - a[c]), l = Math.hypot(...d) || 1, T = d.map((v) => v / l); if (k) s += Math.hypot(...p.map((v, c) => v - pts[k - 1][c]));
      const up = Math.abs(T[2]) > .9 ? [1, 0, 0] : [0, 0, 1], X = [T[1] * up[2] - T[2] * up[1], T[2] * up[0] - T[0] * up[2], T[0] * up[1] - T[1] * up[0]], xl = Math.hypot(...X), x = X.map((v) => v / xl), y = [x[1] * T[2] - x[2] * T[1], x[2] * T[0] - x[0] * T[2], x[0] * T[1] - x[1] * T[0]];
      for (let i = 0; i <= m; i++) { const a = i / m * 6.2832, n = x.map((v, c) => v * Math.cos(a) + y[c] * Math.sin(a)); V.push(...p.map((v, c) => v + n[c] * r), ...n, s, a, 0); if (k && i < m) { const q = k * (m + 1) + i; I.push(q - m - 1, q - m, q, q - m, q + 1, q); } } });
    this.mesh(new Float32Array(V), new Uint32Array(I), { kind: 2, mat: [o.twist || .55 / r, o.grey ? 1 : 0, 0, 0] });
  }
  // a drawing standing in the room, facing us, at depth y: corners in mm (x, h)
  board(tex, y, [x0, h0], [x1, h1], [x2, h2], [x3, h3], o = {}) { this.mesh(new Float32Array([x0, y, h0, 0, -1, 0, 0, 0, 0, x1, y, h1, 0, -1, 0, 1, 0, 0, x2, y, h2, 0, -1, 0, 1, 1, 0, x3, y, h3, 0, -1, 0, 0, 1, 0]), new Uint32Array([0, 1, 2, 0, 2, 3]), { kind: 3, tex, ...o }); }
  texture(canvas) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, canvas); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); return t; }
  // what is printed or drawn on a cloth or paper: a canvas laid over x0–x1, y0–y1 of its own millimetres. Ink multiplies; clear parts are holes, so a piece can lie loose
  // in its sheet. paint(g) draws in millimetres with y away from us; call again to change it. k: pixels a millimetre; back: on the wrong side
  // back 'two': paint(g, side) is called for each side of the cloth, 1 the right and -1 the wrong, and each gets its own picture
  print([x0, y0, x1, y1], k, paint, back) { const two = back === 'two', c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * k) * (two ? 2 : 1); c.height = Math.round((y1 - y0) * k); const g = c.getContext('2d'), gl = this.g, p = { box: [x0, x1 - x0, y0, y1 - y0], back, tex: null };
    p.paint = (f) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, -k, -x0 * k, y1 * k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = g.fillStyle = INK; if (two) for (const s of [1, -1]) { const d = s > 0 ? 0 : c.width / 2; g.save(); g.setTransform(k, 0, 0, -k, -x0 * k + d, y1 * k); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); f(g, s); g.restore(); } else f(g); if (p.tex) gl.deleteTexture(p.tex); p.tex = this.texture(c); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); return p; };
    return p.paint(paint); }
  render({ table = .24 } = {}) {
    const { g, u, view: v } = this, aspect = H / W, half = v.mm / 2;
    if (table) { const R = v.mm * 1.6, [a, b] = v.at || [0, 0]; this.items.unshift({ v: new Float32Array([[-R, -R], [R, -R], [R, R], [-R, R]].flatMap(([x, y]) => [a + x, b + y, v.floor || 0, 0, 0, 1, 0, 0, 0])), i: new Uint32Array([0, 1, 2, 0, 2, 3]), kind: 0, mat: [0, table, 1, 0], ghost: 1 }); }
    g.uniform4f(u.cam, 1, v.sh, v.ky, v.kz); g.uniform4f(u.cen, v.cx, v.cy, half, half * aspect); g.uniformMatrix4fv(u.LM, false, this.LM); g.uniform3fv(u.L, this.L); g.uniform1i(u.sh, 0); g.uniform1i(u.img, 1); g.uniform1f(u.texel, 1 / this.Z * (this.Z / 1000)); g.uniform1f(u.soft, v.soft || 14);
    const go = (light) => { g.uniform1i(u.light, light); for (const m of this.items) { if (light && (m.ghost || m.noshadow)) continue; g.uniform1i(u.kind, m.kind); g.uniform1i(u.stuff, m.stuff || 0); g.uniform4fv(u.mat, m.mat || [0, 0, 0, 0]); g.uniform4fv(u.line, m.line || [0, 0, 0, 0]); g.uniform1f(u.wrong, m.wrong || 1); g.uniform1f(u.cut, m.cut || 0); g.uniform4fv(u.line2, m.line2 || [0, 1, 0, 1]); g.uniform1f(u.seed, m.seed || 0); g.uniform1f(u.deep, m.deep || 0); g.uniform1f(u.tone, m.tone || 0); if (m.tex) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, m.tex); } g.depthMask(!m.ghost); g.bufferData(g.ARRAY_BUFFER, m.v, g.STREAM_DRAW); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.i, g.STREAM_DRAW); g.drawElements(g.TRIANGLES, m.i.length, g.UNSIGNED_INT, 0); } g.depthMask(true); };
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.disable(g.BLEND);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, null); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.Z, this.Z); g.clear(g.DEPTH_BUFFER_BIT); go(true);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W * SS, H * SS); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.st); go(false);
  }
  // where cloth runs out of the picture it fades, so there is never a hard frame
  fade(px) { const x = this.ctx; x.save(); x.globalCompositeOperation = 'destination-in'; for (const [a, b, c, d] of [[0, 0, px, 0], [W, 0, W - px, 0], [0, 0, 0, px], [0, H, 0, H - px]]) { const g = x.createLinearGradient(a, b, c, d); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${ss(0, 1, i / 8)})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.restore(); }
  flush() { this.ctx.imageSmoothingQuality = 'high'; this.ctx.drawImage(this.c, 0, 0, W, H); }
}
// a drawn part as a picture: ink outlines and pen strokes as on the canvas; box in the drawing's units
export const drawing = (box, k, paint) => { const c = document.createElement('canvas'); c.width = Math.round(box[2] * k); c.height = Math.round(box[3] * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(-box[0], -box[1]); g.lineJoin = g.lineCap = 'round'; paint(g); return c; };
export const INK = '#1C2026';
