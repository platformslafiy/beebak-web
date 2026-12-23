import { StrictMode, Suspense, lazy } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/manrope/wght.css'
import './site/site.css'
import { siteRoutes } from './site/routes'

const PanelApp = lazy(() => import('./panel/PanelApp'))

const app = (
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="panel/*" element={<Suspense fallback={null}><PanelApp /></Suspense>} />
        {siteRoutes}
      </Routes>
    </BrowserRouter>
  </StrictMode>
)

const root = document.getElementById('root')!
// Derlemede önceden oluşturulan sayfalar canlandırılır (hydrate); diğer adresler (ör. /panel) baştan çizilir.
// Sunucu başka bir sayfanın HTML'ini döndürdüyse (yedek sayfa) içerik atılır ve baştan çizilir.
const here = window.location.pathname.replace(/\.html$/, '').replace(/(.)\/$/, '$1')
if (root.dataset.prerendered === here) hydrateRoot(root, app)
else { root.replaceChildren(); createRoot(root).render(app) }
