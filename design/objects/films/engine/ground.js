// Dark mode: a finished picture (clear background) laid on a dark ground. Cloth and tools stay white, eased down a little so they don't glare,
// and ink with nothing pale beside it, only the ground (a thread in the air, an arrow, the bubble's line) turns light, so it can be seen. Ink that edges a tool or lies along a cloth gets a fine pale line towards the ground. On cloth the same thread is ink.
// window.GROUND is the ground's colour (render.mjs sets it from GROUND=…); on white nothing here runs.
const EASE = .9, LIGHT = [.945, .953, .941], VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}', FS = `precision highp float;varying vec2 u;uniform sampler2D s;uniform vec2 px;uniform vec3 ground,light;
float lum(vec4 c){return c.a>.004?dot(c.rgb/c.a,vec3(.3,.59,.11)):0.;}
void main(){vec4 c=texture2D(s,u);float cov=0.,pale=0.,near=c.a,edge=0.;
for(int i=0;i<16;i++){float q=float(i)*.392699;vec2 d=vec2(cos(q),sin(q))*px;for(int j=1;j<4;j++){vec4 e=texture2D(s,u+d*float(j)*5.);float a=smoothstep(.45,.85,e.a);cov+=a;pale+=a*smoothstep(.35,.6,lum(e));}near=max(near,texture2D(s,u+d*1.5).a);edge+=1.-smoothstep(.2,.7,texture2D(s,u+d*2.6).a);}
vec3 k=c.a>.004?c.rgb/c.a:vec3(0.);
float t=max((1.-smoothstep(.02,.16,pale/48.))*(1.-smoothstep(.8,.97,cov/48.)),.6*smoothstep(.12,.4,edge/16.))*smoothstep(.5,.85,near)*(1.-smoothstep(.3,.55,lum(c)));
gl_FragColor=vec4(mix(ground,mix(k,light,t)*${EASE},c.a),1.);}`;
let G;
const make = () => { const c = document.createElement('canvas'), g = c.getContext('webgl', { alpha: false, preserveDrawingBuffer: true, premultipliedAlpha: false }), P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(P, h); }
  g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); g.useProgram(P); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); return { c, g, P }; };
export const isDark = () => /^#[0-4]/.test(globalThis.GROUND || '#fff');
export const LIGHT_INK = '#D9DBD8';
// the picture on the ground, or the picture itself when the ground is white. The canvas is used again: draw it before asking for the next
export const onGround = (src) => { if (!isDark()) return src; G ??= make(); const { c, g, P } = G; if (c.width !== src.width || c.height !== src.height) { c.width = src.width; c.height = src.height; } g.viewport(0, 0, c.width, c.height);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); const u = (n) => g.getUniformLocation(P, n), h = globalThis.GROUND, k = c.width / 1280; g.uniform2f(u('px'), k / c.width, k / c.height); g.uniform3f(u('ground'), ...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)); g.uniform3f(u('light'), ...LIGHT); g.drawArrays(g.TRIANGLES, 0, 3); return c; };
