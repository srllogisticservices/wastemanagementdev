import { Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import ProvincialRouteGuard from './components/ProvincialRouteGuard'
import { ProvincialPortalRoute } from './components/ProvincialRouteGuard'
import StaffRouteGuard, { StaffHomeRedirect } from './components/StaffRouteGuard'
import Sidebar from './components/Sidebar'
import LoginModal from './components/LoginModal'
import { AuthProvider, useAuth } from './context/AuthContext'
import Home from './pages/Home'
import About from './pages/About'
import PublicInformation from './pages/PublicInformation'
import RequestResources from './pages/RequestResources'
import Contact from './pages/Contact'
import Search from './pages/Search'
import Dashboard from './pages/Dashboard'
import Provinces from './pages/Provinces'
import ProvincialPortal from './pages/ProvincialPortal'
import ProvincialHub from './pages/ProvincialHub'
import WasteManagement from './pages/WasteManagement'
import Categories from './pages/Categories'
import Activities from './pages/Activities'
import Facilities from './pages/Facilities'
import GISMapping from './pages/GISMapping'
import Projects from './pages/Projects'
import Reports from './pages/Reports'
import Complaints from './pages/Complaints'
import Resources from './pages/Resources'
import Administration from './pages/Administration'
import DataImportExport from './pages/DataImportExport'
import Compliance from './pages/Compliance'

function AppRoutes() {
  const { loginModalOpen, closeLogin } = useAuth()

  return (
    <>
      <Header />
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <StaffRouteGuard>
            <ProvincialRouteGuard>
              <Routes>
                <Route path="/" element={<StaffHomeRedirect><Home /></StaffHomeRedirect>} />
                <Route path="/about" element={<About />} />
                <Route path="/public-information" element={<PublicInformation />} />
                <Route path="/request-resources" element={<RequestResources />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/search" element={<Search />} />

                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/provinces" element={<Provinces />} />
                <Route path="/waste-management" element={<WasteManagement />} />
                <Route path="/provincial-hub" element={<ProvincialHub />} />
                <Route
                  path="/provincial-portal"
                  element={(
                    <ProvincialPortalRoute>
                      <ProvincialPortal />
                    </ProvincialPortalRoute>
                  )}
                />
                <Route path="/categories" element={<Categories />} />
                <Route path="/activities" element={<Activities />} />
                <Route path="/facilities" element={<Facilities />} />
                <Route path="/gis" element={<GISMapping />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/complaints" element={<Complaints />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/monitoring" element={<Navigate to="/reports" replace />} />
                <Route path="/resources" element={<Resources />} />
                <Route
                  path="/data-import-export"
                  element={(
                    <ProtectedRoute
                      staffOnly
                      permissions={[
                        'data_import_export.view',
                        'data_import_export.submit',
                        'administration.view',
                        'administration.manage',
                      ]}
                    >
                      <DataImportExport />
                    </ProtectedRoute>
                  )}
                />
                <Route
                  path="/administration"
                  element={(
                    <ProtectedRoute staffOnly permission="administration.view">
                      <Administration />
                    </ProtectedRoute>
                  )}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ProvincialRouteGuard>
          </StaffRouteGuard>
        </main>
      </div>
      <Footer />
      <LoginModal open={loginModalOpen} onClose={closeLogin} />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app-shell">
        <AppRoutes />
      </div>
    </AuthProvider>
  )
}
