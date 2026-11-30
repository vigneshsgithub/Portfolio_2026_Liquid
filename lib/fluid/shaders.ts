/**
 * GLSL for the fluid simulation (stable-fluids style, as popularised by
 * Pavel Dobryakov's WebGL-Fluid-Simulation, MIT). Written as GLSL ES 1.00 so
 * the same sources run in WebGL2.
 *
 * Pipeline per frame:
 *   curl → vorticity confinement → divergence → pressure (Jacobi ×N)
 *   → gradient subtract → advect velocity → advect dye → display
 */

/** Shared vertex shader: passes the UV and the four neighbour UVs. */
export const baseVert = /* glsl */ `
precision highp float;
attribute vec2 aPosition;
varying vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

/** Multiply a texture by a constant (used to decay pressure between frames). */
export const clearFrag = /* glsl */ `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`;

/** Add a gaussian "splat" of colour / force at a point. */
export const splatFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + splat, 1.0);
}`;

/** Semi-Lagrangian advection: look back along the velocity, sample, dissipate. */
export const advectionFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  gl_FragColor = texture2D(uSource, coord) / (1.0 + dissipation * dt);
}`;

/** ∇·u — how much fluid flows out of each cell. */
export const divergenceFrag = /* glsl */ `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }   // reflect at the walls
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

/** ∇×u — local spin, used to re-inject swirls the solver would smooth away. */
export const curlFrag = /* glsl */ `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

/** Vorticity confinement: push velocity along the curl gradient → curly smoke. */
export const vorticityFrag = /* glsl */ `
precision highp float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 v = texture2D(uVelocity, vUv).xy + force * dt;
  v = clamp(v, -1000.0, 1000.0);
  gl_FragColor = vec4(v, 0.0, 1.0);
}`;

/** One Jacobi iteration of the pressure Poisson equation. */
export const pressureFrag = /* glsl */ `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float divergence = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`;

/** Subtract ∇p so the velocity field becomes divergence-free (incompressible). */
export const gradientSubtractFrag = /* glsl */ `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}`;

/**
 * Display / composite:
 *   background colour
 *   + the portrait, refracted by the local velocity (UV offset) with an RGB
 *     split that grows with flow speed — the photo "ripples" in the fluid
 *   + the dye: tinted overlay in light mode, additive glow in dark mode
 */
export const displayFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uDye;
uniform sampler2D uVelocity;
uniform sampler2D uPortrait;
uniform vec4 uRect;          // portrait rect in UV space: x, y (bottom), w, h
uniform float uHasPortrait;
uniform float uDark;
uniform vec3 uBg;
uniform float uDyeStrength;

vec4 portrait(vec2 uv) {
  vec2 p = (uv - uRect.xy) / uRect.zw;
  if (p.x < 0.0 || p.y < 0.0 || p.x > 1.0 || p.y > 1.0) return vec4(0.0);
  return texture2D(uPortrait, vec2(p.x, 1.0 - p.y));
}

void main () {
  vec3 dye = texture2D(uDye, vUv).rgb;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  vec3 col = uBg;

  if (uHasPortrait > 0.5) {
    vec2 off = vel * 0.000022;                       // refraction
    float split = min(length(vel) * 0.0000045, 0.012); // chromatic split
    vec2 dir = normalize(vel + 1e-5);
    vec4 cg = portrait(vUv + off);
    float r = portrait(vUv + off + dir * split).r;
    float b = portrait(vUv + off - dir * split).b;
    vec3 pc = vec3(r, cg.g, b);
    col = mix(col, pc, cg.a);
  }

  float a = clamp(max(dye.r, max(dye.g, dye.b)), 0.0, 1.0);
  if (uDark > 0.5) {
    col += dye * uDyeStrength;                       // glowing ink on black
  } else {
    vec3 tint = dye / (a + 1e-4);                    // pure hue of the ink
    col = mix(col, tint, a * uDyeStrength);          // ink on paper
  }
  gl_FragColor = vec4(col, 1.0);
}`;
