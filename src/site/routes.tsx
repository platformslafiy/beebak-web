import { Navigate, Route } from 'react-router-dom'
import { SiteLayout } from './components/Layout'
import Home from './pages/Home'
import { About, CalculatorPage, Contact, Dealer, FaqPage, HowItWorks, Kvkk, NotFound, PricingPage, SolutionAi, SolutionIot, SolutionMarket } from './pages/Pages'

/** Site sayfaları. Hem tarayıcıda hem de derleme sırasındaki ön oluşturmada (prerender) kullanılır. */
export const siteRoutes = (
  <Route element={<SiteLayout />}>
    <Route index element={<Home />} />
    <Route path="nasil-calisir" element={<HowItWorks />} />
    <Route path="cozumler" element={<Navigate to="/cozumler/iot" replace />} />
    <Route path="cozumler/iot" element={<SolutionIot />} />
    <Route path="cozumler/ai" element={<SolutionAi />} />
    <Route path="cozumler/market" element={<SolutionMarket />} />
    <Route path="kazanc-hesapla" element={<CalculatorPage />} />
    <Route path="paketler" element={<PricingPage />} />
    <Route path="sss" element={<FaqPage />} />
    <Route path="hakkimizda" element={<About />} />
    <Route path="iletisim" element={<Contact />} />
    <Route path="bayilik" element={<Dealer />} />
    <Route path="kvkk" element={<Kvkk />} />
    {/* Eski adresler */}
    <Route path="teknoloji" element={<Navigate to="/nasil-calisir" replace />} />
    <Route path="kurucular" element={<Navigate to="/hakkimizda" replace />} />
    <Route path="*" element={<NotFound />} />
  </Route>
)
