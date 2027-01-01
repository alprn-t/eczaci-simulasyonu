// Ek içerik: hasta isimleri, sınırsız reçete üreticisi, hızlı istekler, mümessil teklifleri, çalışanlar.
(() => {
  // ---------- isimler ----------
  // Özel isimler: [ad, görünüm]. Listeyi buradan değiştirebilirsin.
  D.OZEL = [['Zehra Özbek', 'k'], ['Hatice Fedai', 'k'], ['Şevval Altuntaş', 'k'], ['Yusuf Aydemir', 'e'], ['Alperen Türkez', 'e'], ['Sıla Yaylacı', 'k'], ['Sudenaz Öztürk', 'k'], ['Yaren Tanrıverdi', 'k'], ['Ümmühani Sunaç', 'k'], ['Ayça Keleş', 'k'], ['Mahmut Berat Şahin', 'e'], ['Merve Çevik', 'k'], ['Abdulkadir Arslan', 'e']];
  // Gerçek kişilere benzeyen isimlere verilmeyen vakalar
  D.OZELDISI = ['sahte', 'nitrat', 'yesil', 'kirmizi', 'sero', 'depres', 'komsu', 'fark'];
  D.AD.k.push('Nazlı', 'İrem', 'Büşra', 'Esra', 'Gamze', 'Tuğba', 'Pınar', 'Songül', 'Emine', 'Havva', 'Dilek', 'Ceren', 'Beyza', 'Rukiye', 'Nermin', 'Şerife', 'Özlem', 'Cansu', 'Ece', 'Filiz');
  D.AD.e.push('Mustafa', 'Ahmet', 'Hüseyin', 'Furkan', 'Oğuzhan', 'Kaan', 'Enes', 'Ramazan', 'Selim', 'Barış', 'Volkan', 'Recep', 'Ferhat', 'Mert', 'Sinan', 'Necati', 'Bayram', 'Uğur', 'Cihan', 'Tuncay');
  D.AD.s.push('Yıldız', 'Öztürk', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Özdemir', 'Şimşek', 'Yavuz', 'Korkmaz', 'Karataş', 'Turan', 'Acar', 'Ateş', 'Sarı', 'Yüksel', 'Taş', 'Keskin', 'Ünal', 'Gül', 'Bozkurt', 'Avcı', 'Duman', 'Toprak');

  // ---------- reçete üretici ----------
  // L: satır seçenekleri; her satırdan biri seçilir. ek: %50 olasılıkla eklenen satır. say: hastanın sözü
  const b1 = '1x1', gr = 'Gerektikçe 1x1, en çok 3x1';
  D.URET = [
    { br: 'Aile hekimliği', tani: 'Hipertansiyon', yas: [45, 82], say: ['Tansiyon ilacım bitmiş, reçetem çıktı mı bakar mısınız?', 'Her ayki ilaçlarımı alacağım.'], L: [[['aml_a', b1, 1], ['aml_k', b1, 1]], [['ram_p', b1, 1], ['ram_l', b1, 1], ['met', b1, 1]]], ek: [['asa1', b1, 1]], kr: ['Hipertansiyon'], rap: 1 },
    { br: 'Kardiyoloji', tani: 'Hiperlipidemi', yas: [42, 76], say: ['Kolesterol ilacı yazıldı.', 'Kalp doktorundan geliyorum, ilaçlarımı alayım.'], L: [[['ato_a', b1, 1], ['ato_p', b1, 1]]], ek: [['asa1', b1, 1], ['met', b1, 1]], kr: ['Hiperlipidemi'], rap: 1 },
    { br: 'Endokrinoloji', tani: 'Tip 2 diyabet', yas: [40, 75], say: ['Şeker ilaçlarımı yeniledim.', 'Şekerim biraz yüksek çıktı, ilaç değişti.'], L: [[['mfo_a', '2x1', 1], ['mfo_l', '2x1', 1]]], ek: [['lin', b1, 1], ['ato_a', b1, 1]], kr: ['Tip 2 diyabet'], rap: 1, lab: 'eGFR 78' },
    { br: 'Dahiliye', tani: 'Hipotiroidi', yas: [26, 66], say: ['Guatr ilacımı alacaktım.', 'Tiroidim az çalışıyormuş, bir ilaç yazdılar.'], L: [[['lev', '1x1, sabah aç', 1]]], ek: [['d3', 'Haftada 1, 20 damla', 1]], kr: ['Hipotiroidi'] },
    { br: 'Gastroenteroloji', tani: 'Gastrit', yas: [20, 64], say: ['Midem çok yanıyor, doktor ilaç yazdı.', 'Endoskopi oldum, bu ilaçları verdiler.'], L: [[['pan_a', b1, 1], ['pan_l', b1, 1]]], ek: [['alg', 'Yemeklerden sonra 2 ölçek', 1]], kr: [] },
    { br: 'Göğüs hastalıkları', tani: 'Astım', yas: [18, 62], say: ['Nefesim daralıyor, sprey yazdılar.', 'Spreyim bitti, yenisini alacağım.'], L: [[['sal', 'Gerektikçe 1–2 puf', 1]]], ek: [['mon', '1x1, akşam', 1], ['buf', '2x1 puf', 1]], kr: ['Astım'], rap: 1 },
    { br: 'Kulak burun boğaz', tani: 'Alerjik rinit', yas: [16, 55], say: ['Burnum hiç açılmıyor, hapşırmaktan yoruldum.', 'Polen alerjim başladı yine.'], L: [[['set_a', '1x1, akşam', 1], ['set_k', '1x1, akşam', 1]]], ek: [['mom', '1x2 sıkım', 1], ['mon', '1x1, akşam', 1]], kr: [] },
    { br: 'Aile hekimliği', tani: 'Akut sinüzit', yas: [18, 60], say: ['Yüzümde basınç var, sinüzit dediler.', 'Antibiyotik yazıldı, hemen başlayacağım.'], L: [[['akl_a', '2x1, 7 gün', 1], ['akl_p', '2x1, 7 gün', 1]]], ek: [['par_a', gr, 1], ['mom', '1x2 sıkım', 1]], kr: [], pen: 1 },
    { br: 'Acil servis', tani: 'Akut bronşit', yas: [20, 70], say: ['Dün gece acildeydim, öksürüğüm kesilmiyor.', 'Ciğerlerim üşütmüş, ilaç verdiler.'], L: [[['azi_a', '1x1, 3 gün', 1], ['azi_l', '1x1, 3 gün', 1]]], ek: [['par_l', gr, 1]], kr: [] },
    { br: 'Ortopedi', tani: 'Bel ağrısı', yas: [22, 60], say: ['Belim tutuldu, doğrulamıyorum.', 'Taşınırken belimi incittim.'], L: [[['nap', '2x1, 7 gün', 1], ['ibu_p', '3x1, 7 gün', 1]]], ek: [['tiz', '2x1, 7 gün', 1], ['dik', 'Günde 3 kez', 1]], kr: [], nsa: 1 },
    { br: 'Fizik tedavi', tani: 'Boyun tutulması', yas: [20, 58], say: ['Boynumu çeviremiyorum.', 'Masa başı çalışmaktan boynum kitlendi.'], L: [[['tiz', '3x1, 5 gün', 1]], [['dik', 'Günde 3 kez', 1]]], ek: [['par_a', gr, 1]], kr: [] },
    { br: 'Dermatoloji', tani: 'İmpetigo', yas: [18, 50], say: ['Çenemde yara çıktı, krem yazıldı.', 'Cildimde kabuklanan bir yara var.'], L: [[['mup', 'Günde 3 kez ince', 1]]], ek: [['set_a', b1, 1]], kr: [] },
    { br: 'Dermatoloji', tani: 'Akne vulgaris', yas: [16, 28], say: ['Sivilcelerim için gelmiştim.', 'Cildiyeci kapsül yazdı.'], L: [[['dok', b1, 2]]], ek: [], kr: [] },
    { br: 'Üroloji', tani: 'İdrar yolu enfeksiyonu', yas: [20, 65], g: 'k', say: ['İdrar yaparken yanıyor, çok rahatsızım.', 'Tahlilde enfeksiyon çıktı.'], L: [[['fos', 'Tek doz', 1]]], ek: [['par_l', gr, 1]], kr: [] },
    { br: 'Çocuk sağlığı', tani: 'Üst solunum yolu enfeksiyonu', yas: [24, 44], cocuk: [[3, 14], [4, 16], [5, 19], [6, 21]], say: ['Çocuğumun ateşi var, şurup yazdılar.', 'Kreşten hasta geldi yine, ateşi düşmüyor.'], L: [[['pars', 'Gerektikçe 1,5 ölçek (7,5 ml)', 1]]], ek: [['ors', 'İhtiyaca göre', 1], ['ibus', '3x1,5 ölçek (7,5 ml)', 1]], kr: [] },
    { br: 'Çocuk sağlığı', tani: 'Akut otit', yas: [24, 44], cocuk: [[4, 16], [5, 18], [6, 21]], say: ['Kulağı çok ağrıyor, antibiyotik yazıldı.', 'Gece hiç uyumadı, kulak iltihabıymış.'], L: [[['aks', '2x1 ölçek (5 ml), 10 gün', 1]]], ek: [['pars', 'Gerektikçe 1,5 ölçek (7,5 ml)', 1]], kr: [], pen: 1 },
    { br: 'Kadın hastalıkları', tani: 'Gebelik takibi', yas: [22, 38], g: 'k', say: ['Kontrolden geliyorum, vitaminlerimi alacağım.', 'Kansızlık çıktı, demir yazdılar.'], L: [[['dem', b1, 1]]], ek: [['pre', b1, 1]], kr: ['Gebelik (24 hafta)'] },
    { br: 'Göz hastalıkları', tani: 'Kuru göz', yas: [28, 72], say: ['Gözlerim batıyor, damla yazıldı.', 'Ekrana bakmaktan gözüm kurumuş.'], L: [[['goz', '4x1 damla', 1]]], ek: [], kr: [] },
    { br: 'Göz hastalıkları', tani: 'Glokom', yas: [52, 80], say: ['Göz tansiyonu damlam bitti.', 'Damlamı almaya geldim, soğuktaymış.'], L: [[['lat', '1x1, akşam', 1]]], ek: [], kr: ['Glokom'], rap: 1 },
    { br: 'Aile hekimliği', tani: 'D vitamini eksikliği', yas: [20, 70], say: ['Değerlerim düşük çıktı, damla yazdılar.', 'Halsizlikten gittim, vitamin eksikmiş.'], L: [[['d3', 'Haftada 1, 20 damla', 1]]], ek: [['dem', b1, 1]], kr: [] },
    { br: 'Dahiliye', tani: 'Kabızlık', yas: [30, 78], say: ['Bağırsaklarım çalışmıyor, şurup yazıldı.', 'Doktor bol su iç dedi, bir de şurup verdi.'], L: [[['lak', '1x2 ölçek', 1]]], ek: [], kr: [] },
    { br: 'Kardiyoloji', tani: 'Kalp yetmezliği', yas: [58, 84], say: ['Ayaklarım şişiyor, ilacım bitti.', 'Kalp ilaçlarımı alacağım evladım.'], L: [[['fur', '1x1, sabah', 2]], [['met', b1, 1]]], ek: [['ram_p', b1, 1]], kr: ['Kalp yetmezliği'], rap: 1 }
  ];

  const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[R() * a.length | 0];
  // Rastgele reçete kurar; %30’unda fark edilmesi gereken bir sorun bulunur.
  D.uret = sert => {
    const u = pick(D.URET), L = u.L.map(pick).map(x => x.slice()); if (u.ek.length && R() < .5) { const e = pick(u.ek); if (!L.some(l => l[0] === e[0])) L.push(e.slice()); }
    const c = { id: 'u' + ri(1e5, 9e6), zor: 1, yas: u.yas, br: u.br, tani: u.tani, say: pick(u.say), L, kr: u.kr.slice(), ms: [] }; if (u.g) c.g = u.g; if (u.cocuk) c.cocuk = pick(u.cocuk); if (u.lab) c.lab = u.lab; if (u.rap) c.rapor = ri(20, 340); if (R() < .15 && !u.pen) c.al = pick(['Penisilin (döküntü)', 'Polen', 'Yer fıstığı']);
    const S = []; if (u.rap) S.push('rapor', 'erken'); if (u.pen) S.push('alerji', 'alerji'); if (u.nsa) S.push('mukerrer', 'etkilesim', 'etkilesim'); const t = S.length && R() < (sert || .42) ? pick(S) : 0, ilk = D.P[L[0][0]].ad;
    if (t === 'rapor') { const g = ri(3, 40); c.rapor = -g; c.i = { t, n: `Raporun süresi ${g} gün önce dolmuş; yenilenmeden raporlu karşılanamaz.`, son: 'SGK reçeteyi iade etti; kesinti yapıldı.' }; }
    if (t === 'erken') { c.kalan = ri(16, 27); c.i = { t, n: `Hastanın elinde ${c.kalan} günlük ilaç görünüyor; Medula bu tarihte karşılamaz.`, son: 'SGK erken verilen ilacı ödemedi; tutar eczaneden kesildi.' }; }
    if (t === 'alerji') { c.al = pick(['Penisilin (anafilaksi)', 'Penisilin (yüzde şişme, 2021)', 'Amoksisilin (nefes darlığı)']); c.i = { t, n: `Penisilin grubuna ciddi alerjisi olan hastaya ${ilk} yazılmış.`, r: 'Çok teşekkürler, alerjiyi görmemişim. Uygun bir ilaca çeviriyorum.', L: c.cocuk ? [['pars', 'Gerektikçe 1,5 ölçek (7,5 ml)', 1]] : [['azi_a', '1x1, 3 gün', 1]], son: 'Hasta ağır alerjik reaksiyon geçirdi; 112 ile hastaneye götürüldü.' }; }
    if (t === 'mukerrer') { const o = L[0][0] === 'nap' ? 'ibu_p' : 'nap'; c.L = [L[0], [o, '2x1', 1]]; c.i = { t, n: `${ilk} ve ${D.P[o].ad} aynı gruptandır (NSAİİ); birlikte yarar artmaz, mide ve böbrek riski artar.`, r: 'İkisi birden gereksiz, biri kalsın.', L: [L[0]], son: 'Hasta mide ağrısı ve bulantıyla geri geldi.' }; }
    if (t === 'etkilesim') { c.L = [L[0]]; c.kr = ['Atriyal fibrilasyon']; c.ms = ['Coumadin 5 mg (varfarin)']; c.i = { t, n: `Varfarin kullanan hastada ${ilk} ciddi kanama riski oluşturur.`, r: 'Kan sulandırıcıyı görmemişim. Parol yazıyorum.', L: [['par_a', gr, 1]], son: 'Hasta mide kanamasıyla acile kaldırıldı.' }; }
    return c;
  };
  // Uydurma T.C. kimlik no: gerçek numaralardaki denetim hanesi kuralına bilerek uymaz.
  D.tc = () => { const d = [ri(1, 9)]; while (d.length < 9) d.push(ri(0, 9)); const a = d[0] + d[2] + d[4] + d[6] + d[8], b = d[1] + d[3] + d[5] + d[7], o = ((a * 7 - b) % 10 + 10) % 10; d.push((o + ri(1, 9)) % 10); d.push(ri(0, 9)); return d.join(''); };
  D.tcy = t => `${t.slice(0, 3)} ${t.slice(3, 6)} ${t.slice(6, 9)} ${t.slice(9)}`;

  // ---------- hızlı istekler ----------
  D.ISTE = [x => `Bir ${x} alabilir miyim?`, x => `Kolay gelsin, ${x} var mı?`, x => `${x} lazım, acelem var biraz.`, x => `Komşuya da alacağım, bir ${x} verir misiniz?`, x => `Evde bitmiş, ${x} alayım.`];
  D.RX_ISTE = ['azi_a', 'akl_a', 'sip', 'tra', 'alp', 'mtx', 'sil', 'pan_l', 'nap', 'dok', 'kla', 'ser_p'];
  D.ODE = { temassiz: ['Temassız kart', '“Kartla ödeyeceğim, temassız olsun.”'], cip: ['Çipli kart', '“Kartım temassız değil, şifreyle çekin.”'], qr: ['QR kod', '“Telefondan QR ile ödesem olur mu?”'], nakit: ['Nakit', '“Nakit vereceğim.”'] };

  // ---------- mümessiller ----------
  // Onaysız ürünlerin ve firmaların tamamı uydurmadır.
  D.MUM = [
    { ad: 'ŞekerBitti Damla', fi: 'Doğa Harikası Ltd.', r: 0, f: 95, say: 'Hocam bu damlayla şeker hastaları insülini bırakıyor. Kimseye söylemeyin, el altından veriyoruz.', k: { ruhsat: 'Ruhsat mı? Başvurumuz yapıldı hocam, çıkması an meselesi.', its: 'İTS: bu ürün için kayıt bulunamadı.', fatura: 'Faturasız çalışıyoruz, size de avantaj.', kutu: 'Kutuda etken madde, ruhsat numarası ve Türkçe prospektüs yok.' } },
    { ad: 'FitZone Zayıflama Kapsülü', fi: 'FZ Import', r: 0, f: 140, say: 'Yurt dışında yok satıyor, iki haftada on kilo. Yüz kutuya özel fiyat.', k: { ruhsat: 'Yurt dışı onayı var, burada gerek yok diyorlar.', its: 'İTS: karekod biçimi geçersiz.', fatura: 'Kargo fişi kesebilirim.', kutu: 'Kutu yalnız yabancı dilde; içerikte yasaklı bir iştah kesici yazıyor.' } },
    { ad: 'GüçMax Macun', fi: 'Bal Diyarı Gıda', r: 0, f: 110, say: 'Tamamen bitkisel, erkek müşteriler çok soruyor. Yan etkisi sıfır.', k: { ruhsat: 'Gıda diye geçiyor hocam, ilaç ruhsatına ne gerek var?', its: 'İTS: bu ürün için kayıt bulunamadı.', fatura: '“Bal” diye fatura keseriz.', kutu: 'Gıda olarak etiketlenmiş ama hastalık tedavi ettiğini iddia ediyor; gizli ilaç maddesi uyarısı verilmiş ürünlere benziyor.' } },
    { ad: 'RomaFix Krem', fi: 'RF Medikal', r: 0, f: 85, say: 'Bu krem kireçlenmeyi kökünden siliyor. Televizyonda gördünüz mutlaka.', k: { ruhsat: 'Ruhsat numarası mı… Kutunun altında yazıyordu, silinmiş herhâlde.', its: 'İTS: bu ürün için kayıt bulunamadı.', fatura: 'Fatura sonra gelir hocam.', kutu: 'Seri numarası ve son kullanma tarihi elle yazılmış.' } },
    { ad: 'Antibio-Plus 1000', fi: 'Meridyen Trading', r: 0, f: 60, say: 'Aynı antibiyotik, üçte bir fiyatına. Komşu ülkeden geliyor, kutusu aynısı.', k: { ruhsat: 'Orada ruhsatlı hocam, ilaç ilaçtır.', its: 'İTS: karekod başka bir ürüne ait ve daha önce satılmış.', fatura: 'Bunda fatura olmaz.', kutu: 'Karton baskısı bulanık, kenardaki kabartma yazı eksik.' } },
    { ad: 'Uykum Gel Tablet', fi: 'Nova Herbal', r: 0, f: 75, say: 'Reçetesiz uyku ilacı, hastalar yeşil reçeteyle uğraşmasın.', k: { ruhsat: 'Takviye edici gıda onayı var, yeterli.', its: 'İTS: bu ürün için kayıt bulunamadı.', fatura: 'Fatura var, “bitki çayı” olarak.', kutu: 'İçindekiler bölümünde kontrole tabi bir maddenin adı küçük harflerle geçiyor.' } },
    { r: 1, pid: 'cvi', n: 20, ind: .68, say: 'Merhaba hocam, Marmara Ecza Deposu’ndan geliyorum. Kış kampanyamız var, Redoxon’da yirmi kutuya iyi iskonto yapıyoruz.', k: { ruhsat: 'Ürünün onay numarası ve firma bilgisi kutuda, buyurun bakın.', its: 'Sorgu: ürün kayıtlı, seri doğrulandı.', fatura: 'E-fatura aynı gün düşer, 45 gün vade.', kutu: 'Kutu Türkçe; seri, son kullanma tarihi ve karekod düzgün basılmış.' } },
    { r: 1, pid: 'par_a', n: 30, ind: .62, say: 'İyi çalışmalar. Ege Ecza Deposu temsilcisiyim, grip sezonu için Parol’de otuz kutu kampanyamız var.', k: { ruhsat: 'Ruhsat numarası yan yüzde yazıyor hocam.', its: 'İTS: ürün kayıtlı, seri satışa uygun.', fatura: 'Faturası sevkle birlikte gelir.', kutu: 'Kutu Türkçe; seri, son kullanma tarihi ve karekod düzgün basılmış.' } },
    { r: 1, pid: 'ant', n: 15, ind: .66, say: 'Merhaba, Başkent Ecza Deposu’ndanım. Batticon’da depo kampanyası başladı, yerinde anlatayım dedim.', k: { ruhsat: 'Ruhsatlı ürün, numarası etikette.', its: 'İTS: ürün kayıtlı, seri satışa uygun.', fatura: 'E-fatura ve irsaliye tam.', kutu: 'Etiket eksiksiz, emniyet bandı sağlam.' } },
    { r: 1, pid: 'spf', n: 8, ind: .7, say: 'Hocam kolay gelsin, dermokozmetik temsilcisiyim. Güneş ürünlerinde erken sezon fiyatı var.', k: { ruhsat: 'Kozmetik ürün bildirimi yapılmış, kaydı burada.', its: 'Sorgu: ürün bildirimi kayıtlı.', fatura: 'E-fatura kesiyoruz, 60 gün vade.', kutu: 'Türkçe etiket, üretici ve ithalatçı bilgisi tam.' } }
  ];

  // Uygun fiyatlı, ruhsatlı teklifler: ürün stoğa göre seçilir. i: fiyat oranı, az: rafta azalmışsa, mf: bedava kutu, ay: miada kalan ay
  D.UYGUN = [
    { i: [46, 54], say: 'Kolay gelsin hocam, {dep}’ndan geliyorum. Elimde uygun fiyata {ad} var, {n} kutu. Depodan bu fiyata bulamazsınız.' },
    { i: [44, 52], say: 'Hocam bu ay kotamı dolduramadım. {ad} için size maliyetine yakın fiyat vereyim, ikimiz de rahatlayalım.' },
    { i: [48, 56], say: 'Selamlar hocam. Yan mahalledeki eczane siparişinden vazgeçti, {n} kutu {ad} arabada kaldı. Uygununa bırakayım.' },
    { i: [47, 55], say: 'Hocam çayınızı içmeye geldim, elim de boş gelmedim: {ad}, {n} kutu, bu haftaya özel fiyat.' },
    { i: [45, 53], say: 'Hayırlı işler hocam. Depoda sayım var, yer açıyoruz. {ad} bu yüzden çok uyguna gidiyor.' },
    { i: [50, 58], az: 1, say: 'Hocam rafa göz attım, {ad} azalmış. Tam üstüne geldim, {n} kutuyu uygun fiyata bırakabilirim.' },
    { i: [50, 58], az: 1, say: 'Merhaba hocam, {dep}’ndanım. Kayıtta {ad} siparişinizi göremedim, bitmeden uygun fiyata takviye yapalım dedim.' },
    { i: [56, 62], mf: 3, say: 'Hocam kampanya bomba: {ad} için {n} kutu alana {mf} kutu bedava. Üstelik fiyatı da kırdım.' },
    { i: [58, 64], mf: 4, say: 'İyi günler hocam, {dep} temsilcisiyim. {ad} alana mal fazlası veriyoruz, {n} kutunun yanında {mf} kutu bizden.' },
    { i: [26, 34], ay: [4, 5], say: 'Hocam açık konuşayım, {ad} kutularının miadına {ay} ay var. O yüzden yok pahasına veriyorum, hızlı satarsanız çok kârlı.' },
    { i: [28, 36], ay: [4, 6], say: 'Hocam kolay gelsin. {ad} elimde kaldı, miadı {ay} ay sonra doluyor. Üçte bir fiyatına bırakırım, gerisi size kalmış.' }
  ];
  D.UYGUNK = {
    ruhsat: ['Ruhsat numarası yan yüzde hocam, buyurun.', 'Tabii hocam, ruhsatlı ürün. Numarası kutunun yanında yazıyor.', 'Ruhsatsız malla işimiz olmaz hocam, bakın burada.'],
    its: ['İTS: ürün kayıtlı, seri satışa uygun.', 'İTS: karekod doğrulandı, daha önce satış kaydı yok.'],
    fatura: ['E-faturası bugün düşer, 45 gün vade.', 'Faturalı hocam, irsaliyesi de yanımda. 45 gün vadeniz var.'],
    kutu: 'Kutu Türkçe, baskısı temiz. Seri ve karekod yerinde, son kullanma tarihi {skt}.'
  };
  D.PAZ = [['Hocam siz de az değilsiniz… Tamam, olsun.', 'Sizin hatırınıza biraz daha kırıyorum.', 'Peki hocam, müdürüm duymasın.'], ['Bunun altı zararıma hocam, inanın.', 'Vallahi son fiyat bu hocam.', 'Daha inersem cebimden koyarım hocam.']];

  // ---------- çalışanlar ----------
  D.ROL = {
    kalfa: { ad: 'Eczane teknisyeni', n: 'Rafları yerleştirir, reçeteleri toplar, miad tarar; boş kalınca ürün soranlara bakar.', is: ['topla', 'raf', 'al', 'miad', 'temiz'], uc: 34000, onl: '#1487a0' },
    tezgah: { ad: 'Tezgâh elemanı', n: 'Reçetesiz ürün soran hastalara bakar; boş kalınca reçete toplar ve raf dizer.', is: ['al', 'topla', 'raf', 'temiz'], uc: 30000, onl: '#c98a12' },
    eczaci: { ad: 'İkinci eczacı', n: 'Bekleyen reçetelere ve danışmaya bakar; boş kalınca ürün soranlarla ilgilenir.', is: ['rx', 'dn', 'topla', 'al', 'raf'], uc: 62000, onl: '#0f5e57' },
    temizlik: { ad: 'Temizlik görevlisi', n: 'Gün boyu yerleri ve tezgâhları temiz tutar.', is: ['temiz', 'raf'], uc: 26000, onl: '#6a4fb0' },
    kurye: { ad: 'Kurye', n: 'Evden çıkamayan hastalara siparişlerini götürür.', is: ['evde', 'raf', 'topla', 'temiz'], uc: 29000, onl: '#d1122d' }
  };
  D.HUY = {
    titiz: ['Titiz', 'Az hata yapar, biraz yavaştır.', 'Önceki patronum “sen kontrol ettiysen tamamdır” derdi.', { hata: .5, hiz: .88 }],
    hizli: ['Eli çabuk', 'Hızlı çalışır, arada bir karıştırır.', 'Beklemeyi sevmem, bir işi bitirmeden diğerine koşarım.', { hata: 1.4, hiz: 1.3 }],
    guler: ['Güler yüzlü', 'Hastalar memnun ayrılır.', 'Hastalar adımı bilir, beni sorarlar.', { hata: 1, hiz: 1, sat: 8 }],
    dayanikli: ['Dayanıklı', 'Geç yorulur.', 'Nöbetli çalıştım yıllarca, alışığım.', { hata: 1, hiz: 1, yor: .6 }],
    dagin: ['Dalgın', 'Sık sık karıştırır.', 'Şey… telefonum çaldı, soru neydi?', { hata: 2, hiz: .95 }],
    gec: ['Geç kalır', 'Bazı sabahlar geç gelir.', 'Sabahları trafik çok oluyor, biraz esneklik bekliyorum.', { hata: 1, hiz: 1, gec: 1 }]
  };
  D.ILAN = [['vitrin', 'Cama ilan as', 250, [1, 2], 'Mahalleden bir iki başvuru gelir.'], ['site', 'İnternete ilan ver', 1200, [3, 4], 'Daha çok başvuru, daha geniş seçenek.'], ['oda', 'Eczacı Odası duyurusu', 2600, [2, 3], 'Az ama deneyimli adaylar.']];
  D.aday = oda => { const g = pick(['k', 'e']), rol = pick(Object.keys(D.ROL)), sk = Math.min(3, Math.round((1 + R() * 1.3 + (oda ? .6 : 0)) * 4) / 4), ist = Math.round(D.ROL[rol].uc * (.84 + sk * .12 + R() * .1) / 500) * 500; return { id: 'a' + ri(1e5, 9e6), ad: pick(D.AD[g]) + ' ' + pick(D.AD.s), g, yas: ri(20, 54), rol, sk, yil: Math.max(0, Math.round((sk - 1) * 6 + R() * 4)), huy: pick(Object.keys(D.HUY)), ist, min: Math.round(ist * (.86 + R() * .1) / 500) * 500, so: 0, red: 0 }; };
})();
