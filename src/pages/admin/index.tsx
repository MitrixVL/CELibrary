// Admin area entry, owned by Dev 2. Every /admin/* route is defined here, never in App.tsx.
import { Route, Routes } from 'react-router';
import AdminLayout from '../../components/admin/AdminLayout';
import RequireAdmin from '../../components/admin/RequireAdmin';
import { ToastProvider } from '../../components/ui';
import { AuthProvider } from '../../lib/auth';
import BulkImportPage from './BulkImportPage';
import CoursesPage from './CoursesPage';
import DashboardPage from './DashboardPage';
import LoginPage from './LoginPage';
import ResourcesPage from './ResourcesPage';
import SuggestionsPage from './SuggestionsPage';

function AdminNotFound() {
  return (
    <>
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-[#6C6560] dark:text-[#B5AEA8]">
        That admin page does not exist. Use the menu to get back.
      </p>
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
            <Route path="resources/bulk" element={<BulkImportPage />} />
            <Route path="suggestions" element={<SuggestionsPage />} />
            <Route path="*" element={<AdminNotFound />} />
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
