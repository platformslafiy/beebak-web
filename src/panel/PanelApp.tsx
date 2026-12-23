import { Route, Routes } from 'react-router-dom'
import '../styles.css'
import { AuditLog, Campaigns, Dealers, Devices, Messages, Payments, Users } from './Admin'
import { CustomerDetail, Customers } from './Customers'
import { Dashboard, DealerHome, Guard, Login, PanelLayout } from './Shell'
import { AuthProvider } from './ui'

/** Bayi ve yönetici paneli. Site paketinden ayrı, yalnızca /panel altında yüklenir. */
export default function PanelApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="giris" element={<Login />} />
        <Route element={<PanelLayout />}>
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
  )
}
