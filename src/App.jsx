import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.jsx';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { WeightLogsProvider } from './contexts/WeightLogsContext.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { HistoryPage } from './pages/HistoryPage.jsx';
import { LogWeightPage } from './pages/LogWeightPage.jsx';
import { OnboardingPage } from './pages/OnboardingPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />

          <Route element={<ProtectedRoute requireProfile={false} />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
          </Route>

          <Route element={<ProtectedRoute requireProfile />}>
            <Route
              element={
                <WeightLogsProvider>
                  <AppShell />
                </WeightLogsProvider>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/log" element={<LogWeightPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
