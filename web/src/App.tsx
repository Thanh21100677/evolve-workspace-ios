import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { isNativePlatform } from '@/lib/api';
import { DocsPage } from '@/pages/DocsPage';
import { InboxPage } from '@/pages/InboxPage';
import { IssueDetailPage } from '@/pages/IssueDetailPage';
import { IssuesPage } from '@/pages/IssuesPage';
import { LoginPage } from '@/pages/LoginPage';
import { OverviewPage } from '@/pages/OverviewPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useAuthStore } from '@/store/authStore';
import { useWorkspaceStore } from '@/store/workspaceStore';

function CapacitorBridge() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNativePlatform()) return;

    void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    void StatusBar.setBackgroundColor({ color: '#0b101b' }).catch(() => {});

    const listenerPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) navigate(-1);
      else void CapApp.exitApp();
    });

    return () => {
      void listenerPromise.then((h) => h.remove());
    };
  }, [navigate]);

  return null;
}

function ProtectedRoutes() {
  const { user, initialized } = useAuthStore();
  const { loadWorkspaces } = useWorkspaceStore();

  useEffect(() => {
    if (user) {
      void loadWorkspaces();
    }
  }, [user, loadWorkspaces]);

  if (!initialized) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0e131f] text-sm text-slate-400">
        Đang khởi tạo Evolve Workspace...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <AppShell />;
}

export function App() {
  const { bootstrap } = useAuthStore();

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  return (
    <BrowserRouter>
      <CapacitorBridge />
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: '#161e30',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#f8fafc',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoutes />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/issues" element={<IssuesPage />} />
          <Route path="/issues/:id" element={<IssueDetailPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/docs/:id" element={<DocsPage />} />
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
