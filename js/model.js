// Blender'da yapılan modellerin paketlerini açar; malzemeleri kurar. Paket: gzip( başlık uzunluğu + JSON başlık + sayı dizileri ).
window.MD = { pk: {}, tx: {}, mt: {}, u: { lam: { value: new Float32Array(3) }, gun: { value: new Float32Array(3) }, isik: { value: null }, dis: { value: 1 } } };
(() => {
  const TUR = { u1: Uint8Array, u2: Uint16Array, u4: Uint32Array, i1: Int8Array, i2: Int16Array }, W8 = { u1: 1, i1: 1, u2: 2, i2: 2, u4: 4 };
  const ac = async b => { const u = new Uint8Array(b); if (u[0] !== 31 || u[1] !== 139) return b; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
  // bayt düzlemli diziyi açar; sut sütun sayısı, d fark kodu
  const dizi = (B, o, [of, n, t], sut, d) => {
    const w = W8[t], a = new TUR[t](n), y = new Uint8Array(a.buffer), k = n / sut, q = new TUR[t](n), z = new Uint8Array(q.buffer); for (let p = 0; p < w; p++) for (let i = 0, s = o + of + p * n; i < n; i++) z[i * w + p] = B[s + i];
    if (sut === 1) { if (d) for (let i = 1; i < n; i++) q[i] += q[i - 1]; return q; }
    for (let c = 0; c < sut; c++) { let v = 0; for (let i = 0; i < k; i++) { const x = q[c * k + i]; if (d) { v += x; a[i * sut + c] = v; v = a[i * sut + c]; } else a[i * sut + c] = x; } } return a;
  };
  const olcekli = (q, lo, d, s) => { const f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) { const c = i % s; f[i] = q[i] / 65535 * d[c] + lo[c]; } return f; };
  MD.coz = (ad, buf) => {
    const T = THREE, B = new Uint8Array(buf), hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + hl))), o = 4 + hl, P = { ad, mat: H.mat, kemik: H.kemik, d: {} };
    for (const dg of H.dugum) {
      dg.p = dg.parca.map(p => {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(olcekli(dizi(B, o, p.p, 3, 1), p.pl, p.pd, 3), 3)); g.setAttribute('normal', new T.BufferAttribute(dizi(B, o, p.nr, 3), 3, true));
        for (const [k, a] of [['u0', 'uv'], ['u1', 'uv1']]) if (p[k]) g.setAttribute(a, new T.BufferAttribute(olcekli(dizi(B, o, p[k][0], 2, 1), p[k][1], p[k][2], 2), 2));
        if (p.c) g.setAttribute('color', new T.BufferAttribute(dizi(B, o, p.c, 4), 4, true)); if (p.j) { g.setAttribute('skinIndex', new T.BufferAttribute(dizi(B, o, p.j, 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(dizi(B, o, p.w, 4), 4, true)); }
        if (p.s) { g.morphAttributes.position = p.s.map(s => { const q = dizi(B, o, s[0], 3), f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) f[i] = q[i] / 20000; return new T.BufferAttribute(f, 3); }); g.morphTargetsRelative = true; }
        const ix = dizi(B, o, p.i, 1, 1); g.setIndex(new T.BufferAttribute(p.n < 65536 ? new Uint16Array(ix) : ix, 1)); return { m: p.m, g };
      }); delete dg.parca; P.d[dg.ad] = dg;
    }
    Object.assign(MD.mt, H.mat); return MD.pk[ad] = P;
  };
  const sira = {}; MD.yukle = ad => sira[ad] = sira[ad] || (async () => { for (let k = 0; ; k++) try { const r = await fetch('model/' + ad + '.bin'); if (!r.ok) throw new Error('model ' + ad + ' ' + r.status); return MD.coz(ad, await ac(await r.arrayBuffer())); } catch (e) { if (k > 1) { delete sira[ad]; throw e; } await new Promise(s => setTimeout(s, 400 * (k + 1))); } })();
  // bütün dokular tek dosyadadır (model/doku.bin): uzunluk + ad listesi + resimler
  let pkt; const paket = () => pkt = pkt || fetch('model/doku.bin').then(r => { if (!r.ok) throw new Error('doku paketi ' + r.status); return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(0, true); return { b, o: 4 + n, H: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) }; }).catch(e => { pkt = null; throw e; });
  // dokular: resim gelene kadar tek renk durur
  MD.doku = (ad, srgb = true) => { const k = ad + srgb; if (MD.tx[k]) return MD.tx[k]; const T = THREE, t = MD.tx[k] = new T.Texture(); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.hazir = new Promise(ok => { paket().then(P => { const y = P.H[ad + '.webp']; if (!y) throw new Error('yok'); return createImageBitmap(new Blob([new Uint8Array(P.b, P.o + y[0], y[1])], { type: 'image/webp' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }).then(i => { t.flipY = false; t.image = i; t.needsUpdate = true; ok(); }).catch(e => { console.warn('doku', ad, e.message); ok(); }); }); return t; };
  // ışık haritası: lamba, gün ışığı ve köşe karartısı üç gri resimden tek dokuda birleşir
  MD.isikYukle = async () => { const R = await Promise.all(['l', 'g', 'a'].map(k => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'model/isik_' + k + '.webp'; }))), T = THREE, n = matchMedia('(pointer:coarse)').matches ? 2048 : Math.min(R[0].width, 4096), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }), o = new Uint8Array(n * n * 4); R.forEach((im, k) => { x.drawImage(im, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; for (let i = 0; i < d.length; i += 4) o[i + k] = d[i]; }); const t = new T.DataTexture(o, n, n); t.flipY = true; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; MD.u.isik.value = t; c.width = 0; };
  const NRM = new Set('ahsap siva cephe kumas deri seramik mermer parke karo kaldirim asfalt tugla metal kabuk i_male_casualsuit03 i_male_casualsuit05 i_female_casualsuit01 i_female_elegantsuit01 i_fisherman_sweater i_shoes01 i_shoes04 i_male_polo_shirt'.split(' '));
  // ışığı önceden hesaplanmış iç mekân: lamba ve gün ışığı haritadan, yalnız güneş ve yansıma canlı
  const IS = `
    uniform vec3 uLam, uGun; uniform sampler2D uIsik; varying vec2 vIs; vec3 isH;
  `;
  const sabit = s => s.replace('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )', '#if 0').replace('#if ( NUM_HEMI_LIGHTS > 0 )', '#if 0');
  MD.isikli = m => { m.onBeforeCompile = o => {
    o.uniforms.uLam = MD.u.lam; o.uniforms.uGun = MD.u.gun; o.uniforms.uIsik = MD.u.isik; o.vertexShader = 'varying vec2 vIs; attribute vec2 uv1;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vIs = uv1;');
    o.fragmentShader = IS + o.fragmentShader.replace('#include <lights_fragment_begin>', sabit(THREE.ShaderChunk.lights_fragment_begin) + '\n isH = texture2D(uIsik, vIs).rgb; isH.rg *= isH.rg * 2.; isH.rg += vec2(.075, .03) * isH.b; irradiance += (isH.r * uLam + isH.g * uGun) * PI;')
      .replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '') + '\n radiance *= isH.b * clamp(dot(isH.r * uLam + isH.g * uGun, vec3(.45)) + .12, 0., 1.);');
  }; m.customProgramCacheKey = () => 'isikli'; m.dithering = true; return m; };
  // dışarısı: köşe renginin saydamlığı ortam gölgesidir
  MD.golgeli = m => { m.onBeforeCompile = o => { o.uniforms.uDis = MD.u.dis; o.fragmentShader = 'uniform float uDis;\n' + o.fragmentShader.replace('#include <color_fragment>', 'float aoK = vColor.a; diffuseColor.rgb *= vColor.rgb;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= aoK * uDis; reflectedLight.indirectSpecular *= aoK * min(uDis, 1.6); reflectedLight.directDiffuse *= .55 + .45 * aoK;'); }; m.customProgramCacheKey = () => 'golgeli'; return m; };
  const KOYU = { siyah: '#4b5358', antrasit: '#565e64', lastik: '#3c4144', karton: '#e3cba6' }; const on = {}; MD.malz = (ad, tip = '') => {
    const k = ad + tip; if (on[k]) return on[k]; const q = { ...MD.mt[ad] }, T = THREE; if (KOYU[ad]) q.renk = KOYU[ad];
    if (ad === 'cay' || ad === 'su') return on[k] = new T.MeshPhysicalMaterial({ color: ad === 'cay' ? '#7d1f05' : '#dff1f7', transparent: true, opacity: ad === 'cay' ? .94 : .28, roughness: .03, envMapIntensity: 1.1, emissive: ad === 'cay' ? '#6a1a02' : '#000', emissiveIntensity: .25 });
    if (ad === 'camk') return on[k] = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .2, roughness: .02, envMapIntensity: 3.2, depthWrite: false, side: 2, clearcoat: 1 });
    if (q.cam) { const m = on[k] = new T.MeshStandardMaterial({ color: q.renk, transparent: true, opacity: ad === 'amber' ? .82 : ad === 'camsu' ? .45 : .2, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false }); return m; }
    const m = on[k] = new T.MeshStandardMaterial({ color: q.renk || '#fff', roughness: q.puruz ?? .6, metalness: q.metal || 0 });
    if (q.doku) { if (q.doku !== 'siva') m.map = MD.doku(q.doku); if (NRM.has(q.doku)) { m.normalMap = MD.doku(q.doku + '_n', false); m.normalScale.setScalar(q.kabart || 1); } }
    if (q.kose || tip === 'ao') m.vertexColors = true; if (q.cift) m.side = 2; if (q.kesik) { m.alphaTest = .42; } if (q.isik) { m.emissive.set(q.renk); m.emissiveIntensity = 0; }
    if (ad === 'dasfalt') m.color.setScalar(2.1); if (tip === 'isik') MD.isikli(m); if (tip === 'ao') MD.golgeli(m); m.userData.ad = ad; return m;
  };
  // düğümü ağ grubuna çevirir
  MD.kur = (pk, ad, o = {}) => { const g = new THREE.Group(), d = MD.pk[pk].d[ad]; for (const p of d.p) { const m = new THREE.Mesh(p.g, (o.mat && o.mat(p.m)) || MD.malz(p.m, o.tip || '')); m.castShadow = o.golge !== false && !(MD.mt[p.m] || {}).cam; m.receiveShadow = true; m.userData.dolgu = 1; m.userData.m = p.m; if ((MD.mt[p.m] || {}).cam) m.renderOrder = 3; g.add(m); } g.userData.d = d; return g; };
})();
