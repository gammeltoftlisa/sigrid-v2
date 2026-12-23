'use client'

import { useEffect, useRef } from 'react'

import { along, at, inset, partOf, place, progress, type Item, type Material, type Scene, type V2, type View } from './scene'
import { drawPin, drawTool, drawRuler } from './tools'

/**
 * A step's film, played on a cutting table: the stage on the guide's right. One WebGL canvas draws the mat and the
 * cloth (white cotton with the login's weave, alive: it breathes, folds over in one even movement with air under
 * it, and casts a soft shadow where it lifts); a 2D canvas over it draws what's held in the hand and what's on top
 * (the tool, the pins, the labels), always the same size on screen, whatever the camera does.
 *
 * The camera looks down at the table from low in front, a little tilted, and follows the scene's view. The film
 * plays, the result rests, and it plays again. With reduced motion the result simply lies there. `time` freezes it
 * at one moment (for checking frames).
 */

const SEGS = 64
const REST_S = 2.6
const TILT = 0.5
const FOLDS = 4
const MATS: Material[] = ['cotton', 'lining', 'wadding', 'paper', 'zip']

const VERTEX = `#version 300 es
precision highp float;
in vec2 a;
uniform vec4 uBox;          // the item's outline box: left, top, width, height (cm)
uniform vec2 uPos;
uniform float uRot, uLift, uLayer, uLoose, uT, uSeed, uPass, uThick;
uniform vec2 uFoldAt[${FOLDS}];
uniform vec2 uFoldN[${FOLDS}];
uniform float uFoldA[${FOLDS}];
uniform float uFlip, uFlipCy;
uniform vec4 uCam;          // centre x, y, focal (px), distance (cm)
uniform vec2 uView;         // canvas size, px
uniform vec2 uDepth;        // near, far
out vec2 vUV;
out vec2 vLocal;
out vec3 vWorld;
out float vZ;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
vec4 project(vec3 w){
  float X=w.x-uCam.x, Y=w.y-uCam.y, Z=w.z;
  float s=sin(${TILT}), c=cos(${TILT});
  float depth=uCam.w-Y*s-Z*c;
  float sy=Y*c-Z*s;
  float nz=(depth-uDepth.x)/(uDepth.y-uDepth.x)*2.-1.;
  return vec4(2.*X*uCam.z/uView.x, -2.*sy*uCam.z/uView.y, nz*depth, depth);
}
void main(){
  vec2 uv=a;
  vec2 p=uBox.xy+uv*uBox.zw;
  vUV=uv; vLocal=p;
  // Cloth that isn't held down breathes: slow, broad swells, most at the edges, the middle down
  vec2 e=min(uv,1.-uv)*uBox.zw;
  float edge=1.-smoothstep(0.,6.,min(e.x,e.y));
  float z=uLoose*(.18*edge*(noise(p*.09+vec2(uT*.12,uSeed))+.25*sin(uT*.6+p.x*.12+uSeed))+.05*noise(p*.2-uT*.08));
  z=max(z,0.)+uThick*.12;
  vec2 xy=p;
  // Folds, one after another: the far side of each line turns over it, with air under it as it goes
  for(int i=0;i<${FOLDS};i++){
    float ang=uFoldA[i]*3.14159265;
    if(ang<=0.) continue;
    vec2 n=uFoldN[i];
    float s=dot(xy-uFoldAt[i],n);
    if(s<=0.) continue;
    float along=dot(xy-uFoldAt[i],vec2(-n.y,n.x));
    float s2=s*cos(ang)-z*sin(ang);
    float z2=s*sin(ang)+z*cos(ang);
    // The moving cloth billows a little, softly, and settles flat as it lands
    z2+=sin(ang)*min(s,8.)*.12*(.6+.4*sin(along*.25+uT*1.6+uSeed));
    xy+=(s2-s)*n;
    z=z2+.12*sin(ang*.5);
  }
  if(uFlip>0.){
    float f=uFlip*3.14159265;
    float d=xy.y-uFlipCy;
    xy.y=uFlipCy+d*cos(f);
    z=z*cos(f)-d*sin(f)+sin(f)*2.;
  }
  float r=radians(uRot);
  vec3 w=vec3(uPos+vec2(xy.x*cos(r)-xy.y*sin(r), xy.x*sin(r)+xy.y*cos(r)), z+uLift+uLayer*.35);
  if(uPass<.5){
    // The shadow, on the table, falling down and to the right of where it has lifted
    vZ=w.z;
    w.xy+=vec2(.35,.5)*w.z;
    w.z=-.01;
  } else vZ=w.z;
  vWorld=w;
  gl_Position=project(w);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUV;
in vec2 vLocal;
in vec3 vWorld;
in float vZ;
uniform sampler2D uTex;
uniform float uPass, uAlpha, uFront, uBack, uThick;
uniform vec3 uInk;
out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
// The surface of each material, before the marks on it
vec3 surface(float m, vec2 p){
  if(m<.5||m>.5&&m<1.5){
    // Cotton: warm white, a plain weave you can see, a light weft so it shimmers a little
    vec3 col=vec3(.985,.978,.962);
    vec2 g=p*7.;
    vec2 cell=floor(g);
    float over=mod(cell.x+cell.y,2.);
    vec2 f=fract(g)-.5;
    float rnd=over>.5?1.-f.x*f.x*3.2:1.-f.y*f.y*3.2;
    float slub=over>.5?noise(vec2(cell.x*.7,cell.y*.06)):noise(vec2(cell.x*.06,cell.y*.7));
    float fine=1.-smoothstep(.35,1.,length(fwidth(g)));
    col*=1.+((rnd-.75)*.07+(slub-.5)*.05)*fine;
    col*=1.+(noise(p*vec2(24.,1.2))+noise(p*vec2(1.2,24.))-1.)*.025;
    if(m>.5){
      // Lining: the same cotton with a small dot, so the layers read apart
      vec2 d=p/1.1; d.x+=mod(floor(d.y),2.)*.5;
      float r=length(fract(d)-.5);
      float aa=fwidth(d.x)*.8;
      col=mix(col,vec3(.83,.79,.72),(1.-smoothstep(.12-aa,.12+aa,r))*.8);
    }
    return col;
  }
  if(m<2.5){
    // Wadding: cream, matt, soft clouds of fibre
    return vec3(.965,.95,.915)*(1.+(noise(p*1.1)-.5)*.035+(noise(p*5.)-.5)*.03);
  }
  if(m<3.5) return vec3(1.)*(1.+(noise(p*14.)-.5)*.012);
  // A zip: dark tape, and the teeth along its middle
  float w=abs(fract(vUV.y)-.5);
  vec3 tape=vec3(.23,.21,.19)*(1.+(noise(p*vec2(30.,3.))-.5)*.15);
  float teeth=step(abs(vUV.y-.5),.13)*step(.5,fract(p.x*3.2));
  return mix(tape,vec3(.66,.63,.58),teeth);
}
void main(){
  vec4 tex=texture(uTex,vUV);
  if(uPass<.5){
    // A soft shadow, only where the cloth has lifted
    float m=texture(uTex,vUV,3.).a;
    float a=m*smoothstep(.05,2.5,vZ)*.16*uAlpha;
    o=vec4(vec3(.12,.11,.1)*a,a);
    return;
  }
  float aa=fwidth(tex.a)*.6+.02;
  float alpha=smoothstep(.5-aa,.5+aa,tex.a);
  if(alpha<=.001) discard;
  vec3 n=normalize(cross(dFdx(vWorld),dFdy(vWorld)));
  if(n.z<0.) n=-n;
  // The table is seen with y turned over, so the side facing up is the one WebGL calls the back
  bool up=!gl_FrontFacing;
  float m=up?uFront:uBack;
  vec3 col=surface(m,vLocal);
  // Soft light from the top left, wrapped far round: cotton scatters, it never shines
  vec3 L=normalize(vec3(-.4,-.55,.75));
  float d=(dot(n,L)+.55)/1.55;
  // Paper is flat and bright; cloth takes the light a little more
  col*=m>2.5&&m<3.5?.9+.12*d:.8+.24*d;
  // The other side, seen when it turns over, a little in its own shadow
  if(!up) col*=.93;
  // Marks on it: chalk, stitches, printed lines
  col*=tex.rgb;
  o=vec4(col*alpha*uAlpha,alpha*uAlpha);
}`

/** The mat under it all: the cutting mat's squares, 1 cm and 5 cm, in the page's own tones */
const MAT_VERTEX = `#version 300 es
precision highp float;
in vec2 a;
uniform vec4 uCam;
uniform vec2 uView, uDepth;
uniform float uSize;
out vec2 vP;
void main(){
  vec2 p=uCam.xy+(a-.5)*uSize;
  vP=p;
  float X=p.x-uCam.x, Y=p.y-uCam.y;
  float s=sin(${TILT}), c=cos(${TILT});
  float depth=max(uCam.w-Y*s,1.);
  float nz=(depth-uDepth.x)/(uDepth.y-uDepth.x)*2.-1.;
  gl_Position=vec4(2.*X*uCam.z/uView.x,-2.*Y*c*uCam.z/uView.y,min(nz,.999)*depth,depth);
}`
const MAT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vP;
uniform vec3 uBase, uLine;
out vec4 o;
float grid(vec2 p,float step,float w){vec2 g=abs(fract(p/step-.5)-.5)*step;vec2 f=fwidth(p)*.8;vec2 l=1.-smoothstep(w-f,w+f,g);return max(l.x,l.y);}
void main(){
  float fine=grid(vP,1.,.015)*(1.-smoothstep(.12,.4,length(fwidth(vP))));
  float major=grid(vP,5.,.03);
  vec3 col=mix(uBase,uLine,max(fine*.1,major*.22));
  o=vec4(col,1.);
}`

type Prepared = {
  item: Item
  tex: WebGLTexture
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  box: [number, number, number, number]
  /** How far each mark was drawn last, so the texture is drawn again only when something changed */
  drawn: string | null
}

function bounds(item: Item): [number, number, number, number] {
  const xs = item.shape.map((p) => p[0]), ys = item.shape.map((p) => p[1])
  const pad = 0.4
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad
  return [x0, y0, Math.max(...xs) - x0 + pad, Math.max(...ys) - y0 + pad]
}

function css(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}
/** Any CSS colour, as 0–1 rgb, through the browser */
function rgbOf(colour: string): [number, number, number] {
  const c = document.createElement('canvas').getContext('2d')!
  c.fillStyle = colour
  c.fillRect(0, 0, 1, 1)
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

/** The item's outline and its marks, on its texture: alpha is the cloth, rgb darkens where something is drawn */
function paint(p: Prepared, t: number) {
  const { item, ctx, canvas, box } = p
  const k = canvas.width / box[2]
  const state = (item.marks ?? []).map((m) => progress(t, m.start, m.end).toFixed(3)).join(',')
  if (state === p.drawn) return false
  p.drawn = state
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k)
  const path = (pts: V2[], close = true) => {
    const d = new Path2D()
    pts.forEach((q, i) => (i ? d.lineTo(q[0], q[1]) : d.moveTo(q[0], q[1])))
    if (close) d.closePath()
    return d
  }
  ctx.fillStyle = '#fff'
  ctx.fill(path(item.shape))
  ctx.globalCompositeOperation = 'destination-out'
  // A hole is a touch smaller than the piece it leaves, so the two lie seamlessly until the piece is lifted out
  for (const h of item.holes ?? []) ctx.fill(path(inset(h, 0.18)))
  ctx.globalCompositeOperation = 'source-atop'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const m of item.marks ?? []) {
    const done = partOf(m.path, progress(t, m.start, m.end))
    if (done.length < 2) continue
    const line = path(done, false)
    ctx.setLineDash([])
    if (m.kind === 'stitch') {
      ctx.strokeStyle = 'rgba(40,34,28,.9)'
      ctx.lineWidth = 0.09
      ctx.setLineDash([0.32, 0.14])
    } else if (m.kind === 'hand') {
      ctx.strokeStyle = 'rgba(40,34,28,.85)'
      ctx.lineWidth = 0.08
      ctx.setLineDash([0.25, 0.45])
    } else if (m.kind === 'chalk') {
      ctx.strokeStyle = 'rgba(120,128,140,.75)'
      ctx.lineWidth = 0.14
    } else if (m.kind === 'print') {
      ctx.strokeStyle = 'rgba(33,28,22,.95)'
      ctx.lineWidth = 0.08
    } else if (m.kind === 'print-dashed') {
      ctx.strokeStyle = 'rgba(33,28,22,.7)'
      ctx.lineWidth = 0.05
      ctx.setLineDash([0.4, 0.3])
    } else if (m.kind === 'zip') {
      ctx.strokeStyle = 'rgba(70,64,58,1)'
      ctx.lineWidth = 2.2
      ctx.stroke(line)
      ctx.strokeStyle = 'rgba(160,152,142,1)'
      ctx.lineWidth = 0.6
      ctx.setLineDash([0.18, 0.14])
    } else {
      ctx.strokeStyle = 'rgba(150,140,128,.35)'
      ctx.lineWidth = 0.12
    }
    ctx.stroke(line)
  }
  ctx.globalCompositeOperation = 'source-over'
  return true
}

/** The finished thing's photo, for a scene that ends with it */
const photos = new Map<string, HTMLImageElement>()
function photo(src: string) {
  let img = photos.get(src)
  if (!img) {
    img = new Image()
    img.src = src
    photos.set(src, img)
  }
  return img.complete && img.naturalWidth ? img : null
}

export function GuideStage({ scene, time, label }: { scene: Scene; time?: number; label: string }) {
  const glRef = useRef<HTMLCanvasElement>(null)
  const topRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef(scene)
  const timeRef = useRef(time)
  const startRef = useRef(0)
  // A new step starts its film from the beginning
  useEffect(() => {
    sceneRef.current = scene
    startRef.current = performance.now()
  }, [scene])
  useEffect(() => {
    timeRef.current = time
  }, [time])

  useEffect(() => {
    const canvas = glRef.current, top = topRef.current
    const gl = canvas?.getContext('webgl2', { antialias: true, premultipliedAlpha: true, alpha: true })
    const ctx2 = top?.getContext('2d')
    if (!canvas || !top || !gl || !ctx2) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh))
      return sh
    }
    const link = (vs: string, fs: string) => {
      const pr = gl.createProgram()!
      gl.attachShader(pr, compile(gl.VERTEX_SHADER, vs))
      gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, fs))
      gl.linkProgram(pr)
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(pr))
      return pr
    }
    const cloth = link(VERTEX, FRAGMENT)
    const mat = link(MAT_VERTEX, MAT_FRAGMENT)

    const verts: number[] = []
    for (let j = 0; j <= SEGS; j++) for (let i = 0; i <= SEGS; i++) verts.push(i / SEGS, j / SEGS)
    const idx: number[] = []
    for (let j = 0; j < SEGS; j++)
      for (let i = 0; i < SEGS; i++) {
        const q = j * (SEGS + 1) + i
        idx.push(q, q + 1, q + SEGS + 1, q + 1, q + SEGS + 2, q + SEGS + 1)
      }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const vb = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vb)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    for (const pr of [cloth, mat]) {
      const loc = gl.getAttribLocation(pr, 'a')
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    }
    const ib = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)

    const uC = (n: string) => gl.getUniformLocation(cloth, n)
    const uM = (n: string) => gl.getUniformLocation(mat, n)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    let W = 1, H = 1, dpr = 1
    const layout = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = Math.max(r.width, 1)
      H = Math.max(r.height, 1)
      for (const c of [canvas, top]) {
        c.width = Math.round(W * dpr)
        c.height = Math.round(H * dpr)
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(canvas)

    // Each scene's items, with their textures, made when the scene arrives
    let prepared: Prepared[] = []
    let preparedFor: Scene | null = null
    const prepare = (s: Scene) => {
      for (const p of prepared) gl.deleteTexture(p.tex)
      prepared = s.items.map((item) => {
        const box = bounds(item)
        const c = document.createElement('canvas')
        const scale = 1024 / Math.max(box[2], box[3])
        c.width = Math.max(4, Math.round(box[2] * scale))
        c.height = Math.max(4, Math.round(box[3] * scale))
        const tex = gl.createTexture()!
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        return { item, tex, canvas: c, ctx: c.getContext('2d')!, box, drawn: null }
      })
      preparedFor = s
    }

    let frame = 0
    const render = (now: number) => {
      const s = sceneRef.current
      if (s !== preparedFor) prepare(s)
      const fixed = timeRef.current
      const loop = s.duration + REST_S
      const t = fixed !== undefined ? fixed : still ? s.duration : ((now - startRef.current) / 1000) % loop
      const clock = fixed !== undefined ? fixed : now / 1000

      // The camera: what the scene looks at, as wide as it says, whichever way the stage is shaped
      const [cx, cy, span] = at<View>(s.camera, t, [0, 0, 40])
      const D = span * 1.8
      const f = (Math.min(W, H) * D) / span
      const near = D * 0.2, far = D * 3
      const sn = Math.sin(TILT), cs = Math.cos(TILT)
      const project = (x: number, y: number, z: number): [number, number] => {
        const X = x - cx, Y = y - cy
        const depth = D - Y * sn - z * cs
        return [W / 2 + (X * f) / depth, H / 2 + ((Y * cs - z * sn) * f) / depth]
      }

      gl.clearColor(0, 0, 0, 0)
      gl.clearDepth(1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.bindVertexArray(vao)

      // The mat
      gl.disable(gl.DEPTH_TEST)
      gl.useProgram(mat)
      gl.uniform4f(uM('uCam'), cx, cy, f, D)
      gl.uniform2f(uM('uView'), W, H)
      gl.uniform2f(uM('uDepth'), near, far)
      gl.uniform1f(uM('uSize'), span * 3)
      gl.uniform3fv(uM('uBase'), rgbOf(css('--soft-fill', '#f3f4f5')))
      gl.uniform3fv(uM('uLine'), rgbOf(css('--app-text-soft', '#6b6052')))
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)

      // The cloth: shadows first, then the pieces from the bottom up
      gl.useProgram(cloth)
      gl.uniform4f(uC('uCam'), cx, cy, f, D)
      gl.uniform2f(uC('uView'), W, H)
      gl.uniform2f(uC('uDepth'), near, far)
      gl.uniform1f(uC('uT'), clock)
      gl.uniform1i(uC('uTex'), 0)
      const order = [...prepared].sort((a, b) => a.item.layer - b.item.layer)
      for (const pass of [0, 1]) {
        if (pass === 0) gl.disable(gl.DEPTH_TEST)
        else {
          gl.enable(gl.DEPTH_TEST)
          gl.depthFunc(gl.LEQUAL)
        }
        gl.uniform1f(uC('uPass'), pass)
        for (const p of order) {
          const it = p.item
          const alpha = 1 - at(it.gone, t, 0)
          if (alpha <= 0.001) continue
          gl.activeTexture(gl.TEXTURE0)
          gl.bindTexture(gl.TEXTURE_2D, p.tex)
          if (paint(p, t)) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.canvas)
            gl.generateMipmap(gl.TEXTURE_2D)
          }
          const pos = at(it.pos, t, [0, 0] as V2)
          gl.uniform4f(uC('uBox'), ...p.box)
          gl.uniform2f(uC('uPos'), pos[0], pos[1])
          gl.uniform1f(uC('uRot'), at(it.rot, t, 0))
          gl.uniform1f(uC('uLift'), at(it.lift, t, 0))
          gl.uniform1f(uC('uLayer'), it.layer)
          gl.uniform1f(uC('uLoose'), still ? 0 : (it.loose ?? 0.35))
          gl.uniform1f(uC('uThick'), it.thick ?? 0)
          gl.uniform1f(uC('uSeed'), it.id.length * 3.7)
          gl.uniform1f(uC('uAlpha'), alpha)
          gl.uniform1f(uC('uFront'), MATS.indexOf(it.material))
          gl.uniform1f(uC('uBack'), MATS.indexOf(it.back ?? it.material))
          const fa: number[] = [], fn: number[] = [], fg: number[] = []
          for (let i = 0; i < FOLDS; i++) {
            const fold = it.folds?.[i]
            fa.push(...(fold?.at ?? [0, 0]))
            fn.push(...(fold?.normal ?? [1, 0]))
            fg.push(fold ? at(fold.angle, t, 0) : 0)
          }
          gl.uniform2fv(uC('uFoldAt'), fa)
          gl.uniform2fv(uC('uFoldN'), fn)
          gl.uniform1fv(uC('uFoldA'), fg)
          const ys = it.shape.map((q) => q[1])
          gl.uniform1f(uC('uFlip'), at(it.flip, t, 0))
          gl.uniform1f(uC('uFlipCy'), (Math.min(...ys) + Math.max(...ys)) / 2)
          gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
        }
      }

      // Over it: the pins, the labels and the tool, in screen pixels
      ctx2.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2.clearRect(0, 0, W, H)
      const ink = css('--app-text', '#211c16')
      const paper = css('--app-panel', '#ffffff')
      for (const pin of s.pins ?? []) {
        if (t < pin.in) continue
        const k = Math.min((t - pin.in) / 0.3, 1)
        const out = pin.out !== undefined ? Math.min(Math.max((t - pin.out) / 0.3, 0), 1) : 0
        if (out >= 1) continue
        const [x, y] = project(pin.at[0], pin.at[1], 0.6)
        drawPin(ctx2, x, y, pin.angle, k, 1 - out, ink, paper)
      }
      // One hand: the same tool used again soon after glides over to its next line instead of going and coming back
      const uses = [...(s.tools ?? [])].sort((p, q) => p.start - q.start)
      for (let i = 0; i < uses.length; i++) {
        const use = uses[i]
        if (use.tool === 'ruler') {
          const enter = 0.12
          if (t < use.start - enter || t > use.end + enter) continue
          const a = Math.min((t - (use.start - enter)) / enter, 1, (use.end + enter - t) / enter)
          drawRuler(ctx2, project, use.path[0], use.path[use.path.length - 1], a, ink, paper)
          continue
        }
        const prev = uses.slice(0, i).reverse().find((u) => u.tool === use.tool)
        const next = uses.slice(i + 1).find((u) => u.tool === use.tool)
        const chainedIn = !!prev && use.start - prev.end < 1.5
        const chainedOut = !!next && next.start - use.end < 1.5
        const enter = 0.45
        const from = chainedIn ? use.start : use.start - enter
        const to = chainedOut ? next!.start : use.end + enter
        if (t < from || t >= to) continue
        const a = Math.min(chainedIn ? 1 : (t - from) / enter, chainedOut ? 1 : (use.end + enter - t) / enter, 1)
        let p: V2, heading: number
        const working = t >= use.start && t <= use.end
        if (t > use.end && chainedOut) {
          // Between two lines: lifted over to where the next one starts
          const k = (t - use.end) / Math.max(next!.start - use.end, 1e-6)
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
          const p0 = use.path[use.path.length - 1], p1 = next!.path[0]
          p = [p0[0] + (p1[0] - p0[0]) * e, p0[1] + (p1[1] - p0[1]) * e]
          const h0 = along(use.path, 1).angle, h1 = along(next!.path, 0).angle
          const dh = Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0))
          const ang = h0 + dh * e
          const [x, y] = project(p[0], p[1], 0.8)
          const [x2, y2] = project(p[0] + Math.cos(ang), p[1] + Math.sin(ang), 0.8)
          heading = Math.atan2(y2 - y, x2 - x)
          drawTool(ctx2, use.tool, x, y, heading, clock, false, 1, ink, paper)
          continue
        }
        const k = progress(t, use.start, use.end)
        const here = along(use.path, k)
        p = here.p
        const [x, y] = project(p[0], p[1], 0.8)
        const [x2, y2] = project(p[0] + Math.cos(here.angle), p[1] + Math.sin(here.angle), 0.8)
        heading = Math.atan2(y2 - y, x2 - x)
        // It comes in from behind and leaves ahead, sliding, as a hand moves it
        const slide = (1 - a) * 40 * (t < use.start ? -1 : 1)
        drawTool(ctx2, use.tool, x + Math.cos(heading) * slide, y + Math.sin(heading) * slide, heading, clock, working, a, ink, paper)
      }
      ctx2.font = `500 12px ${css('--font-sans', 'system-ui')}`
      ctx2.textBaseline = 'middle'
      for (const it of s.items) {
        const alpha = 1 - at(it.gone, t, 0)
        for (const l of it.labels ?? []) {
          const show = at(l.show, t, 0) * alpha
          if (show <= 0.01) continue
          const [wx, wy, wz] = place(it, l.at, t)
          const [x, y] = project(wx, wy, wz + 0.3)
          const w = ctx2.measureText(l.text).width + 16
          ctx2.globalAlpha = show
          ctx2.fillStyle = paper
          ctx2.shadowColor = 'rgba(20,16,12,.14)'
          ctx2.shadowBlur = 8
          ctx2.beginPath()
          ctx2.roundRect(x - w / 2, y - 11, w, 22, 11)
          ctx2.fill()
          ctx2.shadowBlur = 0
          ctx2.fillStyle = ink
          ctx2.textAlign = 'center'
          ctx2.fillText(l.text, x, y + 0.5)
          ctx2.globalAlpha = 1
        }
      }
      if (s.photo) {
        const show = at(s.photo.show, t, 0)
        const img = photo(s.photo.src)
        if (img && show > 0.01) {
          const side = Math.min(W, H) * 0.78
          const w = img.naturalWidth >= img.naturalHeight ? side : (side * img.naturalWidth) / img.naturalHeight
          const h = img.naturalWidth >= img.naturalHeight ? (side * img.naturalHeight) / img.naturalWidth : side
          ctx2.globalAlpha = show
          ctx2.save()
          ctx2.shadowColor = 'rgba(20,16,12,.16)'
          ctx2.shadowBlur = 24
          ctx2.beginPath()
          ctx2.roundRect((W - w) / 2, (H - h) / 2, w, h, 12)
          ctx2.fillStyle = paper
          ctx2.fill()
          ctx2.shadowBlur = 0
          ctx2.clip()
          ctx2.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
          ctx2.restore()
          ctx2.globalAlpha = 1
        }
      }
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (document.hidden) return
      render(now)
    }
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      for (const p of prepared) gl.deleteTexture(p.tex)
      gl.deleteProgram(cloth)
      gl.deleteProgram(mat)
      gl.deleteBuffer(vb)
      gl.deleteBuffer(ib)
      gl.deleteVertexArray(vao)
    }
  }, [])

  return (
    <div role="img" aria-label={label} className="guide-stage">
      <canvas ref={glRef} aria-hidden className="guide-stage-canvas" />
      <canvas ref={topRef} aria-hidden className="guide-stage-canvas" />
    </div>
  )
}
