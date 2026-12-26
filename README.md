# beebak-web

BeeBak'ın web sitesi (**beebak.com**) ve yönetici / bayi paneli.

- **Site** – arıcıya dönük, mobil öncelikli tanıtım sitesi: Ana Sayfa, Nasıl Çalışır?, Çözümlerimiz (IoT / AI / Market), Kazancını Hesapla, Paketler, SSS, Hakkımızda, İletişim, Bayilik, KVKK.
- **Panel** (`/panel`) – Özet, Müşteriler (kayıt ekranı, barkod, abonelik, ödeme geçmişi, cihazlar, mobil hesap), Ödemeler, Kampanyalar, Cihazlar, Bayiler, Kullanıcılar ve yetkiler, Gelen mesajlar, İşlem kaydı, Bayilik ekranım.

Teknoloji: Vite + React + TypeScript, statik çıktı (GitHub Pages). Site sayfaları derlemede önceden HTML olarak üretilir (prerender); panel ayrı bir paket olarak yalnızca `/panel` altında yüklenir.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tip denetimi
npm run lint       # ESLint
npm test           # hesaplayıcı ve fiyat testleri (vitest)
npm run build      # dist/ klasörüne üretir (tip denetimi + derleme + ön oluşturma + sitemap)
npm run preview    # derlenmiş siteyi yerelde açar
```

## Site ayarları: tek merkez

Fiyatlar, paket içerikleri, ürün özellikleri, "Pilot aşamasında / Yakında" etiketleri, hesaplayıcı varsayımları, örnek kazanç tablosu, harita bölgeleri, SSS, kurucular, menü ve sayfa başlıkları **yalnızca** `src/site/data/config.ts` dosyasından değişir.

- Bir özelliğin durumunu değiştirmek için ilgili satırdaki `status` / `stage` değerini (`'PILOT'`, `'SOON'`) değiştirin veya kaldırın.
- Örnek tablo (`EXAMPLE`) ile hesap motoru (`src/site/lib/calc.ts`) testlerle birbirine bağlıdır; biri değişirse `npm test` uyarır.

### Ortam değişkenleri (hepsi isteğe bağlı)

Yerelde `.env.local`, yayında GitHub **Settings → Secrets and variables → Actions → Variables**. Örnek: `.env.example`.
Bu değerler tarayıcıya giden pakete gömülür; **gizli anahtar koymayın**.

| Değişken | Ne yapar | Boşsa |
|---|---|---|
| `VITE_API_URL` | Backend adresi (ör. `https://api.beebak.com/api/v1`) | Formlar ziyaretçinin e‑posta uygulamasını açar ve "gönderildi" demez; panel demo modunda çalışır |
| `VITE_FORM_ENDPOINT`, `VITE_FORM_ACCESS_KEY` | Backend yokken formları doğrudan e‑posta kutusuna ileten servis adresi ve herkese açık form anahtarı (ör. Web3Forms) | Formlar ziyaretçinin e‑posta uygulamasını açar |
| `VITE_WHATSAPP_NUMBER` | WhatsApp numarası, yalnız rakam (ör. `905xxxxxxxxx`) | WhatsApp düğmeleri hiç gösterilmez |
| `VITE_USD_TRY`, `VITE_USD_TRY_DATE` | Hesaplayıcının varsayılan dolar kuru ve tarihi | Kullanıcı kuru kendi girer; girene kadar sonuç dolar kalır |
| `VITE_GA_ID` | Google Analytics 4 ölçüm kimliği | Hiçbir istatistik toplanmaz, izin çubuğu çıkmaz |

İstatistik yalnızca ziyaretçi izin verirse yüklenir. Olaylar (`hero_calculator_click`, `calculator_started`, `demo_requested` …) `src/site/lib/analytics.ts` içindedir; kişisel bilgi ve hesap tutarları gönderilmez.

### Talep formu

`/iletisim` formu `POST {VITE_API_URL}/public/demo-request` adresine gönderir (bkz. `beebak-be`). Sunucu kaydı onaylamadan başarı mesajı gösterilmez.

## Demo modu ve backend bağlantısı

`VITE_API_URL` tanımlı değilse panel **demo modunda** çalışır: örnek veriler tarayıcıda (localStorage) tutulur, gerçek kayıt yapılmaz.

| Rol | E‑posta | Şifre |
|---|---|---|
| Sistem yöneticisi | `admin@beebak.com` | `BeeBak!2027` |
| Bayi / satış temsilcisi | `bayi@beebak.com` | `BeeBak!2027` |

Backend (`beebak-be`) yayına alındığında GitHub'da **Settings → Secrets and variables → Actions → Variables** altına
`VITE_API_URL = https://api.beebak.com/api/v1` ekleyin; sonraki yayında panel gerçek API'ye bağlanır, demo hesapları devre dışı kalır.

> Bu depo herkese açıktır. Buraya hiçbir şifre, API anahtarı veya gerçek müşteri verisi konmamalıdır.
> Yetki kontrolleri arayüzde yalnızca görünümü düzenler; asıl güvenlik backend'de uygulanır.

## Yetki modeli

| | Sistem yöneticisi | Bayi / satış temsilcisi |
|---|---|---|
| Müşteri görme | Tümü | Yalnızca kendi müşterileri |
| Müşteri ekleme / düzenleme | ✔ | ✔ (aday / deneme olarak) |
| Abonelik ücreti, hesap statüsü, bayi ataması | ✔ | ✖ (yalnız Aday → Deneme) |
| Ödeme kaydı ekleme / değiştirme | ✔ | ✖ (yalnız görüntüleme) |
| Müşteri silme | ✔ | ✖ |
| Kampanya, cihaz, bayi, kullanıcı yönetimi | ✔ | ✖ (kampanya ve kendi cihazlarını görür) |

## Yayın: GitHub Pages + beebak.com (GoDaddy)

`main` dalına her push'ta `.github/workflows/deploy.yml` siteyi derleyip GitHub Pages'e yayınlar. Bir kereye mahsus ayarlar:

### 1) GitHub tarafı

1. Depo → **Settings → Pages → Build and deployment → Source: “GitHub Actions”** seçin.
2. **Actions** sekmesinde “GitHub Pages yayını” iş akışının yeşil bittiğini doğrulayın.
3. **Settings → Pages → Custom domain** alanına `beebak.com` yazıp **Save** deyin (depoda `public/CNAME` zaten var).
4. Alan adını başkasının kullanmasını önlemek için: hesap/organizasyon **Settings → Pages → Add a domain** ile `beebak.com`'u doğrulayın (GitHub size bir TXT kaydı verir, onu GoDaddy'ye ekleyin).
5. DNS yayıldıktan sonra **Enforce HTTPS** kutusunu işaretleyin (sertifika birkaç dakika–24 saat içinde hazır olur).

### 2) GoDaddy DNS kayıtları

GoDaddy → **My Products → beebak.com → DNS → Manage DNS**. Varsa “Parked” / yönlendirme A kaydını ve `www` için mevcut CNAME'i silin, sonra ekleyin:

| Tür | Ad (Name) | Değer (Value) | TTL |
|---|---|---|---|
| A | `@` | `185.199.108.153` | 1 saat |
| A | `@` | `185.199.109.153` | 1 saat |
| A | `@` | `185.199.110.153` | 1 saat |
| A | `@` | `185.199.111.153` | 1 saat |
| AAAA (isteğe bağlı) | `@` | `2606:50c0:8000::153` | 1 saat |
| AAAA (isteğe bağlı) | `@` | `2606:50c0:8001::153` | 1 saat |
| AAAA (isteğe bağlı) | `@` | `2606:50c0:8002::153` | 1 saat |
| AAAA (isteğe bağlı) | `@` | `2606:50c0:8003::153` | 1 saat |
| CNAME | `www` | `platformslafiy.github.io` | 1 saat |
| CNAME (ileride) | `api` | backend adresi (AWS) | 1 saat |

**Dikkat – e‑posta:** `info@beebak.com` için GoDaddy'nin eklediği **MX**, **TXT (SPF)** ve `autodiscover` / `email` CNAME kayıtlarına **dokunmayın**; yalnızca yukarıdaki web kayıtlarını değiştirin.

IP adresleri GitHub'ın belgelerindeki güncel değerlerle karşılaştırılmalıdır:
<https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>

### 3) Doğrulama

```bash
nslookup beebak.com          # 185.199.108–111.153 dönmeli
nslookup www.beebak.com      # platformslafiy.github.io dönmeli
```

Not: Site sayfaları `dist/paketler.html` gibi hazır HTML dosyaları olarak üretilir. `/panel` gibi diğer adreslerde GitHub Pages `404.html` kabuğunu sunar ve uygulama tarayıcıda açılır.

## Klasör yapısı

```
public/img/             Görseller (480/720/960 px WebP + JPEG yedeği) ve logo
src/site/data/config.ts Sitenin tek merkezi yapılandırması
src/site/lib/           calc.ts (hesap motoru + testleri), analytics.ts, submit.ts
src/site/components/    Layout, Calculator, AiDemo, RouteMap, PhoneDemo, Pricing, LeadForm, Sections
src/site/pages/         Sayfalar
src/site/site.css       Site stilleri (.site kökü altında)
src/panel/              Panel: api.ts (istemci), mock.ts (demo verisi), ekranlar
src/styles.css          Panel stilleri
scripts/prerender.mjs   Derleme sonrası HTML üretimi, sitemap.xml, 404.html
```

API sözleşmesi: `beebak-be/docs/API.md`.
