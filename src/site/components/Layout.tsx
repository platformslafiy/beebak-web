import { ReactNode, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChevronDown, LogIn, Menu, X } from 'lucide-react'
import { NAV, PRODUCTS, PRODUCT_STAGE, SEO, SITE } from '../data/config'
import { analyticsEnabled, getConsent, initAnalytics, setConsent, track } from '../lib/analytics'

/** Duyarlı görsel: 480, 720 ve 960 px WebP + JPEG yedeği */
export function Photo({ name, alt, sizes = '(max-width: 940px) 100vw, 50vw', eager, className, width, height, mobileCrop }: { name: string; alt: string; sizes?: string; eager?: boolean; className?: string; width: number; height: number; /** Dar ekranda 16:10 kırpılmış, daha küçük dosyalar kullanılır */ mobileCrop?: boolean }) {
  return (
    <picture>
      {mobileCrop && <source type="image/webp" media="(max-width: 940px)" srcSet={`/img/${name}-m-480.webp 480w, /img/${name}-m-720.webp 720w, /img/${name}-m-960.webp 960w`} sizes="100vw" />}
      <source type="image/webp" srcSet={`/img/${name}-480.webp 480w, /img/${name}-720.webp 720w, /img/${name}-960.webp 960w`} sizes={sizes} />
      <img src={`/img/${name}.jpg`} alt={alt} width={width} height={height} className={className} loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'sync' : 'async'} {...(eager ? { fetchpriority: 'high' } : {})} />
    </picture>
  )
}

/** Sayfa başlığı ve açıklamasını gezinmede günceller (ilk yükleme için değerler derlemede HTML'e yazılır). */
export function useSeo(path: string) {
  useEffect(() => {
    const s = SEO[path]
    if (!s) return
    document.title = s.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', s.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE.url + (path === '/' ? '/' : path))
  }, [path])
}

function ConsentBar() {
  const [show, setShow] = useState(false)
  useEffect(() => { if (analyticsEnabled() && getConsent() === null) setShow(true); initAnalytics() }, [])
  if (!show) return null
  const choose = (v: 'granted' | 'denied') => { setConsent(v); setShow(false) }
  return (
    <div className="consent-bar" role="dialog" aria-label="Çerez tercihi">
      Sitemizi geliştirmek için anonim kullanım istatistikleri toplamak istiyoruz. Kişisel bilgilerin ve hesap sonuçların paylaşılmaz.
      <div>
        <button className="sbtn primary" onClick={() => choose('granted')}>Kabul et</button>
        <button className="sbtn line" onClick={() => choose('denied')}>Reddet</button>
      </div>
    </div>
  )
}

export function SiteLayout() {
  const [open, setOpen] = useState(false)
  const [dd, setDd] = useState(false)
  const { pathname, hash } = useLocation()
  useSeo(pathname)
  useEffect(() => {
    setOpen(false); setDd(false)
    if (hash) { const el = document.getElementById(hash.slice(1)); if (el) { el.scrollIntoView(); return } }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])

  return (
    <div className="site">
      <a href="#icerik" className="skip">İçeriğe geç</a>
      <header className="hdr">
        <div className="wrap">
          <Link to="/" className="logo" aria-label="BeeBak ana sayfa">
            <picture><source type="image/webp" srcSet="/img/logo.webp" /><img src="/img/logo.png" alt="BeeBak" width={148} height={40} /></picture>
          </Link>
          <nav className="main" aria-label="Ana menü">
            {NAV.map((n) => 'children' in n ? (
              <div key={n.label} className={'dd' + (dd ? ' open' : '')} onMouseLeave={() => setDd(false)}>
                <button aria-expanded={dd} aria-haspopup="true" onClick={() => setDd(!dd)}>{n.label} <ChevronDown size={18} aria-hidden /></button>
                <div className="dd-menu">
                  {PRODUCTS.map((p) => <Link key={p.id} to={p.path}><b>{p.name}</b><span>{p.pillar}</span></Link>)}
                </div>
              </div>
            ) : n.to === '/' ? null : <NavLink key={n.to} to={n.to}>{n.label === 'Sıkça Sorulan Sorular' ? 'SSS' : n.label}</NavLink>)}
            <Link to="/iletisim" className="sbtn primary cta">Erken Erişime Katıl</Link>
            <a href="/panel" className="sbtn line cta panel-btn" title="Bayi ve yönetici paneli girişi" aria-label="Panel girişi (bayi ve yönetici)"><LogIn size={18} aria-hidden /> Panel</a>
          </nav>
          <button className="burger" aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={open} aria-controls="mobil-menu" onClick={() => setOpen(!open)}>
            {open ? <X size={26} aria-hidden /> : <Menu size={26} aria-hidden />}
          </button>
        </div>
        <nav id="mobil-menu" className={'mnav' + (open ? ' open' : '')} aria-label="Mobil menü" hidden={!open}>
          {NAV.map((n) => 'children' in n ? (
            <div key={n.label}>
              <div className="grp">{n.label}</div>
              {n.children.map((c) => <Link key={c.to} to={c.to} className="sub">{c.label}</Link>)}
            </div>
          ) : <Link key={n.to} to={n.to}>{n.label}</Link>)}
          <Link to="/bayilik">Bayilik Başvurusu</Link>
          <Link to="/iletisim" className="sbtn primary block">Erken Erişim Programına Katıl</Link>
          <a href="/panel" className="sbtn line block"><LogIn size={20} aria-hidden /> Bayi ve Yönetici Paneli Girişi</a>
        </nav>
      </header>

      <main id="icerik"><Outlet /></main>

      <footer className="ftr">
        <div className="wrap">
          <div className="ftr-grid">
            <div>
              <div className="ftr-brand">Bee<span>Bak</span></div>
              <p style={{ marginTop: 12, maxWidth: '32ch' }}>{SITE.slogan}</p>
              <p style={{ fontSize: 15 }}>{PRODUCT_STAGE.note}</p>
            </div>
            <div>
              <h2>Çözümlerimiz</h2>
              {PRODUCTS.map((p) => <Link key={p.id} to={p.path}>{p.name}</Link>)}
              <Link to="/nasil-calisir">Nasıl Çalışır?</Link>
            </div>
            <div>
              <h2>BeeBak</h2>
              <Link to="/kazanc-hesapla">Kazancını Hesapla</Link>
              <Link to="/paketler">Paketler</Link>
              <Link to="/sss">Sıkça Sorulan Sorular</Link>
              <Link to="/hakkimizda">Hakkımızda</Link>
            </div>
            <div>
              <h2>İletişim</h2>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              <Link to="/iletisim">Erken erişim programına katıl</Link>
              <Link to="/bayilik">Bayilik başvurusu</Link>
              <Link to="/kvkk">KVKK ve gizlilik</Link>
              <a href="/panel">Bayi ve yönetici girişi</a>
            </div>
          </div>
          <div className="ftr-bottom">
            <span suppressHydrationWarning>© {new Date().getFullYear()} BeeBak. Tüm hakları saklıdır.</span>
            <span>Bu sitedeki kazanç tutarları örnek senaryolara dayanan tahminlerdir; garanti değildir. Gerçek sonuçlar arılığa ve sezon koşullarına göre değişebilir.</span>
          </div>
        </div>
      </footer>

      {pathname !== '/iletisim' && pathname !== '/kazanc-hesapla' && (
        <div className="bottom-cta">
          <Link to="/kazanc-hesapla" className="sbtn primary" onClick={() => track('hero_calculator_click', { place: 'bottom_bar' })}>Kazancımı Hesapla</Link>
          <Link to="/iletisim" className="sbtn dark">Erken Erişime Katıl</Link>
        </div>
      )}
      <ConsentBar />
    </div>
  )
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="page-hd">
      <div className="wrap">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </div>
  )
}
