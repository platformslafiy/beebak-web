# beebak-web

BeeBak'ın web sitesi (**beebak.com**) ve yönetici / bayi paneli.

- **Pazarlama sitesi** – whitepaper formatında ana sayfa (yatırımcı sunumunun içeriği, görselleri ve renkleri), Teknoloji, Kurucular, Bayilik başvurusu, İletişim, KVKK.
- **Panel** (`/panel`) – Özet, Müşteriler (kayıt ekranı, barkod, abonelik, ödeme geçmişi, cihazlar, mobil hesap), Ödemeler, Kampanyalar, Cihazlar, Bayiler, Kullanıcılar ve yetkiler, Gelen mesajlar, İşlem kaydı, Bayilik ekranım.

Teknoloji: Vite + React + TypeScript, statik çıktı (GitHub Pages).

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ klasörüne üretir
```

## Demo modu ve backend bağlantısı

`VITE_API_URL` tanımlı değilse panel **demo modunda** çalışır: örnek veriler tarayıcıda (localStorage) tutulur, gerçek kayıt yapılmaz.

| Rol | E‑posta | Şifre |
|---|---|---|
| Sistem yöneticisi | `admin@beebak.com` | `BeeBak!2027` |
| Bayi / satış temsilcisi | `bayi@beebak.com` | `BeeBak!2027` |

Backend (`beebak-be`) yayına alındığında GitHub'da **Settings → Secrets and variables → Actions → Variables** altına
`VITE_API_URL = https://api.beebak.com/api/v1` ekleyin; sonraki yayında panel gerçek API'ye bağlanır, demo hesapları devre dışı kalır.
İletişim ve bayilik formları demo modunda ziyaretçinin e‑posta uygulamasını (`info@beebak.com`) açar; backend bağlanınca doğrudan API'ye kaydeder.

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

Not: Site tek sayfa uygulamasıdır; `/kurucular` gibi adreslere doğrudan girişte GitHub Pages `404.html` dosyasını sunar (derleme bunu `index.html` kopyası olarak üretir) ve sayfa normal açılır.

## Klasör yapısı

```
public/img/        Sunumdan alınan görseller ve logo
src/site/          Pazarlama sayfaları (Home = whitepaper)
src/panel/         Panel: api.ts (istemci), mock.ts (demo verisi), ekranlar
src/styles.css     Renkler ve tüm stiller
```

API sözleşmesi: `beebak-be/docs/API.md`.
