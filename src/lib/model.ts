/**
 * A white architect's model of a courtyard house, in plain WebGL2.
 * draw(stage) takes 0 (empty site) to 5; stages 1-5 match the services list.
 */
type V3 = [number, number, number];
type Mesh = { tri: number[]; line: number[] };

const GROUPS = ["plot", "plinth", "walls", "glass", "roof", "old", "furn", "neigh", "tree", "bound"] as const;
type Group = (typeof GROUPS)[number];

const PAPER = [0.995, 0.995, 0.993];

// ---------- geometry ----------
const mesh = (): Mesh => ({ tri: [], line: [] });

function face(m: Mesh, base: number, ...p: V3[]) {
  const [a, b, c] = p;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(n[0], n[1], n[2]) || 1;
  for (let i = 1; i < p.length - 1; i++)
    for (const q of [p[0], p[i], p[i + 1]]) m.tri.push(...q, n[0] / l, n[1] / l, n[2] / l, base);
}

function edge(m: Mesh, base: number, a: V3, b: V3, over = 0.09) {
  // Lines run slightly past the corner, the way a draughtsman's do.
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(d[0], d[1], d[2]) || 1;
  const o = Math.min(over, l * 0.12) / l;
  const A = a.map((v, i) => v - d[i] * o);
  const B = b.map((v, i) => v + d[i] * o);
  for (const [e, s] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) m.line.push(...A, ...B, e, s, base);
}

function box(m: Mesh, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, base = y0) {
  const p = (i: number): V3 => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0];
  for (const f of [[4, 5, 7, 6], [1, 0, 2, 3], [5, 1, 3, 7], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4]])
    face(m, base, ...f.map(p));
  for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]])
    edge(m, base, p(a), p(b));
}

function gable(m: Mesh, x0: number, x1: number, z0: number, z1: number, y0: number, eave: number, ridge: number) {
  const c = (x0 + x1) / 2;
  const P = (x: number, y: number, z: number): V3 => [x, y, z];
  const end = (z: number) => [P(x0, y0, z), P(x1, y0, z), P(x1, eave, z), P(c, ridge, z), P(x0, eave, z)];
  face(m, y0, ...end(z1));
  face(m, y0, ...end(z0).reverse());
  face(m, y0, P(x0, y0, z0), P(x0, y0, z1), P(x0, eave, z1), P(x0, eave, z0));
  face(m, y0, P(x1, y0, z1), P(x1, y0, z0), P(x1, eave, z0), P(x1, eave, z1));
  face(m, y0, P(x0, eave, z1), P(c, ridge, z1), P(c, ridge, z0), P(x0, eave, z0));
  face(m, y0, P(x1, eave, z0), P(c, ridge, z0), P(c, ridge, z1), P(x1, eave, z1));
  for (const z of [z0, z1]) {
    const e = end(z);
    e.forEach((q, i) => edge(m, y0, q, e[(i + 1) % 5]));
  }
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, eave], [x1, eave], [c, ridge]]) edge(m, y0, P(x, y, z0), P(x, y, z1));
}

function crown(m: Mesh, cx: number, cy: number, cz: number, r: number, base: number, seed: number) {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((q, i): V3 => {
    const k = (r / 1.9) * (0.86 + 0.3 * Math.abs(Math.sin(seed * 9.1 + i * 2.7)));
    return [cx + q[0] * k, cy + q[1] * k * 0.72, cz + q[2] * k];
  });
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (const [a, b, c] of f) {
    face(m, base, v[a], v[b], v[c]);
    if (a < b) edge(m, base, v[a], v[b], 0);
    if (b < c) edge(m, base, v[b], v[c], 0);
    if (c < a) edge(m, base, v[c], v[a], 0);
  }
}

function build() {
  const g = Object.fromEntries(GROUPS.map((k) => [k, mesh()])) as Record<Group, Mesh>;

  box(g.plot, -13, 11, -0.35, 0, -11, 10);
  // paving to the court
  for (let i = 0; i < 5; i++) box(g.plot, -4.6 + i * 1.5, -3.4 + i * 1.5, 0, 0.06, 8.2, 9.2);

  box(g.plinth, -10.2, 8.2, 0, 0.25, -8.2, -1.6);
  box(g.plinth, 2.6, 8.2, 0, 0.25, -1.6, 7.2);

  const H = 3.35;
  box(g.walls, -10, 8, 0.25, H, -8, -7.7);
  box(g.walls, -10, -9.7, 0.25, H, -7.7, -2);
  box(g.walls, 7.7, 8, 0.25, H, -7.7, 7);
  box(g.walls, 3, 7.7, 0.25, H, 6.7, 7);
  box(g.walls, -4.2, -4, 0.25, H, -7.7, -4.4);
  box(g.walls, 2.4, 2.6, 0.25, H, -7.7, -4.6);
  box(g.walls, 4.8, 7.7, 0.25, H, 1.8, 2);
  // mullions round the court
  for (let x = -9.7; x <= 3.01; x += 1.27) box(g.walls, x - 0.05, x + 0.05, 0.25, H, -2.06, -1.94);
  for (let z = -0.55; z < 6.7; z += 1.45) box(g.walls, 2.94, 3.06, 0.25, H, z - 0.05, z + 0.05);

  face(g.glass, 0.25, [-9.7, 0.25, -2], [3, 0.25, -2], [3, H, -2], [-9.7, H, -2]);
  face(g.glass, 0.25, [3, 0.25, 6.7], [3, 0.25, -2], [3, H, -2], [3, H, 6.7]);

  box(g.roof, -10.7, 8.7, H, H + 0.42, -8.7, -1.1, H);
  box(g.roof, 2.1, 8.7, H, H + 0.26, -1.1, 7.7, H);
  box(g.roof, -7, -5, H + 0.42, H + 0.75, -6.4, -4.4, H);
  box(g.roof, 4.6, 6.4, H + 0.26, H + 0.55, 3, 5.4, H);

  gable(g.old, -11.4, -6.6, 0.6, 8.4, 0, 2.9, 5.3);
  box(g.old, -9.9, -9, 0, 6.2, 1.4, 2.2);
  box(g.old, -6.6, -6.45, 0, 2.1, 3.9, 5);
  box(g.old, -6.6, -6.5, 1, 2.1, 1.7, 2.7, 0);
  box(g.old, -6.6, -6.5, 1, 2.1, 6.2, 7.2, 0);

  // kitchen, dining, living, bedroom
  const f = g.furn;
  const y = 0.25;
  box(f, -3.6, 2, y, 1.15, -7.7, -7.05);
  box(f, -2.8, 0.6, y, 1.15, -5.6, -4.7);
  for (let i = 0; i < 4; i++) box(f, -2.5 + i * 0.85, -2.1 + i * 0.85, y, 0.9, -4.3, -3.9);
  box(f, -9.2, -5, 0.95, 1.05, -5, -3.7, y);
  for (const x of [-9, -5.3]) for (const z of [-4.9, -3.95]) box(f, x, x + 0.12, y, 0.95, z, z + 0.12);
  for (let i = 0; i < 4; i++) {
    box(f, -8.8 + i * 1, -8.3 + i * 1, y, 0.75, -5.8, -5.3);
    box(f, -8.8 + i * 1, -8.3 + i * 1, y, 0.75, -3.4, -2.9);
  }
  box(f, 3.4, 7, y, 0.3, -6.9, -2.6);
  box(f, 6.4, 7.5, y, 0.75, -6.7, -2.9);
  box(f, 7.2, 7.5, 0.75, 1.2, -6.7, -2.9, y);
  box(f, 4.3, 5.5, y, 0.65, -5.6, -4.1);
  box(f, 5, 7.5, y, 0.8, 3.1, 5.3);
  box(f, 7.1, 7.5, 0.8, 1.35, 3.1, 5.3, y);
  box(f, 6.3, 7.05, 0.8, 0.98, 3.3, 4.1, y);
  box(f, 6.3, 7.05, 0.8, 0.98, 4.3, 5.1, y);
  box(f, 3.5, 4.1, y, 1.9, -0.9, 1.2);

  box(g.neigh, -13, -4, 0, 5.2, -19.5, -13);
  box(g.neigh, -1, 9, 0, 3.6, -20, -13.4);
  box(g.neigh, 14, 21, 0, 4.4, -8, 0);
  box(g.neigh, 14, 20, 0, 6.4, 2.5, 10);

  box(g.tree, -2.6, -2.4, 0, 2.6, 2.4, 2.6);
  crown(g.tree, -2.5, 3.6, 2.5, 1.7, 0, 1);
  crown(g.tree, -1.5, 2.9, 3.3, 1.1, 0, 2);
  crown(g.tree, -3.4, 3, 1.8, 1.15, 0, 3);
  box(g.tree, 0.2, 1.5, 0, 0.7, 4.7, 5.6);

  const q: V3[] = [[-13, 0.05, -11], [11, 0.05, -11], [11, 0.05, 10], [-13, 0.05, 10]];
  q.forEach((a, i) => edge(g.bound, 0, a, q[(i + 1) % 4], 1.4));
  return g;
}

// ---------- stages ----------
type Stage = {
  az: number; el: number; size: number; at: V3; sun: number; lit: number; lift: number;
  on: Partial<Record<Group, number>>; red?: Group;
};
const house = { plot: 1, plinth: 1, walls: 1, glass: 1, roof: 1, old: 1, tree: 1 };
const STAGES: Stage[] = [
  { az: 0.95, el: 0.72, size: 15, at: [-1, 0, 0], sun: 0.5, lit: 0, lift: 0, on: { plot: 1 } },
  { az: 0.62, el: 0.52, size: 13.4, at: [-1, 1.4, 0], sun: 0.55, lit: 0, lift: 0, on: house, red: "walls" },
  { az: 0.0, el: 1.38, size: 18.5, at: [-0.5, 0, -3.5], sun: 0.95, lit: 0, lift: 0, on: { ...house, neigh: 1, bound: 1 }, red: "bound" },
  { az: 0.42, el: 0.98, size: 15.6, at: [-1, 0.6, -0.8], sun: 1.2, lit: 0, lift: 44, on: { ...house, furn: 1 }, red: "furn" },
  { az: -0.72, el: 0.46, size: 11.5, at: [-3.5, 1.6, 1], sun: 0.35, lit: 0, lift: 0, on: { ...house, furn: 1 }, red: "old" },
  { az: 0.36, el: 0.36, size: 12.6, at: [-1, 1.4, 0], sun: -0.5, lit: 1, lift: 0, on: { ...house, furn: 1 } },
];
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- matrices ----------
/** Orthographic view-projection looking at `at` from azimuth/elevation. Column-major. */
function view(az: number, el: number, hw: number, hh: number, depth: number, at: V3) {
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  const r = [ca, 0, -sa];
  const u = [-sa * se, ce, -ca * se];
  const f = [sa * ce, se, ca * ce]; // towards the viewer
  const dot = (a: number[]) => a[0] * at[0] + a[1] * at[1] + a[2] * at[2];
  const m = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    m[i * 4] = r[i] / hw;
    m[i * 4 + 1] = u[i] / hh;
    m[i * 4 + 2] = -f[i] / depth;
  }
  m[12] = -dot(r) / hw;
  m[13] = -dot(u) / hh;
  m[14] = dot(f) / depth;
  m[15] = 1;
  return { m, dir: f };
}

// ---------- shaders ----------
const PLACE = `
uniform float uGrow, uLift;
vec3 place(vec3 p, float base){ p.y = base + (p.y - base) * uGrow + uLift; return p; }`;
const FACE_VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float b;
uniform mat4 uView, uSun; out vec3 vN; out vec4 vS;${PLACE}
void main(){ vec3 w = place(p, b); vN = n; vS = uSun * vec4(w + n * .05, 1.); gl_Position = uView * vec4(w, 1.); }`;
const FACE_FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN; in vec4 vS; out vec4 o;
uniform sampler2DShadow uMap; uniform vec3 uDir, uCol; uniform float uAlpha, uGround;
float lightAt(){
  vec3 s = vS.xyz * .5 + .5; float a = 0.;
  if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++)
    a += texture(uMap, vec3(s.xy + vec2(i, j) / 2048. * 1.2, s.z - .0012));
  return a / 9.;
}
void main(){
  if (uAlpha < 1. && uGround < .5) { o = vec4(uCol * uAlpha, uAlpha); return; }
  if (uGround > .5) { float a = (1. - lightAt()) * .20 * uAlpha; o = vec4(vec3(.11, .16, .19) * a, a); return; }
  float d = max(dot(vN, uDir), 0.);
  float l = min(d * 1.25, 1.) * lightAt();
  vec3 shade = uCol * vec3(.735, .752, .757) * (.93 + .1 * vN.y);
  o = vec4(mix(shade, uCol, l), 1.);
}`;
const LINE_VS = `#version 300 es
layout(location=0) in vec3 a; layout(location=1) in vec3 c; layout(location=2) in vec2 e; layout(location=3) in float b;
uniform mat4 uView; uniform vec2 uPx; uniform float uW;${PLACE}
void main(){
  vec4 A = uView * vec4(place(a, b), 1.), C = uView * vec4(place(c, b), 1.);
  vec2 d = (C.xy - A.xy) / uPx; float l = length(d);
  d = l > .0001 ? d / l : vec2(1., 0.);
  vec4 q = e.x < .5 ? A : C;
  q.xy += vec2(-d.y, d.x) * e.y * uW * uPx; q.z -= .0016; gl_Position = q;
}`;
const LINE_FS = `#version 300 es
precision mediump float; uniform vec3 uCol; out vec4 o; void main(){ o = vec4(uCol, 1.); }`;
const DEPTH_FS = `#version 300 es
precision mediump float; void main(){}`;

export function createModel(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!ctx) return null;
  const gl = ctx;

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const sh = gl.createShader(t)!;
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
      console.warn("Model shader:", gl.getProgramInfoLog(p));
    const cache: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (cache[n] ??= gl.getUniformLocation(p, n)) };
  };
  const faces = program(FACE_VS, FACE_FS);
  const depth = program(FACE_VS, DEPTH_FS);
  const lines = program(LINE_VS, LINE_FS);

  const upload = (data: number[], sizes: number[]) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b, 0);
    let off = 0;
    sizes.forEach((s, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride * 4, off * 4);
      off += s;
    });
    return { vao, n: data.length / stride };
  };
  const src = build();
  const parts = GROUPS.map((k) => ({ k, tri: upload(src[k].tri, [3, 3, 1]), line: upload(src[k].line, [3, 3, 2, 1]) }));
  const g = mesh();
  face(g, 0, [-60, -0.36, 60], [60, -0.36, 60], [60, -0.36, -60], [-60, -0.36, -60]);
  const ground = upload(g.tri, [3, 3, 1]);

  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function draw(stage: number, turn = 0, shift = 0) {
    if (gl.isContextLost()) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.round(canvas.clientWidth * dpr);
    const H = Math.round(canvas.clientHeight * dpr);
    if (!W || !H) return;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const s = Math.max(0, Math.min(STAGES.length - 1.0001, stage));
    const i = Math.floor(s);
    // hold on each stage, move between them
    const t = smooth(Math.max(0, Math.min(1, (s - i - 0.2) / 0.6)));
    const A = STAGES[i], B = STAGES[i + 1];
    const v = (f: (x: Stage) => number) => mix(f(A), f(B), t);

    const half = v((x) => x.size);
    const asp = W / H;
    const hw = Math.max(half * 1.12, half * asp * 0.88);
    const flat = Math.max(0, Math.min(1, (v((x) => x.el) - 1) / 0.3));
    const cam = view(v((x) => x.az) + turn * (1 - flat), v((x) => x.el), hw, hw / asp, 90, [
      v((x) => x.at[0]), v((x) => x.at[1]), v((x) => x.at[2]),
    ]);
    cam.m[12] += shift; // slide the model sideways, clear of the text
    const sun = view(v((x) => x.sun) - 1.5, 0.78, 30, 30, 70, [0, 0, 0]);

    const put = parts.map(({ k, tri, line }) => {
      const a = A.on[k] ?? 0, b = B.on[k] ?? 0;
      const grow = mix(a, b, t);
      return {
        k, tri, line, grow,
        lift: k === "roof" ? v((x) => x.lift) : 0,
        red: (A.red === k ? 1 - t : 0) + (B.red === k ? t : 0),
      };
    }).filter((p) => p.grow > 0.004);
    const place = (u: (n: string) => WebGLUniformLocation | null, p: { grow: number; lift: number }) => {
      gl.uniform1f(u("uGrow"), p.grow);
      gl.uniform1f(u("uLift"), p.lift);
    };

    // sun's view
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, 2048, 2048);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depth.p);
    gl.uniformMatrix4fv(depth.u("uView"), false, sun.m);
    gl.uniformMatrix4fv(depth.u("uSun"), false, sun.m);
    for (const p of put) {
      if (p.k === "glass" || !p.tri.n) continue;
      place(depth.u, p);
      gl.bindVertexArray(p.tri.vao);
      gl.drawArrays(gl.TRIANGLES, 0, p.tri.n);
    }

    // faces
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(faces.p);
    gl.uniformMatrix4fv(faces.u("uView"), false, cam.m);
    gl.uniformMatrix4fv(faces.u("uSun"), false, sun.m);
    gl.uniform3fv(faces.u("uDir"), sun.dir);
    gl.uniform1f(faces.u("uGround"), 0);
    gl.uniform1f(faces.u("uAlpha"), 1);
    gl.uniform3fv(faces.u("uCol"), PAPER);
    for (const p of put) {
      if (p.k === "glass" || !p.tri.n) continue;
      place(faces.u, p);
      gl.bindVertexArray(p.tri.vao);
      gl.drawArrays(gl.TRIANGLES, 0, p.tri.n);
    }
    gl.enable(gl.BLEND);
    gl.uniform1f(faces.u("uGround"), 1);
    place(faces.u, { grow: 1, lift: 0 });
    gl.bindVertexArray(ground.vao);
    gl.drawArrays(gl.TRIANGLES, 0, ground.n);
    gl.uniform1f(faces.u("uGround"), 0);

    // lines
    gl.disable(gl.BLEND);
    gl.useProgram(lines.p);
    gl.uniformMatrix4fv(lines.u("uView"), false, cam.m);
    gl.uniform2f(lines.u("uPx"), 2 / W, 2 / H);
    for (const p of put) {
      if (!p.line.n) continue;
      place(lines.u, p);
      const r = p.red;
      gl.uniform3f(lines.u("uCol"), mix(0.2, 0.92, r), mix(0.25, 0.05, r), mix(0.28, 0.05, r));
      gl.uniform1f(lines.u("uW"), dpr * mix(0.42, p.k === "bound" ? 1.1 : 0.7, r));
      gl.bindVertexArray(p.line.vao);
      gl.drawArrays(gl.TRIANGLES, 0, p.line.n);
    }

    // glass, warm once the lights are on
    const glass = put.find((p) => p.k === "glass");
    if (glass) {
      const lit = v((x) => x.lit);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.useProgram(faces.p);
      place(faces.u, glass);
      gl.uniform1f(faces.u("uAlpha"), mix(0.3, 0.62, lit));
      gl.uniform3f(faces.u("uCol"), mix(0.42, 1, lit), mix(0.58, 0.76, lit), mix(0.58, 0.36, lit));
      gl.bindVertexArray(glass.tri.vao);
      gl.drawArrays(gl.TRIANGLES, 0, glass.tri.n);
      gl.depthMask(true);
    }
  }

  return {
    draw,
    dispose() {
      gl.deleteTexture(map);
      gl.deleteFramebuffer(fb);
      for (const p of [faces, depth, lines]) gl.deleteProgram(p.p);
      for (const p of [...parts.flatMap((q) => [q.tri, q.line]), ground]) gl.deleteVertexArray(p.vao);
    },
  };
}
