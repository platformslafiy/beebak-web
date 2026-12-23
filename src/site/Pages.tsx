import { FormEvent, ReactNode, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { api, DEMO } from '../panel/api'

const MAIL = 'info@beebak.com'

export function SiteLayout() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    setOpen(false)
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <>
      <div className="site-head">
        <div className="wrap">
          <Link to="/" className="logo" aria-label="BeeBak ana sayfa">
            <img src="/img/logo.png" alt="BeeBak" width={141} height={38} />
          </Link>
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open}>Menü</button>
          <nav className={'site-nav' + (open ? ' open' : '')}>
            <NavLink to="/" end>Whitepaper</NavLink>
            <NavLink to="/teknoloji">Teknoloji</NavLink>
            <NavLink to="/kurucular">Kurucular</NavLink>
            <NavLink to="/bayilik">Bayilik</NavLink>
            <NavLink to="/iletisim">İletişim</NavLink>
            <Link to="/panel" className="btn small dark">Panel girişi</Link>
          </nav>
        </div>
      </div>
      <main><Outlet /></main>
      <footer className="site-foot">
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <div className="foot-brand">Bee<span>Bak</span></div>
              <p style={{ marginTop: 10, maxWidth: '34ch' }}>Arıcının yapay zekâ destekli yardımcısı. Kovandaki değişimi erken fark et.</p>
            </div>
            <div>
              <h4>Ürün</h4>
              <Link to="/">Whitepaper</Link>
              <Link to="/teknoloji">Teknoloji</Link>
              <Link to="/bayilik">Bayilik</Link>
            </div>
            <div>
              <h4>Şirket</h4>
              <Link to="/kurucular">Kurucular</Link>
              <Link to="/iletisim">İletişim</Link>
              <Link to="/kvkk">KVKK ve gizlilik</Link>
            </div>
            <div>
              <h4>İletişim</h4>
              <a href={`mailto:${MAIL}`}>{MAIL}</a>
              <a href="https://beebak.com">beebak.com</a>
              <Link to="/panel">Bayi / yönetici girişi</Link>
            </div>
          </div>
          <div className="foot-bottom">
            <span>© {new Date().getFullYear()} BeeBak. Tüm hakları saklıdır.</span>
            <span>Finansal tahminler ve fayda hesapları öngörüdür; pilot sonuçlarına göre değişebilir.</span>
          </div>
        </div>
      </footer>
    </>
  )
}

function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="wrap">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </div>
  )
}

export function Technology() {
  return (
    <>
      <PageHead eyebrow="Teknoloji" title="Kovandan telefona: üç katmanlı mimari">
        Kovan içi sensörler LoRa ile arılıktaki merkez cihaza, merkez cihaz SIM kart ile buluta bağlanır. Arılıkta
        internet veya elektrik gerekmez.
      </PageHead>
      <div className="page-body wrap">
        <div className="flow">
          <div className="card tint">
            <div className="eyebrow">01 Kovanlar</div>
            <h3 style={{ marginTop: 8 }}>Bee Mini ve Bee Pro</h3>
            <p>Mini: sıcaklık, nem, ses ve hareket. Pro: Mini sensörleri ve kovan altı tartı.</p>
          </div>
          <div className="arrow">LoRa</div>
          <div className="card gold">
            <div className="eyebrow">02 Merkez istasyonu</div>
            <h3 style={{ marginTop: 8 }}>Bee Hub</h3>
            <p>Güneş paneli ve batarya, 4G modem, SIM ve GPS, dış sıcaklık ve nem. Kesintide yerel kayıt tutar.</p>
          </div>
          <div className="arrow">4G / SIM</div>
          <div className="card tint">
            <div className="eyebrow">03 Bulut ve uygulama</div>
            <h3 style={{ marginTop: 8 }}>BeeBak Cloud</h3>
            <p>Veri kaydı ve yapay zekâ analizi, olağan dışı değişim takibi. Arıcıya mobil uygulamadan öneri ve uyarı.</p>
          </div>
        </div>

        <div className="split" style={{ marginTop: 48, alignItems: 'start' }}>
          <div>
            <h2 style={{ fontSize: 30, marginBottom: 14 }}>Kovan içi cihaz</h2>
            <p>Kovan kapağının altına yerleştirilen, arıların düzenini bozmayan küçük bir cihaz.</p>
            <ul className="spec">
              <li><span>Sıcaklık ve nem</span><span>Yavru bölgesi iklimi</span></li>
              <li><span>Mikrofon</span><span>Ses frekans analizi</span></li>
              <li><span>Hareket ve titreşim</span><span>Devrilme, darbe, hırsızlık</span></li>
              <li><span>Haberleşme</span><span>LoRa kablosuz</span></li>
              <li><span>Pil ömrü hedefi</span><span>12–24 ay</span></li>
              <li><span>Boyut</span><span>Yaklaşık 8 × 4 × 2 cm</span></li>
              <li><span>Tartı (Pro)</span><span>Kovan altı ağırlık ölçümü</span></li>
            </ul>
          </div>
          <img src="/img/cihaz-kovan.jpg" alt="Kovan çerçevelerinin üzerindeki BeeBak sensörü" style={{ borderRadius: 6 }} loading="lazy" />
        </div>

        <h2 style={{ fontSize: 30, margin: '56px 0 18px' }}>Sensör verisi neyi anlatır?</h2>
        <div className="cards">
          <div className="card"><h3>Sıcaklık ve nem</h3><p>Sağlıklı bir koloni yavru bölgesini 34–35 °C civarında tutar. Düşüş, yavru üretiminin durduğuna veya koloninin zayıfladığına işaret edebilir.</p></div>
          <div className="card"><h3>Ses</h3><p>Koloninin uğultusundaki frekans değişimi, oğul hazırlığı veya ana arı kaybı için erken ipucu verebilir. Cihaz yalnızca ses özetini iletir, kayıt göndermez.</p></div>
          <div className="card"><h3>Ağırlık</h3><p>Günlük ağırlık artışı nektar akımını, hızlı düşüş ise yem ihtiyacını, yağmacılığı veya oğul çıkışını gösterir.</p></div>
          <div className="card"><h3>Hareket</h3><p>Kovanın devrilmesi, taşınması veya sarsılması anında bildirilir.</p></div>
          <div className="card"><h3>Fotoğrafla ön değerlendirme</h3><p>Arıcı, petek veya kovan girişinin fotoğrafını çeker. Yapay zekâ yavru çürüklüğü, kireç hastalığı, varroa ve petek güvesi gibi sorunların görsel belirtilerini arar ve öneri sunar.</p></div>
          <div className="card"><h3>Kesin teşhis değildir</h3><p>Yapay zekâ sonuçları ön değerlendirmedir. Şüpheli durumlarda veteriner hekim ve laboratuvar analizi gerekir.</p></div>
        </div>
        <p className="note">Teknik özellikler geliştirme hedefleridir; pilot çalışmada doğrulanacaktır.</p>
      </div>
    </>
  )
}

export function Founders() {
  return (
    <>
      <PageHead eyebrow="Kurucular" title="Veri ve yapay zekâ deneyimini arılığa taşıyoruz">
        BeeBak, kurumsal teknoloji ve veri projelerinde toplam 30 yılı aşkın deneyimi olan iki kurucu ortak tarafından kuruldu.
      </PageHead>
      <div className="page-body wrap">
        <div className="founders">
          <div className="card founder">
            <div className="avatar" aria-hidden="true">BY</div>
            <div>
              <h3>Birol Yılmazer</h3>
              <p className="role">Kurucu Ortak, İş Zekâsı ve Yapay Zekâ Lideri</p>
              <p>Kurumsal teknoloji danışmanlığında 16 yıl deneyim. BeeBak'ta ürün, veri platformu ve yapay zekâ modellerinden sorumlu.</p>
            </div>
          </div>
          <div className="card founder">
            <div className="avatar" aria-hidden="true">CS</div>
            <div>
              <h3>Cihan Saymaz</h3>
              <p className="role">Kurucu Ortak, İş Geliştirme Direktörü</p>
              <p>Veri ve yapay zekâ alanında 15 yıl deneyim. BeeBak'ta satış ortaklıkları, arıcı birlikleriyle ilişkiler ve saha operasyonundan sorumlu.</p>
            </div>
          </div>
        </div>
        <div className="split" style={{ marginTop: 56 }}>
          <div>
            <h2 style={{ fontSize: 30, marginBottom: 14 }}>İlk yıl 75 arıcıyla sahada sonuçları ölçeceğiz</h2>
            <p>Arıcı birlikleriyle pilot çalışmalarda yapay zekâ uyarılarını sınayacağız. Bal verimini, koloni kaybını ve işçilik süresini benzer arılıklarla karşılaştıracağız.</p>
            <p>Pilot çalışmaya katılmak isteyen arıcı birlikleri ve üreticiler bize yazabilir.</p>
            <Link className="btn" to="/iletisim">Pilot için başvurun</Link>
          </div>
          <img src="/img/saha-arici.jpg" alt="Arılıkta telefonundan kovan verilerine bakan arıcı" loading="lazy" style={{ borderRadius: 6 }} />
        </div>
      </div>
    </>
  )
}

type SendState = { kind: 'idle' | 'sending' | 'ok' | 'mail' | 'err'; text?: string }

/** Backend varsa API'ye gönderir; yoksa kullanıcının e-posta uygulamasını açar. */
async function submitPublic(path: string, payload: Record<string, unknown>, subject: string): Promise<SendState> {
  if (!DEMO) {
    try {
      await api.post(path, payload)
      return { kind: 'ok' }
    } catch (e) {
      return { kind: 'err', text: (e as Error).message }
    }
  }
  const body = Object.entries(payload).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k}: ${v}`).join('\n')
  window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return { kind: 'mail' }
}

function SendResult({ s }: { s: SendState }) {
  if (s.kind === 'ok') return <div className="alert" role="status">Mesajınız bize ulaştı. En kısa sürede dönüş yapacağız.</div>
  if (s.kind === 'mail') return <div className="alert warn" role="status">E-posta uygulamanız açıldı. Mesajı oradan göndermeniz yeterli. Açılmadıysa doğrudan {MAIL} adresine yazabilirsiniz.</div>
  if (s.kind === 'err') return <div className="alert err" role="alert">Gönderilemedi: {s.text}. Lütfen {MAIL} adresine yazın.</div>
  return null
}

const TOPICS = { GENERAL: 'Genel bilgi', SALES: 'Ürün ve fiyat', INVESTOR: 'Yatırımcı görüşmesi', SUPPORT: 'Destek', PRESS: 'Basın' }

export function Contact() {
  const [params] = useSearchParams()
  const [s, setS] = useState<SendState>({ kind: 'idle' })
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setS({ kind: 'sending' })
    setS(await submitPublic('/public/contact', { name: f.name, email: f.email, phone: f.phone, topic: f.topic, message: f.message }, `BeeBak iletişim: ${TOPICS[f.topic as keyof typeof TOPICS]}`))
  }
  return (
    <>
      <PageHead eyebrow="İletişim" title="Bize ulaşın">Ürün, pilot çalışma, bayilik veya yatırım hakkında sorularınızı yanıtlamaktan memnuniyet duyarız.</PageHead>
      <div className="page-body wrap split" style={{ alignItems: 'start' }}>
        <form className="form" onSubmit={onSubmit}>
          <div className="row">
            <div className="field"><label htmlFor="c-name">Ad soyad</label><input id="c-name" name="name" required autoComplete="name" /></div>
            <div className="field"><label htmlFor="c-email">E-posta</label><input id="c-email" name="email" type="email" required autoComplete="email" /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="c-phone">Telefon (isteğe bağlı)</label><input id="c-phone" name="phone" type="tel" autoComplete="tel" /></div>
            <div className="field"><label htmlFor="c-topic">Konu</label>
              <select id="c-topic" name="topic" defaultValue={params.get('konu') ?? 'GENERAL'}>
                {Object.entries(TOPICS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="field"><label htmlFor="c-msg">Mesajınız</label><textarea id="c-msg" name="message" required /></div>
          <label className="check"><input type="checkbox" required /> <span>Bilgilerimin talebimi yanıtlamak amacıyla işlenmesini kabul ediyorum. <Link to="/kvkk">KVKK aydınlatma metni</Link></span></label>
          <div><button className="btn dark" disabled={s.kind === 'sending'}>{s.kind === 'sending' ? 'Gönderiliyor…' : 'Gönder'}</button></div>
          <SendResult s={s} />
        </form>
        <div className="card tint">
          <h3>Doğrudan yazın</h3>
          <p><a href={`mailto:${MAIL}`} style={{ fontSize: 22, fontWeight: 700 }}>{MAIL}</a></p>
          <ul className="spec">
            <li><span>Web</span><span>beebak.com</span></li>
            <li><span>Yatırımcı ilişkileri</span><span>{MAIL}</span></li>
            <li><span>Bayilik</span><span><Link to="/bayilik">Başvuru formu</Link></span></li>
          </ul>
        </div>
      </div>
    </>
  )
}

export function DealerApply() {
  const [s, setS] = useState<SendState>({ kind: 'idle' })
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setS({ kind: 'sending' })
    setS(await submitPublic('/public/dealer-application', { companyName: f.companyName, contactName: f.contactName, email: f.email, phone: f.phone, city: f.city, experience: f.experience, message: f.message }, 'BeeBak bayilik başvurusu'))
  }
  return (
    <>
      <PageHead eyebrow="Bayilik" title="BeeBak satış ortağı olun">
        Bölgenizdeki arıcılara BeeBak'ı tanıtın. Hedefimiz, satış ortağı başına yılda 25–26 yeni arıcı.
      </PageHead>
      <div className="page-body wrap">
        <div className="cards" style={{ marginBottom: 44 }}>
          <div className="card"><h3>Kimler başvurabilir?</h3><p>Arıcılık malzemesi satıcıları, arıcı birlikleri, ziraat danışmanları ve bölgesinde arıcı ağı olan girişimciler.</p></div>
          <div className="card"><h3>Ne sunuyoruz?</h3><p>Abonelik gelirinden komisyon, saha eğitimi, tanıtım malzemesi ve müşterilerinizi takip edeceğiniz bayi paneli.</p></div>
          <div className="card"><h3>Sizden beklentimiz</h3><p>Arıcıyla yüz yüze iletişim, kurulumda yerinde destek ve bölgenizdeki pilot çalışmalara katkı.</p></div>
        </div>
        <div className="split" style={{ alignItems: 'start' }}>
          <form className="form" onSubmit={onSubmit}>
            <h2 style={{ fontSize: 26 }}>Başvuru formu</h2>
            <div className="row">
              <div className="field"><label htmlFor="d-co">Firma / birlik adı</label><input id="d-co" name="companyName" required /></div>
              <div className="field"><label htmlFor="d-name">Yetkili ad soyad</label><input id="d-name" name="contactName" required /></div>
            </div>
            <div className="row3">
              <div className="field"><label htmlFor="d-email">E-posta</label><input id="d-email" name="email" type="email" required /></div>
              <div className="field"><label htmlFor="d-phone">Telefon</label><input id="d-phone" name="phone" type="tel" required /></div>
              <div className="field"><label htmlFor="d-city">İl</label><input id="d-city" name="city" required /></div>
            </div>
            <div className="field"><label htmlFor="d-exp">Arıcılık sektöründeki deneyiminiz</label><input id="d-exp" name="experience" placeholder="Örneğin: 8 yıldır arıcılık malzemesi satıyorum" /></div>
            <div className="field"><label htmlFor="d-msg">Eklemek istedikleriniz</label><textarea id="d-msg" name="message" /></div>
            <label className="check"><input type="checkbox" required /> <span>Bilgilerimin başvurumun değerlendirilmesi amacıyla işlenmesini kabul ediyorum. <Link to="/kvkk">KVKK aydınlatma metni</Link></span></label>
            <div><button className="btn dark" disabled={s.kind === 'sending'}>Başvuruyu gönder</button></div>
            <SendResult s={s} />
          </form>
          <div className="card tint">
            <h3>Mevcut bayimiz misiniz?</h3>
            <p>Müşterilerinizi, sözleşme durumlarını ve performansınızı bayi panelinden takip edin.</p>
            <Link className="btn" to="/panel">Bayi paneline giriş</Link>
          </div>
        </div>
      </div>
    </>
  )
}

export function Legal() {
  return (
    <>
      <PageHead eyebrow="KVKK ve gizlilik" title="Kişisel verilerin korunması">Bu metin taslaktır; yayın öncesinde hukuk danışmanı tarafından gözden geçirilmelidir.</PageHead>
      <div className="page-body wrap" style={{ maxWidth: 820 }}>
        <h2 style={{ fontSize: 22, margin: '0 0 10px' }}>Hangi verileri işliyoruz?</h2>
        <p>İletişim ve başvuru formlarında paylaştığınız ad, e-posta, telefon ve mesaj içeriği; müşterilerimiz için sözleşme, fatura ve ödeme bilgileri; kovanlardan gelen sensör ölçümleri ve arılık konumu; uygulamaya yüklenen kovan fotoğrafları.</p>
        <h2 style={{ fontSize: 22, margin: '26px 0 10px' }}>Hangi amaçla?</h2>
        <p>Talebinizi yanıtlamak, abonelik hizmetini sunmak, kovanlarınızla ilgili uyarı ve öneri üretmek ve yasal yükümlülüklerimizi yerine getirmek.</p>
        <h2 style={{ fontSize: 22, margin: '26px 0 10px' }}>Bölgesel veri paylaşımı</h2>
        <p>Bölgesel üretim takibi özelliğinde yalnızca açık izin veren arıcıların verileri, toplu ve anonim hâlde kullanılır. Arılıkların kesin konumları paylaşılmaz.</p>
        <h2 style={{ fontSize: 22, margin: '26px 0 10px' }}>Haklarınız</h2>
        <p>6698 sayılı Kanun'un 11. maddesi kapsamındaki haklarınız (bilgi alma, düzeltme, silme, itiraz) için <a href={`mailto:${MAIL}`}>{MAIL}</a> adresine yazabilirsiniz.</p>
      </div>
    </>
  )
}

export function NotFound() {
  return (
    <div className="page-body wrap" style={{ textAlign: 'center', padding: '100px 24px' }}>
      <h1 style={{ fontSize: 40, marginBottom: 12 }}>Sayfa bulunamadı</h1>
      <p>Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.</p>
      <Link className="btn" to="/">Ana sayfaya dön</Link>
    </div>
  )
}
