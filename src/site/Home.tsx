import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const SECTIONS = [
  ['ozet', 'Özet'],
  ['pazar', 'Pazar'],
  ['nasil', 'Nasıl çalışır'],
  ['kazanc', 'Arıcının kazancı'],
  ['bolge', 'Bölgesel zekâ'],
  ['finans', 'Finansal plan'],
  ['pilot', 'Pilot ve ekip'],
  ['yatirim', 'Yatırım'],
] as const

function useActiveSection() {
  const [active, setActive] = useState<string>('ozet')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    )
    SECTIONS.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return active
}

function Toc({ active }: { active: string }) {
  return (
    <nav className="toc" aria-label="İçindekiler">
      <b>İçindekiler</b>
      {SECTIONS.map(([id, label], i) => (
        <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>
          <span>{String(i + 1).padStart(2, '0')}</span> {label}
        </a>
      ))}
    </nav>
  )
}

export default function Home() {
  const active = useActiveSection()
  return (
    <>
      <header className="cover">
        <div className="cover-text">
          <div className="eyebrow">Whitepaper &nbsp;/&nbsp; Aralık 2026</div>
          <img className="logo-big" src="/img/logo.png" alt="BeeBak" width={740} height={200} />
          <h1>Arıcının yapay zekâ destekli yardımcısı</h1>
          <p className="lead">Kovandaki değişimi erken fark et, emeğini en çok ihtiyaç duyan koloniye ayır.</p>
          <div className="cover-cta">
            <a className="btn" href="#ozet">Whitepaper'ı oku</a>
            <Link className="btn dark" to="/iletisim">Bize ulaşın</Link>
          </div>
        </div>
        <div className="cover-photo" role="img" aria-label="Arıcı, üzeri arılarla kaplı bir petek çerçevesini kovandan çıkarıyor" />
      </header>

      <div className="wrap paper">
        <Toc active={active} />
        <div>
          <section className="sec" id="ozet">
            <span className="sec-no">01 — ÖZET</span>
            <h2>Kovanı açmadan, içeride ne olduğunu bilin</h2>
            <p className="lede">
              BeeBak; kovan kapağının altına yerleşen küçük bir sensör, arılıktaki tek bir merkez cihaz ve
              telefonunuzdaki uygulamadan oluşur. Sıcaklık, nem, ses, hareket ve ağırlık verilerini yapay zekâ ile
              yorumlar; hangi kovana önce bakmanız gerektiğini söyler.
            </p>
            <div className="kpis">
              <div className="kpi"><b className="num">8,8 milyon</b><span>Türkiye'deki kovan</span></div>
              <div className="kpi"><b className="num">96.646</b><span>arıcılık işletmesi</span></div>
              <div className="kpi"><b className="num">7.500</b><span>2031 aktif abone hedefi</span></div>
              <div className="kpi"><b className="num">401 USD</b><span>örnek yıllık net fayda</span></div>
            </div>
            <p>
              Arıcı cihazları satın almaz, en az üç yıllık sözleşmeyle kiralar. Kurulum, bağlantı, bulut ve yapay zekâ
              analizleri tek abonelik içindedir.
            </p>
          </section>

          <section className="sec" id="pazar">
            <span className="sec-no">02 — PAZAR</span>
            <div className="split">
              <div>
                <h2>Türkiye'de 8,8 milyon kovan, 96.646 arıcılık işletmesi var</h2>
                <div className="big">7.500 aktif abone</div>
                <p>
                  2031 hedefimiz, Türkiye'deki arıcılık işletmelerinin 2025 toplamının %7,8'ine denk geliyor. İlk
                  odağımız 51–200 kovanlı üreticiler.
                </p>
                <h3>Satış ortağı başına yılda 25–26 yeni arıcı</h3>
                <p>
                  İlk yıl 3 ortakla 75 abone hedefliyoruz. Beşinci yılda 160 satış ortağının toplam 4.085 yeni arıcı
                  kazanması gerekiyor.
                </p>
              </div>
              <img src="/img/arilik-vadi.jpg" alt="Orman kenarındaki bir vadide sıra sıra dizilmiş renkli kovanlar" loading="lazy" width={832} height={968} />
            </div>
            <p className="note">Kaynak: Tarım ve Orman Bakanlığı, Arıcılık Araştırma Enstitüsü, Türkiye Arıcılık İstatistikleri, 2025.</p>
          </section>

          <section className="sec" id="nasil">
            <span className="sec-no">03 — NASIL ÇALIŞIR</span>
            <h2>Yapay zekâ, kontrol önceliğini belirlemeye yardım eder</h2>
            <div className="split">
              <div>
                <h3>Arıcı örnek kovanları seçer</h3>
                <p>200 kovanlık bir arılıkta ekip 10 kovana sensör takar. Bunların üçüne tartı yerleştirir.</p>
                <h3>Tek cihaz ölçümleri toplar</h3>
                <p>Merkez cihaz sıcaklık, nem ve ağırlık verilerini SIM kart üzerinden BeeBak'a iletir.</p>
                <h3>Arıcı telefondan uyarı alır</h3>
                <p>
                  Yapay zekâ her kovanı kendi geçmişiyle karşılaştırır. Örneğin, “7 numaralı kovanda ağırlık hızla
                  düştü. Yem stoğunu kontrol edin.”
                </p>
                <p><Link to="/teknoloji">Cihaz ve teknik mimari →</Link></p>
              </div>
              <img src="/img/cihaz-kovan.jpg" alt="Kovan çerçevelerinin üzerine yerleştirilmiş koyu yeşil BeeBak sensörü" loading="lazy" width={826} height={727} />
            </div>
            <p className="note">Örnek kurulumda yalnızca sensörlü kovanlar için ayrı uyarı verilir. Pilot çalışmada uyarıların doğruluğunu ölçeceğiz.</p>
          </section>
        </div>
      </div>

      <section className="band full" id="kazanc">
        <div className="wrap split">
          <div>
            <span className="sec-no">04 — ARICININ KAZANCI</span>
            <h2 style={{ fontSize: 'clamp(28px,3.1vw,40px)' }}>Arıcının elinde ne kalır?</h2>
            <div className="big gold" style={{ fontSize: 'clamp(48px,7vw,84px)', fontWeight: 700, margin: '18px 0 10px' }}>401 USD</div>
            <h3 style={{ fontSize: 24, marginBottom: 20 }}>Yıllık kiradan sonra tahmini net fayda</h3>
            <p style={{ fontSize: 20 }}>
              Örnek sezonda ek bal, önlenen koloni kayıpları ve yem tasarrufu 1.332 USD değer yaratır. Arıcı 1.199 USD
              kira ödediğinde 133 USD nakit kazanç sağlar.
            </p>
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 19 }}>Kalan 268 USD, arıcının kazandığı 60 saatin değeridir.</p>
            <p className="note">200 kovanlı Pro müşterisi için örnek hesap. Pilot sonuçlarına göre fayda değişebilir. Uygulama ekranı temsilidir.</p>
          </div>
          <img className="phone" src="/img/uygulama-kazanc.png" alt="BeeBak uygulamasında Kazanç Karnesi ekranı: önlenen kayıp 447, ek bal 796, işçilik 268, yem tasarrufu 89 dolar; toplam fayda 1.600, yıllık abonelik 1.199 dolar" loading="lazy" width={490} height={930} />
        </div>
      </section>

      <div className="wrap paper">
        <div aria-hidden="true" />
        <div>
          <section className="sec" id="bolge">
            <span className="sec-no">05 — BÖLGESEL ZEKÂ</span>
            <h2>Bir arılığın verisi bölgedeki diğer arıcılara da yol gösterebilir</h2>
            <p className="quote">“Kovanları bu hafta taşırsam ek bal geliri taşıma masrafını karşılar mı?”</p>
            <div className="cols-2">
              <div>
                <h3 style={{ color: 'var(--ink)', marginTop: 0 }}>Bölgesel üretim takibi</h3>
                <p>Ağa yeni arılıklar katıldıkça gezgin arıcılar, farklı bölgelerdeki kovanların ağırlık değişimini karşılaştırabilecek.</p>
              </div>
              <div>
                <h3 style={{ color: 'var(--ink)', marginTop: 0 }}>Yapay zekâ ile yer ve zaman seçimi</h3>
                <p>Yapay zekâ hava tahminini, çiçeklenmeyi ve tartı verilerini birlikte değerlendirecek. Arıcıya, taşıma maliyetini karşılayabilecek bölgeleri ve tarihleri önerecek.</p>
              </div>
            </div>
            <p className="note">Planlanan özellik için arıcıların izniyle toplu bölge verileri kullanılacak. Arılıkların kesin konumları gizli kalacak.</p>
          </section>
        </div>
      </div>

      <section className="band full" id="finans">
        <div className="wrap">
          <span className="sec-no">06 — FİNANSAL PLAN</span>
          <h2 style={{ fontSize: 'clamp(28px,3.1vw,40px)', marginBottom: 20 }}>2029'da faaliyet kârına geçmeyi hedefliyoruz</h2>
          <p style={{ fontSize: 20, maxWidth: '70ch' }}>
            Arıcı en az üç yıllık sözleşmeyle cihazları kiralar. Modelimizde ortalama yıllık abonelik bedeli 1.079 USD.
            Her beş arıcıdan dördünün sözleşmesini yenilemesini bekliyoruz.
          </p>
          <div className="table-scroll">
            <table className="fin">
              <thead>
                <tr><th>Yıl</th><th>2027</th><th>2028</th><th>2029</th><th>2030</th><th>2031</th></tr>
              </thead>
              <tbody>
                <tr><td>Yıl sonu aktif arıcı</td><td>75</td><td>500</td><td>1.500</td><td>3.500</td><td>7.500</td></tr>
                <tr><td>Abonelik geliri</td><td>47,2</td><td>348,4</td><td>1.168,9</td><td>2.877,3</td><td>6.294,2</td></tr>
                <tr><td>Faaliyet giderleri</td><td>78,4</td><td>587,8</td><td>1.037,3</td><td>2.146,7</td><td>4.715,0</td></tr>
                <tr className="hl"><td>Faaliyet kârı / zararı</td><td>−31,2</td><td>−239,4</td><td>131,7</td><td>730,7</td><td>1.579,1</td></tr>
              </tbody>
            </table>
          </div>
          <p style={{ color: '#fff', fontWeight: 700, fontSize: 20, maxWidth: '62ch' }}>
            2031'de %25 faaliyet kâr marjı hedefliyoruz. Yıl sonunda 7.500 abonelik, yıllık 8,09 milyon USD abonelik
            gelirine karşılık geliyor.
          </p>
          <p className="note">Finansal tahminler bin USD cinsindendir. 2026 sabit fiyatlarıyla hesapladık. Vergi ve finansman giderleri hariçtir.</p>
        </div>
      </section>

      <section className="full" id="pilot" style={{ borderBottom: '1px solid var(--line)' }}>
        <div className="wrap split">
          <div>
            <span className="sec-no">07 — PİLOT VE EKİP</span>
            <h2 style={{ fontSize: 'clamp(28px,3.1vw,40px)', marginBottom: 20 }}>İlk yıl 75 arıcıyla sahada sonuçları ölçeceğiz</h2>
            <p style={{ fontSize: 19 }}>
              Arıcı birlikleriyle pilot çalışmalarda yapay zekâ uyarılarını sınayacağız. Bal verimini, koloni kaybını ve
              işçilik süresini benzer arılıklarla karşılaştıracağız.
            </p>
            <h3 style={{ color: 'var(--green)', fontSize: 22, marginTop: 28 }}>Birol Yılmazer</h3>
            <p style={{ margin: '4px 0', fontWeight: 700, color: 'var(--ink)' }}>Kurucu Ortak, İş Zekâsı ve Yapay Zekâ Lideri</p>
            <p>Kurumsal teknoloji danışmanlığında 16 yıl deneyim</p>
            <h3 style={{ color: 'var(--green)', fontSize: 22, marginTop: 20 }}>Cihan Saymaz</h3>
            <p style={{ margin: '4px 0', fontWeight: 700, color: 'var(--ink)' }}>Kurucu Ortak, İş Geliştirme Direktörü</p>
            <p>Veri ve yapay zekâ alanında 15 yıl deneyim</p>
            <p><Link to="/kurucular">Kurucular hakkında →</Link></p>
          </div>
          <img src="/img/saha-arici.jpg" alt="Güneş panelli BeeBak merkez cihazının yanında, telefonundan kovan verilerine bakan arıcı" loading="lazy" width={955} height={1080} />
        </div>
      </section>

      <section className="band full" id="yatirim">
        <div className="wrap">
          <span className="sec-no">08 — YATIRIM</span>
          <h2 style={{ fontSize: 'clamp(28px,3.1vw,40px)', marginBottom: 18 }}>İlk turda 200.000 USD yatırım arıyoruz</h2>
          <p style={{ fontSize: 20 }}>İki turda toplam 1 milyon USD ile ürünü sahada test etmeyi ve satış ağını büyütmeyi hedefliyoruz.</p>
          <div className="rounds">
            <div>
              <div className="tag">1. TUR &nbsp;/&nbsp; BUGÜN</div>
              <div className="amt num">200.000 USD</div>
              <strong>%10 hisse için 2 milyon USD</strong>
              <p>yatırım sonrası değerleme</p>
              <p style={{ color: '#fff' }}>İlk cihazları üretecek, yapay zekâ uyarılarını test edecek ve arıcı birlikleriyle saha tanıtımları yapacağız.</p>
            </div>
            <div>
              <div className="tag">2. TUR &nbsp;/&nbsp; 12. AY HEDEFİ</div>
              <div className="amt num">800.000 USD</div>
              <strong>%15 hisse için 5,33 milyon USD</strong>
              <p>yatırım sonrası değerleme</p>
              <p style={{ color: '#fff' }}>İlk satışlar ve pilot sonuçlarıyla ikinci tura çıkacağız. Bütçenin %71'ini satış, tanıtım, stok ve saha hizmetlerine ayıracağız.</p>
            </div>
          </div>
          <p className="note">İki turun ardından kurucuların toplam payı %76,5 olur. Oranlar ve değerlemeler görüşme hedefidir.</p>
          <div className="cover-cta" style={{ marginTop: 28 }}>
            <Link className="btn" to="/iletisim?konu=INVESTOR">Yatırımcı görüşmesi isteyin</Link>
            <a className="btn ghost light" href="mailto:info@beebak.com">info@beebak.com</a>
          </div>
        </div>
      </section>
    </>
  )
}
