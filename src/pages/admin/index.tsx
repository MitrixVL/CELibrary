// Admin area entry, owned by Dev 2. Every /admin/* route is defined here, never in App.tsx.
// Bulk import and suggestions arrive in D2-08.
import { Route, Routes } from 'react-router';
import AdminLayout from '../../components/admin/AdminLayout';
import RequireAdmin from '../../components/admin/RequireAdmin';
import { ToastProvider } from '../../components/ui';
import { AuthProvider } from '../../lib/auth';
import CoursesPage from './CoursesPage';
import DashboardPage from './DashboardPage';
import LoginPage from './LoginPage';
import ResourcesPage from './ResourcesPage';

function ComingSoon({ name }: { name: string }) {
  return (
    <>
      <h1 className="text-xl font-semibold">{name}</h1>
      <p className="mt-2 text-sm text-[#6C6560] dark:text-[#B5AEA8]">Coming in a later prompt.</p>
    </>
  );
}

export default function AdminRoutes() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="resources" element={<ResourcesPage />} />
            <Route path="resources/bulk" element={<ComingSoon name="Bulk import" />} />
            <Route path="suggestions" element={<ComingSoon name="Suggestions" />} />
            <Route path="*" element={<ComingSoon name="Page not found" />} />
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
