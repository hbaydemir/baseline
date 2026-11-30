<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo/baseline-yazi-beyaz.svg">
    <img src="brand/logo/baseline-yazi.svg" alt="baseline" width="300">
  </picture>
</p>

<p align="center"><b>3D yazıcı için tasarım programı: 2D vektör çizim ve 3D modelleme tek yerde.</b><br>
Tinkercad kadar kolay, parametrik, Türkçe; CorelDRAW alışkanlıklarıyla çalışan bir vektör sayfası ve baskıya hazır çıktı.</p>

<p align="center">
  <a href="https://github.com/hbaydemir/baseline/releases/latest"><img alt="Son sürüm" src="https://img.shields.io/github/v/release/hbaydemir/baseline?label=s%C3%BCr%C3%BCm&color=1677ff"></a>
  <a href="https://github.com/hbaydemir/baseline/releases/latest"><img alt="İndir" src="https://img.shields.io/badge/Windows-indir-0e3a8c?logo=windows"></a>
</p>

![Baseline 3D modelleme ekranı](docs/images/3d-model.png)

## Baseline nedir?

Baseline, 3D yazıcıyla üretim yapanlar için tek bir masaüstü program olmayı hedefler. Bir anahtarlığı, bir kutuyu, bir mekanik parçayı modellerken aynı anda logosunu, etiketini, kataloğunu ve UV baskı ya da lazer için yüzey çizimini de aynı belgede hazırlarsın.

- **Kolay:** Şekil ekle, sürükle, ölçüsünü yaz. Her şey Türkçe, her ayarın ne yaptığı yanında yazar.
- **Parametrik:** Belge bir “tarif”tir, üçgen yığını değil. Bir ölçüyü değiştirirsin, model baştan kurulur; efektler bozmadan üst üste eklenir, istediğin zaman kapatılır.
- **2D ve 3D birlikte:** Üst köşedeki **2D | 3D** anahtarıyla vektör sayfası ile 3D model arasında geçersin. Vektör çizimi bir yüze kabartma olarak oturtur, bir yüzün şeklini vektör sayfasına alırsın.
- **Baskıya hazır:** Çok renkli 3MF (Bambu Studio dahil), STL, OBJ; vektör tarafında birebir mm ölçülü PDF, SVG, DXF, PNG ve JPG.
- **Yapay zekâya açık:** Claude ve Codex, MCP bağlantısıyla açık belgeyi senin yerine düzenleyebilir; sen ekranda canlı izler, Ctrl+Z ile geri alırsın.

## İndir ve kur

1. [Son sürüm sayfasından](https://github.com/hbaydemir/baseline/releases/latest) **`Baseline_x.y.z_x64-setup.exe`** dosyasını indir.
2. Çift tıkla ve kurulumu bitir. Yönetici izni gerekmez; program yalnızca senin kullanıcı hesabına kurulur.
3. Windows “bilinmeyen yayımcı” uyarısı gösterirse **Ek bilgi → Yine de çalıştır**'a bas. Kurulum dosyası henüz dijital imzalı değil.
4. Başlat menüsünden **Baseline**'ı aç. `.baseline` dosyaları da artık çift tıklayınca Baseline'da açılır.

**Güncellemeler:** Program açılışta yeni sürüm var mı diye bakar. Sol paneldeki kartın en altında kurulu sürüm yazar; yeni sürüm varsa yanında “Yeni: v…” ve **Güncelle** düğmesi çıkar, tıklayınca yenilikleri görür, indirme sayfasına gidersin. Aynı kartta yapay zekâ bağlantısı ve açık / koyu tema anahtarı da durur. Yeni sürümü kurmak eskisinin üstüne yazar, belgelerine dokunmaz.

**Gereksinimler:** Windows 10 ya da 11, 64 bit. macOS ve Linux sürümü henüz yok.

## 3D modelleme

- **60'tan fazla parametrik şekil.**
  - **Temel:** Kutu, silindir, küre, koni, piramit, halka, tüp, kama, poligon, yıldız, kalp, kapsül, kemer, ok, damla, hilal, konuşma balonu, rozet, spiral, yay, petek plaka, QR kod, yazı ve dahası.
  - **Mekanik parçalar:** Dişli ve eş dişli çifti, yerinde basılan menteşe, ray/sürgü, kapaklı kutu, vida ve somun (ve yuvaları), ısıtmalı insert yuvası, mıknatıs ve rulman yuvası, tırtıllı topuz, geçmeli klips, kablo klipsi, esnek menteşe, vidalı kavanoz, kremayer, GT2 kasnak, rotil, L köşebent, 2020 T-somun, tolerans testi.
- **Efektler (sırayla, açılıp kapanır):** Balon (şişkin yazı), üst/alt kenar pahı, burgu, daralt, bük, dalga, düzlemle kes, sadeleştir, dizi (çoğalt), aynala, içini boşalt.
- **Grupla ve birleştir:** Gruplar birlikte hareket eder; birleşik gövdede delikler kesilir, renkler birbirini keser.
- **Böl:** Kesim düzlemiyle parçalara ayır. Yarıları dübel ya da geçmeli pim kilidiyle tak; pimler otomatik yerleşir ya da elle konur, baskı yerleşimine kendiliğinden yatırılır.
- **Ölç:** İki nokta arası, köşeye ve kenar ortasına yapışarak; yüzden yüze uzaklık ve yüz açısı.
- **Boya:** Yüzün tamamını ya da fırçayla bir bölgeyi boya; çok renkli 3MF ve OBJ'ye aktarılır.
- **Ölçü şeridi:** Seçili nesnenin eni, boyu, yüksekliği ve konumu araç kutusunun hemen üstünde.

### Yüzeye çiz

Nesneyi seç, imleci bir yüzün üstüne getir: yüz parlar. Sağ tıkla **Yüzeye çiz**: o yüzün tam şekli ve ölçüsüyle 2D çizim ekranı açılır. Yazı, şekil ya da SVG ekle, **kabartma** ya da **oyma** olarak kaydet; düz ya da eğri yüzeye oturur. Yüzün şeklini ve tasarımını **vektör sayfasına gönder**ip UV baskı ve lazer için birebir ölçülü PDF / SVG alabilirsin. Kabartma / oyma ve yükseklik ayarı sağ panelin **Yüzey** sekmesindedir. Bitirdiğin çizimi sonradan aynı yüzde yeniden **Yüzeye çiz** ile (ya da kabartmayı seçip **Vektörde düzenle** ile) açarsın; yazılar yine düzenlenebilir yazı olarak gelir. Yüzeye çiz açıkken üstteki **İçe aktar** ve **Dışa aktar** yüzey çizimi için çalışır. Yazı hizası (sola, ortaya, sağa, iki yana) üst çubuktaki hizalama düğmelerinin yanındadır.

- **Tüm yüzey / tek parça:** Yüzeye çiz, keskin kenara kadar bütün düzgün yüzeyi alır; silindirin yanı tek parça gelir. Yalnız tıkladığın düz parça için sağ tıkta **Yüzeye çiz: tek parça**. Sağ tıkta **Yüzey seç…** ile Shift + tık yaparak birden çok yüz seçip **Seçilenlere çiz** diyebilirsin. Hangi açıdaki kenarın yüzeyi böleceği bantta ayarlanır (varsayılan 30°).
- **Silindire sar:** Silindir yüzeyinde (içe aktarılan modellerde de) 2D ekranında açılmış hâli, çevre × yükseklik boyunda dikdörtgen olarak açılır. Kaydedince çizim yüzeye yansıtılmaz, silindirin etrafına sarılır: 360° yazı, desen, tırtıl. Yeniden **Yüzeye çiz** ile aynı silindiri açınca sarılı çizim düzenlenmek üzere gelir.

![Yüze sağ tık menüsü](docs/images/3d-yuzeye-ciz.png)

## Uzman modu

Temel kullanıcının kafası karışmasın diye ileri düzey araçlar gizlidir. Sol alttaki **Uzman modu** anahtarıyla açılır; ücretsizdir ve kalıcıdır. Uzman araçlarıyla yapılmış nesneler temel modda da görünür, taşınır ve baskıya gider; ayarlarına tıklayınca tek tıkla Uzman modunu açtırır. Yapay zekâ (MCP) modu ne olursa olsun bütün araçları kullanabilir.

- **Döndürerek oluştur:** Profili 2D düzenleyicide eksenin sağına çiz; Z ekseni etrafında döner (vazo, kadeh, mil, kasnak). Açı ve pürüzsüzlük ayarlanır.
- **Yol boyunca süpür:** Bir profil ve üstten görünüşte bir yol çiz; profil yol boyunca taşınır (kulp, eğri boru, çerçeve pervazı). Kapalı yol halka yapar.
- **Kesitler arası geçiş:** Alt ve üst kesiti ayrı ayrı çiz; aradaki geçiş kendiliğinden oluşur (kareden daireye adaptör, huni, fan kanalı). Burgu verilebilir.
- **Kenar yuvarlat / pah:** Nesneye sağ tıkla → Kenar yuvarlat / pah. Kenar çizgilerine tıklayarak seç (Tümünü seç de var), yarıçapı yaz, Uygula. Dış kenarda malzeme alınır, iç köşeye malzeme eklenir; daire kenarlar dikişsiz yuvarlatılır.
- **Et kalınlığı (gerçek):** Her yerde aynı duvar kalınlığıyla içini boşaltır; üstü ya da altı açık seçeneği var (Efektler).
- **Gyroid kafes:** İçi hafif ve dayanıklı kafes; dış duvar kalınlığı ayarlanır (Efektler).
- **Yüzeyi dışarı çek / içeri it:** Düz bir yüze sağ tıkla; yüzün kendi şekliyle prizma eklenir ya da oyulur. Miktar sağ paneldeki Yükseklik ile değişir.
- **Diş aç:** Silindir biçimli bir yüze (mil ya da delik) sağ tıkla → Diş aç. Dışta mil dişi, delikte somun dişi açılır; çap ve adım yakın metrik ölçüden seçilir, sonra değiştirilir.
- **Ölçülü çizim (2D):** Bir şekil seçiliyken sağ panelde Ölçülü çizim: kenar boyu, köşe açısı, yatay / dikey, eşit, paralel, dik. Değer yazınca kilitlenir, noktaları sürükleyince kilitler korunur.
- **STEP:** STEP dosyası içe aktarılır (OpenCascade ile; bkz. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)), model STEP olarak dışa verilir (FreeCAD / Fusion / SolidWorks açar; yüzeyler üçgenlerden oluşur).

Temel modda da yeni gelenler:
- **Resimden kabartma / litofan:** Şekiller menüsünden ya da bir resmi pencereye sürükleyerek. Litofanda koyu yerler kalın olur, ışığa tutunca resim görünür; kabartmada açık renkler yüksek olur. Genişlik, en ince / en kalın ve çerçeve ayarlanır.
- **Koniye ve küreye sar:** Yüzeye çiz bardak ya da saksı gibi konilerde açılmış hâli halka dilimi olarak açar ve tasarımı etrafına sarar; kürede enlem / boylam boyunca sarar.
- **Kaide ekle:** Nesneye sağ tıkla → Kaide ekle; altına yuvarlak ya da dikdörtgen taban gelir.

## 2D vektör çizim

Vektör sayfası, CorelDRAW kullananların alışkanlıklarıyla çalışır: aynı kısayollar, aynı mantık.

![Vektör çizim sayfası](docs/images/2d-vektor.png)

- **Artboardlar:** A3, A4, A5, A6, kartvizit, kare ya da özel ölçü; aynı sayfada yan yana.
- **Çizim araçları:** Seç, kaydır, yakınlaştır, ölçü çizgisi, yazı, kalem (Bezier), serbest el, şekil aracı (düğüm düzenleme), damlalık, bıçak, silgi.
- **Fırça (sanatsal ortam):** Çizdiğin yol kalınlığı değişen dolgulu vektör şekle dönüşür. Kipler: hazır profil (iki uç sivri, damla, kalından inceye…), kaligrafi (uç açısı), basınç (kalem tableti; fareyle çizerken ↑ ↓) ve püskürtme (yıldız, kalp, çiçek ya da seçili nesneyi yol boyunca serpiştirir, boy ve açı oynamasıyla).
- **Yazıda şekil aracı (F10):** Corel'deki gibi sağ alttaki tutamaçla harf aralığını, sol alttakiyle satır aralığını sürükleyerek ayarla. Her harfin solundaki düğümü sürükleyince harf tek başına kayar (Shift ile birden çok harf, çift tık ile yerine döner); yazı düzenlenebilir kalır.
- **Şekiller:** Menüde en çok kullanılan 6 şekil (dikdörtgen, elips, üçgen, altıgen, çokgen, yıldız); "Daha fazla şekil" ile 30'dan fazla hazır şekil.
- **Corel kısayolları:**
  - L R T B C E P ile hizalama, eşit dağıtma.
  - Ctrl+G/U ile grupla ve çöz, Ctrl+L/K ile birleştir ve parçala.
  - Ctrl+Q eğriye çevir, Ctrl+Shift+Q çizgiyi nesneye çevir.
  - Ctrl+R son işlemi tekrarla, Ctrl+Shift+D adımla çoğalt.
  - F4 tümünü göster, F5 serbest el, F6 dikdörtgen, F7 elips, F8 yazı, F10 şekil aracı.
- **Döndürme:** Seçili nesneye bir kez daha tıkla: köşelerden döndür, kenar ortalarından eğ, döndürme merkezini taşı.
- **Mıknatıs:** Düğüm noktalarına, yolun üstüne, nesne kenarlarına, ortalara, artboarda ve kılavuzlara pembe hizalama çizgileriyle yapışır.
- **Şekillendirme (Corel'deki 8 işlem):** Birleştir, kaynaştır, kırp, kesişim, sadeleştir, önden arkayı çıkar, arkadan önü çıkar, sınır oluştur. Hedef son seçilen nesnedir.
- **Hizala ve dağıt:** İki ya da daha fazla nesne seçince sağ panelde simgeli sekme: son seçilene, seçime, sayfaya ya da sayfa ortasına hizala; kenara, ortaya, boşluğa göre dağıt; seçimin içinde, sayfa boyunca ya da sabit mm aralıkla.
- **Efektler (ekrandan fareyle):** Alttaki Efektler menüsünden bir efekt seç, nesnenin üstünde sürükle; tutamaçlarla ayarla, sağ panelden ince ayar yap.
  - **Gölge:** ortadan sürükle düz gölge, alt kenardan sürükle perspektif gölge; çizgideki elmasla koyuluk, panelden yumuşaklık ve renk.
  - **İç gölge, blok gölge** (düz vektör, lazer ve UV baskıya uygun), **kontür** (dışa / içe, sivri, yuvarlak ya da kesik köşe, adım sayısı).
  - **Zarf:** hazır biçimler (kavis, üstten / alttan kavis, dalga, bayrak, şişir, daralt, perspektif) önizleme simgeleriyle; düz, tek kavis, çift kavis ve serbest kiplerde köşe ve kenar tutamaçları.
  - **Bozma:** itme / çekme, fermuar, girdap; merkez taşınabilir.
  - **Şeffaflık:** genel ya da sürükleyerek geçişli. **Geçiş:** bir nesneden öbürüne sürükle.
  - Efektler canlıdır: kaldırınca şekil eski hâline döner. "Efektleri kalıcı yap" ile ayrı nesnelere dönüşür. Dışa aktarmada ve 3B'ye gönderirken vektör efektler (blok gölge, kontür) şekil olarak yazılır.
- **En / boy kilidi:** Dönüştür sekmesinde en ile boy arasında orantı kilidi; açıkken ikisi ayrı ayrı yazılır. Yazı tek yönde uzatılsa, eğilse ya da aynalansa da düzenlenebilir yazı olarak kalır.
- **Köşeler (Corel gibi):** Seçili şeklin köşeleri yuvarla, içe yuvarla ya da pah; dört köşe kilitliyken birlikte, kilit açıkken ayrı ayrı. Dönüştür sekmesinin en üstünde; kaldırınca şekil eski hâline döner.
- **Yola oturt:** Yazı ve şekli seç, "Dışına oturt" ya da "İçine oturt". Yazı şekle bağlı kalır: fareyle sürükleyince yol boyunca kayar ve yoldan uzaklaşır / yaklaşır; konum ve uzaklık panelden mm ile de girilir. Şekli taşıyınca ya da büyütünce yazı birlikte gelir. "Eğriye çevir" ile yoldaki hâli kalıcı olur, şekil silinebilir.
- **Diğer:** PowerClip (seçim kutusu yalnız kabı gösterir), desen dolgu, resmi vektöre çevirme. Şekil çizerken şeklin kendisi anlık görünür.
- **Yazı:**
  - Ekranda doğrudan yazarsın.
  - Harf harf renk, yazı tipi ve boy verirsin.
  - Paragraf kutusu satır kaydırır, iki yana yaslar.
  - Yazıyı bir yola oturtabilirsin.
  - Bilgisayardaki bütün yazı tipleri, kalınlık ve italikleriyle kullanılabilir.
- **Renk:** Dolgu ve kenar için her zaman açık renk seçici ve 16 renkli palet (sol tık dolgu, sağ tık kenar), RGB ve CMYK modu, kendi paletlerin, şeffaflık ve gölge.
- **Dolgu tipi:** Düz, Gradient, Desen. Gradient türleri: doğrusal, dairesel, konik, kare. Hazır desenler: noktalar, eğik ve yatay çizgi, kareli, dama, çapraz tarama, zikzak, dalga, tuğla, üçgen (renk dolgudan gelir); ya da kendi çiziminden desen oluştur. Çubuğa çift tıkla durak ekle, ara durağa çift tıkla kaldır, durağa tıklayınca rengi hemen altta.
- **Damlalık:** Bir nesnenin dolgusunu, gradientini, kenarını ve efektlerini alıp başkasına uygular; imleç önce damlalık, sonra boya kovası olur.
- **Kenar çizgisi:** Kıl çizgiden kalına; kesik çizgi tipleri; çizgi uçlarına ok, nokta, kare.
- **Resim:** JPG, PNG, TIFF, WEBP, BMP sürükle-bırakla gelir. Sağ tık **Vektöre çevir** canlı önizlemeyle logoyu renk renk vektöre çevirir. Resmi soluklaştırıp kilitleyerek üstünden çizebilirsin.
- **Katmanlar:** Gizle, kilitle, “yazdırılmasın”; nesneleri sürükleyerek katmanlar arasında taşı.
- **3D'ye gönder:** Çizimi tablaya ayrı bir kabartma olarak ya da 3D modelde bir yüze oturtarak gönder.

## Dosyalar

| | Açar / içe aktarır | Kaydeder / dışa aktarır |
| --- | --- | --- |
| **Belge** | `.baseline` (2D ve 3D birlikte) | `.baseline`; ilk kayıttan sonra her değişiklik otomatik kaydedilir. Kaydet düğmesi “Üzerine kaydet” ya da “Farklı kaydet” sorar; kaydedilmemiş değişiklik varsa düğmede turuncu nokta yanar |
| **3D** | STL, OBJ, 3MF (renkler ve Bambu boyası dahil), STEP, SVG, resim (PNG / JPG → litofan); otomatik onarım | 3MF (çok renkli, Bambu profiliyle), STL, OBJ, STEP |
| **2D** | SVG, PDF, AI (PDF uyumlu), DXF, JPG, PNG, TIFF, WEBP, BMP | PDF (her artboard ayrı sayfa ya da tek sayfa), AI, SVG, DXF, PNG, JPG |

Belgede hem 3D model hem vektör çizim varsa Baseline açarken hangisini açacağını sorar.

## Şablon yöneticisi

Şablonlar programın içinde gelmez; ayrı dosyalar olarak eklenir ve Masaüstündeki **Baseline Templates** klasöründe durur.

- **İçe aktar:** Satın aldığın ya da indirdiğin `.baseline` şablonlarını "İçe aktar" ile ekle. Dosyada kategori yoksa "Genel"e konur.
- **Kategoriler ve arama:** Soldaki ağaçtan kategori ve alt kategori seç, ada, açıklamaya ya da etikete göre ara. "Resmî" ve "Benim" filtreleri var.
- **Özelleştir:** Şablona tıkla; ölçü, yazı, logo (SVG), renk, şekil seçenekleri ve aç-kapa parçaları değiştirip sahneye ekle.
- **Resmî şablonlar:** Baseline tarafından imzalıdır, mavi rozetle görünür. Adı, kategorisi ve açıklaması değiştirilemez; dosya değiştirilirse rozetini kaybeder.
- **Kendi şablonların:** Açık belgeyi ya da seçili nesneleri "Yeni şablon" ile kaydet. Ad zorunlu; kategori ve açıklama isteğe bağlı. Sonradan "Bilgileri düzenle" ile değiştirebilirsin.
- **Tasarım havuzu:** Sık kullandığın STL, OBJ, 3MF, SVG ve .baseline dosyalarını havuzda tut.

## Baskı asistanı

Modelini baskıdan önce kontrol eder: desteğe ihtiyaç duyan yerler, tablaya oturma, tahmini ağırlık ve süre. Bir sorun çözücü, ayar el kitabı ve destek rehberi de içerir.

## Yapay zekâ ile çalışma

Baseline, Claude ve Codex için bir MCP sunucusuyla gelir. Programda **Yapay zekâ bağlantısı** penceresindeki komutu bir kez çalıştır. Sonra “Baseline'da 60 mm'lik, yazısı kabartma bir anahtarlık yap” demen yeterli. Açık ve kaydedilmiş belge değişir, ekranda canlı görürsün, Ctrl+Z ile geri alırsın. Bunun için bilgisayarda Node.js kurulu olmalı.

![Koyu tema](docs/images/3d-koyu.png)

## Kısayollar

| 3D | | 2D | |
| --- | --- | --- | --- |
| W / E / R | Taşı / döndür / ölçekle | Boşluk | Seç ↔ şekil aracı |
| F | Sığdır | L R T B C E P | Hizala |
| M | Ölç | Ctrl+L / Ctrl+K | Birleştir / parçala |
| Ctrl+D | Çoğalt | Ctrl+Q | Eğriye çevir |
| Ctrl+C / X / V | Kopyala / kes / yapıştır | Ctrl+R | Son işlemi tekrarla |
| Ctrl+Z / Y | Geri al / yinele | F4, Shift+F2 | Tümünü / seçiliyi göster |
| Ctrl+S / Ctrl+Shift+S / Ctrl+O | Kaydet / farklı kaydet / aç | F5 F6 F7 F8 F10 | Serbest el, dikdörtgen, elips, yazı, şekil aracı |
| Tab | Sağ paneli gizle / göster | Tab | Sağ paneli gizle / göster |

## Yol haritası

Sıradaki ve tartışılan işler [TODO.md](TODO.md) dosyasında. Sırada: parçaları eklemle bağlayıp hareket ve çakışma testi (montaj).

## Kurumsal kimlik

Logo, renkler ve yazı tipi kuralları [brand/Baseline-Kurumsal-Kimlik.pdf](brand/Baseline-Kurumsal-Kimlik.pdf) dosyasında; SVG logolar [brand/logo](brand/logo) klasöründe. Logoda ve markada kullanılan Sora yazı tipi SIL Open Font License ile dağıtılır.

---

<details>
<summary><b>Geliştiriciler için: kaynak koddan çalıştırma</b></summary>

Gerekenler: Node.js 22+, Rust (Tauri 2 için) ve Windows'ta WebView2.

```
npm install
npm run tauri dev        # geliştirme
npm test                 # testler
npm run tauri build      # kurulum dosyası
npx tsx tools/brand.ts   # kurumsal kimlik kılavuzu, logolar, uygulama içi logo ve kurulum ikonu (.svg)
npx tsx tools/icons.ts   # şekil ve parça menüsündeki perspektif görseller (src/app/shapeIcons, saydam PNG)
```

- `src/core`: geometri çekirdeği (manifold-3d). Arayüzden bağımsızdır; belge bir tariftir (JSON).
- `src/app`: React + Three.js arayüzü; 2D vektör düzenleyici `VectorEditor.tsx`, geometrisi `vectorOps.ts`, dışa / içe aktarma `vectorIO.ts`.
- `src-tauri`: masaüstü kabuğu.
- `tools`: MCP sunucusu ve komut satırı. Arayüzle aynı komutları kullanır (`src/core/doc.ts`).

Sürüm çıkarmak: `package.json` sürümünü artır, `v*` etiketi gönder; GitHub Actions kurulum dosyasını derleyip sürüm sayfasına koyar.

Komut satırı:

```
npm run cli -- schema
npm run cli -- apply model.baseline examples/demo.json
npm run cli -- run model.baseline betik.mjs
npm run cli -- import model.baseline parca.3mf
```

`run`, verilen JavaScript'i tam yetkiyle çalıştırır; yalnız güvendiğin betikleri kullan.

**3MF notları:** Bambu Studio 2.9 ile doğrulandı: A1, A1 mini, P1S (çok renk ve tam profil). Eksik ayarlı proje Bambu Studio'yu çökerttiği için profil ya tam gömülür ya hiç gömülmez (`src/core/bambu.ts`). X2D'de çok renkli dilimleme henüz çözülmedi.

</details>
