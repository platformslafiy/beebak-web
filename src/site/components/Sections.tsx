import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BellRing, Check, HeartHandshake, Info, Languages, Lock, MapPin, Radio, ShieldCheck, Smartphone, Sparkles, Sprout, Store, TrendingUp, Wrench } from 'lucide-react'
import { AVAILABILITY_LABEL, EXAMPLE, FAQ, FOUNDERS, PRODUCTS, PRODUCT_STAGE, Product, productById } from '../data/config'
import { track } from '../lib/analytics'
import { fmtDec, fmtInt, fmtMoney } from '../lib/calc'
import AiDemo from './AiDemo'
import { Photo } from './Layout'
import RouteMap from './RouteMap'

export function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="hero-grid">
          <div className="hero-text">
            <h1 id="hero-h">Sen arına bak, <em>BeeBak kazancına baksın.</em></h1>
            <p className="sub">BeeBak, kovanlarını takip eder, yapay zekâ ile üretimini destekler ve balını daha iyi fiyatla satmana yardımcı olur.</p>
            <div className="hero-money">
              <strong>Ödediğinin 3 katını kazanmayı hedefle.</strong>
              <span>Daha az kayıp, daha yüksek verim ve daha iyi satış fiyatıyla yıllık kazanç potansiyelini keşfet.</span>
            </div>
            <div className="hero-cta">
              <Link to="/kazanc-hesapla" className="sbtn primary" onClick={() => track('hero_calculator_click', { place: 'hero' })}>Kazancımı Hesapla <ArrowRight size={20} aria-hidden /></Link>
              <Link to="/nasil-calisir" className="sbtn line">Nasıl Çalışır?</Link>
            </div>
            <p className="fine" style={{ margin: 0, maxWidth: '56ch' }}>3 kat kazanç hedefi örnek üretim ve satış senaryolarına dayanır. Gerçek sonuçlar arılığa ve sezon koşullarına göre değişebilir.</p>
          </div>
          <div className="hero-media">
            <Photo name="hero-petek" alt="Arılıkta bal dolu peteği inceleyen arıcı" width={1007} height={1080} eager mobileCrop sizes="48vw" />
          </div>
        </div>
      </section>
      <div className="pillars-bar">
        <ul className="wrap" style={{ padding: 0 }} aria-label="BeeBak'ın üç ürünü">
          <li><Radio size={24} aria-hidden /> <span>BeeBak IoT: kayıplarını azaltır</span></li>
          <li><Sparkles size={24} aria-hidden /> <span>BeeBak AI: üretimini artırır</span></li>
          <li><Store size={24} aria-hidden /> <span>BeeBak Market: balını değerinde satmana yardım eder</span></li>
        </ul>
      </div>
    </>
  )
}

export function ValueSection() {
  const e = EXAMPLE
  return (
    <section className="sec" aria-labelledby="val-h">
      <div className="wrap value-grid">
        <div>
          <span className="tag honey">Örnek kazanç senaryosu</span>
          <h2 id="val-h" style={{ marginTop: 16 }}>BeeBak'a ödediğin her 1 dolar, sana ne kadar kazandırabilir?</h2>
          <p className="lead" style={{ marginTop: 18 }}>200 kovanlı örnek işletme · 1 yıllık kullanım · BeeBak Pro paketi</p>
          <div className="focus-num num" aria-label={`Tahmini net ekonomik kazanç ${e.netEconomic} dolar`}>{fmtMoney(e.netEconomic)}</div>
          <p>Tahmini net ekonomik kazanç (yıllık)</p>
          <div className="two-roi">
            <div className="roi-box"><b className="num">{fmtDec(e.roiEconomic, 2)} kat</b><span>Net ekonomik getiri</span></div>
            <div className="roi-box"><b className="num">{fmtDec(e.roiCash, 2)} kat</b><span>Net nakit getirisi ({fmtMoney(e.netCash)})</span></div>
          </div>
          <Link to="/kazanc-hesapla" className="sbtn primary" style={{ marginTop: 24 }} onClick={() => track('hero_calculator_click', { place: 'value' })}>Kendi rakamlarınla hesapla</Link>
        </div>
        <div>
          <table className="ledger">
            <caption className="sr">200 kovanlı örnek işletme için yıllık kazanç dökümü</caption>
            <tbody>
              <tr><td>Ek bal üretimi</td><td>{fmtMoney(e.extraHoney)}</td></tr>
              <tr><td>Önlenen koloni kaybı</td><td>{fmtMoney(e.preventedLoss)}</td></tr>
              <tr><td>Yem tasarrufu</td><td>{fmtMoney(e.feed)}</td></tr>
              <tr><td>İşçilik tasarrufu<small>Kazandığın zamanın ekonomik değeri; cebine giren nakit değildir</small></td><td>{fmtMoney(e.labor)}</td></tr>
              <tr><td>Daha iyi satış fiyatı <span className="tag honey">Market · {AVAILABILITY_LABEL[productById('market').stage]}</span><small>{fmtInt(e.premiumKg)} kg balın kilogramda ${fmtDec(e.premiumMarginPerKg, 2)} ilave net marjla satıldığı varsayımı</small></td><td>{fmtMoney(e.premium)}</td></tr>
              <tr className="sum"><td>Toplam ekonomik fayda</td><td>{fmtMoney(e.total)}</td></tr>
              <tr className="neg"><td>BeeBak Pro yıllık ücreti</td><td>−{fmtMoney(e.fee)}</td></tr>
              <tr className="hl"><td>Tahmini net ekonomik kazanç</td><td>{fmtMoney(e.netEconomic)}</td></tr>
              <tr><td>Net nakit fayda<small>İşçilik tasarrufu hariç</small></td><td>{fmtMoney(e.netCash)}</td></tr>
            </tbody>
          </table>
          <details className="how">
            <summary>Bu hesaplama nasıl yapıldı?</summary>
            <div>
              <ul>
                <li>Kovan başına yılda 15 kg bal ve kilogramı 4 dolar satış fiyatı varsayıldı (yıllık 3.000 kg).</li>
                <li>Ek bal: verimde %7,9 artış ({fmtInt(e.extraHoneyKg)} kg). Hasat ve ambalaj masrafları düşüldükten sonra satış fiyatının %84'ü hesaba katıldı.</li>
                <li>Önlenen kayıp: yılda %10 koloni kaybının (20 koloni) beşte biri, yani {e.savedColonies} koloni kurtarılır; koloni başına yaklaşık 112 dolar yenileme maliyeti. Kurtarılan koloninin balı ayrıca eklenmedi.</li>
                <li>Yem: kovan başına yılda yaklaşık 0,45 dolar tasarruf.</li>
                <li>İşçilik: yılda {e.laborHours} saat daha az kontrol; saat başına yaklaşık 4,5 dolar. Bu nakit değildir, bu yüzden net nakit faydadan düşüldü.</li>
                <li>Daha iyi satış fiyatı: mevcut üretimin yarısı ({fmtInt(e.premiumKg)} kg) BeeBak Market ile kilogramda ${fmtDec(e.premiumMarginPerKg, 2)} daha fazla net marjla satılır. Market henüz hazırlık aşamasındadır.</li>
                <li><b>Market katkısı olmadan</b> aynı örnekte toplam fayda {fmtMoney(e.withoutMarket.total)}, net ekonomik kazanç {fmtMoney(e.withoutMarket.netEconomic)} ({fmtDec(e.withoutMarket.roiEconomic, 2)} kat), net nakit fayda {fmtMoney(e.withoutMarket.netCash)} ({fmtDec(e.withoutMarket.roiCash, 2)} kat) olur.</li>
                <li>Bu rakamlar hedef senaryodur; ölçülmüş sonuç veya garanti değildir. Pilot çalışmalarla doğrulanacaktır.</li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </section>
  )
}

export function FeatureList({ p }: { p: Product }) {
  return (
    <ul className="feat">
      {p.features.map((f) => (
        <li key={f.text}><Check size={18} aria-hidden /><span>{f.text}{f.status && <span className="tag honey">{AVAILABILITY_LABEL[f.status]}</span>}</span></li>
      ))}
    </ul>
  )
}

export function AlertCard() {
  return (
    <div className="alert-card" role="note">
      <BellRing size={22} aria-hidden />
      <div>Kovan 12'de olağan dışı sıcaklık değişimi tespit edildi. Kontrol etmeni öneriyoruz.<small>Örnek bildirim</small></div>
    </div>
  )
}

/** Örnek QR görseli: okutulabilir gerçek bir kod değildir, yalnızca etiket fikrini gösterir. */
function QrArt() {
  const N = 21
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7)
  const finderOn = (x: number, y: number) => { const fx = x >= N - 7 ? x - (N - 7) : x, fy = y >= N - 7 ? y - (N - 7) : y; return fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4) }
  const cells: JSX.Element[] = []
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const on = finder(x, y) ? finderOn(x, y) : (x * 7 + y * 13 + ((x * y) % 5)) % 3 === 0
    if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} />)
  }
  return <svg className="qr" viewBox="-1 -1 23 23" role="img" aria-label="Örnek QR kod görseli" fill="#103c34"><rect x={-1} y={-1} width={23} height={23} fill="#fff" />{cells}</svg>
}

export function MarketVisual() {
  return (
    <div className="market-vis">
      <div className="jar-label">
        <div className="honey-band" />
        <b>Safranbolu Çiçek Balı</b>
        <span>Örnek Arıcılık İşletmesi</span>
        <QrArt />
        <span>Kodu okut, balın hikâyesini gör</span>
        <span className="tag honey" style={{ display: 'inline-block', marginTop: 8 }}>Örnek etiket tasarımı</span>
      </div>
      <div className="passport">
        <h3><ShieldCheck size={18} aria-hidden /> Dijital bal pasaportu</h3>
        <dl>
          <div><dt>Üretici</dt><dd>Örnek Arıcılık İşletmesi</dd></div>
          <div><dt>Bölge</dt><dd>Safranbolu, Karabük</dd></div>
          <div><dt>Bal Türü</dt><dd>Çiçek Balı</dd></div>
          <div><dt>Hasat Dönemi</dt><dd>Ağustos</dd></div>
          <div><dt>Üretim Kaydı</dt><dd>Mevcut</dd></div>
        </dl>
        <p className="fine" style={{ margin: '10px 0 0', fontSize: 13.5 }}>Örnek ekran. Bir sertifika veya laboratuvar onayı değildir.</p>
      </div>
    </div>
  )
}

function PillarBlock({ p, no, flip, media, note, children }: { p: Product; no: string; flip?: boolean; media: ReactNode; note?: ReactNode; children?: ReactNode }) {
  return (
    <article className={'pillar' + (flip ? ' flip' : '')} aria-labelledby={`p-${p.id}`}>
      <div className="pillar-media">{media}</div>
      <div>
        <div className="pillar-no"><span>{no}</span><span>{p.name.toUpperCase()}</span><span className="tag honey">{AVAILABILITY_LABEL[p.stage]}</span></div>
        <h3 id={`p-${p.id}`}>{p.headline}</h3>
        <p className="val">{p.value}</p>
        <FeatureList p={p} />
        {note}
        {children}
        <Link to={p.path} className="sbtn dark" onClick={() => { if (p.id === 'market') track('market_interest', { place: 'home' }) }}>{p.cta} <ArrowRight size={20} aria-hidden /></Link>
      </div>
    </article>
  )
}

export function Pillars() {
  const [iot, ai, market] = PRODUCTS
  return (
    <section className="sec off" aria-labelledby="pil-h">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Üç ürün, tek platform</span>
          <h2 id="pil-h">Arıcılığın her aşamasında yanında.</h2>
          <p>Kovanını koru. Üretimini artır. Balını değerinde sat.</p>
        </div>
        <PillarBlock p={iot} no="01" media={<><Photo name="cihaz-kovan" alt="Kovan kapağının altına yerleştirilmiş küçük BeeBak sensörü (ürün konsepti)" width={826} height={727} /><AlertCard /></>}
          note={<p className="fine">Tek tek uyarılar yalnızca sensör takılı kovanlar için gelir. Diğer kovanların için arılık geneline dair eğilimleri görürsün.</p>} />
        <PillarBlock p={ai} no="02" flip media={<AiDemo />} />
        <PillarBlock p={market} no="03" media={<MarketVisual />}
          note={<p className="fine">BeeBak Market hazırlık aşamasındadır. BeeBak balını satın almaz ve satış garantisi vermez.</p>} />
      </div>
    </section>
  )
}

export function RotaSection() {
  return (
    <section className="sec forest" id="rota" aria-labelledby="rota-h">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">BeeBak Rota · Yakında</span>
          <h2 id="rota-h">Arını nereye götürmen gerektiğini verilerle keşfet.</h2>
          <p>BeeBak ağı büyüdükçe farklı bölgelerdeki bal akışını, hava koşullarını ve çiçeklenme dönemlerini takip etmen kolaylaşır.</p>
        </div>
        <RouteMap />
        <p className="fine" style={{ marginTop: 20, color: '#c9d9d3', maxWidth: '80ch' }}>
          <Lock size={16} aria-hidden style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Haritadaki bilgiler temsili örneklerdir, canlı veri değildir. Rota hazır olduğunda yalnızca izin veren arıcıların verileri, kimliği belli olmayacak şekilde toplu olarak kullanılacak; hiçbir arılığın konumu gösterilmeyecek.
        </p>
      </div>
    </section>
  )
}

export const STEPS = [
  { t: 'Arılığını tanıyoruz.', d: 'Kovan sayını, üretim şeklini ve ihtiyaçlarını birlikte belirliyoruz.' },
  { t: 'Örnek kovanlara sensör yerleştiriyoruz.', d: 'Örneğin 200 kovanlı bir arılıkta 10 örnek kovana sensör, bunların üçüne tartı kurulabilir.' },
  { t: 'BeeBak verileri topluyor.', d: 'Merkezi bağlantı cihazı, uygun mobil şebeke kapsaması bulunan bölgelerde kendi SIM kartıyla ölçümleri sisteme iletiyor.' },
  { t: 'Yapay zekâ sana yol gösteriyor.', d: 'Telefonundan günlük özetleri, uyarıları ve üretim önerilerini takip ediyorsun.' },
]
const PERKS = ['Donanımı satın alma zorunluluğu yok', 'Kiralama modeli', 'Kolay kurulum', 'Türkçe kullanım', 'Teknik destek']

export function HowSection({ full }: { full?: boolean }) {
  return (
    <section className="sec" aria-labelledby="how-h">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Nasıl çalışır?</span>
          <h2 id="how-h">Kurulumu kolay, kullanımı daha kolay.</h2>
        </div>
        <ol className="steps" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {STEPS.map((s, i) => <li className="step" key={s.t}><span className="n">{i + 1}. ADIM</span><h3>{s.t}</h3><p>{s.d}</p></li>)}
        </ol>
        <div className="arch" role="img" aria-label="Sensörlü kovanlar verileri merkezi bağlantı cihazına, cihaz BeeBak AI'a, BeeBak AI da arıcının telefonuna iletir.">
          <div><Radio size={30} aria-hidden />Sensörlü kovanlar<small>Sıcaklık, nem, ağırlık, ses</small></div>
          <div><MapPin size={30} aria-hidden />Merkezi bağlantı cihazı<small>Arılıkta, kendi SIM kartıyla</small></div>
          <div><Sparkles size={30} aria-hidden />BeeBak AI<small>Verileri yorumlar</small></div>
          <div><Smartphone size={30} aria-hidden />Arıcının telefonu<small>Uyarı ve öneriler</small></div>
        </div>
        <ul className="perks">{PERKS.map((p) => <li key={p}><Check size={20} aria-hidden />{p}</li>)}</ul>
        {!full && <Link to="/nasil-calisir" className="slink" style={{ marginTop: 20 }}>Kurulumun ayrıntılarını gör <ArrowRight size={18} aria-hidden /></Link>}
      </div>
    </section>
  )
}

const TRUST = [
  { icon: <Wrench size={28} aria-hidden />, t: "Türkiye'de geliştirilen teknoloji" },
  { icon: <Languages size={28} aria-hidden />, t: 'Türkçe kullanıcı deneyimi' },
  { icon: <Sprout size={28} aria-hidden />, t: 'Üretici odaklı ürün geliştirme' },
  { icon: <Lock size={28} aria-hidden />, t: 'Veri gizliliği' },
  { icon: <HeartHandshake size={28} aria-hidden />, t: 'Yerel teknik destek hedefi' },
]
export function TrustSection({ headingLevel = 'h2' }: { headingLevel?: 'h2' }) {
  const H = headingLevel
  return (
    <section className="sec sage" aria-labelledby="trust-h">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Ekibimiz</span>
          <H id="trust-h">Teknolojinin arkasında üreticiyi anlayan bir ekip var.</H>
        </div>
        <div className="founders">
          {FOUNDERS.map((f) => (
            <article className="founder" key={f.name}>
              <picture><source type="image/webp" srcSet={`/img/${f.photo}.webp`} /><img className="av" src={`/img/${f.photo}.jpg`} alt={`${f.name} portresi`} width={96} height={96} loading="lazy" decoding="async" /></picture>
              <div>
                <div className="founder-top">
                  <div><h3>{f.name}</h3><p className="role">{f.role.split(' | ').map((part, i) => <span key={part}>{i > 0 && <br />}{part}</span>)}</p></div>
                  <a className="icon-btn" href={f.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${f.name} LinkedIn profili (yeni sekmede açılır)`} title="LinkedIn profili">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-1.8 3.62-1.8 3.87 0 4.5 2.4 4.5 5.6V21h-4v-5.2c0-1.3-.03-2.9-1.8-2.9s-2.2 1.4-2.2 2.8V21h-4V9.75Z" /></svg>
                  </a>
                </div>
                <p>{f.bio}</p>
              </div>
            </article>
          ))}
        </div>
        <ul className="trust">{TRUST.map((x) => <li key={x.t}>{x.icon}{x.t}</li>)}</ul>
        <div className="pilot-note"><Info size={22} aria-hidden /><div><b>{PRODUCT_STAGE.label}:</b> {PRODUCT_STAGE.note} Pilot programa katılmak isteyen arıcılarla tek tek görüşüyoruz. <Link to="/iletisim?program=pilot">Pilot programa başvur</Link></div></div>
      </div>
    </section>
  )
}

export function FaqList({ limit }: { limit?: number }) {
  const items = limit ? FAQ.slice(0, limit) : FAQ
  return (
    <div className="faq">
      {items.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
    </div>
  )
}

export function FinalCta() {
  return (
    <section className="final" aria-labelledby="final-h">
      <Photo name="arilik-vadi" alt="" width={832} height={968} className="bg" sizes="100vw" />
      <div className="wrap">
        <h2 id="final-h">Sen üretmeye devam et. BeeBak yanında olsun.</h2>
        <p>Kovanlarını korumak, üretimini artırmak ve emeğinin karşılığını almak için BeeBak'ı keşfet.</p>
        <div className="hero-cta">
          <Link to="/kazanc-hesapla" className="sbtn primary" onClick={() => track('hero_calculator_click', { place: 'final' })}>Kazancımı Hesapla</Link>
          <Link to="/iletisim?program=pilot" className="sbtn light">Pilot Programa Katıl</Link>
        </div>
      </div>
    </section>
  )
}

export function StageNote({ children }: { children: ReactNode }) {
  return <div className="pilot-note" style={{ marginTop: 0 }}><TrendingUp size={22} aria-hidden /><div>{children}</div></div>
}
