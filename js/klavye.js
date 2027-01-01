// Dokunmatik cihazlarda oyunun kendi klavyesi: cihaz klavyesi hiç açılmaz. Sayı alanında tuş takımı, yazı alanında Türkçe Q klavye gelir.
(() => {
  const p = document.getElementById('panel'), K = document.createElement('div'); K.id = 'klv'; K.hidden = true; K.setAttribute('role', 'group'); K.setAttribute('aria-label', 'Klavye'); document.body.append(K);
  const YAZI = 'input:not([type=range]):not([type=checkbox]):not([type=color]):not([type=hidden]),textarea', HARF = ['1234567890', 'qwertyuıopğü', 'asdfghjklşi', 'zxcvbnmöç'], SEM = ['1234567890', '!?\'"()-_:;', '/+&@#%*=.,', '₺€°<>[]'];
  let el = null, tip = '', buy = false, sem = false, ilk = '', tut = 0;
  // alan ekrana gelir gelmez cihaz klavyesi kapatılır; istenen tür saklanır
  const hazirla = () => { if (!C.touch) return; p.querySelectorAll(YAZI).forEach(i => { if (i.dataset.km == null) { i.dataset.km = i.inputMode || 'text'; i.inputMode = 'none'; } }); };
  const ust = () => { const e = K.querySelector('output'); if (!e || !el) return; const s = el.selectionStart ?? el.value.length; e.textContent = ''; e.append(el.value.slice(0, s), Object.assign(document.createElement('i'), {}), el.value.slice(s)); const i = e.querySelector('i'); e.scrollLeft = Math.max(0, i.offsetLeft - e.clientWidth + 30); };
  const tus = (k, t = k, c = '') => `<button type="button" tabindex="-1" data-k="${k === '"' ? '&quot;' : k === '&' ? '&amp;' : k === '<' ? '&lt;' : k}" class="${c}">${t === '&' ? '&amp;' : t === '<' ? '&lt;' : t}</button>`;
  const sonra = () => { const L = [...p.querySelectorAll(YAZI)], i = L.indexOf(el); return tip !== 'text' && i >= 0 && L.slice(i + 1).find(x => !x.value && !x.disabled) || null; };
  const ciz = () => {
    const ad = [...(el.closest('label')?.childNodes || [])].find(n => n.nodeType === 3 && n.textContent.trim()), bas = `<div class="ust"><small></small><output></output></div>`, bit = el.id === 'sm' ? 'Gönder' : sonra() ? 'Sonraki' : 'Bitti';
    if (tip !== 'text') K.innerHTML = bas + `<div class="say">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => tus(String(n))).join('')}${tip === 'decimal' ? tus(',') : tus('temiz', 'Temizle', 'ek')}${tus('0')}${tus('sil', 'Sil', 'ek')}${tus('bit', bit, 'bit')}</div>`;
    else { const B = s => buy ? s.toLocaleUpperCase('tr') : s, L = sem ? SEM : HARF; K.innerHTML = bas + L.map((r, i) => `<div class="sr">${i === 3 ? tus('buy', 'Büyük', 'ek gen' + (buy ? ' on' : '')) : ''}${[...r].map(h => tus(sem ? h : B(h))).join('')}${i === 3 ? tus('sil', 'Sil', 'ek gen') : ''}</div>`).join('') + `<div class="sr">${tus('sem', sem ? 'Harfler' : 'İşaretler', 'ek gen')}${sem ? '' : tus(',')}${tus(' ', 'Boşluk', 'bos')}${sem ? '' : tus('.')}${tus('bit', bit, 'bit gen')}</div>`; }
    K.querySelector('small').textContent = ad ? ad.textContent.trim() : ''; K.className = tip === 'text' ? 'yazi' : 'sayi'; ust();
  };
  const ac = e => { if (!C.touch || !e.matches(YAZI) || e.readOnly || e.disabled) return; if (e.closest('.tcg')) return; hazirla(); el = e; ilk = e.value; tip = /numeric|decimal/.test(e.dataset.km) ? e.dataset.km : 'text'; sem = false; buy = e.id === 'lot' || (tip === 'text' && (!e.value || (/^(ead|oad|okod)$/.test(e.id) && e.selectionStart === 0 && e.selectionEnd === e.value.length)) && e.id !== 'sq'); ciz(); K.hidden = false; document.body.classList.add('klv'); yer(); };
  const yer = () => { if (!el) return; document.documentElement.style.setProperty('--klv', K.offsetHeight + 'px'); requestAnimationFrame(() => el && el.isConnected && el.scrollIntoView({ block: 'center' })); };
  const kapat = () => { if (!el) return; const e = el; el = null; clearTimeout(tut); K.hidden = true; document.body.classList.remove('klv'); if (e.isConnected) { if (e.value !== ilk) e.dispatchEvent(new Event('change', { bubbles: true })); if (document.activeElement === e) e.blur(); } };
  const yaz = (h, n = 0) => {
    const v = el.value, a = el.selectionStart ?? v.length, b = el.selectionEnd ?? a; if (h === null) { if (!v || (a === 0 && b === 0)) return; el.setRangeText('', a === b ? a - 1 : a, b, 'end'); } else { if (el.maxLength > 0 && v.length - (b - a) >= el.maxLength) return; el.setRangeText(h, a, b, 'end'); }
    el.dispatchEvent(new Event('input', { bubbles: true })); ust();
  };
  const bas = k => {
    if (!el) return; SND.tus ? SND.tus() : SND.click();
    if (k === 'sil') return yaz(null); if (k === 'temiz') { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); return ust(); } if (k === 'buy') { buy = !buy; return ciz(); } if (k === 'sem') { sem = !sem; return ciz(); }
    if (k === 'bit') { if (el.id === 'sm') { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return; } const n = sonra(); if (n) { n.focus(); return ac(n); } return kapat(); }
    yaz(k); if (buy && tip === 'text' && el && el.id !== 'lot' && /\p{L}/u.test(k)) { buy = false; ciz(); } else if (k === ' ' && !buy && /^(ead|oad|okod)$/.test(el.id)) { buy = true; ciz(); }
  };
  const tekrar = () => { yaz(null); tut = setTimeout(tekrar, 70); };
  // parmak değince yazar; alan odağını yitirmez
  K.addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; b.classList.add('ba'); setTimeout(() => b.classList.remove('ba'), 110); bas(k); clearTimeout(tut); if (k === 'sil') tut = setTimeout(tekrar, 420); });
  for (const o of ['pointerup', 'pointercancel', 'pointerleave']) K.addEventListener(o, () => clearTimeout(tut)); for (const o of ['mousedown', 'touchend', 'contextmenu']) K.addEventListener(o, e => e.cancelable && e.preventDefault());
  p.addEventListener('pointerdown', hazirla, true); p.addEventListener('focusin', e => ac(e.target)); p.addEventListener('click', e => { if (e.target !== el) ac(e.target); }); p.addEventListener('input', () => el && ust()); document.addEventListener('selectionchange', () => el && document.activeElement === el && ust());
  p.addEventListener('focusout', () => setTimeout(() => { if (el && el.isConnected && document.activeElement !== el) kapat(); }, 0)); addEventListener('resize', yer);
  // panel yeniden çizilirse aynı alana bağlı kalır, alan gittiyse kapanır
  new MutationObserver(() => { hazirla(); if (!el || el.isConnected) return; const y = el.id && p.classList.contains('on') && document.getElementById(el.id); if (y && p.contains(y)) { const v = ilk; y.focus({ preventScroll: true }); ilk = v; } else kapat(); }).observe(p, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  UI.klavye = { ac, kapat };
})();
