/* My island: drawing it. Sunlight, shadows, water and weather, straight to the graphics chip with no library.
   It knows about shapes and light only. What is on the island comes from js/isle.js. */
(function () {
  const G = window.G, { clamp, mix, ss } = G.land;
  /* ---------------- sums for a camera ---------------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const look = (e, t, up) => { const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
  const persp = (f, a, n, r) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };
  const ortho = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const V3 = G.v3 = { mul, norm, cross, dot, look, persp, ortho };

  const COMMON = `#version 300 es
precision highp float; precision highp sampler2DShadow;
uniform mat4 uVP, uSVP; uniform vec3 uEye, uSun, uSunC, uSky, uGnd, uMist; uniform vec4 uT; /* time, night, rain, calm */
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
`;
  const LIGHT = `uniform sampler2DShadow uSh;
float shade(vec3 p, vec3 n){ vec4 q = uSVP * vec4(p + n * .05, 1.); vec3 c = q.xyz * .5 + .5; if (c.x < .0 || c.y < .0 || c.x > 1. || c.y > 1.) return 1.; c.z -= .0012; float s = 0.; const float e = 1. / 2048.; s += texture(uSh, c + vec3(-e, -e, 0.)); s += texture(uSh, c + vec3(e, -e, 0.)); s += texture(uSh, c + vec3(-e, e, 0.)); s += texture(uSh, c + vec3(e, e, 0.)); return s * .25; }
float cloud(vec2 p){ float c = vn(p * .11 + vec2(uT.x * .016, uT.x * .007)) * .65 + vn(p * .24 + vec2(uT.x * .03, 0.)) * .35; return 1. - smoothstep(.52, .74, c) * .3 * (1. - uT.y); }
vec3 lit(vec3 col, vec3 p, vec3 n){ float d = max(dot(n, uSun), 0.), s = d > 0. ? shade(p, n) * cloud(p.xz) : 0.; vec3 a = mix(uGnd, uSky, n.y * .5 + .5); return col * (a + uSunC * d * s); }
vec3 fog(vec3 c, vec3 p){ return mix(c, uMist, smoothstep(.0, 1., uT.z * .32 * smoothstep(20., 60., distance(p, uEye)))); }
`;
  const P = {
    land: [`in vec3 aP; in vec3 aN; in vec3 aC; in float aM; in float aE; out vec3 vP; out vec3 vN; out vec3 vC; out float vM; out float vE;
void main(){ vP = aP; vN = aN; vC = aC; vM = aM; vE = aE; gl_Position = uVP * vec4(aP, 1.); }`, `in vec3 vP; in vec3 vN; in vec3 vC; in float vM; in float vE; out vec4 o; uniform vec4 uSel; uniform vec4 uSelC; uniform float uGrid; ${LIGHT}
void main(){ vec3 n = normalize(vN), c = vC; 
 if (abs(n.y) < .01) { /* the cut side of the block: layers of rock, with a fault */
   float x = vP.x + vP.z; float f = step(24.5 + vP.y * .35, vP.x) * step(35., vP.z) * .42; float y = vP.y + sin(x * .22) * .22 + f + sin(x * .9) * .03; float b = y * 1.55; float i = floor(b), r = fract(b);
   float k = h21(vec2(i, 7.)); c = k < .25 ? vec3(.80, .62, .45) : k < .5 ? vec3(.62, .49, .43) : k < .75 ? vec3(.90, .78, .60) : vec3(.53, .46, .47); c *= .93 + .1 * vn(vec2(x * 1.4, y * 9.)); c = mix(c, c * .78, smoothstep(.1, .0, r)); float g = smoothstep(.05, .0, abs(vP.x - 24.5 - vP.y * .35)) * step(35., vP.z); c = mix(c, vec3(.33, .25, .25), g * .8); c = mix(c, c * .6, smoothstep(-3.4, -5.2, vP.y)); }
 else { c *= .96 + .08 * vn(vP.xz * 5.); float e = vE + (vn(vP.xz * 4.) - .5) * .16; c = mix(c, vec3(.70, .62, .42), smoothstep(.3, .14, e) * .85); c = mix(c, vec3(.60, .53, .40), smoothstep(.02, -.2, e)); c = mix(c, vec3(.50, .41, .30), vM * (.55 + .25 * vn(vP.xz * 3.))); c *= 1. - uT.z * .1; }
 vec3 L = lit(c, vP, n);
 if (uGrid > 0. && n.y > .1) { vec2 g = abs(fract(vP.xz + .5) - .5), w = fwidth(vP.xz); float l = 1. - min(smoothstep(0., w.x * 1.6, g.x), smoothstep(0., w.y * 1.6, g.y)); L = mix(L, vec3(1.), l * uGrid); }
 if (uSelC.a > 0. && n.y > .1) { vec2 a = step(uSel.xy, vP.xz) * step(vP.xz, uSel.zw); if (a.x * a.y > 0.) { vec2 m = min(vP.xz - uSel.xy, uSel.zw - vP.xz); float e = min(m.x, m.y); L = mix(L, uSelC.rgb, e < .07 ? .95 : uSelC.a * .5); } }
 o = vec4(fog(L, vP), 1.); }`],
    water: [`in vec2 aP; in vec4 aW; in float aL; out vec3 vP; out vec4 vW; out float vL; /* aW: ground, along the river, from the middle, kind */
void main(){ float y = aL; if (aW.w > .5) y += (sin(aP.x * 1.3 + uT.x * 1.1) + sin(aP.y * 1.7 - uT.x * .9)) * .012 * smoothstep(.05, .5, aL - aW.x); vP = vec3(aP.x, y, aP.y); vW = aW; vL = aL; gl_Position = uVP * vec4(vP, 1.); }`, `in vec3 vP; in vec4 vW; in float vL; out vec4 o; uniform vec4 uMud; ${LIGHT}
void main(){ float d = vL - vW.x; if (d < .004) discard; float t = uT.x, sea = smoothstep(.2, .8, vW.w); vec3 dx = dFdx(vec3(vP.x, vL, vP.z)), dy = dFdy(vec3(vP.x, vL, vP.z)); vec3 g = normalize(cross(dx, dy)); if (g.y < 0.) g = -g; float fall = 1. - smoothstep(.7, .9, g.y);
 vec2 f = mix(vec2(vW.y * 1.5 - t * 1.25, vW.z * 4.5), vP.xz * 1.15 + vec2(t * .16, t * .1), sea); float a = vn(f), b = vn(f * 2.3 + 11. + t * .2);
 vec3 shal = mix(vec3(.47, .76, .74), vec3(.45, .80, .78), sea), deep = mix(vec3(.17, .48, .58), vec3(.08, .36, .50), sea); vec3 c = mix(shal, deep, smoothstep(.02, mix(.5, 1.05, sea), d)); c = mix(c, vec3(.66, .53, .36), uMud.x * (1. - sea) * .85); c = mix(c, vec3(.55, .43, .29), uMud.x * sea * .6 * smoothstep(9., 2., distance(vP.xz, uMud.yz)));
 vec3 n = normalize(vec3((a - .5) * .5, 1., (b - .5) * .5)); vec3 v = normalize(uEye - vP), L = lit(c, vP, vec3(0., 1., 0.)); float fr = pow(1. - max(dot(v, n), 0.), 3.); L = mix(L, uSky * 1.35, fr * .55); float sp = pow(max(dot(n, normalize(uSun + v)), 0.), 90.); L += uSunC * sp * .5;
 float foam = sea * (smoothstep(.13, .0, d) * .85 + smoothstep(.07, .0, abs(d - .2 - .09 * sin(t * .55 + vP.x * .4))) * smoothstep(.35, .6, a) * .7); foam += (1. - sea) * (smoothstep(.72, .9, a) * .28 * smoothstep(.1, .3, d) + smoothstep(.05, .0, d) * .35); foam += fall * (.55 + .45 * smoothstep(.35, .6, vn(vec2(vW.z * 7., vP.y * 3.5 + t * 4.)))); foam += uT.z * step(.975, h21(floor(vP.xz * 20.) + floor(t * 7.))) * .4;
 vec3 w = (uSky * .8 + uSunC * .5 + .1); L = mix(L, w, clamp(foam, 0., .93)); o = vec4(fog(L, vP), clamp(mix(.62, .93, smoothstep(0., mix(.45, .12, uMud.x * (1. - sea)), d)) * smoothstep(0., mix(.03, .012, uMud.x), d) + foam * .5 + fr * .3, 0., 1.)); }`],
    side: [`in vec3 aP; in vec3 aN; out vec3 vP; out vec3 vN; void main(){ vP = aP; vN = aN; gl_Position = uVP * vec4(aP, 1.); }`, `in vec3 vP; in vec3 vN; out vec4 o; void main(){ vec3 c = mix(vec3(.25, .62, .68), vec3(.07, .30, .43), smoothstep(0., -1.3, vP.y)); c *= uSky * .9 + uSunC * max(dot(vN, uSun), 0.) * .55 + .08; c += smoothstep(-.06, 0., vP.y) * .22; o = vec4(c, .86); }`],
    mesh: [`in vec3 aP; in vec3 aN; in vec3 aC; in float aF; in vec4 iA; in vec4 iB; in vec4 iC; out vec3 vP; out vec3 vN; out vec3 vC; out vec4 vF; out float vY;
void main(){ float c = cos(iA.w), s = sin(iA.w); vec3 p = aP * vec3(iB.x, iB.x * iB.y, iB.x); if (aF > 2.5 && aF < 3.5) { float w = (sin(uT.x * 1.7 + iA.x * .7 + iA.z * .5) * .035 + uT.z * sin(uT.x * 6. + iA.x) * .03) * p.y * (1. - uT.w); p.x += w; p.z += w * .5; } if (aF > 4.5) { float a = iC.w - uT.x * 1.5, q = cos(a), e = sin(a); p = vec3(p.x * q - p.y * e, p.x * e + p.y * q, p.z); }
 vY = p.y; p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + iA.xyz; vec3 n = vec3(aN.x * c + aN.z * s, aN.y, -aN.x * s + aN.z * c); vP = p; vN = n; vC = aF > .5 && aF < 1.5 ? iC.rgb * aC.r : aC; vF = vec4(aF, iC.w, iB.z, iB.w); gl_Position = uVP * vec4(p, 1.); }`, `in vec3 vP; in vec3 vN; in vec3 vC; in vec4 vF; in float vY; out vec4 o; ${LIGHT}
void main(){ if (vF.w < .995) { float h = h21(floor(gl_FragCoord.xy / 2.)); if (h > vF.w) discard; } vec3 n = normalize(vN), c = vC; c = mix(c, vec3(.47, .38, .28), vF.z * smoothstep(.42, .1, vY)); vec3 L = lit(c, vP, n); if (vF.x > 1.5 && vF.x < 2.5) { float on = step(h21(floor(vP.xz * 3.1) + vF.y), .72) * uT.y; L = mix(L, vec3(1., .80, .42) * 1.05, on); } if (vF.x > 3.5 && vF.x < 4.5) L = mix(L, c * 1.1, max(uT.y, .35)); o = vec4(fog(L, vP), 1.); }`],
    shL: [`in vec3 aP; void main(){ gl_Position = uSVP * vec4(aP, 1.); }`, `void main(){}`],
    shM: [`in vec3 aP; in vec4 iA; in vec4 iB; void main(){ float c = cos(iA.w), s = sin(iA.w); vec3 p = aP * vec3(iB.x, iB.x * iB.y, iB.x); p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + iA.xyz; gl_Position = iB.w < .5 ? vec4(2., 2., 2., 1.) : uSVP * vec4(p, 1.); }`, `void main(){}`],
    sky: [`in vec2 aP; out vec2 v; void main(){ v = aP; gl_Position = vec4(aP, .9999, 1.); }`, `in vec2 v; out vec4 o; uniform vec3 uA, uB; void main(){ float d = length(v * vec2(.75, .9) - vec2(0., .1)); vec3 c = mix(uA, uB, smoothstep(.1, 1.35, d)); o = vec4(c + (h21(gl_FragCoord.xy) - .5) * .008, 1.); }`],
    rain: [`in vec2 aP; in vec4 iR; uniform vec4 uBox; out float a; void main(){ float h = 11., y = h - mod(iR.y * h + uT.x * (13. + iR.w * 4.), h); vec3 p = vec3(uBox.x + (iR.x - .5) * uBox.w, y, uBox.z + (iR.z - .5) * uBox.w); p.x += y * .16; vec4 q = uVP * vec4(p + vec3(aP.y * .05, aP.y * .36, 0.), 1.); q.x += aP.x * .0022 * q.w; gl_Position = iR.w > uBox.y ? vec4(2., 2., 2., 1.) : q; a = .5; }`, `in float a; out vec4 o; void main(){ o = vec4(uSky * .7 + .35, a); }`],
    spark: [`in vec2 aP; in vec4 iA; in vec4 iB; out vec2 v; out vec4 c; void main(){ v = aP; c = vec4(iB.rgb, iA.w); vec4 q = uVP * vec4(iA.xyz, 1.); q.xy += aP * iB.a * vec2(uVP[1][1] / uVP[1][1], 1.) * vec2(uT.w, 1.); gl_Position = q; }`, `in vec2 v; in vec4 c; out vec4 o; void main(){ float d = dot(v, v); if (d > 1.) discard; o = vec4(c.rgb * (uSky * .6 + uSunC * .5), c.a * (1. - d * .6)); }`]
  };

  G.igl = function (cv) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!G.igl.keep }); if (!gl) return null;
    const E = {}, prog = {}, MAX = 2048;
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, COMMON + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    Object.keys(P).forEach(k => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, P[k][0])); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, P[k][1])); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(k + gl.getProgramInfoLog(p)); const u = {}, a = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } for (let i = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES) - 1; i >= 0; i--) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } prog[k] = { p, u, a }; });
    const buf = (d, how) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, how || gl.STATIC_DRAW); return b; };
    const attr = (loc, n, stride, off, div) => { if (loc === undefined) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, div || 0); };
    const vao = f => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; };
    /* shadows */
    const tex = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAX, MAX); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(x => gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), skyV = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); attr(prog.sky.a.aP, 2, 0, 0); });
    const ND = 700, rn = new Float32Array(ND * 4).map(() => Math.random()), rb = buf(rn), rainV = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); attr(prog.rain.a.aP, 2, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, rb); attr(prog.rain.a.iR, 4, 0, 0, 1); });
    const sparkB = gl.createBuffer(), sparkV = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); attr(prog.spark.a.aP, 2, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, sparkB); attr(prog.spark.a.iA, 4, 32, 0, 1); attr(prog.spark.a.iB, 4, 32, 16, 1); });

    /* ---------------- the land and the water ---------------- */
    let land = null; const free = o => { if (!o) return; o.b.forEach(b => gl.deleteBuffer(b)); o.v.forEach(v => gl.deleteVertexArray(v)); };
    E.setLand = function (M, color) {
      free(land); const N = M.N, V = N + 1, H = M.h, C = M.C, f = new Float32Array((N * N * 6 + N * 4 * 6) * 9); let k = 0; const tri = (a, b, c, n, col) => { for (const p of [a, b, c]) { f[k++] = p[0]; f[k++] = p[1]; f[k++] = p[2]; f[k++] = n[0]; f[k++] = n[1]; f[k++] = n[2]; f[k++] = col[0]; f[k++] = col[1]; f[k++] = col[2]; } };
      const at = (i, j) => [i / C, H[j * V + i], j / C], face = (a, b, c) => { let n = norm(cross([c[0] - a[0], c[1] - a[1], c[2] - a[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])); tri(a, b, c, n, color((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3, n)); };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); face(a, b, c); face(b, d, c); }
      const body = k / 9, LOW = -5.2, W = [1, 1, 1], side = []; for (let i = 0; i < N; i++) [[at(i, N), at(i + 1, N), [0, 0, 1]], [at(N, i + 1), at(N, i), [1, 0, 0]], [at(i + 1, 0), at(i, 0), [0, 0, -1]], [at(0, i), at(0, i + 1), [-1, 0, 0]]].forEach(([a, b, n]) => { const a2 = [a[0], LOW, a[2]], b2 = [b[0], LOW, b[2]]; tri(a, b, a2, n, W); tri(b, b2, a2, n, W); const s = [[a[0], 0, a[2]], [b[0], 0, b[2]], a, [b[0], 0, b[2]], b, a]; s.forEach(p => side.push(p[0] + n[0] * .004, p[1], p[2] + n[2] * .004, ...n)); });
      const eg = q => M.edge[Math.round(f[q * 9 + 2] * C) * V + Math.round(f[q * 9] * C)], lb = buf(f), mud = new Float32Array(k / 9), mb = buf(mud, gl.DYNAMIC_DRAW), ed = new Float32Array(k / 9).fill(9), sb = buf(new Float32Array(side)), eb = buf(ed.map((_, q) => q < body ? eg(q) : 9)), L = land = { M, n: k / 9, body, f, lb, mud, mb, b: [lb, mb, sb, eb], v: [], side: side.length / 6, color };
      L.draw = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, lb); attr(prog.land.a.aP, 3, 36, 0); attr(prog.land.a.aN, 3, 36, 12); attr(prog.land.a.aC, 3, 36, 24); gl.bindBuffer(gl.ARRAY_BUFFER, mb); attr(prog.land.a.aM, 1, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, eb); attr(prog.land.a.aE, 1, 0, 0); }); L.sh = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, lb); attr(prog.shL.a.aP, 3, 36, 0); }); L.sv = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, sb); attr(prog.side.a.aP, 3, 24, 0); attr(prog.side.a.aN, 3, 24, 12); });
      /* water: a sheet over the land. Each corner has its own water height. Where that is below the ground, nothing shows */
      const P2 = new Float32Array(V * V * 2), A = new Float32Array(V * V * 4), idx = []; for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const q = j * V + i; P2[q * 2] = i / C; P2[q * 2 + 1] = j / C; A[q * 4] = H[q]; A[q * 4 + 1] = M.along ? M.along[q] : M.i[q] * .25; A[q * 4 + 2] = M.d[q]; A[q * 4 + 3] = M.sea[q]; }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * V + i, L4 = [a, a + 1, a + V, a + V + 1]; if (L4.some(q => M.top[q] > H[q])) idx.push(a, a + V, a + 1, a + 1, a + V, a + V + 1); }
      const pb = buf(P2), ab = buf(A), vb = buf(new Float32Array(V * V), gl.DYNAMIC_DRAW), ib = gl.createBuffer(); L.b.push(pb, ab, vb, ib); L.vb = vb; L.wn = idx.length;
      L.water = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, pb); attr(prog.water.a.aP, 2, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, ab); attr(prog.water.a.aW, 4, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, vb); attr(prog.water.a.aL, 1, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); }); L.v = [L.draw, L.sh, L.sv, L.water];
    };
    /* change only the colours: fields, cut trees and so on */
    E.paint = function (color) { const L = land, f = L.f; for (let k = 0; k < L.body; k += 3) { const a = k * 9, b = a + 9, c = a + 18, q = color((f[a] + f[b] + f[c]) / 3, (f[a + 1] + f[b + 1] + f[c + 1]) / 3, (f[a + 2] + f[b + 2] + f[c + 2]) / 3, [f[a + 3], f[a + 4], f[a + 5]]); for (const p of [a, b, c]) { f[p + 6] = q[0]; f[p + 7] = q[1]; f[p + 8] = q[2]; } } gl.bindBuffer(gl.ARRAY_BUFFER, L.lb); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); };
    E.mud = function (fn) { const L = land; for (let k = 0; k < L.body; k++) L.mud[k] = fn(L.f[k * 9], L.f[k * 9 + 2]); gl.bindBuffer(gl.ARRAY_BUFFER, L.mb); gl.bufferData(gl.ARRAY_BUFFER, L.mud, gl.DYNAMIC_DRAW); };
    E.level = a => { gl.bindBuffer(gl.ARRAY_BUFFER, land.vb); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); };

    /* ---------------- things: one shape, drawn many times ---------------- */
    const shape = {}; E.shape = (k, d) => { const vb = buf(d), ib = gl.createBuffer(), S = 40, I = 48, p = prog.mesh.a, q = prog.shM.a; shape[k] = { n: d.length / 10, ib, c: 0, cap: 0, arr: null,
      v: vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, vb); attr(p.aP, 3, S, 0); attr(p.aN, 3, S, 12); attr(p.aC, 3, S, 24); attr(p.aF, 1, S, 36); gl.bindBuffer(gl.ARRAY_BUFFER, ib); attr(p.iA, 4, I, 0, 1); attr(p.iB, 4, I, 16, 1); attr(p.iC, 4, I, 32, 1); }),
      s: vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, vb); attr(q.aP, 3, S, 0); gl.bindBuffer(gl.ARRAY_BUFFER, ib); attr(q.iA, 4, I, 0, 1); attr(q.iB, 4, I, 16, 1); }) }; };
    /* list: [[x, y, z, turn, size, tall, mud, see-through, r, g, b, phase], ...] */
    E.put = (k, list) => { const s = shape[k]; if (!s) throw new Error('no shape ' + k); s.c = list.length; if (!s.c) return; if (!s.arr || s.arr.length < s.c * 12) s.arr = new Float32Array(Math.ceil(s.c * 1.5) * 12); let j = 0; for (const q of list) for (let i = 0; i < 12; i++) s.arr[j++] = q[i]; gl.bindBuffer(gl.ARRAY_BUFFER, s.ib); gl.bufferData(gl.ARRAY_BUFFER, s.arr.subarray(0, s.c * 12), gl.DYNAMIC_DRAW); };
    E.has = k => !!shape[k]; E.tris = () => (land ? land.n / 3 + land.wn / 3 : 0) + Object.values(shape).reduce((t, s) => t + s.n / 3 * s.c, 0); E.calls = () => Object.values(shape).filter(s => s.c).length;

    let SV = null; const count = { f: 0 };
    /* o: eye, at, up, fov, t, night, rain, sun, sunC, sky, gnd, mist, a, b (backdrop), sel, selC, grid, mud, puffs, calm */
    E.draw = function (o) {
      if (gl.isContextLost() || !land) return; const w = cv.width, h = cv.height, asp = w / h, far = 140; const VP = E.VP = mul(persp(o.fov, asp, 1, far), look(o.eye, o.at, o.up || [0, 1, 0])); E.w = w; E.h = h;
      const dist = Math.hypot(o.eye[0] - o.at[0], o.eye[1] - o.at[1], o.eye[2] - o.at[2]), R = clamp(dist * Math.tan(o.fov / 2) * Math.max(asp, 1) * 1.7, 9, 27), c = [clamp(o.at[0], 6, 30), 1, clamp(o.at[2], 6, 30)];
      if (!SV || !o.slow || count.f % 3 === 0) { const t = R * 2 / MAX, view = look([c[0] + o.sun[0] * 50, c[1] + o.sun[1] * 50, c[2] + o.sun[2] * 50], c, [0, 1, 0]); SV = mul(ortho(R, 5, 95), view); /* steps of whole dots, so shadows don't shimmer */ const k = MAX / 2; SV[12] = Math.round(SV[12] * k) / k; SV[13] = Math.round(SV[13] * k) / k;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, MAX, MAX); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
        gl.useProgram(prog.shL.p); gl.uniformMatrix4fv(prog.shL.u.uSVP, false, SV); gl.bindVertexArray(land.sh); gl.drawArrays(gl.TRIANGLES, 0, land.body); gl.useProgram(prog.shM.p); gl.uniformMatrix4fv(prog.shM.u.uSVP, false, SV); for (const k in shape) { const s = shape[k]; if (s.c) { gl.bindVertexArray(s.s); gl.drawArraysInstanced(gl.TRIANGLES, 0, s.n, s.c); } } gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      count.f++; gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      const use = k => { const p = prog[k], u = p.u; gl.useProgram(p.p); if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP); if (u.uSVP) gl.uniformMatrix4fv(u.uSVP, false, SV); if (u.uEye) gl.uniform3fv(u.uEye, o.eye); if (u.uSun) gl.uniform3fv(u.uSun, o.sun); if (u.uSunC) gl.uniform3fv(u.uSunC, o.sunC); if (u.uSky) gl.uniform3fv(u.uSky, o.sky); if (u.uGnd) gl.uniform3fv(u.uGnd, o.gnd); if (u.uMist) gl.uniform3fv(u.uMist, o.mist); if (u.uT) gl.uniform4f(u.uT, o.t, o.night, o.rain, k === 'spark' ? h / w : o.calm ? 1 : 0); if (u.uSh) gl.uniform1i(u.uSh, 0); return u; };
      let u = use('sky'); gl.uniform3fv(u.uA, o.a); gl.uniform3fv(u.uB, o.b); gl.depthMask(false); gl.bindVertexArray(skyV); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
      u = use('land'); gl.uniform4fv(u.uSel, o.sel || [0, 0, 0, 0]); gl.uniform4fv(u.uSelC, o.selC || [0, 0, 0, 0]); gl.uniform1f(u.uGrid, o.grid || 0); gl.bindVertexArray(land.draw); gl.drawArrays(gl.TRIANGLES, 0, land.n);
      use('mesh'); for (const k in shape) { const s = shape[k]; if (s.c) { gl.bindVertexArray(s.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, s.n, s.c); } }
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); use('side'); gl.bindVertexArray(land.sv); gl.drawArrays(gl.TRIANGLES, 0, land.side); u = use('water'); gl.uniform4fv(u.uMud, o.mud || [0, 0, 0, 0]); gl.bindVertexArray(land.water); gl.drawElements(gl.TRIANGLES, land.wn, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(false); if (o.puffs && o.puffs.length) { const a = new Float32Array(o.puffs.length * 8); o.puffs.forEach((p, i) => a.set(p, i * 8)); gl.bindBuffer(gl.ARRAY_BUFFER, sparkB); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); use('spark'); gl.bindVertexArray(sparkV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.puffs.length); }
      if (o.rain > .02) { u = use('rain'); gl.uniform4f(u.uBox, o.at[0], o.rain * (o.calm ? .35 : 1), o.at[2], clamp(dist * 1.1, 14, 44)); gl.bindVertexArray(rainV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ND); }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
    };
    /* where a place on the island is on the screen, from 0 to 1. And the other way round: the line of sight through a point on the screen */
    E.spot = (x, y, z) => { const m = E.VP; if (!m) return [-1, -1, 1]; const W = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / W * .5 + .5, .5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / W * .5, W]; };
    E.gl = gl; return E;
  };
})();
