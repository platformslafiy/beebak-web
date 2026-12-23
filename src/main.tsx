import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './styles.css'
import Home from './site/Home'
import { Contact, DealerApply, Founders, Legal, NotFound, SiteLayout, Technology } from './site/Pages'
import { AuditLog, Campaigns, Dealers, Devices, Messages, Payments, Users } from './panel/Admin'
import { CustomerDetail, Customers } from './panel/Customers'
import { Dashboard, DealerHome, Guard, Login, PanelLayout } from './panel/Shell'
import { AuthProvider } from './panel/ui'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="teknoloji" element={<Technology />} />
            <Route path="kurucular" element={<Founders />} />
            <Route path="bayilik" element={<DealerApply />} />
            <Route path="iletisim" element={<Contact />} />
            <Route path="kvkk" element={<Legal />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="panel/giris" element={<Login />} />
          <Route path="panel" element={<PanelLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="bayim" element={<DealerHome />} />
            <Route path="musteriler" element={<Guard perm="customers.read"><Customers /></Guard>} />
            <Route path="musteriler/:id" element={<Guard perm="customers.read"><CustomerDetail /></Guard>} />
            <Route path="odemeler" element={<Guard perm="payments.read"><Payments /></Guard>} />
            <Route path="kampanyalar" element={<Guard perm="campaigns.read"><Campaigns /></Guard>} />
            <Route path="cihazlar" element={<Guard perm="devices.read"><Devices /></Guard>} />
            <Route path="bayiler" element={<Guard perm="dealers.manage"><Dealers /></Guard>} />
            <Route path="kullanicilar" element={<Guard perm="users.manage"><Users /></Guard>} />
            <Route path="mesajlar" element={<Guard perm="messages.read"><Messages /></Guard>} />
            <Route path="islem-kaydi" element={<Guard admin><AuditLog /></Guard>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
