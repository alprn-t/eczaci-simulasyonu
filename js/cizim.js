// Son görüntü: köşe ve temas gölgesi, parlama, renk dengesi. Yavaş cihazda kendiliğinden kapanır.
(() => {
  const T = THREE, D2 = new T.Vector2(); let R, rt, ao, ao2, b = [], w = 0, h = 0, acik = null;
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null); q.frustumCulled = false; const sc = new T.Scene(); sc.add(q);
  const V = 'varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', mal = (uniforms, fragmentShader, ek = {}) => new T.ShaderMaterial({ uniforms, vertexShader: V, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...ek });
  const DRN = 'uniform sampler2D tD; uniform vec2 nf; float z(vec2 p){ float d = texture2D(tD, p).r; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }';
  // ekran uzayında köşe gölgesi: yarı çözünürlükte, sarmal örnekleme
  const mAo = mal({ tD: { value: null }, nf: { value: new T.Vector2() }, k: { value: new T.Vector2() }, px: { value: new T.Vector2() } }, `varying vec2 u; uniform vec2 k, px; ${DRN}
    vec3 P(vec2 p){ float d = z(p); return vec3((p * 2. - 1.) * k * d, -d); }
    void main(){ float d0 = z(u); if (d0 > 30.) { gl_FragColor = vec4(1., d0, 0., 1.); return; } vec3 p = vec3((u * 2. - 1.) * k * d0, -d0);
      vec3 xa = P(u + vec2(px.x, 0.)) - p, xb = p - P(u - vec2(px.x, 0.)), ya = P(u + vec2(0., px.y)) - p, yb = p - P(u - vec2(0., px.y)); vec3 n = normalize(cross(abs(xa.z) < abs(xb.z) ? xa : xb, abs(ya.z) < abs(yb.z) ? ya : yb));
      float R0 = mix(.16, .55, smoothstep(.6, 4., d0)), r = clamp(R0 / (d0 * k.y * 2.), px.y * 3., .16), f = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853, o = 0.;
      for (int i = 0; i < 12; i++) { float s = (float(i) + .5) / 12., a = f + float(i) * 2.3999632; vec3 v = P(u + vec2(cos(a) * k.y / k.x, sin(a)) * r * s) - p; float l = length(v) + 1e-4; o += max(dot(v / l, n) - .09 - .012 * d0 / R0 * .1, 0.) * (1. - smoothstep(R0 * .7, R0 * 1.5, l)); }
      gl_FragColor = vec4(pow(clamp(1. - o / 12. * 2.5, 0., 1.), 1.25), d0, 0., 1.); }`);
  const mBl = mal({ t: { value: null }, y: { value: new T.Vector2() } }, `varying vec2 u; uniform sampler2D t; uniform vec2 y; void main(){ vec2 c = texture2D(t, u).rg; float a = c.r, g = 1.; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 s = texture2D(t, u + y * float(i)).rg; float e = exp(-float(i * i) * .12) * step(abs(s.g - c.g), .03 * c.g + .02); a += s.r * e; g += e; } gl_FragColor = vec4(a / g, c.g, 0., 1.); }`);
  const mPr = mal({ t: { value: null }, px: { value: new T.Vector2() }, es: { value: 1 } }, 'varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float es; vec3 g(vec2 o){ vec3 c = min(texture2D(t, u + o * px).rgb, vec3(12.)); float l = max(c.r, max(c.g, c.b)); return es > 0. ? c * smoothstep(es, es * 2.2, l) : c; } void main(){ gl_FragColor = vec4((g(vec2(-1., -1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1., 1.))) * .25, 1.); }');
  const mGs = mal({ t: { value: null }, y: { value: new T.Vector2() } }, 'varying vec2 u; uniform sampler2D t; uniform vec2 y; void main(){ vec3 c = texture2D(t, u).rgb * .227; c += (texture2D(t, u + y * 1.385).rgb + texture2D(t, u - y * 1.385).rgb) * .316; c += (texture2D(t, u + y * 3.231).rgb + texture2D(t, u - y * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }');
  const AY = W.gor = { ao: { value: 1 }, pr: { value: .36 }, kon: { value: 1.06 }, doy: { value: 1 }, kar: { value: .16 } };
  const mSon = mal({ t: { value: null }, tA: { value: null }, b0: { value: null }, b1: { value: null }, px: { value: new T.Vector2() }, ...AY }, `varying vec2 u; uniform sampler2D t, tA, b0, b1; uniform vec2 px; uniform float ao, pr, kon, doy, kar;
    void main(){ vec3 c = texture2D(t, u).rgb, n = texture2D(t, u + vec2(px.x, 0.)).rgb + texture2D(t, u - vec2(px.x, 0.)).rgb + texture2D(t, u + vec2(0., px.y)).rgb + texture2D(t, u - vec2(0., px.y)).rgb; c = max(c + clamp((c - n * .25) * .35, -.12, .12), 0.);
      float l = dot(c, vec3(.3, .59, .11)), a = mix(1., texture2D(tA, u).r, ao * (1. - smoothstep(1.1, 2.4, l))); c *= mix(vec3(a), vec3(1.), (1. - a) * vec3(.16, .1, .06));
      c += (texture2D(b0, u).rgb * .5 + texture2D(b1, u).rgb * .5) * pr; l = dot(c, vec3(.3, .59, .11)); c = max(mix(vec3(l), c, doy), 0.); c = pow(c / .42, vec3(kon)) * .42; vec2 m = u - .5; c *= 1. - kar * smoothstep(.25, .95, dot(m, m) * 2.);
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.; }`, { toneMapped: true });
  const hed = (a, c, o = {}) => new T.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, c | 0), { type: T.HalfFloatType, depthBuffer: false, ...o }), sil = () => { [rt, ao, ao2, ...b].forEach(x => x && x.dispose()); if (rt && rt.depthTexture) rt.depthTexture.dispose(); rt = null; b = []; };
  const kur = () => { sil(); rt = hed(w, h, { depthBuffer: true, samples: 4 }); rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); ao = hed(w / 2, h / 2); ao2 = hed(w / 2, h / 2); b = [4, 4, 12, 12].map(k => hed(w / k, h / k)); };
  const ciz = (m, t) => { q.material = m; R.setRenderTarget(t); R.render(sc, cam); };
  W.ciz = (S, C) => { R = W.ren;
    const ef = UI.set.ef ?? !matchMedia('(pointer:coarse)').matches; if (ef !== acik) { acik = ef; if (!ef) { sil(); w = 0; } } if (!ef) return R.render(S, C);
    R.getDrawingBufferSize(D2); if (D2.x !== w || D2.y !== h) { w = D2.x; h = D2.y; kur(); } R.setRenderTarget(rt); R.render(S, C); const gl = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false;
    const ky = Math.tan(C.fov * Math.PI / 360); mAo.uniforms.tD.value = rt.depthTexture; mAo.uniforms.nf.value.set(C.near, C.far); mAo.uniforms.k.value.set(ky * C.aspect, ky); mAo.uniforms.px.value.set(2 / w, 2 / h); ciz(mAo, ao); mBl.uniforms.t.value = ao.texture; mBl.uniforms.y.value.set(2 / w, 0); ciz(mBl, ao2); mBl.uniforms.t.value = ao2.texture; mBl.uniforms.y.value.set(0, 2 / h); ciz(mBl, ao);
    mPr.uniforms.es.value = 1.05; mPr.uniforms.t.value = rt.texture; mPr.uniforms.px.value.set(1 / w, 1 / h); ciz(mPr, b[0]); const gs = (x, y) => { for (let i = 0; i < 2; i++) { mGs.uniforms.t.value = x.texture; mGs.uniforms.y.value.set(1 / x.width, 0); ciz(mGs, y); mGs.uniforms.t.value = y.texture; mGs.uniforms.y.value.set(0, 1 / x.height); ciz(mGs, x); } }; gs(b[0], b[1]); mPr.uniforms.es.value = 0; mPr.uniforms.t.value = b[0].texture; mPr.uniforms.px.value.set(1 / b[0].width, 1 / b[0].height); ciz(mPr, b[2]); gs(b[2], b[3]);
    const s = mSon.uniforms; s.t.value = rt.texture; s.tA.value = ao.texture; s.b0.value = b[0].texture; s.b1.value = b[2].texture; s.px.value.set(1 / w, 1 / h); ciz(mSon, null); R.shadowMap.needsUpdate = gl;
  };
})();
