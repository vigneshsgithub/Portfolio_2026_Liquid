/**
 * Fluid — a compact WebGL2 stable-fluids simulation that powers the site's
 * living background and refracts the hero portrait.
 *
 *   const f = Fluid.create(canvas)        // null if WebGL2 / float FBOs missing
 *   f.splat(x, y, dx, dy)                 // CSS px & px/frame
 *   f.burst(x, y)                         // radial splash (clicks)
 *   f.setPortrait(img); f.setPortraitRect(domRect | null)
 *   f.setDark(bool); f.frame(dt)
 */
import * as S from './shaders';

type GL = WebGL2RenderingContext;
type FBO = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number; attach: (unit: number) => number };
type DoubleFBO = { read: FBO; write: FBO; w: number; h: number; swap: () => void };
type Program = { prog: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

const PALETTE: [number, number, number][] = [
  [0.2, 0.33, 1.0], // blue   #3355FF
  [0.55, 0.24, 1.0], // violet #8B3DFF
  [1.0, 0.31, 0.85], // pink   #FF4FD8
  [0.78, 0.94, 0.19], // lime   #C8F031
];

export type FluidOptions = { simRes: number; dyeRes: number; pressureIterations: number };

export class Fluid {
  private gl: GL;
  private canvas: HTMLCanvasElement;
  private opts: FluidOptions;
  private programs!: Record<string, Program>;
  private velocity!: DoubleFBO;
  private dye!: DoubleFBO;
  private pressure!: DoubleFBO;
  private divergence!: FBO;
  private curlFbo!: FBO;
  private portraitTex: WebGLTexture | null = null;
  private rect: { x: number; y: number; w: number; h: number } | null = null;
  private dark = false;
  private bg: [number, number, number] = [0.957, 0.953, 0.933];
  private colorIndex = 0;

  // Tunables
  densityDissipation = 1.6;
  velocityDissipation = 0.35;
  pressureDecay = 0.8;
  curl = 28;
  splatRadius = 0.0028;
  splatForce = 5200;

  static create(canvas: HTMLCanvasElement, opts?: Partial<FluidOptions>): Fluid | null {
    const gl = canvas.getContext('webgl2', { alpha: false, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl) return null;
    if (!gl.getExtension('EXT_color_buffer_float')) return null; // need float render targets
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    return new Fluid(gl, canvas, { simRes: small ? 96 : 128, dyeRes: small ? 512 : 1024, pressureIterations: small ? 14 : 20, ...opts });
  }

  private constructor(gl: GL, canvas: HTMLCanvasElement, opts: FluidOptions) {
    this.gl = gl;
    this.canvas = canvas;
    this.opts = opts;
    this.initGeometry();
    this.programs = {
      clear: this.program(S.clearFrag),
      splat: this.program(S.splatFrag),
      advection: this.program(S.advectionFrag),
      divergence: this.program(S.divergenceFrag),
      curl: this.program(S.curlFrag),
      vorticity: this.program(S.vorticityFrag),
      pressure: this.program(S.pressureFrag),
      gradient: this.program(S.gradientSubtractFrag),
      display: this.program(S.displayFrag),
    };
    this.resize();
  }

  /* ───────────────────────── GL plumbing ───────────────────────── */

  private initGeometry() {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
  }

  private program(frag: string): Program {
    const gl = this.gl;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('[fluid]', gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, S.baseVert));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(prog, 0, 'aPosition');
    gl.linkProgram(prog);
    const u: Program['u'] = {};
    const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(prog, i)!.name;
      u[name] = gl.getUniformLocation(prog, name);
    }
    return { prog, u };
  }

  private fbo(w: number, h: number, internal: number, format: number, filter: number): FBO {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      tex,
      fbo,
      w,
      h,
      attach: (unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        return unit;
      },
    };
  }

  private double(w: number, h: number, internal: number, format: number, filter: number): DoubleFBO {
    let a = this.fbo(w, h, internal, format, filter);
    let b = this.fbo(w, h, internal, format, filter);
    const d: DoubleFBO = {
      w,
      h,
      get read() {
        return a;
      },
      get write() {
        return b;
      },
      swap() {
        [a, b] = [b, a];
      },
    } as DoubleFBO;
    return d;
  }

  private res(base: number) {
    const ar = this.gl.drawingBufferWidth / this.gl.drawingBufferHeight;
    const min = Math.round(base);
    const max = Math.round(base * (ar < 1 ? 1 / ar : ar));
    return ar > 1 ? { w: max, h: min } : { w: min, h: max };
  }

  private blit(target: FBO | null) {
    const gl = this.gl;
    if (target) {
      gl.viewport(0, 0, target.w, target.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  private use(p: Program) {
    this.gl.useProgram(p.prog);
    return p.u;
  }

  /* ───────────────────────── public API ───────────────────────── */

  resize() {
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    if (w === this.canvas.width && h === this.canvas.height && this.velocity) return;
    this.canvas.width = w;
    this.canvas.height = h;
    const sim = this.res(this.opts.simRes);
    const dye = this.res(this.opts.dyeRes);
    this.velocity = this.double(sim.w, sim.h, gl.RG16F, gl.RG, gl.LINEAR);
    this.dye = this.double(dye.w, dye.h, gl.RGBA16F, gl.RGBA, gl.LINEAR);
    this.pressure = this.double(sim.w, sim.h, gl.R16F, gl.RED, gl.NEAREST);
    this.divergence = this.fbo(sim.w, sim.h, gl.R16F, gl.RED, gl.NEAREST);
    this.curlFbo = this.fbo(sim.w, sim.h, gl.R16F, gl.RED, gl.NEAREST);
  }

  setDark(dark: boolean) {
    this.dark = dark;
    this.bg = dark ? [10 / 255, 10 / 255, 13 / 255] : [244 / 255, 243 / 255, 238 / 255];
  }

  setPortrait(img: HTMLImageElement) {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    this.portraitTex = t;
  }

  /** Portrait placement in viewport CSS px (from getBoundingClientRect), or null to hide. */
  setPortraitRect(r: { left: number; top: number; width: number; height: number } | null) {
    if (!r) {
      this.rect = null;
      return;
    }
    const W = this.canvas.clientWidth,
      H = this.canvas.clientHeight;
    this.rect = { x: r.left / W, y: 1 - (r.top + r.height) / H, w: r.width / W, h: r.height / H };
  }

  private nextColor(scale: number): [number, number, number] {
    const c = PALETTE[this.colorIndex++ % PALETTE.length];
    const k = scale * (this.dark ? 0.55 : 1);
    return [c[0] * k, c[1] * k, c[2] * k];
  }

  /** Inject force + ink. x/y in CSS px; dx/dy in CSS px moved this frame. */
  splat(x: number, y: number, dx: number, dy: number, color?: [number, number, number], radiusScale = 1) {
    const gl = this.gl;
    const W = this.canvas.clientWidth,
      H = this.canvas.clientHeight;
    const point = [x / W, 1 - y / H];
    const ar = W / H;
    const radius = this.splatRadius * radiusScale * (ar > 1 ? ar : 1);
    let u = this.use(this.programs.splat);
    gl.uniform1i(u.uTarget, this.velocity.read.attach(0));
    gl.uniform1f(u.aspectRatio, ar);
    gl.uniform2f(u.point, point[0], point[1]);
    gl.uniform3f(u.color, (dx / W) * this.splatForce, (-dy / H) * this.splatForce, 0);
    gl.uniform1f(u.radius, radius);
    this.blit(this.velocity.write);
    this.velocity.swap();

    const c = color ?? this.nextColor(0.22);
    u = this.use(this.programs.splat);
    gl.uniform1i(u.uTarget, this.dye.read.attach(0));
    gl.uniform3f(u.color, c[0], c[1], c[2]);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  /** A radial splash of several splats — used for clicks and big moments. */
  burst(x: number, y: number, strength = 1) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const s = (18 + Math.random() * 14) * strength;
      this.splat(x, y, Math.cos(a) * s, Math.sin(a) * s, this.nextColor(0.5 * strength), 1.6);
    }
  }

  frame(dt: number) {
    const gl = this.gl;
    dt = Math.min(dt, 1 / 30);
    gl.disable(gl.BLEND);
    const vt = [1 / this.velocity.w, 1 / this.velocity.h];

    // curl
    let u = this.use(this.programs.curl);
    gl.uniform2f(u.texelSize, vt[0], vt[1]);
    gl.uniform1i(u.uVelocity, this.velocity.read.attach(0));
    this.blit(this.curlFbo);

    // vorticity confinement
    u = this.use(this.programs.vorticity);
    gl.uniform2f(u.texelSize, vt[0], vt[1]);
    gl.uniform1i(u.uVelocity, this.velocity.read.attach(0));
    gl.uniform1i(u.uCurl, this.curlFbo.attach(1));
    gl.uniform1f(u.curl, this.curl);
    gl.uniform1f(u.dt, dt);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // divergence
    u = this.use(this.programs.divergence);
    gl.uniform2f(u.texelSize, vt[0], vt[1]);
    gl.uniform1i(u.uVelocity, this.velocity.read.attach(0));
    this.blit(this.divergence);

    // decay last frame's pressure (warm start)
    u = this.use(this.programs.clear);
    gl.uniform1i(u.uTexture, this.pressure.read.attach(0));
    gl.uniform1f(u.value, this.pressureDecay);
    this.blit(this.pressure.write);
    this.pressure.swap();

    // pressure solve
    u = this.use(this.programs.pressure);
    gl.uniform2f(u.texelSize, vt[0], vt[1]);
    gl.uniform1i(u.uDivergence, this.divergence.attach(0));
    for (let i = 0; i < this.opts.pressureIterations; i++) {
      gl.uniform1i(u.uPressure, this.pressure.read.attach(1));
      this.blit(this.pressure.write);
      this.pressure.swap();
    }

    // make velocity divergence-free
    u = this.use(this.programs.gradient);
    gl.uniform2f(u.texelSize, vt[0], vt[1]);
    gl.uniform1i(u.uPressure, this.pressure.read.attach(0));
    gl.uniform1i(u.uVelocity, this.velocity.read.attach(1));
    this.blit(this.velocity.write);
    this.velocity.swap();

    // advect velocity
    u = this.use(this.programs.advection);
    gl.uniform2f(u.texelSize, vt[0], vt[1]);
    const v0 = this.velocity.read.attach(0);
    gl.uniform1i(u.uVelocity, v0);
    gl.uniform1i(u.uSource, v0);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, this.velocityDissipation);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // advect dye
    gl.uniform1i(u.uVelocity, this.velocity.read.attach(0));
    gl.uniform1i(u.uSource, this.dye.read.attach(1));
    gl.uniform1f(u.dissipation, this.densityDissipation);
    this.blit(this.dye.write);
    this.dye.swap();

    // display
    u = this.use(this.programs.display);
    gl.uniform1i(u.uDye, this.dye.read.attach(0));
    gl.uniform1i(u.uVelocity, this.velocity.read.attach(1));
    const hasP = !!(this.portraitTex && this.rect);
    gl.uniform1f(u.uHasPortrait, hasP ? 1 : 0);
    if (hasP) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.portraitTex);
      gl.uniform1i(u.uPortrait, 2);
      gl.uniform4f(u.uRect, this.rect!.x, this.rect!.y, this.rect!.w, this.rect!.h);
    }
    gl.uniform1f(u.uDark, this.dark ? 1 : 0);
    gl.uniform3f(u.uBg, this.bg[0], this.bg[1], this.bg[2]);
    gl.uniform1f(u.uDyeStrength, this.dark ? 0.9 : 0.8);
    this.blit(null);
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
