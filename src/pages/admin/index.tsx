// Admin area entry, owned by Dev 2. Every /admin/* route is defined here, never in App.tsx.
// Courses, resources and suggestions arrive in D2-06 to D2-08.
import { Route, Routes } from 'react-router';
import AdminLayout from '../../components/admin/AdminLayout';
import RequireAdmin from '../../components/admin/RequireAdmin';
import { AuthProvider } from '../../lib/auth';
import DashboardPage from './DashboardPage';
import LoginPage from './LoginPage';

function ComingSoon({ name }: { name: string }) {
  return (
    <>
      <h1 className="text-xl font-semibold">{name}</h1>
      <p className="mt-2 text-sm text-slate-600">Coming in a later prompt.</p>
    </>
  );
}

export default function AdminRoutes() {
  return (
    <AuthProvider>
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
          <Route path="courses" element={<ComingSoon name="Courses" />} />
          <Route path="resources" element={<ComingSoon name="Resources" />} />
          <Route path="resources/bulk" element={<ComingSoon name="Bulk import" />} />
          <Route path="suggestions" element={<ComingSoon name="Suggestions" />} />
          <Route path="*" element={<ComingSoon name="Page not found" />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
