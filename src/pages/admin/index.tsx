// Admin area entry, owned by Dev 2. Every /admin/* route is defined here, never in App.tsx.
// Login, layout and the real pages arrive in D2-05 to D2-08.
import { Route, Routes } from 'react-router';
import PlaceholderPage from '../PlaceholderPage';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<PlaceholderPage name="Admin dashboard" />} />
      <Route path="login" element={<PlaceholderPage name="Admin login" />} />
      <Route path="courses" element={<PlaceholderPage name="Admin: courses" />} />
      <Route path="resources" element={<PlaceholderPage name="Admin: resources" />} />
      <Route path="resources/bulk" element={<PlaceholderPage name="Admin: bulk import" />} />
      <Route path="suggestions" element={<PlaceholderPage name="Admin: suggestions" />} />
      <Route path="*" element={<PlaceholderPage name="Admin: page not found" />} />
    </Routes>
  );
}
