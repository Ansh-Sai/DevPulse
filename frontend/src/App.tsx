import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ToastContainer } from './components/ui/ToastContainer';
import { AppProvider } from './context/AppContext';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AnalyticsPage } from './pages/dashboard/AnalyticsPage';
import { IncidentDetailsPage } from './pages/dashboard/IncidentDetailsPage';
import { IncidentsPage } from './pages/dashboard/IncidentsPage';
import { MonitorDetailsPage } from './pages/dashboard/MonitorDetailsPage';
import { MonitorsPage } from './pages/dashboard/MonitorsPage';
import { NotificationsPage } from './pages/dashboard/NotificationsPage';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { StatusPagesPage } from './pages/dashboard/StatusPagesPage';
import { LandingPage } from './pages/LandingPage';
import { PublicStatusPage } from './pages/public/PublicStatusPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/status/:slug" element={<PublicStatusPage />} />

          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<OverviewPage />} />
            <Route path="/monitors" element={<MonitorsPage />} />
            <Route path="/monitors/:id" element={<MonitorDetailsPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/incidents/:id" element={<IncidentDetailsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/status-pages" element={<StatusPagesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
