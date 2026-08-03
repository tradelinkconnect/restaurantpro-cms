import { Navigate, Route, Routes } from "react-router-dom";
import PublicWebsite from "./pages/PublicWebsite";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import WebsiteSettings from "./pages/WebsiteSettings";

export default function App() {
  return <Routes>
    <Route path="/" element={<PublicWebsite />} />
    <Route path="/admin/login" element={<Login />} />
    <Route path="/admin/unauthorized" element={<Unauthorized />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="website-settings" element={<WebsiteSettings />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
