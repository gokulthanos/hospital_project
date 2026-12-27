import React from 'react'
import { useSuperAdmin } from './context/SuperAdminContext.jsx'
import Layout from './components/Layout.jsx'
import { AllModals } from './components/modals.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import HospitalsPage from './pages/HospitalsPage.jsx'
import PlansPage from './pages/PlansPage.jsx'
import FinancePage from './pages/FinancePage.jsx'
import WhatsAppPage from './pages/WhatsAppPage.jsx'
import DpdpPage from './pages/DpdpPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import AddHospitalPage from './pages/AddHospitalPage.jsx'
import LoginPage from './pages/LoginPage.jsx'

const PAGES = {
  overview: OverviewPage,
  hospitals: HospitalsPage,
  plans: PlansPage,
  finance: FinancePage,
  whatsapp: WhatsAppPage,
  dpdp: DpdpPage,
  settings: SettingsPage,
  'add-hospital': AddHospitalPage,
}

export default function SuperAdminApp() {
  const { view, session } = useSuperAdmin()
  if (!session) return <LoginPage />
  const Page = PAGES[view] || OverviewPage
  return (
    <>
      <Layout>
        <Page />
      </Layout>
      <AllModals />
    </>
  )
}
