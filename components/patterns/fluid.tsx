'use client'

import { useEffect, useRef } from 'react'

/**
 * A slowly flowing field of one colour, like ink moving in water seen out of focus: warped noise, mapped
 * from a deep tone of the colour through the colour itself to soft white light. Drawn small and scaled
 * up, so it stays soft. With reduced motion it draws one still frame; it pauses when the tab is hidden.
 * Without WebGL the plain colour behind it shows instead.
 */

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

const FRAGMENT = `
precision mediump float;
uniform vec2 r;
uniform float t;
uniform vec3 c;
uniform float seed;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
}
float fbm(vec2 p){
  float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<4;i++){v+=a*noise(p);p=m*p;a*=.5;}
  return v;
}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=uv*.85+seed;
  float s=t*.035;
  vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3)-s*.7));
  vec2 w=vec2(fbm(p+2.4*q+vec2(1.7,9.2)+s*1.2),fbm(p+2.4*q+vec2(8.3,2.8)-s*.9));
  float f=fbm(p+2.2*w);
  vec2 L=vec2(.5)+.32*vec2(sin(s*1.7+seed),cos(s*1.3+seed*1.7));
  vec2 d=uv-L+.45*(w-.5);
  float bloom=exp(-dot(d,d)*6.);
  // The middle, where the garment lies, stays deep: the light moves only round the edges
  vec2 m=(uv-.5)*vec2(1.,.9);
  float edge=smoothstep(.14,.46,length(m));
  float k=clamp(smoothstep(.28,.72,f)*.6+bloom*.58,0.,1.)*mix(.18,1.,edge);
  vec3 deep=c*.86;
  vec3 light=mix(c,vec3(1.),.62);
  vec3 col=mix(deep,c,smoothstep(.05,.45,k));
  col=mix(col,light,smoothstep(.45,.85,k));
  col=mix(col,vec3(1.,.98,.97),smoothstep(.78,1.,k)*.75);
  col+=(hash(gl_FragCoord.xy+fract(t))-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function Fluid({ colour, seed = 0 }: { colour: string; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true })
    if (!canvas || !gl) return

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uR = gl.getUniformLocation(program, 'r')
    const uT = gl.getUniformLocation(program, 't')
    gl.uniform3fv(gl.getUniformLocation(program, 'c'), hexToRgb(colour))
    gl.uniform1f(gl.getUniformLocation(program, 'seed'), seed * 3.7)
    gl.uniform2f(uR, canvas.width, canvas.height)
    gl.viewport(0, 0, canvas.width, canvas.height)

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now() - seed * 9000
    let frame = 0
    let last = 0
    const draw = (now: number) => {
      gl.uniform1f(uT, (now - start) / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (document.hidden || now - last < 33) return
      last = now
      draw(now)
    }
    if (still) draw(performance.now())
    else frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      gl.deleteProgram(program)
      gl.deleteBuffer(buffer)
    }
  }, [colour, seed])

  return <canvas ref={ref} width={144} height={144} className="fluid" />
}
