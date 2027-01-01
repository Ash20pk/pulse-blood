// Draws triangles the way the native kit does: analytic edges, blending in linear light.
// One WebGL context serves every piece on the page, because browsers only allow about sixteen.

const CORNERS = `#version 300 es
precision highp float;
layout(location=0) in vec2 a; layout(location=1) in vec2 b; layout(location=2) in vec2 c;
layout(location=3) in vec4 ia; layout(location=4) in vec4 ib; layout(location=5) in vec4 ic;
layout(location=6) in uint sharp;
uniform vec2 size;
flat out vec2 A, B, C; flat out vec4 IA, IB, IC; flat out uint S; flat out uint even;
float cross2(vec2 p, vec2 q) { return p.x * q.y - p.y * q.x; }
// The corner at q, moved out until both its edges sit 1.5 points further away.
vec2 out3(vec2 p, vec2 q, vec2 r, float s) {
  vec2 d0 = normalize(q - p), d1 = normalize(r - q);
  vec2 n0 = vec2(d0.y, -d0.x) * s, n1 = vec2(d1.y, -d1.x) * s;
  return q + (n0 + n1) * 1.5 / max(1.0 + dot(n0, n1), 1e-4);
}
void main() {
  vec2 lo = min(a, min(b, c)) - 1.5, hi = max(a, max(b, c)) + 1.5;
  float area = cross2(b - a, c - a), s = area >= 0.0 ? 1.0 : -1.0;
  vec2 p = vec2(-1e6);
  if (abs(area) > 1e-5) {
    // A fitted triangle touches far fewer pixels than its box, unless it is a sliver.
    vec2 q0 = out3(c, a, b, s), q1 = out3(a, b, c, s), q2 = out3(b, c, a, s);
    float fitted = abs(cross2(q1 - q0, q2 - q0)) * 0.5;
    vec2 box = hi - lo;
    if (fitted < box.x * box.y) {
      p = gl_VertexID == 0 ? q0 : gl_VertexID == 1 ? q1 : q2;
    } else {
      int i = gl_VertexID;
      p = vec2(i == 1 || i == 3 || i == 4 ? hi.x : lo.x, i == 2 || i == 4 || i == 5 ? hi.y : lo.y);
    }
  }
  A = a; B = b; C = c; IA = ia; IB = ib; IC = ic; S = sharp;
  even = ia == ib && ia == ic ? 1u : 0u;
  gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0);
}`

const INK = `#version 300 es
precision highp float;
flat in vec2 A, B, C; flat in vec4 IA, IB, IC; flat in uint S; flat in uint even;
uniform vec2 size, px;
out vec4 ink;
float cross2(vec2 p, vec2 q) { return p.x * q.y - p.y * q.x; }
// How far inside the side from p to q this pixel is. Neighbours share the side the other way round, so both
// measure from the same end: then exactly one of them owns each pixel, and no pinholes show.
float edge(vec2 pt, vec2 p, vec2 q, float sgn, float aa, bool hard) {
  bool swap = q.x < p.x || (q.x == p.x && q.y < p.y);
  vec2 from = swap ? q : p, e = swap ? p - q : q - p;
  float d = cross2(e, pt - from) * (swap ? -sgn : sgn) / max(length(e), 1e-5);
  if (!hard) return clamp(0.5 + d / (2.0 * aa), 0.0, 1.0);
  vec2 dir = (q - p) * sgn;
  return d > 0.0 || (d == 0.0 && (dir.y < 0.0 || (dir.y == 0.0 && dir.x > 0.0))) ? 1.0 : 0.0;
}
float away(vec2 pt, vec2 p, vec2 q) {
  vec2 e = q - p, d = pt - p;
  return length(d - e * clamp(dot(d, e) / max(dot(e, e), 1e-10), 0.0, 1.0));
}
void main() {
  // Worked out from the pixel itself, so two triangles that share an edge always agree about it.
  vec2 pt = vec2(gl_FragCoord.x / px.x, 1.0 - gl_FragCoord.y / px.y) * size;
  float scale = px.x / size.x;
  vec2 e0 = B - A, e1 = C - B;
  float area = cross2(e0, C - A), sgn = area >= 0.0 ? 1.0 : -1.0, aa = 0.5 / max(scale, 1.0);
  float cov = min(edge(pt, A, B, sgn, aa, (S & 8u) != 0u), min(edge(pt, B, C, sgn, aa, (S & 16u) != 0u), edge(pt, C, A, sgn, aa, (S & 32u) != 0u)));
  if (cov <= 0.0005) discard;
  // Softened sides run on past a sharp tip, where the fade would show as a thin line. Stop it there.
  if (cov <= 0.5 && min(away(pt, A, B), min(away(pt, B, C), away(pt, C, A))) > aa * 1.5) discard;
  if (even == 1u) { ink = IA * cov; return; }
  float wa = cross2(e1, pt - B) / area, wc = cross2(e0, pt - A) / area;
  vec3 w = max(vec3(wa, 1.0 - wa - wc, wc), vec3(0.0));
  w /= max(w.x + w.y + w.z, 1e-6);
  vec4 col = (IA * w.x + IB * w.y + IC * w.z) * cov;
  if (col.a <= 0.0005) discard;
  float n = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  vec3 un = col.rgb / max(col.a, 1e-6);
  vec3 slope = clamp(2.27488 * pow(max(un, vec3(0.0031308)), vec3(7.0 / 12.0)), vec3(1.0 / 12.92), vec3(1.0));
  ink = vec4(max(col.rgb + n * slope * col.a, vec3(0.0)), col.a);
}`

const WHOLE = `#version 300 es
layout(location=0) in vec2 at;
void main() { gl_Position = vec4(at, 0.0, 1.0); }`

// The piece was painted over the page's own colour. Work back to the thinnest layer that gives the same
// picture when the browser lays it over that colour, so glows look right and the canvas stays see-through.
const LIFT = `#version 300 es
precision highp float;
uniform sampler2D sheet; uniform vec3 back;
out vec4 ink;
vec3 enc(vec3 v) { return mix(v * 12.92, 1.055 * pow(max(v, vec3(1e-6)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, v)); }
void main() {
  vec3 t = enc(texelFetch(sheet, ivec2(gl_FragCoord.xy), 0).rgb);
  vec3 d = t - back;
  if (all(lessThan(abs(d), vec3(0.6 / 255.0)))) { ink = vec4(0.0); return; }
  vec3 need = mix(-d / max(back, vec3(1e-4)), d / max(1.0 - back, vec3(1e-4)), step(0.0, d));
  float a = clamp(max(need.r, max(need.g, need.b)), 0.0, 1.0);
  a = ceil(a * 255.0) / 255.0;
  ink = vec4(clamp(t - (1.0 - a) * back, 0.0, a), a);
}`

export const STRIDE = 64

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

export class Painter {
  readonly canvas = document.createElement('canvas')
  private gl: WebGL2RenderingContext
  private tris!: WebGLProgram
  private lift!: WebGLProgram
  private at: Record<string, WebGLUniformLocation | null> = {}
  private vao!: WebGLVertexArrayObject
  private none!: WebGLVertexArrayObject
  private data!: WebGLBuffer
  private room = 0
  private sheet: WebGLTexture | null = null
  private board: WebGLFramebuffer | null = null
  private w = 0
  private h = 0
  lost = false

  constructor(onBack: () => void) {
    const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true })
    if (!gl) throw new Error('Pulse needs WebGL 2.')
    this.gl = gl
    this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true })
    this.canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.build(); onBack() })
    this.build()
  }

  private program(vert: string, frag: string) {
    const gl = this.gl, p = gl.createProgram()!
    for (const [kind, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(kind)!
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('Pulse shader: ' + gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
      gl.deleteShader(s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('Pulse shader: ' + gl.getProgramInfoLog(p))
    return p
  }

  private build() {
    const gl = this.gl
    this.room = this.w = this.h = 0
    this.sheet = this.board = null
    this.tris = this.program(CORNERS, INK)
    this.lift = this.program(WHOLE, LIFT)
    for (const n of ['size', 'px']) this.at[n] = gl.getUniformLocation(this.tris, n)
    for (const n of ['sheet', 'back']) this.at[n] = gl.getUniformLocation(this.lift, n)
    this.none = gl.createVertexArray()!
    // One triangle that covers everything. Without a real first attribute Firefox falls back to a slow path.
    gl.bindVertexArray(this.none)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    this.vao = gl.createVertexArray()!
    this.data = gl.createBuffer()!
    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.data)
    for (let i = 0; i < 7; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribDivisor(i, 1)
      if (i < 3) gl.vertexAttribPointer(i, 2, gl.FLOAT, false, STRIDE, i * 8)
      else if (i < 6) gl.vertexAttribPointer(i, 4, gl.HALF_FLOAT, false, STRIDE, i * 8)
      else gl.vertexAttribIPointer(i, 1, gl.UNSIGNED_INT, STRIDE, 52)
    }
  }

  private fit(w: number, h: number) {
    if (w <= this.w && h <= this.h) return
    const gl = this.gl
    this.w = Math.max(w, this.w)
    this.h = Math.max(h, this.h)
    this.canvas.width = this.w
    this.canvas.height = this.h
    gl.deleteTexture(this.sheet)
    this.sheet = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, this.sheet)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.SRGB8_ALPHA8, this.w, this.h)
    this.board ??= gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.board)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sheet, 0)
  }

  /** Paints `n` triangles for a piece `w` by `h` points and copies the picture into `to`. */
  draw(to: CanvasRenderingContext2D, mesh: Uint8Array, n: number, w: number, h: number, back: readonly number[]) {
    if (this.lost) return
    const gl = this.gl, pw = to.canvas.width, ph = to.canvas.height
    this.fit(pw, ph)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.data)
    if (mesh.byteLength > this.room) {
      this.room = Math.ceil(mesh.byteLength * 1.5)
      gl.bufferData(gl.ARRAY_BUFFER, this.room, gl.STREAM_DRAW)
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh)

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.board)
    gl.viewport(0, 0, pw, ph)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0, 0, pw, ph)
    gl.clearColor(linear(back[0]), linear(back[1]), linear(back[2]), 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(this.tris)
    gl.uniform2f(this.at.size, w, h)
    gl.uniform2f(this.at.px, pw, ph)
    gl.bindVertexArray(this.vao)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.disable(gl.BLEND)
    gl.useProgram(this.lift)
    gl.bindTexture(gl.TEXTURE_2D, this.sheet)
    gl.uniform1i(this.at.sheet, 0)
    gl.uniform3f(this.at.back, back[0], back[1], back[2])
    gl.bindVertexArray(this.none)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // WebGL counts rows from the bottom, so the picture sits in the lower left corner.
    to.clearRect(0, 0, pw, ph)
    to.drawImage(this.canvas, 0, this.h - ph, pw, ph, 0, 0, pw, ph)
  }
}
