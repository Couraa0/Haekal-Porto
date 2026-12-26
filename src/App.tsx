import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ConfirmProvider } from './contexts/ConfirmContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { isBioSubdomainHost } from './lib/subdomain';
import { LandingPage } from './pages/LandingPage';
import { BioPage } from './pages/BioPage';
import { LoginPage } from './pages/LoginPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminBioPage } from './pages/admin/AdminBioPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminExperiencePage } from './pages/admin/AdminExperiencePage';
import { AdminSkillsPage } from './pages/admin/AdminSkillsPage';
import { AdminCertificationsPage } from './pages/admin/AdminCertificationsPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminLogsPage } from './pages/admin/AdminLogsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PwaInstallPrompt } from './components/ui/PwaInstallPrompt';

export const App: React.FC = () => {
  const onBioSubdomain = isBioSubdomainHost();

  return (
    <ToastProvider>
      <ConfirmProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Automatically serve Bio Hub at root `/` when opened via `bio.*` subdomain */}
              <Route
                path="/"
                element={onBioSubdomain ? <BioPage isSubdomain /> : <LandingPage />}
              />
              <Route path="/bio" element={<BioPage isSubdomain={onBioSubdomain} />} />
              <Route path="/login" element={<LoginPage />} />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="profile" element={<AdminProfilePage />} />
                <Route path="profile/:section" element={<AdminProfilePage />} />
                <Route path="bio" element={<AdminBioPage />} />
                <Route path="bio/:tab" element={<AdminBioPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="experience" element={<AdminExperiencePage />} />
                <Route path="skills" element={<AdminSkillsPage />} />
                <Route path="certifications" element={<AdminCertificationsPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
                <Route path="logs" element={<AdminLogsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <PwaInstallPrompt />
          </BrowserRouter>
        </AuthProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
};

export default App;
