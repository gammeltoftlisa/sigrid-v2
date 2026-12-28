'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'

/**
 * The piece of cloth on the cutting table, in real 3D. One WebGL canvas over the whole table draws a fine mesh,
 * projected with exactly the camera the CSS gives the mat, so it lies precisely on its square.
 *
 * A piece rises off the table as it fades in, and lies down again as it fades out while the next one rises
 * somewhere else, so the table is always gently moving. Loose, its edges and corners lift on a soft spring and
 * settle a little buckled, while the middle stays down, the way cloth lies. A faint shadow on the mat shows it.
 *
 * Every other piece is a photo of a garment instead, lying flat and filling its square exactly; it fades in and out.
 *
 * The cloth is matte cotton: soft light from the top left, a woven weave you can see, a print, and an edge cut
 * with pinking shears, the way a sewer cuts cotton. The garment is drawn on it in white, line by line.
 *
 * The pointer is a breath of wind from its side of the cloth: from the left when it's to the left, from the right
 * when it's to the right. The edge facing it lifts, broad swells roll away across it, and when the pointer stops
 * it settles without swinging back. Over the cloth itself the wind gently loses its side rather than flipping.
 * With reduced motion it lies still, loose and drawn. Without WebGL 2, the caller shows a flat square instead.
 */

export type ClothDrawing = { lines: string[]; thin: string[]; folds: string[] }
/** The print on the cloth */
export type ClothKind = 'plain' | 'dots' | 'stripes' | 'gingham'
const KINDS: ClothKind[] = ['plain', 'dots', 'stripes', 'gingham']
/** A piece is a cloth with a garment drawn on it, or, with `photo`, a garment's photo filling its square */
export type ClothPiece = { key: number; col: number; row: number; life: number; colour: string; deep: string; kind: ClothKind; seed: number; drawing: ClothDrawing; photo?: string }

/** The mesh: squares along each side */
const SEGS = 56
/** How long one piece and the next share the table: the old one lies down and fades as the new one rises */
const OVERLAP_S = 1.3

/** One pointer for every piece: where it is across the screen (0–1, y up) */
const pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, seen: false }
const onMove = (e: PointerEvent) => {
  pointer.x = e.clientX / window.innerWidth
  pointer.y = 1 - e.clientY / window.innerHeight
  if (!pointer.seen) { pointer.sx = pointer.x; pointer.sy = pointer.y; pointer.seen = true }
}
/**
 * The wind's strength and phase, stepped every frame so it never stutters. Moving the pointer gathers it on a
 * critically damped spring (it rises and settles without ever overshooting), and the phase runs a little faster
 * in a stronger wind, so the swells roll more briskly, then slow again.
 */
const wind = { s: 0, v: 0, phase: 0, px: 0.5, py: 0.5 }
let windAt = 0
function stepWind(now: number) {
  const dt = Math.min((now - (windAt || now)) / 1000, 0.05)
  windAt = now
  if (dt <= 0) return
  const ox = pointer.sx, oy = pointer.sy
  const follow = 1 - Math.exp(-dt * 10)
  pointer.sx += (pointer.x - pointer.sx) * follow
  pointer.sy += (pointer.y - pointer.sy) * follow
  const speed = Math.hypot(pointer.sx - ox, pointer.sy - oy) / dt
  const target = Math.min(Math.sqrt(speed) * 0.8, 1)
  const k = target > wind.s ? 20 : 5
  wind.v += (k * (target - wind.s) - 2 * Math.sqrt(k) * wind.v) * dt
  wind.s = Math.min(1, Math.max(0, wind.s + wind.v * dt))
  wind.phase += dt * (1 + 3.2 * wind.s)
  wind.px = pointer.sx; wind.py = pointer.sy
}

const VERTEX = `#version 300 es
precision highp float;
in vec2 a;
uniform mat4 uM;        // the mat's camera: plane pixels to clip space
uniform vec4 uCell;     // the square: left, top, size, seam (plane pixels)
uniform float uT, uLoose, uSeed, uPass, uStiff;   // uStiff: 1 for cloth, 0 for a photo, which lies flat in its square
uniform vec4 uWind;     // where the wind blows towards on screen (x, y, its length says how much it has a side), strength, phase
uniform float uAspect;
out vec3 vN;
out vec2 vST;
out float vLift;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
}
float S;
vec2 place(vec2 st){ return uCell.xy+uCell.w+st*S; }
// Where a point of the flat cloth is on screen, with x and y in the same units
vec2 scr(vec2 st){ vec4 f=uM*vec4(place(st),0.,1.); vec2 u=(f.xy/f.w)*.5+.5; return vec2(u.x*uAspect,u.y); }
// How high the cloth lies above the table at this point, as a share of its size
float height(vec2 st){
  vec4 f0=uM*vec4(place(st),0.,1.);
  vec2 suv=(f0.xy/f0.w)*.5+.5;
  vec2 c=st-.5;
  float edge=smoothstep(.2,1.,max(abs(c.x),abs(c.y))*2.);
  float corner=abs(c.x)*abs(c.y)*4.;
  float ang=atan(c.y,c.x);
  float t=uT;
  // Loose: a few broad, soft waves along the edges, the corners lifting most, the middle down
  float buckle=.55+.45*sin(ang*2.+uSeed*1.7+t*.3)*sin(ang*3.-uSeed+t*.2)+(noise(st*2.+uSeed)-.5)*.4;
  float z=uLoose*(edge*edge*.045*buckle+corner*corner*.07*(.7+.3*sin(uSeed*2.3+ang*2.+t*.35)));
  // Slow breathing across the whole piece
  z+=uLoose*.01*sin(st.x*4.+st.y*2.5+t*.7+uSeed)*(.4+.6*edge);
  // The wind blows from the pointer's side: from the left when it's left of the cloth, from the right when
  // it's right. The edge facing it lifts as air gets under it, and broad swells roll across, away from it.
  // uWind.xy is that direction, smoothed over time, and shrinking smoothly to nothing as the pointer comes over
  // the cloth, so the wind loses its side gently instead of flipping. The cloth only ever lifts.
  vec2 cs=scr(vec2(.5));
  float span=length(scr(vec2(1.))-scr(vec2(0.)))*.72;
  vec2 q=(scr(st)-cs)/span;
  vec2 D=uWind.xy;
  float along=dot(q,D), across=dot(q,vec2(-D.y,D.x));
  float s=uWind.z;
  z+=s*.045*smoothstep(0.,.55,-along)*(.3+.7*edge);
  float swell=.5+.5*sin(along*5.5-uWind.w*1.6+across*1.2+noise(st*1.5+uSeed)*.7);
  z+=s*.028*swell*(.55+.45*smoothstep(-.6,.6,along))*(.2+.8*edge);
  return z*uStiff;
}
void main(){
  S=uCell.z-2.*uCell.w;
  // The shadow is a little larger than the cloth, and lies on the table
  vec2 st=uPass<.5?a*1.16-.08:a;
  float z=height(st);
  float e=1./${SEGS}.;
  // Smooth normals from the height around the point, so folds are round, never creased like paper
  float hx=height(st+vec2(e,0.))-height(st-vec2(e,0.));
  float hy=height(st+vec2(0.,e))-height(st-vec2(0.,e));
  vN=normalize(vec3(-hx/(2.*e),-hy/(2.*e),1.));
  vec2 local=place(st);
  vec2 c=st-.5;
  float edge=smoothstep(.2,1.,max(abs(c.x),abs(c.y))*2.);
  float ang=atan(c.y,c.x);
  // Never quite straight: the outline wavers softly where it has come loose
  local+=normalize(c+1e-5)*edge*uLoose*uStiff*uStiff*S*.01*(sin(ang*5.+uSeed*3.+uT*.4)+.4*sin(ang*9.-uT*.5));
  // The cloth has a body: the top lies a little above the table, the underside shows at the edges
  float thick=.0045*S*uStiff;
  float h=max(z,0.)*S;
  float lift=uPass<.5?0.:uPass<1.5?h:h+thick;
  vST=st;
  vLift=z;
  gl_Position=uM*vec4(local,lift,1.);
  gl_Position.z=0.;
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vN;
in vec2 vST;
in float vLift;
uniform vec3 uColour, uDeep;
uniform float uAlpha, uLoose, uPass, uThreads, uKind;
uniform sampler2D uDraw;
out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
}
// A rounded square, as the mat's squares are: negative inside
float box(vec2 st,float r){vec2 q=abs(st-.5)-(.5-r);return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// A soft-edged band, one pixel wide at its edge whatever the size on screen
float band(float x,float w){float f=abs(fract(x)-.5);float aa=fwidth(x)*.75;return 1.-smoothstep(w-aa,w+aa,f);}
// The print: 0 plain, 1 dots, 2 stripes, 3 gingham
float motif(vec2 st){
  if(uKind<.5) return 0.;
  if(uKind<1.5){
    vec2 g=st*9.; g.x+=mod(floor(g.y),2.)*.5;
    float r=length(fract(g)-.5);
    float aa=fwidth(g.x)*.75;
    return 1.-smoothstep(.13-aa,.13+aa,r);
  }
  // Ticking: narrow stripes in pairs
  if(uKind<2.5) return max(band(st.x*6.,.045),band(st.x*6.+.16,.045));
  float h=band(st.x*8.,.22), v=band(st.y*8.,.22);
  return h*.55+v*.55-h*v*.1;
}
void main(){
  // Cut with pinking shears: a fine zigzag all round, the way a sewer cuts cotton so it won't fray
  vec2 cc=abs(vST-.5);
  float along=cc.x>cc.y?vST.y:vST.x;
  float zig=abs(fract(along*30.)-.5)*2.;
  float sd=box(vST,.03)+zig*.011+(noise(vST*90.)-.5)*.003;
  // A photo is a print, with the mat's own rounded corners
  bool photo=uKind>3.5;
  if(photo) sd=box(vST,.043);
  if(uPass<.5){
    // A soft shadow on the mat, where the cloth has lifted off it
    float s=box(vST,.12);
    float a=(1.-smoothstep(-.07,.08,s))*(.35+.65*uLoose)*uAlpha*.18;
    o=vec4(vec3(.16,.2,.28)*a,a);
    return;
  }
  // A fuzzy edge, the way cut cotton is: a hair of loose fibre, never a knife line
  float aa=fwidth(sd);
  float edgeA=1.-smoothstep(-aa,aa,sd);
  if(edgeA<=0.) discard;
  vec3 n=normalize(vN);
  vec3 L=normalize(vec3(-.35,-.5,.8));
  if(uPass<1.5){
    // The underside, seen at the edge: the same cloth in its own shadow, or the white back of a print
    vec3 col=(photo?vec3(.93,.94,.95):uColour)*(.8+.12*max(dot(n,L),0.));
    float a=edgeA*uAlpha;
    o=vec4(col*a,a);
    return;
  }
  // Soft light from the top left, wrapped far round the folds: cotton scatters, it never shines
  float d=(dot(n,L)+.6)/1.6;
  if(photo){
    // The photo itself, filling the square exactly, as it is
    vec3 pc=texture(uDraw,vST).rgb;
    float a=edgeA*uAlpha;
    o=vec4(pc*a,a);
    return;
  }
  vec2 c=vST-.5;
  // The print, in a deeper tone of the cloth, so the white drawing reads over it
  // The print steps back behind the garment, so the drawing is never lost in it
  vec3 base=mix(uColour,mix(uColour,uDeep,.62),motif(vST)*(1.-.65*exp(-dot(c,c)*10.)));
  // Deeper right behind the drawing, gently
  base=mix(base,uDeep,.2*exp(-dot(c,c)*8.));
  vec3 col=base*(.66+.42*d);
  // Where it lies against the table it is a touch darker
  col*=.95+.05*smoothstep(0.,.02,vLift);

  // A woven cloth you can see: warp in the colour, weft a lighter thread, so it shimmers like chambray
  vec2 g=vST*uThreads;
  vec2 cell=floor(g);
  float over=mod(cell.x+cell.y,2.);
  vec2 f=fract(g)-.5;
  float round_=over>.5?1.-f.x*f.x*3.2:1.-f.y*f.y*3.2;
  float slub=over>.5?noise(vec2(cell.x*.7,cell.y*.06)):noise(vec2(cell.x*.06,cell.y*.7));
  float fine=1.-smoothstep(.4,1.,length(fwidth(g)));
  vec3 weft=mix(col,vec3(1.),.11);
  col=mix(col,mix(col,weft,1.-over),fine);
  col*=1.+((round_-.75)*.13+(slub-.5)*.08)*fine;
  // Beyond the threads: a faint cross-hatch that still reads when the weave is too fine to see
  col*=1.+(noise(vST*vec2(160.,8.))+noise(vST*vec2(8.,160.))-1.)*.04;
  col*=1.+(noise(vST*6.+3.)-.5)*.04;

  // The garment, drawn on the cloth in pure white
  vec4 dr=texture(uDraw,vST);
  col=col*(1.-dr.a)+dr.rgb;

  float a=edgeA*uAlpha;
  o=vec4(col*a,a);
}`

/** The mat's camera, as the browser applies it: perspective on the reveal layer, then the plane's own transform */
function tableMatrix(reveal: HTMLElement, plane: HTMLElement, w: number, h: number) {
  const ps = getComputedStyle(plane)
  const rs = getComputedStyle(reveal)
  const m = new DOMMatrix(ps.transform)
  const [ox, oy] = ps.transformOrigin.split(' ').map(parseFloat)
  const d = parseFloat(rs.perspective) || 1e6
  const [px, py] = rs.perspectiveOrigin.split(' ').map(parseFloat)
  const persp = new DOMMatrix()
  persp.m34 = -1 / d
  const css = new DOMMatrix()
    .translate(px, py).multiply(persp).translate(-px, -py)
    .translate(plane.offsetLeft + ox, plane.offsetTop + oy).multiply(m).translate(-ox, -oy)
  return new DOMMatrix().translate(-1, 1).scale(2 / w, -2 / h).multiply(css)
}

/** Path lengths, measured once by the browser, so each line can be drawn from its start to its end */
function measure(paths: string[]) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden')
  document.body.append(svg)
  const lengths = paths.map((d) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    p.setAttribute('d', d)
    svg.append(p)
    return p.getTotalLength()
  })
  svg.remove()
  return lengths
}

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

/** The garment in white, on a square texture: contours, then the finer seams, then the folds, as the CSS sketch did */
function drawGarment(ctx: CanvasRenderingContext2D, drawing: ClothDrawing, lengths: { lines: number[]; thin: number[] }, time: number, halo: string) {
  const size = ctx.canvas.width
  ctx.clearRect(0, 0, size, size)
  const area = size * 0.74
  const k = Math.min(area / 200, area / 260)
  ctx.save()
  ctx.translate((size - 200 * k) / 2, (size - 260 * k) / 2)
  ctx.scale(k, k)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  // A soft halo in the cloth's own deep tone, so the white reads over any print
  ctx.shadowColor = halo
  ctx.shadowBlur = 5 * k
  ctx.shadowOffsetY = 0
  const stroke = (d: string, len: number, start: number, width: number, alpha: number) => {
    const p = ease((time - start) / 1.8)
    if (p <= 0) return
    ctx.setLineDash([len, len])
    ctx.lineDashOffset = len * (1 - p)
    ctx.lineWidth = width
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`
    ctx.stroke(new Path2D(d))
  }
  drawing.lines.forEach((d, i) => stroke(d, lengths.lines[i], 0.7 + i * 0.12, 3.5, 1))
  drawing.thin.forEach((d, i) => stroke(d, lengths.thin[i], 1.4 + i * 0.1, 2.2, 1))
  ctx.setLineDash([])
  drawing.folds.forEach((d, i) => {
    const p = Math.min(Math.max((time - 1.8 - (i % 8) * 0.07) / 1.2, 0), 1)
    if (p <= 0) return
    ctx.fillStyle = `rgba(255,255,255,${p})`
    ctx.fill(new Path2D(d))
  })
  ctx.restore()
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

let supported: boolean | undefined
export function supportsCloth() {
  if (supported === undefined) try { supported = !!document.createElement('canvas').getContext('webgl2') } catch { supported = false }
  return supported
}

/**
 * The canvas over the table. `piece` is what lies on it now (or nothing); `life` is how long it stays, in ms,
 * from the first light to gone. `reveal` and `plane` are the mat's layers, to read its camera from.
 */
type Live = {
  piece: ClothPiece
  since: number
  loose: number
  looseV: number
  /** The wind's side for this piece, smoothed */
  dx: number
  dy: number
  tex: WebGLTexture
  draw: CanvasRenderingContext2D
  lengths: { lines: number[]; thin: number[] }
  drawn: number
  /** A photo shows once its picture has loaded */
  ready: boolean
}

/**
 * The canvas over the table. `pieces` are what lies there now, each with its own life in ms, from the first
 * light to gone: each rises and fades in, rests, then lies down and fades out, on its own time. A change of
 * `epoch` clears the table at once (the screen changed size). `reveal` and `plane` are the mat's layers, to read
 * its camera from.
 */
export function ClothStage({ pieces, epoch, reveal, plane }: {
  pieces: ClothPiece[]
  epoch: number
  reveal: React.RefObject<HTMLDivElement | null>
  plane: React.RefObject<HTMLDivElement | null>
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const piecesRef = useRef(pieces)
  const epochRef = useRef(epoch)
  // The drawing loop reads the latest of both; it never starts over when they change
  useLayoutEffect(() => { piecesRef.current = pieces; epochRef.current = epoch }, [pieces, epoch])

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl2', { antialias: true, premultipliedAlpha: true, alpha: true })
    if (!canvas || !gl) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh))
      return sh
    }
    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return }
    gl.useProgram(program)

    // The mesh: SEGS × SEGS squares over the cloth, in its own 0–1 coordinates
    const verts: number[] = []
    for (let j = 0; j <= SEGS; j++) for (let i = 0; i <= SEGS; i++) verts.push(i / SEGS, j / SEGS)
    const idx: number[] = []
    for (let j = 0; j < SEGS; j++) for (let i = 0; i < SEGS; i++) {
      const a = j * (SEGS + 1) + i, b = a + 1, c = a + SEGS + 1, d = c + 1
      idx.push(a, b, c, b, d, c)
    }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const vb = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vb)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const ib = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)

    const u = (name: string) => gl.getUniformLocation(program, name)
    const U = {
      M: u('uM'), cell: u('uCell'), t: u('uT'), loose: u('uLoose'), seed: u('uSeed'), pass: u('uPass'), kind: u('uKind'),
      wind: u('uWind'), aspect: u('uAspect'), colour: u('uColour'), deep: u('uDeep'), alpha: u('uAlpha'),
      threads: u('uThreads'), draw: u('uDraw'), stiff: u('uStiff'),
    }
    gl.uniform1i(U.draw, 0)
    // The drawing is white over nothing: premultiplied, so its soft edges blend as white, not grey
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    // The camera and the canvas size, read again whenever the screen changes
    let camera = new DOMMatrix()
    let matrix = new Float32Array(16)
    let tile = 0
    let seam = 0
    let aspect = 1
    const layout = () => {
      const r = reveal.current, p = plane.current
      if (!r || !p) return
      const { width: w, height: h } = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      camera = tableMatrix(r, p, w, h)
      matrix = camera.toFloat32Array()
      aspect = w / Math.max(h, 1)
      tile = parseFloat(getComputedStyle(p).getPropertyValue('--tile')) || 200
      seam = tile * 1.5 / 200
    }
    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(canvas)
    /** A point of the plane on screen, x and y in the same units (as scr() in the shader) */
    const onScreen = (x: number, y: number) => {
      const q = camera.transformPoint(new DOMPoint(x, y, 0, 1))
      return [((q.x / q.w) * 0.5 + 0.5) * aspect, (q.y / q.w) * 0.5 + 0.5] as const
    }

    const live: Live[] = []
    const lifeOf = (l: Live) => l.piece.life / 1000
    let seenEpoch = epochRef.current
    let frame = 0, last = 0
    const start = performance.now()

    const add = (pc: ClothPiece, now: number) => {
      const c = document.createElement('canvas')
      c.width = c.height = 1024
      const tex = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      // On the same square as the one going, it waits until that one has lain down and gone
      const before = live.find((l) => l.piece.col === pc.col && l.piece.row === pc.row)
      const since = before && !still ? Math.max(now, before.since + before.piece.life) : now
      const entry: Live = {
        piece: pc, since, loose: still ? 1 : 0, looseV: 0, dx: 0, dy: 0, tex, draw: c.getContext('2d')!,
        lengths: { lines: measure(pc.drawing.lines), thin: measure(pc.drawing.thin) }, drawn: -1, ready: !pc.photo,
      }
      live.push(entry)
      if (pc.photo) {
        // The photo, cut square from its middle, as a print
        entry.drawn = 99
        const img = new Image()
        img.decoding = 'async'
        img.onload = () => {
          const side = Math.min(img.naturalWidth, img.naturalHeight)
          const ctx = entry.draw
          ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 1024, 1024)
          if (!live.includes(entry)) return
          gl.bindTexture(gl.TEXTURE_2D, entry.tex)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ctx.canvas)
          gl.generateMipmap(gl.TEXTURE_2D)
          entry.since = Math.max(entry.since, performance.now())
          entry.ready = true
        }
        img.src = pc.photo
      }
    }
    const drop = (i: number) => { gl.deleteTexture(live[i].tex); live.splice(i, 1) }

    const render = (now: number) => {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      // The screen changed size: the table clears at once
      if (epochRef.current !== seenEpoch) { seenEpoch = epochRef.current; while (live.length) drop(0) }
      const current = piecesRef.current
      for (const pc of current) if (!live.some((l) => l.piece.key === pc.key)) add(pc, now)
      const dt = Math.min((now - (last || now)) / 1000, 0.05)
      if (!still) stepWind(now)

      for (let i = live.length - 1; i >= 0; i--) {
        const l = live[i]
        const age = (now - l.since) / 1000
        // Each lives its own time
        if ((!still && age >= lifeOf(l)) || (still && !current.some((c) => c.key === l.piece.key))) drop(i)
      }

      gl.uniformMatrix4fv(U.M, false, matrix)
      gl.uniform1f(U.t, (now - start) / 1000)
      gl.uniform1f(U.aspect, aspect)
      gl.uniform1f(U.threads, 150)
      gl.bindVertexArray(vao)

      // Photos lie flat, so they go down first; a cloth's lifted edge may reach over a neighbour
      const order = [...live.filter((l) => l.piece.photo), ...live.filter((l) => !l.piece.photo)]
      for (const l of order) {
        const p = l.piece
        const age = (now - l.since) / 1000
        if (age < 0 || !l.ready) continue
        const lifeS = lifeOf(l)
        // It rises as it fades in, and lies down as it fades out, on a soft spring with a touch of give
        if (!still) {
          const target = age < lifeS - OVERLAP_S ? 1 : 0
          const k = 16
          l.looseV += (k * (target - l.loose) - 1.6 * Math.sqrt(k) * l.looseV) * dt
          l.loose += l.looseV * dt
        }
        const alpha = still ? 1 : Math.min(ease(age / 1.2), ease((lifeS - age) / OVERLAP_S))
        if (alpha <= 0) continue

        // The wind's side for this piece: from the pointer towards the cloth, as long as the pointer is beside
        // it, shrinking to nothing as it comes over it; followed smoothly, so it can never jump
        const left = (p.col - 1) * tile + seam, top = (p.row - 1) * tile + seam, size = tile - 2 * seam
        const [cx, cy] = onScreen(left + size / 2, top + size / 2)
        const [ax, ay] = onScreen(left, top)
        const [bx, by] = onScreen(left + size, top + size)
        const span = Math.hypot(bx - ax, by - ay) * 0.72
        let tx = (cx - wind.px * aspect) / span, ty = (cy - wind.py) / span
        const len = Math.hypot(tx, ty)
        const reach = Math.min(len, 1) / Math.max(len, 1e-6)
        tx *= reach * Math.min(len / 0.9, 1); ty *= reach * Math.min(len / 0.9, 1)
        const follow = 1 - Math.exp(-dt * 4)
        l.dx += (tx - l.dx) * follow
        l.dy += (ty - l.dy) * follow

        // The drawing, until every line is down
        const drawTime = still ? 99 : age
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, l.tex)
        if (l.drawn < 3.4) {
          drawGarment(l.draw, p.drawing, l.lengths, drawTime, p.deep + 'E6')
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.draw.canvas)
          gl.generateMipmap(gl.TEXTURE_2D)
          l.drawn = drawTime
        }

        const [r, g, b] = hexToRgb(p.colour)
        const [dr, dg, db] = hexToRgb(p.deep)
        gl.uniform4f(U.cell, (p.col - 1) * tile, (p.row - 1) * tile, tile, seam)
        gl.uniform1f(U.loose, Math.max(l.loose, 0))
        gl.uniform1f(U.seed, p.seed * 1.37)
        gl.uniform4f(U.wind, still ? 0 : l.dx, still ? 0 : l.dy, still ? 0 : wind.s, wind.phase)
        gl.uniform3f(U.colour, r, g, b)
        gl.uniform3f(U.deep, dr, dg, db)
        gl.uniform1f(U.alpha, alpha)
        gl.uniform1f(U.kind, p.photo ? 4 : KINDS.indexOf(p.kind))
        gl.uniform1f(U.stiff, p.photo ? 0 : 1)
        // The shadow on the mat, the underside showing at the edges, then the cloth itself
        // A photo lies flat in its square: no shadow, no edge, just the picture
        for (const pass of p.photo ? [2] : [0, 1, 2]) {
          gl.uniform1f(U.pass, pass)
          gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
        }
      }
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (document.hidden) { last = now; return }
      render(now)
      last = now
    }
    if (!still) window.addEventListener('pointermove', onMove, { passive: true })
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      if (!still) window.removeEventListener('pointermove', onMove)
      while (live.length) drop(0)
      gl.deleteProgram(program)
      gl.deleteBuffer(vb)
      gl.deleteBuffer(ib)
      gl.deleteVertexArray(vao)
    }
  }, [reveal, plane])

  return <canvas ref={ref} className="cloth-stage" />
}
