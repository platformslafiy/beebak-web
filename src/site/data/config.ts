// BeeBak sitesinin tek merkezi yapılandırması.
// Fiyat, paket içeriği, ürün özellikleri, hazır olma durumu ve hesap varsayımları yalnızca buradan değişir.

/** Ortam değişkenleri (hepsi isteğe bağlı; bkz. README) */
const env = import.meta.env
export const SITE = {
  name: 'BeeBak',
  url: 'https://beebak.com',
  email: 'info@beebak.com',
  slogan: 'Sen arına bak, BeeBak kazancına baksın.',
  /** Uluslararası biçimde, yalnız rakam (ör. 905xxxxxxxxx). Tanımlı değilse WhatsApp düğmeleri gösterilmez. */
  whatsapp: ((env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '').replace(/\D/g, ''),
  /** 1 USD kaç TL. Tanımlı değilse hesaplayıcıda kullanıcı kendi kurunu girer. */
  usdTry: Number(env.VITE_USD_TRY) > 0 ? Number(env.VITE_USD_TRY) : null,
  usdTryDate: (env.VITE_USD_TRY_DATE as string | undefined) || null,
  analyticsId: (env.VITE_GA_ID as string | undefined) || null,
}

/** Bir özelliğin ticari durumu */
export type Availability = 'PILOT' | 'SOON'
export const AVAILABILITY_LABEL: Record<Availability, string> = { PILOT: 'Pilot aşamasında', SOON: 'Yakında' }
/** Ürünün bugünkü olgunluğu: site genelinde tek yerden yönetilir. */
export const PRODUCT_STAGE = {
  label: 'Pilot program',
  note: 'BeeBak şu anda pilot aşamasındadır. Paketler ve özellikler pilot sonuçlarına göre güncellenebilir.',
}

// ------------------------------------------------------------------ Paketler
export type PackageId = 'START' | 'PRO' | 'ELITE'
export interface Pkg {
  id: PackageId; name: string; priceYear: number; audience: string; minHives: number; maxHives: number | null
  recommended?: boolean; cta: string; sensors: number; scales: number; hubs: number
  features: { text: string; status?: Availability }[]
}
export const CONTRACT_YEARS = 3
export const PACKAGES: Pkg[] = [
  {
    id: 'START', name: 'BeeBak Start', priceYear: 399, audience: '10–50 kovanlı üreticiler', minHives: 10, maxHives: 50,
    cta: 'Start ile Başla', sensors: 3, scales: 1, hubs: 1,
    features: [
      { text: '3 kovan içi sensör' }, { text: '1 kovan tartısı' }, { text: '1 merkezi bağlantı cihazı' },
      { text: 'Sıcaklık ve nem takibi' }, { text: 'Temel ağırlık takibi' }, { text: 'Mobil bildirimler' },
      { text: 'Temel yapay zekâ önerileri' }, { text: 'Mobil uygulama erişimi' }, { text: 'Teknik destek' },
    ],
  },
  {
    id: 'PRO', name: 'BeeBak Pro', priceYear: 799, audience: '51–200 kovanlı üreticiler', minHives: 51, maxHives: 200,
    recommended: true, cta: 'Pro Paketini İncele', sensors: 10, scales: 3, hubs: 1,
    features: [
      { text: '10 kovan içi sensör' }, { text: '3 kovan tartısı' }, { text: '1 merkezi bağlantı cihazı' },
      { text: 'Gelişmiş koloni takibi' }, { text: 'Yapay zekâ destekli erken uyarılar' },
      { text: 'Bal akışı ve hasat önerileri' }, { text: 'Ses analizi' }, { text: 'Gelişmiş raporlama' },
      { text: 'BeeBak Rota erişimi', status: 'SOON' }, { text: 'BeeBak Market erişimi', status: 'SOON' }, { text: 'Teknik destek' },
    ],
  },
  {
    id: 'ELITE', name: 'BeeBak Elite', priceYear: 1499, audience: '201 ve üzeri kovanlı işletmeler', minHives: 201, maxHives: null,
    cta: 'Elite İçin Görüşelim', sensors: 20, scales: 5, hubs: 2,
    features: [
      { text: '20 kovan içi sensör' }, { text: '5 kovan tartısı' }, { text: '2 merkezi bağlantı cihazı' },
      { text: 'Çoklu arılık yönetimi' }, { text: 'Tüm BeeBak AI özellikleri' },
      { text: 'Bölgesel üretim analizleri', status: 'SOON' }, { text: 'Gelişmiş satış ve üretim raporları', status: 'SOON' },
      { text: 'BeeBak Market erişimi', status: 'SOON' }, { text: 'Öncelikli teknik destek' },
      { text: 'Özelleştirilebilir ek donanım seçenekleri' },
    ],
  },
]
export const COMMERCIAL_TERMS = [
  'En az 3 yıllık sözleşme',
  'Yıllık ödeme',
  'Donanım kiralama modeli: cihazları satın almazsın',
  'Donanım kullanım hakkı aboneliğe dahildir',
  'Normal kullanımdan doğan arızalarda değişim ve servis kapsamı sözleşmeye göre belirlenir',
  'Ek donanım ayrıca fiyatlandırılabilir',
]
export const pkgById = (id: PackageId) => PACKAGES.find((p) => p.id === id)!
export const pkgForHives = (hives: number): PackageId => (hives <= 50 ? 'START' : hives <= 200 ? 'PRO' : 'ELITE')

// ------------------------------------------------------------------ Üç ürün
export type ProductId = 'iot' | 'ai' | 'market'
export interface Product {
  id: ProductId; name: string; pillar: string; headline: string; value: string; path: string; cta: string
  stage: Availability; features: { text: string; status?: Availability }[]
}
export const PRODUCTS: Product[] = [
  {
    id: 'iot', name: 'BeeBak IoT', pillar: 'Kayıplarını azaltır', path: '/cozumler/iot', cta: 'Kovan Takibini İncele', stage: 'PILOT',
    headline: 'Kovanında olanı, yanında olmadan bil.',
    value: 'Kovanlarındaki değişimleri erken fark et, kolonilerini koru.',
    features: [
      { text: 'Kovan içi sıcaklık takibi' }, { text: 'Nem takibi' }, { text: 'Kovan ağırlığı ölçümü' }, { text: 'Arı sesi analizi' },
      { text: 'Anormal aktivite tespiti' }, { text: 'Pil ve bağlantı durumu' }, { text: 'Kritik durum bildirimleri' }, { text: 'Uzaktan arılık takibi' },
      { text: 'Hırsızlık ve izinsiz taşıma uyarısı', status: 'SOON' }, { text: 'Devrilme ve darbe uyarısı', status: 'SOON' },
    ],
  },
  {
    id: 'ai', name: 'BeeBak AI', pillar: 'Üretimini artırır', path: '/cozumler/ai', cta: 'Yapay Zekâyı Keşfet', stage: 'PILOT',
    headline: 'Her arıcının yanında bir yapay zekâ asistanı.',
    value: 'BeeBak verileri senin için yorumlar, hangi adımı ne zaman atabileceğini söyler.',
    features: [
      { text: 'Koloni sağlığı risk analizi' }, { text: 'Oğul riski erken uyarıları' }, { text: 'Besleme zamanı önerileri' },
      { text: 'Bal akışı takibi' }, { text: 'Hasat zamanı önerileri' }, { text: 'Kovan performans karşılaştırması' },
      { text: 'Bölgesel üretim tahminleri', status: 'SOON' }, { text: 'Türkçe sesli yapay zekâ asistanı', status: 'SOON' },
      { text: 'Günlük ve haftalık arılık özeti' },
    ],
  },
  {
    id: 'market', name: 'BeeBak Market', pillar: 'Balını değerinde satmana yardım eder', path: '/cozumler/market', cta: "BeeBak Market'i İncele", stage: 'SOON',
    headline: 'Ürettiğin balı hak ettiği değerde sat.',
    value: 'Kaliteli üretimini müşterilerine göster, yeni alıcılara ulaş ve kazancını artır.',
    features: [
      { text: 'Üreticiye özel dijital mağaza', status: 'SOON' }, { text: 'QR kodlu bal pasaportu', status: 'SOON' },
      { text: 'Üretim ve hasat kayıtları', status: 'PILOT' }, { text: 'Bölgesel bal hikâyesi', status: 'SOON' },
      { text: 'Kurumsal alıcılarla buluşma', status: 'SOON' }, { text: 'Restoran ve otel satış kanalları', status: 'SOON' },
      { text: 'Doğrudan tüketiciye satış', status: 'SOON' }, { text: 'Hasat öncesi sipariş', status: 'SOON' },
      { text: 'Bal aboneliği', status: 'SOON' }, { text: 'Laboratuvar analiz raporlarının paylaşılması', status: 'SOON' },
    ],
  },
]
export const productById = (id: ProductId) => PRODUCTS.find((p) => p.id === id)!

// ------------------------------------------------------------------ Hesaplayıcı varsayımları
export type ScenarioId = 'CAUTIOUS' | 'EXPECTED' | 'HIGH'
export interface Assumptions {
  /** Bal verimi artışı, mevcut üretimin yüzdesi */
  yieldIncreasePct: number
  /** Ek balın satış fiyatından elde kalan pay (hasat, ambalaj vb. ek masraflar düşüldükten sonra), yüzde */
  marginSharePct: number
  /** Kaybedilen kolonilerin BeeBak ile önlenebilecek kısmı, yüzde */
  preventableLossPct: number
  /** Bir koloniyi yerine koymanın maliyeti, USD */
  replacementCost: number
  /** Kovan başına yıllık yem tasarrufu, USD */
  feedSavingPerHive: number
  /** Kovan başına yılda kazanılan çalışma saati */
  laborHoursPerHive: number
  /** Bir çalışma saatinin değeri, USD */
  laborHourValue: number
  /** Mevcut üretimin daha iyi fiyatla satılabilecek kısmı, yüzde */
  premiumSharePct: number
  /** Kilogram başına ilave net satış marjı, USD */
  premiumMarginPerKg: number
}
export const SCENARIOS: Record<ScenarioId, { label: string; hint: string; a: Assumptions }> = {
  CAUTIOUS: {
    label: 'Temkinli', hint: 'Zor bir sezon ve sınırlı satış kanalı',
    a: { yieldIncreasePct: 4, marginSharePct: 84, preventableLossPct: 10, replacementCost: 111.75, feedSavingPerHive: 0.25, laborHoursPerHive: 0.15, laborHourValue: 4.4667, premiumSharePct: 25, premiumMarginPerKg: 0.75 },
  },
  EXPECTED: {
    label: 'Beklenen', hint: 'Sitedeki örnek senaryo',
    a: { yieldIncreasePct: 7.9, marginSharePct: 84, preventableLossPct: 20, replacementCost: 111.75, feedSavingPerHive: 0.445, laborHoursPerHive: 0.3, laborHourValue: 4.4667, premiumSharePct: 50, premiumMarginPerKg: 1.25 },
  },
  HIGH: {
    label: 'Yüksek potansiyel', hint: 'İyi bir sezon ve güçlü satış kanalı',
    a: { yieldIncreasePct: 12, marginSharePct: 84, preventableLossPct: 30, replacementCost: 111.75, feedSavingPerHive: 0.6, laborHoursPerHive: 0.45, laborHourValue: 4.4667, premiumSharePct: 70, premiumMarginPerKg: 1.75 },
  },
}
/** Hesaplayıcının açılış değerleri: 200 kovanlı örnek işletme */
export const CALC_DEFAULTS = { hives: 200, yieldPerHive: 15, pricePerKg: 4, lossPct: 10, packageId: 'PRO' as PackageId, includeMarket: false }

/** Ana sayfadaki sabit örnek tablo (200 kovan, 1 yıl, BeeBak Pro). calc.test.ts bu değerleri hesap motoruyla doğrular. */
export const EXAMPLE = {
  hives: 200, packageId: 'PRO' as PackageId,
  extraHoney: 796, preventedLoss: 447, feed: 89, labor: 268, premium: 1875,
  total: 3475, fee: 799, netEconomic: 2676, roiEconomic: 3.35, netCash: 2408, roiCash: 3.01,
  /** Market satış katkısı hariç tutulduğunda */
  withoutMarket: { total: 1600, netEconomic: 801, roiEconomic: 1.0, netCash: 533, roiCash: 0.67 },
  premiumKg: 1500, premiumMarginPerKg: 1.25, extraHoneyKg: 237, savedColonies: 4, laborHours: 60,
}

// ------------------------------------------------------------------ BeeBak Rota (temsili veriler)
export interface Region {
  id: string; name: string; lon: number; lat: number; flow: 'Düşük' | 'Orta' | 'Yüksek'; bloom: string; weather: string
  weightChange: string; nectar: 'Düşük' | 'Orta' | 'Yüksek'; opportunity: string; insight: string
}
export const REGIONS: Region[] = [
  { id: 'mugla', name: 'Muğla', lon: 28.36, lat: 37.21, flow: 'Orta', bloom: 'Çam balı salgısı başlangıç döneminde', weather: 'Sıcak, az rüzgârlı', weightChange: 'Haftada +0,8 kg', nectar: 'Orta', opportunity: 'Önümüzdeki haftalarda artış bekleniyor', insight: 'Örnek senaryoda Muğla bölgesinde çam balı salgısı güçleniyor. Sonbahar dönemi için bölgeyi değerlendir.' },
  { id: 'aydin', name: 'Aydın', lon: 27.84, lat: 37.85, flow: 'Düşük', bloom: 'Yaz çiçeklenmesi sona eriyor', weather: 'Çok sıcak, kuru', weightChange: 'Haftada −0,3 kg', nectar: 'Düşük', opportunity: 'Kovanların yem durumunu izle', insight: 'Örnek senaryoda Aydın bölgesinde bal akışı zayıflıyor. Yem stoklarını kontrol etmek ve yeni bölge planlamak yerinde olabilir.' },
  { id: 'karabuk', name: 'Karabük', lon: 32.62, lat: 41.2, flow: 'Yüksek', bloom: 'Kestane çiçeklenmesi yaklaşıyor', weather: 'Ilık, yer yer yağışlı', weightChange: 'Haftada +1,6 kg', nectar: 'Yüksek', opportunity: 'Önümüzdeki dönem için güçlü aday', insight: 'Örnek senaryoda Karabük bölgesinde kestane çiçeklenmesi yaklaşıyor. Önümüzdeki dönemde bal akışı açısından bölgeyi değerlendir.' },
  { id: 'ordu', name: 'Ordu', lon: 37.88, lat: 40.98, flow: 'Yüksek', bloom: 'Kestane ve ıhlamur çiçekte', weather: 'Ilık, nemli', weightChange: 'Haftada +1,9 kg', nectar: 'Yüksek', opportunity: 'Bal akışı sürüyor', insight: 'Örnek senaryoda Ordu bölgesinde kestane ve ıhlamur akışı devam ediyor. İzlenen kovanlarda ağırlık artışı yüksek.' },
  { id: 'erzurum', name: 'Erzurum', lon: 41.27, lat: 39.9, flow: 'Orta', bloom: 'Yayla çiçekleri açıyor', weather: 'Serin, açık', weightChange: 'Haftada +1,1 kg', nectar: 'Orta', opportunity: 'Yayla dönemi başlıyor', insight: 'Örnek senaryoda Erzurum yaylalarında çiçeklenme başlıyor. Gece sıcaklıkları düşük; taşıma zamanını hava durumuna göre planla.' },
  { id: 'artvin', name: 'Artvin', lon: 41.82, lat: 41.18, flow: 'Orta', bloom: 'Orman gülü ve yayla çiçekleri', weather: 'Serin, yağışlı', weightChange: 'Haftada +0,9 kg', nectar: 'Orta', opportunity: 'Yağış azalınca akış artabilir', insight: 'Örnek senaryoda Artvin bölgesinde yağışlar bal akışını yavaşlatıyor. Hava açtığında artış beklenebilir.' },
  { id: 'antalya', name: 'Antalya', lon: 30.7, lat: 36.9, flow: 'Düşük', bloom: 'Narenciye dönemi bitti', weather: 'Çok sıcak', weightChange: 'Haftada −0,2 kg', nectar: 'Düşük', opportunity: 'Yüksek kesimlere çıkmayı değerlendir', insight: 'Örnek senaryoda Antalya kıyı kesiminde narenciye dönemi sona erdi. Yayla bölgeleri daha uygun görünüyor.' },
  { id: 'adana', name: 'Adana', lon: 35.32, lat: 37.0, flow: 'Orta', bloom: 'Pamuk ve ayçiçeği dönemi', weather: 'Sıcak', weightChange: 'Haftada +0,6 kg', nectar: 'Orta', opportunity: 'Tarla ilaçlamalarını takip et', insight: 'Örnek senaryoda Adana bölgesinde ayçiçeği akışı var. Çevredeki ilaçlama zamanlarını öğrenmeden kovan taşımamaya dikkat et.' },
]

// ------------------------------------------------------------------ Sıkça sorulan sorular
export const FAQ: { q: string; a: string }[] = [
  { q: 'BeeBak nedir?', a: 'BeeBak; kovanlarını uzaktan takip eden sensörlerden, verileri yorumlayan yapay zekâdan ve balını daha iyi fiyata satmana yardımcı olmayı hedefleyen Market’ten oluşan bir arıcılık platformudur.' },
  { q: 'Kovanlarıma nasıl kurulur?', a: 'Küçük sensör, kovan kapağının altına yerleştirilir. Tartı kovanın altına konur. Arılığa bir merkezi bağlantı cihazı kurulur. Kurulumu ekibimizle birlikte planlıyoruz.' },
  { q: 'Her kovana sensör takmak gerekiyor mu?', a: 'Hayır. Arılığını temsil eden örnek kovanlara sensör takılır. Örneğin 200 kovanlı bir arılıkta 10 kovana sensör, bunların üçüne tartı kurulabilir. Tek tek uyarılar yalnızca sensörlü kovanlar için gelir; diğer kovanlar için arılık geneline dair eğilimleri görürsün.' },
  { q: 'İnternet olmayan arılıklarda çalışır mı?', a: 'Arılıkta Wi‑Fi gerekmez. Merkezi bağlantı cihazı kendi SIM kartıyla çalışır. Bunun için bölgede mobil şebeke kapsaması olması gerekir. Kapsama olmayan yerlerde veri iletilemez.' },
  { q: 'Elektrik olmayan bölgelerde kullanabilir miyim?', a: 'Evet. Sensörler pille, merkezi bağlantı cihazı güneş paneli ve bataryayla çalışacak şekilde tasarlanıyor.' },
  { q: 'Gezgin arıcılık yapıyorum, kullanabilir miyim?', a: 'Evet. Sensörler kovanla birlikte taşınır. Merkezi bağlantı cihazını yeni arılığa kurman yeterlidir. Gittiğin bölgede mobil şebeke kapsaması olmalıdır.' },
  { q: 'Sensörler arıları rahatsız eder mi?', a: 'Sensör küçüktür ve kapağın altında, arıların çalışma alanının dışında durur. Arılar üzerindeki etkisini pilot çalışmalarda gözlemliyoruz.' },
  { q: 'Hırsızlığa ve ayı saldırısına karşı uyarı verir mi?', a: 'BeeBak Güvenlik hazırlık aşamasındadır. Hedefimiz; kovan yerinden oynatıldığında, devrildiğinde veya sert bir darbe aldığında telefonuna hemen uyarı göndermektir. Uyarı bir önlem değildir; hırsızlığı veya saldırıyı engellemez, erken haber vermeyi amaçlar.' },
  { q: 'Telefonumdan takip edebilir miyim?', a: 'Evet. BeeBak mobil uygulaması Türkçedir; uyarıları, günlük özeti ve önerileri telefonundan görürsün.' },
  { q: 'Yapay zekâ bana nasıl yardımcı olur?', a: 'Her sensörlü kovanı kendi geçmişiyle karşılaştırır. Olağan dışı bir değişim gördüğünde hangi kovana önce bakman gerektiğini söyler; besleme ve hasat zamanı için öneride bulunur.' },
  { q: 'Kovanımın hastalığını kesin olarak tespit eder mi?', a: 'Hayır. BeeBak kesin teşhis koymaz. Riskli görünen değişimleri haber verir ve kontrol etmeni önerir. Hastalık şüphesinde veteriner hekime ve laboratuvara başvurmalısın.' },
  { q: 'BeeBak Market üzerinden nasıl bal satabilirim?', a: 'BeeBak Market henüz hazırlık aşamasındadır. Hedefimiz, üretim kayıtlarını alıcılara gösterebileceğin dijital bir mağaza ve QR kodlu bal pasaportu sunmaktır. Hazır olduğunda pilot kullanıcılarımıza haber vereceğiz.' },
  { q: 'Balımın satılması garanti ediliyor mu?', a: 'Hayır. BeeBak balını satın almaz ve satış garantisi vermez. Market, seni alıcılarla buluşturmayı ve balının değerini göstermeyi amaçlar.' },
  { q: 'Ödediğimin üç katını kazanmam garanti mi?', a: 'Hayır, garanti değildir. Üç kat, örnek bir üretim ve satış senaryosuna dayanan bir hedeftir ve Market üzerinden daha iyi fiyatla satış varsayımını içerir. Market katkısı olmadan aynı örnekte net kazanç abonelik bedeline yakındır. Kendi rakamlarınla hesaplayıcıyı kullanabilirsin.' },
  { q: 'Cihaz bozulursa ne olur?', a: 'Cihazlar kiralama modeliyle verilir. Normal kullanımdan doğan arızalarda değişim ve servis kapsamı sözleşmede belirlenir.' },
  { q: 'Verilerimi başka kişiler görebilir mi?', a: 'Hayır. Arılığının verileri sana aittir ve konumun paylaşılmaz. Bölgesel özetlerde yalnızca izin veren arıcıların verileri, kimliği belli olmayacak şekilde toplu olarak kullanılır.' },
  { q: 'Sözleşme süresi nedir?', a: 'En az 3 yıldır ve ödeme yıllık yapılır. Sayfadaki aylık tutarlar yalnızca karşılaştırma içindir; aylık iptal edilebilir bir abonelik değildir.' },
  { q: 'Paketimi değiştirebilir miyim?', a: 'Kovan sayın arttığında daha büyük bir pakete geçişi birlikte değerlendiririz. Koşullar sözleşmede belirlenir.' },
  { q: 'Erken erişim programı nedir?', a: 'BeeBak’ı ilk kullanmak isteyen arıcıların sıraya girdiği ücretsiz başvuru listesidir. Başvuru satın alma taahhüdü değildir ve bir teslim tarihi sözü içermez. Cihazlar hazır oldukça listedeki arıcılarla sırayla iletişime geçeriz.' },
  { q: 'Nasıl pilot kullanıcı olabilirim?', a: 'İletişim formunu doldurman yeterli. Kovan sayını ve üretim şeklini öğrendikten sonra pilot programa uygunluğunu birlikte değerlendiririz.' },
]

// ------------------------------------------------------------------ Kurucular
export const FOUNDERS = [
  { initials: 'BY', photo: 'kurucu-birol-yilmazer', name: 'Birol Yılmazer', linkedin: 'https://www.linkedin.com/in/birolyilmazer', role: 'Kurucu Ortak | İş Zekâsı ve Yapay Zekâ Lideri', bio: 'Kurumsal teknoloji danışmanlığında 16 yıllık deneyime sahip. BeeBak’ın sensör, veri ve yapay zekâ teknolojilerinin geliştirilmesine liderlik ediyor.' },
  { initials: 'CS', photo: 'kurucu-cihan-saymaz', name: 'Cihan Saymaz', linkedin: 'https://www.linkedin.com/in/cihansaymaz/', role: 'Kurucu Ortak | İş Geliştirme Direktörü', bio: 'Veri ve yapay zekâ alanında 15 yıllık deneyime sahip. Tarımsal üretim deneyimiyle teknolojiyi üreticinin ekonomik ihtiyaçlarıyla buluşturuyor.' },
]

// ------------------------------------------------------------------ Gezinme ve sayfa başlıkları
// Masaüstü üst menü ve mobil menü bu tek listeden üretilir; ikisi her zaman aynı kalır.
export const NAV = [
  { to: '/', label: 'Ana Sayfa' },
  { to: '/nasil-calisir', label: 'Nasıl Çalışır?' },
  { label: 'Çözümlerimiz', children: PRODUCTS.map((p) => ({ to: p.path, label: p.name })) },
  { to: '/kazanc-hesapla', label: 'Kazancını Hesapla' },
  { to: '/paketler', label: 'Paketler' },
  { to: '/sss', label: 'Sıkça Sorulan Sorular' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/iletisim', label: 'İletişim' },
  { to: '/bayilik', label: 'Bayilik' },
] as const

export interface Seo { title: string; description: string }
export const SEO: Record<string, Seo> = {
  '/': { title: 'BeeBak | Yapay Zekâ Destekli Akıllı Kovan Takip Sistemi', description: 'BeeBak ile kovanlarını uzaktan takip et, koloni kayıplarını azaltmaya çalış, bal üretimini ve satış kazancını artırma fırsatlarını keşfet.' },
  '/nasil-calisir': { title: 'Nasıl Çalışır? | BeeBak Akıllı Kovan Takip Sistemi', description: 'BeeBak dört adımda kurulur: arılığını tanırız, örnek kovanlara sensör yerleştiririz, veriler toplanır, yapay zekâ telefonundan sana yol gösterir.' },
  '/cozumler/iot': { title: 'BeeBak IoT | Arı Kovanı Takip Cihazı ve Kovan Tartısı', description: 'Kovan sıcaklık ve nem takibi, kovan tartısı ve arı sesi analiziyle kovanındaki değişimi uzaktan, erken fark et.' },
  '/cozumler/ai': { title: 'BeeBak AI | Yapay Zekâ Destekli Arıcılık Asistanı', description: 'BeeBak AI kovan verilerini yorumlar; oğul riski, besleme ve hasat zamanı için Türkçe öneriler sunar.' },
  '/cozumler/market': { title: 'BeeBak Market | Balını Değerinde Sat', description: 'QR kodlu bal pasaportu ve üreticiye özel dijital mağaza ile üretimini alıcılara göster. BeeBak Market hazırlık aşamasındadır.' },
  '/kazanc-hesapla': { title: 'Kazancını Hesapla | BeeBak Arıcılık Kazanç Hesaplayıcı', description: 'Kovan sayını, bal verimini ve satış fiyatını gir; BeeBak ile yıllık tahmini kazancını ve yatırım getirisini kendi rakamlarınla hesapla.' },
  '/paketler': { title: 'Paketler ve Fiyatlar | BeeBak', description: 'BeeBak Start, Pro ve Elite paketleri. Donanımı satın almadan, yıllık kiralama modeliyle akıllı arıcılık teknolojilerini kullan.' },
  '/sss': { title: 'Sıkça Sorulan Sorular | BeeBak', description: 'BeeBak kurulumu, gezgin arıcılık, internet ve elektrik ihtiyacı, sözleşme süresi ve veri gizliliği hakkında merak edilenler.' },
  '/hakkimizda': { title: 'Hakkımızda | BeeBak', description: 'BeeBak, üreticiyi anlayan bir ekip tarafından Türkiye’de geliştirilen yapay zekâ destekli arıcılık platformudur.' },
  '/iletisim': { title: 'Erken Erişim Programı ve İletişim | BeeBak', description: 'BeeBak erken erişim programına katıl. Kovan sayını paylaş, sana uygun paketi ve kazanç potansiyelini konuşalım.' },
  '/bayilik': { title: 'Bayilik Başvurusu | BeeBak', description: 'Bölgendeki arıcılara BeeBak’ı tanıt. BeeBak satış ortağı olmak için başvur.' },
  '/kvkk': { title: 'KVKK ve Gizlilik | BeeBak', description: 'BeeBak kişisel verilerin korunması ve gizlilik bilgilendirmesi.' },
}
export const PRERENDER_PATHS = Object.keys(SEO)
