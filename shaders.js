/* ============================================================
   PROXIMA — Interactive shader wallpapers
   5 fragment shaders, sharing one WebGL canvas + uniforms.
   Reacts to: mouse position, click bursts, theme color.
   ============================================================ */

(function () {
  const VERT = `
    attribute vec2 a;
    void main() { gl_Position = vec4(a, 0.0, 1.0); }
  `;

  // Common header
  const HEAD = `
    precision highp float;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2  u_mouse;        // 0..1 (y up)
    uniform float u_mouseStr;     // smoothed mouse activity
    uniform vec3  u_bg;           // background tone
    uniform vec3  u_fg;           // foreground tone
    uniform vec3  u_accent;       // accent tone
    uniform float u_dark;         // 1.0 dark, 0.0 light
    uniform vec4  u_clicks[6];    // xy uv, z time, w strength
  `;

  // hash + simplex noise helpers
  const NOISE = `
    vec3 mod289(vec3 x){ return x - floor(x*(1.0/289.0))*289.0; }
    vec2 mod289(vec2 x){ return x - floor(x*(1.0/289.0))*289.0; }
    vec3 permute(vec3 x){ return mod289(((x*34.0)+1.0)*x); }
    float snoise(vec2 v){
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                         -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1 = (x0.x>x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);
      vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                            + i.x + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)),0.0);
      m = m*m; m = m*m;
      vec3 x = 2.0*fract(p*C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314*(a0*a0+h*h);
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0*dot(m,g);
    }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  `;

  const CLICK_FN = `
    float clickEnergy(vec2 uv) {
      float e = 0.0;
      for (int i = 0; i < 6; i++) {
        vec4 c = u_clicks[i];
        if (c.w <= 0.0) continue;
        float age = u_time - c.z;
        if (age < 0.0 || age > 2.5) continue;
        float r = length(uv - c.xy);
        float ring = smoothstep(0.02, 0.0, abs(r - age*0.35));
        float fade = 1.0 - smoothstep(0.0, 2.0, age);
        e += ring * fade * c.w;
      }
      return e;
    }
  `;

  /* ----------------- SHADER 1: AURORA ----------------- */
  const FRAG_AURORA = HEAD + NOISE + CLICK_FN + `
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = uv;
      float t = u_time * 0.08;

      vec2 m = u_mouse;
      vec2 pull = (m - 0.5) * 0.6;

      float n = 0.0;
      float amp = 1.0;
      vec2 q = (p - 0.5) * vec2(u_res.x/u_res.y, 1.0);
      q += pull * 0.6;

      for (int i = 0; i < 5; i++) {
        n += snoise(q*2.0 + vec2(t, t*0.6)) * amp;
        q *= 1.7; amp *= 0.55;
      }
      n = n * 0.5 + 0.5;

      // Aurora ribbons: 3 layered bands warped by noise
      float bands = 0.0;
      for (int k = 0; k < 3; k++) {
        float fk = float(k);
        float y = 0.45 + 0.20*sin(t*1.2 + fk*1.7) + 0.18*(n - 0.5);
        float thick = 0.10 + 0.05*sin(t*0.7 + fk);
        float d = abs(p.y - y - 0.08*(p.x - m.x));
        bands += smoothstep(thick, 0.0, d) * (0.5 + 0.5*sin(fk*2.0 + t));
      }

      float click = clickEnergy(uv);

      vec3 base = u_bg;
      vec3 col = base;
      // accent glow toward mouse
      float d2m = length(p - m);
      float halo = smoothstep(0.55, 0.0, d2m) * (0.25 + 0.15*u_mouseStr);

      col = mix(col, u_accent, bands * 0.55);
      col = mix(col, mix(u_fg, u_accent, 0.4), bands*bands * 0.4);
      col += u_accent * halo * 0.35;
      col += u_accent * click * 0.6;

      // Grain
      float g = hash(gl_FragCoord.xy + u_time) * 0.025 - 0.0125;
      col += g;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* ----------------- SHADER 2: PLASMA ----------------- */
  const FRAG_PLASMA = HEAD + NOISE + CLICK_FN + `
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = (uv - 0.5) * vec2(u_res.x/u_res.y, 1.0);
      float t = u_time * 0.12;

      vec2 m = (u_mouse - 0.5) * vec2(u_res.x/u_res.y, 1.0);
      vec2 d = p - m;
      float len = length(d) + 0.0001;
      // mouse displacement vortex
      vec2 swirl = vec2(-d.y, d.x) / len * 0.18 * (1.0 - smoothstep(0.0, 0.8, len));
      p += swirl;

      float n = 0.0;
      vec2 q = p * 1.6;
      float amp = 1.0;
      for (int i = 0; i < 6; i++) {
        n += snoise(q + vec2(t*1.2, -t*0.8)) * amp;
        q = q * 1.9 + 13.0;
        amp *= 0.5;
      }
      n = n * 0.5 + 0.5;

      // contours
      float lines = smoothstep(0.48, 0.5, n) - smoothstep(0.5, 0.52, n);
      float contour = abs(fract(n*8.0) - 0.5);
      contour = smoothstep(0.05, 0.0, contour);

      float click = clickEnergy(uv);

      vec3 col = mix(u_bg, mix(u_bg, u_fg, 0.15), n);
      col = mix(col, u_accent, lines * 0.7);
      col = mix(col, u_accent, contour * 0.18);
      col += u_accent * click * 0.7;

      // soft mouse halo
      float halo = smoothstep(0.4, 0.0, length(p - m));
      col += u_accent * halo * 0.10 * u_mouseStr;

      float g = hash(gl_FragCoord.xy + u_time) * 0.02 - 0.01;
      col += g;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* ----------------- SHADER 3: METABALLS ----------------- */
  const FRAG_METABALLS = HEAD + NOISE + CLICK_FN + `
    float ball(vec2 p, vec2 c, float r) {
      float d = length(p - c);
      return r*r / (d*d + 0.0001);
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = (uv - 0.5) * vec2(u_res.x/u_res.y, 1.0);
      float t = u_time * 0.6;

      vec2 m = (u_mouse - 0.5) * vec2(u_res.x/u_res.y, 1.0);

      float f = 0.0;
      f += ball(p, m, 0.12);                                                       // follows mouse
      f += ball(p, vec2(sin(t*0.4)*0.32, cos(t*0.3)*0.20), 0.10);
      f += ball(p, vec2(cos(t*0.5+1.0)*0.36, sin(t*0.6)*0.24), 0.09);
      f += ball(p, vec2(sin(t*0.7+2.0)*0.30, sin(t*0.45)*0.28), 0.08);
      f += ball(p, vec2(cos(t*0.35+3.0)*0.40, cos(t*0.55)*0.22), 0.07);

      // click bursts add temporary balls
      for (int i = 0; i < 6; i++) {
        vec4 c = u_clicks[i];
        if (c.w <= 0.0) continue;
        float age = u_time - c.z;
        if (age < 0.0 || age > 2.0) continue;
        vec2 cp = (c.xy - 0.5) * vec2(u_res.x/u_res.y, 1.0);
        float r = 0.14 * (1.0 - age/2.0) * c.w;
        f += ball(p, cp, r);
      }

      float mask = smoothstep(0.95, 1.05, f);
      float edge = smoothstep(1.10, 0.95, f) - smoothstep(0.95, 0.85, f);

      vec3 col = u_bg;
      col = mix(col, mix(u_fg, u_accent, 0.45), mask*0.85);
      col = mix(col, u_accent, edge*0.5);

      // subtle inner gradient
      float gradient = smoothstep(0.0, 1.5, f) * 0.20;
      col += u_accent * gradient * mask;

      float g = hash(gl_FragCoord.xy + u_time) * 0.02 - 0.01;
      col += g;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* ----------------- SHADER 4: GRID PULSE ----------------- */
  const FRAG_GRID = HEAD + NOISE + CLICK_FN + `
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = (uv - 0.5) * vec2(u_res.x/u_res.y, 1.0);
      float t = u_time;

      vec2 m = (u_mouse - 0.5) * vec2(u_res.x/u_res.y, 1.0);

      // dot grid
      float cell = 0.04;
      vec2 g = p / cell;
      vec2 id = floor(g);
      vec2 fp = fract(g) - 0.5;

      // distance to mouse in world space (cell centers)
      vec2 cellCenter = (id + 0.5) * cell;
      float dm = length(cellCenter - m);

      // ripple from mouse
      float ripple = sin(dm*30.0 - t*3.0) * 0.5 + 0.5;
      ripple *= smoothstep(0.9, 0.0, dm);

      // click rings
      float rings = 0.0;
      for (int i = 0; i < 6; i++) {
        vec4 c = u_clicks[i];
        if (c.w <= 0.0) continue;
        float age = u_time - c.z;
        if (age < 0.0 || age > 2.5) continue;
        vec2 cp = (c.xy - 0.5) * vec2(u_res.x/u_res.y, 1.0);
        float dd = length(cellCenter - cp);
        float ring = exp(-pow((dd - age*0.55)*10.0, 2.0));
        rings += ring * (1.0 - age/2.5);
      }

      float pulse = ripple * 0.7 + rings;
      float radius = 0.04 + pulse * 0.10;
      float dot_ = smoothstep(radius, radius - 0.02, length(fp)*cell);

      // colorize
      vec3 col = u_bg;
      vec3 dotCol = mix(u_fg, u_accent, smoothstep(0.0, 1.0, pulse));
      col = mix(col, dotCol, dot_ * (0.35 + pulse*0.65));

      // very faint guide lines
      float lineX = smoothstep(0.49, 0.495, abs(fp.x));
      float lineY = smoothstep(0.49, 0.495, abs(fp.y));
      float grid = max(lineX, lineY);
      col = mix(col, mix(u_bg, u_fg, 0.08), grid*0.4);

      // soft mouse halo
      float halo = smoothstep(0.6, 0.0, length(p - m));
      col += u_accent * halo * 0.08 * u_mouseStr;

      float gr = hash(gl_FragCoord.xy + u_time) * 0.015 - 0.0075;
      col += gr;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* ----------------- SHADER 5: LIGHT FIELD ----------------- */
  const FRAG_LIGHT = HEAD + NOISE + CLICK_FN + `
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = (uv - 0.5) * vec2(u_res.x/u_res.y, 1.0);
      float t = u_time * 0.25;

      vec2 m = (u_mouse - 0.5) * vec2(u_res.x/u_res.y, 1.0);

      // parallax: depth per orb
      vec3 col = u_bg;
      const int N = 7;
      for (int i = 0; i < N; i++) {
        float fi = float(i);
        float depth = 0.2 + fi*0.12;
        vec2 home = vec2(
          sin(fi*1.7 + t*0.8) * 0.55,
          cos(fi*1.3 + t*0.6) * 0.32
        );
        vec2 c = home - m * depth * 0.7;
        float r = 0.18 + 0.10*sin(fi + t*1.2);
        float d = length(p - c);
        float orb = exp(-pow(d/r, 2.0)*2.0);

        vec3 tint = mix(u_accent, u_fg, fract(fi*0.37));
        col += tint * orb * (0.18 + 0.08*sin(fi+t));
      }

      // click flashes
      float click = clickEnergy(uv);
      col += u_accent * click * 0.8;

      // background depth fade
      float vig = smoothstep(1.2, 0.2, length(p));
      col = mix(u_bg, col, vig*0.95 + 0.05);

      // grain
      float gr = hash(gl_FragCoord.xy + u_time) * 0.025 - 0.0125;
      col += gr;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const SHADERS = [
    { id: "aurora",    name: "Aurora",     frag: FRAG_AURORA },
    { id: "plasma",    name: "Plasma",     frag: FRAG_PLASMA },
    { id: "metaballs", name: "Metaballs",  frag: FRAG_METABALLS },
    { id: "grid",      name: "Grid Pulse", frag: FRAG_GRID },
    { id: "light",     name: "Light Field",frag: FRAG_LIGHT },
  ];

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("Shader error:", gl.getShaderInfoLog(sh), src);
      return null;
    }
    return sh;
  }
  function program(gl, vsrc, fsrc) {
    const vs = compile(gl, gl.VERTEX_SHADER, vsrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fsrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error("Link error:", gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  function oklchToRgb(L, C, H) {
    // crude oklch->rgb conversion sufficient for shader tinting
    const a = C * Math.cos((H * Math.PI) / 180);
    const b = C * Math.sin((H * Math.PI) / 180);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_*l_*l_, m = m_*m_*m_, s = s_*s_*s_;
    let r =  4.0767416621*l - 3.3077115913*m + 0.2309699292*s;
    let g = -1.2684380046*l + 2.6097574011*m - 0.3413193965*s;
    let bl = -0.0041960863*l - 0.7034186147*m + 1.7076147010*s;
    const lin2srgb = (x) => {
      x = Math.max(0, Math.min(1, x));
      return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1/2.4) - 0.055;
    };
    return [lin2srgb(r), lin2srgb(g), lin2srgb(bl)];
  }

  // Pull tokens from CSS (parsed as oklch literals where possible)
  function cssColorVec(varName) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    const m = v.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/);
    if (m) {
      return oklchToRgb(parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]));
    }
    // fallback parse via temp el
    const el = document.createElement("div");
    el.style.color = v; document.body.appendChild(el);
    const rgb = getComputedStyle(el).color.match(/[\d.]+/g);
    document.body.removeChild(el);
    if (!rgb) return [0,0,0];
    return [parseFloat(rgb[0])/255, parseFloat(rgb[1])/255, parseFloat(rgb[2])/255];
  }

  window.ProximaShaders = {
    list: SHADERS.map(s => ({ id: s.id, name: s.name })),
    mount(canvas, initialId = "aurora") {
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
      if (!gl) {
        canvas.style.background = "var(--bg-2)";
        return { setShader(){}, destroy(){}, };
      }

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);

      const cache = {};
      function getProg(id) {
        if (cache[id]) return cache[id];
        const def = SHADERS.find(s => s.id === id);
        const p = program(gl, VERT, def.frag);
        const info = {
          prog: p,
          loc: {
            a: gl.getAttribLocation(p, "a"),
            u_res: gl.getUniformLocation(p, "u_res"),
            u_time: gl.getUniformLocation(p, "u_time"),
            u_mouse: gl.getUniformLocation(p, "u_mouse"),
            u_mouseStr: gl.getUniformLocation(p, "u_mouseStr"),
            u_bg: gl.getUniformLocation(p, "u_bg"),
            u_fg: gl.getUniformLocation(p, "u_fg"),
            u_accent: gl.getUniformLocation(p, "u_accent"),
            u_dark: gl.getUniformLocation(p, "u_dark"),
            u_clicks: gl.getUniformLocation(p, "u_clicks"),
          },
        };
        cache[id] = info;
        return info;
      }

      let current = getProg(initialId);
      const state = {
        mouse: [0.5, 0.5],
        mouseTarget: [0.5, 0.5],
        mouseStr: 0,
        clicks: new Float32Array(6 * 4),
        clickIx: 0,
        start: performance.now() / 1000,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      };

      function resize() {
        const r = canvas.getBoundingClientRect();
        canvas.width  = Math.max(2, Math.round(r.width  * state.dpr));
        canvas.height = Math.max(2, Math.round(r.height * state.dpr));
      }
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      function setMouse(clientX, clientY) {
        const r = canvas.getBoundingClientRect();
        state.mouseTarget[0] = (clientX - r.left) / r.width;
        state.mouseTarget[1] = 1 - (clientY - r.top) / r.height;
      }
      function pushClick(clientX, clientY, strength = 1) {
        const r = canvas.getBoundingClientRect();
        const ux = (clientX - r.left) / r.width;
        const uy = 1 - (clientY - r.top) / r.height;
        const t = performance.now()/1000 - state.start;
        const i = state.clickIx % 6;
        state.clicks[i*4+0] = ux;
        state.clicks[i*4+1] = uy;
        state.clicks[i*4+2] = t;
        state.clicks[i*4+3] = strength;
        state.clickIx++;
      }

      canvas.addEventListener("pointermove", (e) => setMouse(e.clientX, e.clientY));
      canvas.addEventListener("pointerdown", (e) => pushClick(e.clientX, e.clientY, 1));
      canvas.addEventListener("pointerleave", () => {
        state.mouseTarget[0] = 0.5; state.mouseTarget[1] = 0.5;
      });

      let raf;
      function frame() {
        const t = performance.now()/1000 - state.start;
        // smooth mouse
        const ease = 0.12;
        const dx = state.mouseTarget[0] - state.mouse[0];
        const dy = state.mouseTarget[1] - state.mouse[1];
        state.mouse[0] += dx * ease;
        state.mouse[1] += dy * ease;
        const speed = Math.min(1, Math.hypot(dx, dy) * 30);
        state.mouseStr = state.mouseStr * 0.94 + speed * 0.06;

        const bg     = cssColorVec("--bg");
        const fg     = cssColorVec("--fg");
        const accent = cssColorVec("--accent");
        const dark   = document.documentElement.dataset.theme === "dark" ? 1 : 0;

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(current.prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(current.loc.a);
        gl.vertexAttribPointer(current.loc.a, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(current.loc.u_res, canvas.width, canvas.height);
        gl.uniform1f(current.loc.u_time, t);
        gl.uniform2f(current.loc.u_mouse, state.mouse[0], state.mouse[1]);
        gl.uniform1f(current.loc.u_mouseStr, state.mouseStr);
        gl.uniform3f(current.loc.u_bg, bg[0], bg[1], bg[2]);
        gl.uniform3f(current.loc.u_fg, fg[0], fg[1], fg[2]);
        gl.uniform3f(current.loc.u_accent, accent[0], accent[1], accent[2]);
        gl.uniform1f(current.loc.u_dark, dark);
        gl.uniform4fv(current.loc.u_clicks, state.clicks);

        gl.drawArrays(gl.TRIANGLES, 0, 3);

        raf = requestAnimationFrame(frame);
      }
      frame();

      return {
        setShader(id) {
          const next = getProg(id);
          if (next) current = next;
        },
        burst() {
          const r = canvas.getBoundingClientRect();
          pushClick(r.left + r.width*0.5, r.top + r.height*0.5, 1.4);
        },
        destroy() {
          cancelAnimationFrame(raf);
          ro.disconnect();
        },
      };
    },
  };
})();
