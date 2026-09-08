/* BUILD CORE — Hero 3D 线框齿轮（原生 WebGL，零依赖）
   两枚反向咬合的挤出齿轮：外圈 16 齿、内圈 10 齿（角速度比 16:10），由等弧长采样的描边点 + 齿角侧棱 +
   稀疏盘面尘埃构成，兔红 × 坦克蓝各半、金色接缝。载入时从散落状态"BUILD UP"聚合成型；指针倾斜整组；
   在首屏按下（非链接处）会触发一次脉冲：齿轮外扩并加速；向下滚动时齿轮加速并解体成粒子雨。
   prefers-reduced-motion / 无 WebGL：直接移除画布，页面其余部分不受影响。 */
(() => {
  'use strict';

  /* 几何生成约 18k 点，放到首帧之后的空闲时段执行，避免抬高首次输入延迟 */
  const init = () => {
  const canvas = document.querySelector('.hero-core');
  if (!canvas) return;
  const hero = canvas.closest('.hero') || document.body;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  if (reduceMotion || saveData) { canvas.remove(); return; }

  const gl = canvas.getContext('webgl', {
    alpha: true, antialias: false, depth: false, stencil: false,
    premultipliedAlpha: true, powerPreference: 'high-performance',
  });
  if (!gl) { canvas.remove(); return; }

  const small = matchMedia('(max-width: 900px)').matches;
  /* 低端设备（内存 ≤4GB 或 ≤4 核）：描边更稀、像素比更低；运行中再按帧时长自适应降点 */
  const lowEnd = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const TAU = Math.PI * 2;
  const rnd = Math.random;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- 摆位（中心与半径由 CSS 变量给出，随断点变化） ---------- */
  const place = { x: 0.7, y: 0.7, r: 0.4 };
  const readPlace = () => {
    const cs = getComputedStyle(canvas);
    place.x = parseFloat(cs.getPropertyValue('--core-x')) || place.x;
    place.y = parseFloat(cs.getPropertyValue('--core-y')) || place.y;
    place.r = parseFloat(cs.getPropertyValue('--core-r')) || place.r;
  };
  readPlace();
  const pxRadius = Math.max(110, place.r * (canvas.clientHeight || innerHeight * 0.9));

  /* ---------- 几何 ---------- */
  const SPACING = (small ? 1.25 : 0.85) * (lowEnd ? 1.4 : 1);   // 描边相邻点的像素间距（越小线越实）
  const H = 0.09;                        // 挤出厚度（以外圈半径 = 1 计）
  const GEARS = [
    { ri: 0.74, rb: 0.88, th: 0.12, teeth: 16, z: 0, ring: 0, swap: false },
    { ri: 0.34, rb: 0.5, th: 0.08, teeth: 10, z: 0.14, ring: 1, swap: true },
  ];
  const pts = []; // x y z | seed tone ring size | fade
  const push = (x, y, z, tone, ring, size, fade) => { pts.push(x, y, z, rnd(), tone, ring, size, fade); };

  const TOP = 0.21, ROOT = 0.26; // 齿顶半宽 / 齿根起点（按每齿周期 0..1 计）
  const toothWave = (theta, teeth) => {
    const t = ((theta / TAU) * teeth) % 1;
    const d = Math.abs(t - 0.5);
    return clamp((ROOT - d) / (ROOT - TOP), 0, 1);
  };
  const profile = (g) => (theta) => g.rb + g.th * toothWave(theta, g.teeth);
  const toneAt = (theta, g) => {
    const s = Math.sin(theta);
    if (Math.abs(s) < 0.05) return 2;
    return (s >= 0) !== g.swap ? 0 : 1;
  };

  /* 等弧长采样闭合路径：先细分求累计弧长，再按像素间距重采样，齿侧竖直段不会漏点 */
  const samplePath = (radiusAt, g, z, size, fade) => {
    const STEPS = 1600;   // 每齿 100 步足以还原齿形，比 4800 省 2/3 的三角函数与弧长累加
    const th = new Float32Array(STEPS + 1), cum = new Float32Array(STEPS + 1);
    let px = radiusAt(0), py = 0, len = 0;
    for (let i = 1; i <= STEPS; i++) {
      const a = (i / STEPS) * TAU;
      const r = radiusAt(a);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      len += Math.hypot(x - px, y - py);
      th[i] = a; cum[i] = len; px = x; py = y;
    }
    const n = Math.max(64, Math.round((len * pxRadius) / SPACING));
    let j = 0;
    for (let k = 0; k < n; k++) {
      const target = (k / n) * len;
      while (j < STEPS && cum[j + 1] < target) j++;
      const a = th[j];
      const r = radiusAt(a);
      push(Math.cos(a) * r, Math.sin(a) * r, z, toneAt(a, g), g.ring, size, fade);
    }
  };

  GEARS.forEach((g) => {
    const outer = profile(g);
    const hole = () => g.ri;
    samplePath(outer, g, g.z + H / 2, 2.7, 1.0);   // 前描边
    samplePath(outer, g, g.z - H / 2, 2.2, 0.7);   // 后描边
    samplePath(hole, g, g.z + H / 2, 2.1, 0.75);   // 前内孔
    samplePath(hole, g, g.z - H / 2, 1.9, 0.5);    // 后内孔
    /* 齿角侧棱：每齿 4 个拐点，连接前后描边 */
    const edgeN = Math.max(6, Math.round((H * pxRadius) / SPACING));
    for (let k = 0; k < g.teeth; k++) {
      [0.5 - ROOT, 0.5 - TOP, 0.5 + TOP, 0.5 + ROOT].forEach((frac) => {
        const a = ((k + frac) / g.teeth) * TAU;
        const r = outer(a);
        for (let e = 0; e <= edgeN; e++) {
          const z = g.z - H / 2 + (H * e) / edgeN;
          push(Math.cos(a) * r, Math.sin(a) * r, z, toneAt(a, g), g.ring, 2.0, 0.6);
        }
      });
    }
    /* 盘面尘埃：稀疏、细、暗，给面一点"玻璃"质感 */
    const fillN = Math.round((small ? 300 : 1100) * (g.ring === 0 ? 1 : 0.45));
    for (let k = 0; k < fillN; k++) {
      const a = rnd() * TAU;
      const ro = outer(a);
      const r = Math.sqrt(g.ri * g.ri + (ro * ro - g.ri * g.ri) * rnd());
      push(Math.cos(a) * r, Math.sin(a) * r, g.z + (rnd() - 0.5) * H, toneAt(a, g), g.ring, 1.3 + rnd() * 0.8, 0.22);
    }
  });
  /* 外层尘埃球壳：随指针视差拉出景深 */
  const dustN = small ? 180 : 560;
  for (let k = 0; k < dustN; k++) {
    const theta = rnd() * TAU;
    const phi = Math.acos(2 * rnd() - 1);
    const r = 1.35 + rnd() * 1.1;
    push(
      Math.sin(phi) * Math.cos(theta) * r,
      Math.sin(phi) * Math.sin(theta) * r * 0.7,
      Math.cos(phi) * r,
      rnd() < 0.3 ? 2 : 3, 2, 1.3 + rnd() * 1.3, 0.35,
    );
  }

  const COUNT = pts.length / 8;
  const target = new Float32Array(COUNT * 3);
  const scatter = new Float32Array(COUNT * 3);
  const meta = new Float32Array(COUNT * 4);
  const fade = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const o = i * 8;
    target[i * 3] = pts[o]; target[i * 3 + 1] = pts[o + 1]; target[i * 3 + 2] = pts[o + 2];
    scatter[i * 3] = (rnd() - 0.5) * 4.6;
    scatter[i * 3 + 1] = (rnd() - 0.5) * 3.2;
    scatter[i * 3 + 2] = (rnd() - 0.5) * 3.2;
    meta[i * 4] = pts[o + 3]; meta[i * 4 + 1] = pts[o + 4]; meta[i * 4 + 2] = pts[o + 5]; meta[i * 4 + 3] = pts[o + 6];
    fade[i] = pts[o + 7];
  }
  pts.length = 0;

  /* ---------- 着色器 ---------- */
  const VERT = `
    precision highp float;
    attribute vec3 aTarget;
    attribute vec3 aScatter;
    attribute vec4 aMeta;
    attribute float aFade;
    uniform float uTime, uAssemble, uDisperse, uSpin, uPulse, uAspect, uScale, uPR;
    uniform vec2 uTilt, uOffset;
    varying float vTone, vAlpha;
    mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
    mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
    mat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
    void main() {
      float seed = aMeta.x;
      float ring = aMeta.z;
      float spin = ring < 0.5 ? uSpin : (ring < 1.5 ? -uSpin * 1.6 : uSpin * 0.12);
      vec3 p = rotZ(spin) * aTarget;
      p *= 1.0 + 0.008 * sin(uTime * 0.9 + seed * 6.2831) + uPulse * (ring < 1.5 ? 0.11 : 0.3);
      float t = clamp(uAssemble * 1.45 - seed * 0.45, 0.0, 1.0);
      t = t * t * (3.0 - 2.0 * t);
      p = mix(aScatter, p, t);
      vec3 dir = normalize(aTarget + vec3(0.0, 0.0001, 0.0002));
      p += dir * uDisperse * (1.5 + seed * 2.4) + vec3(0.0, uDisperse * 1.1, uDisperse * 0.5);
      p = rotY(uTilt.y) * rotX(uTilt.x) * p;
      float camD = 4.3;
      float persp = camD / max(camD - p.z, 0.6);
      vec2 s = p.xy * persp * uScale;
      s.x /= uAspect;
      gl_Position = vec4(s + uOffset, 0.0, 1.0);
      gl_PointSize = aMeta.w * uPR * persp * (1.0 - 0.4 * uDisperse) * (0.55 + 0.45 * t);
      vTone = aMeta.y;
      float depthFade = clamp(0.3 + persp * 0.7, 0.18, 1.35);
      vAlpha = aFade * t * (1.0 - uDisperse * 0.92) * depthFade;
    }`;
  const FRAG = `
    precision mediump float;
    varying float vTone, vAlpha;
    void main() {
      vec2 c = gl_PointCoord - 0.5;
      float d = length(c);
      if (d > 0.5) discard;
      float soft = smoothstep(0.5, 0.1, d);
      float core = 1.0 - smoothstep(0.0, 0.2, d);
      vec3 col = vTone < 0.5 ? vec3(1.0, 0.2, 0.32)
               : vTone < 1.5 ? vec3(0.25, 0.65, 1.0)
               : vTone < 2.5 ? vec3(1.0, 0.78, 0.22)
               : vec3(0.82, 0.88, 1.0);
      col = mix(col, vec3(1.0), core * 0.45);
      float a = (soft * 0.45 + core * 0.55) * vAlpha;
      gl_FragColor = vec4(col * a, a);
    }`;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || 'shader compile failed');
    }
    return sh;
  };

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'link failed');
  } catch (err) {
    canvas.remove();
    return;
  }
  gl.useProgram(program);

  const bindAttr = (name, data, size) => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  };
  bindAttr('aTarget', target, 3);
  bindAttr('aScatter', scatter, 3);
  bindAttr('aMeta', meta, 4);
  bindAttr('aFade', fade, 1);

  const U = {};
  ['uTime', 'uAssemble', 'uDisperse', 'uSpin', 'uPulse', 'uAspect', 'uScale', 'uPR', 'uTilt', 'uOffset']
    .forEach((n) => { U[n] = gl.getUniformLocation(program, n); });

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);   // 加色混合：描边点叠加处更亮，像霓虹线
  gl.clearColor(0, 0, 0, 0);

  /* ---------- 视口 ---------- */
  let pr = 1, aspect = 1;
  const resize = () => {
    pr = Math.min(devicePixelRatio || 1, lowEnd ? 1.25 : 1.75);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * pr);
    canvas.height = Math.round(h * pr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    aspect = w / h;
    readPlace();
  };
  resize();
  addEventListener('resize', resize, { passive: true });

  /* ---------- 交互状态 ---------- */
  const state = {
    tiltX: 0.66, tiltY: -0.18, targetX: 0.66, targetY: -0.18,
    spin: 0, spinKick: 0, pulse: 0, disperse: 0, assemble: 0,
  };
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    addEventListener('pointermove', (e) => {
      const mx = e.clientX / innerWidth - 0.5;
      const my = e.clientY / innerHeight - 0.5;
      state.targetX = 0.66 + my * 0.3;
      state.targetY = -0.18 + mx * 0.5;
    }, { passive: true });
  }
  /* 首屏按下（不在链接/按钮上）：BEST MATCH 脉冲 */
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, .music-dock')) return;
    state.pulse = 1;
    state.spinKick = 0.0045;
    schedule();
  });

  let inView = true, raf = null, last = 0;
  let drawCount = COUNT, slowFrames = 0;   // 帧时长看门狗：持续 >26ms 就砍掉约 45% 的点，最低保留 30%
  const start = performance.now();
  const heroHeight = () => hero.offsetHeight || innerHeight;

  const frame = (now) => {
    raf = null;
    const dt = Math.min(48, now - (last || now));
    last = now;
    if (last && dt > 26) slowFrames++; else slowFrames = Math.max(0, slowFrames - 2);
    if (slowFrames > 45 && drawCount > COUNT * 0.3) { drawCount = Math.round(drawCount * 0.55); slowFrames = 0; }
    const t = (now - start) / 1000;
    state.assemble = Math.min(1, (now - start) / 2100);
    const prog = clamp(scrollY / (heroHeight() * 0.92), 0, 1);
    state.disperse += (prog - state.disperse) * 0.14;
    state.tiltX += (state.targetX - state.tiltX) * 0.06;
    state.tiltY += (state.targetY - state.tiltY) * 0.06;
    state.spin += dt * (0.00018 + state.disperse * 0.0016 + state.spinKick);
    state.spinKick *= Math.pow(0.985, dt / 16);
    state.pulse *= Math.pow(0.93, dt / 16);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uAssemble, state.assemble);
    gl.uniform1f(U.uDisperse, state.disperse);
    gl.uniform1f(U.uSpin, state.spin);
    gl.uniform1f(U.uPulse, state.pulse);
    gl.uniform1f(U.uAspect, aspect);
    gl.uniform1f(U.uScale, place.r * 2);
    gl.uniform1f(U.uPR, pr);
    gl.uniform2f(U.uTilt, state.tiltX, state.tiltY);
    gl.uniform2f(U.uOffset, place.x * 2 - 1, 1 - place.y * 2);
    gl.drawArrays(gl.POINTS, 0, drawCount);

    if (inView && !document.hidden && scrollY < heroHeight() + 120) schedule();
  };
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries.some((en) => en.isIntersecting);
      if (inView) { last = 0; schedule(); }
    }, { threshold: 0 }).observe(canvas);
  }
  addEventListener('scroll', schedule, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = 0; schedule(); } });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.classList.remove('is-live'); }, false);

  canvas.classList.add('is-live');
  schedule();
  };
  if ('requestIdleCallback' in window) requestIdleCallback(init, { timeout: 500 });
  else setTimeout(init, 80);
})();
