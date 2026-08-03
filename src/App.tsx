import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import WebsiteSettings from "./pages/WebsiteSettings";
import MenuManagement from "./pages/MenuManagement";
import GalleryManagement from "./pages/GalleryManagement";
import ReservationsManagement from "./pages/ReservationsManagement";
import OrdersManagement from "./pages/OrdersManagement";
import OrderSettings from "./pages/OrderSettings";
import CustomersManagement from "./pages/CustomersManagement";
import CustomerDetail from "./pages/CustomerDetail";
import UsersRoles from "./pages/UsersRoles";
import PermissionRoute from "./routes/PermissionRoute";
import ReportsAnalytics from "./pages/ReportsAnalytics";
import BusinessContent from "./pages/BusinessContent";
import CmsPageBuilder from "./pages/CmsPageBuilder";
import NavigationManager from "./pages/NavigationManager";
import GlobalLayoutManager from "./pages/GlobalLayoutManager";
import DynamicCmsPage from "./pages/DynamicCmsPage";

export default function App() {
  return <Routes>
    <Route path="/" element={<DynamicCmsPage />} />
    <Route path="/admin/login" element={<Login />} />
    <Route path="/admin/unauthorized" element={<Unauthorized />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route element={<PermissionRoute permission="dashboard.view" />}><Route path="dashboard" element={<Dashboard />} /></Route>
        <Route element={<PermissionRoute permission="website.manage" />}><Route path="website-settings" element={<WebsiteSettings />} /><Route path="business-content" element={<BusinessContent />} /></Route>
        <Route element={<PermissionRoute permission="menu.manage" />}><Route path="menu" element={<MenuManagement />} /></Route>
        <Route element={<PermissionRoute permission="gallery.manage" />}><Route path="gallery" element={<GalleryManagement />} /></Route>
        <Route element={<PermissionRoute permission="reservations.manage" />}><Route path="reservations" element={<ReservationsManagement />} /></Route>
        <Route path="orders" element={<Navigate to="orders/active" replace />} />
        <Route element={<PermissionRoute permission="orders.manage" />}>
          <Route path="orders/active" element={<OrdersManagement mode="active" />} />
          <Route path="orders/history" element={<OrdersManagement mode="history" />} />
        </Route>
        <Route element={<PermissionRoute permission="order_settings.manage" />}><Route path="orders/settings" element={<OrderSettings />} /></Route>
        <Route element={<PermissionRoute permission="customers.manage" />}>
          <Route path="customers" element={<CustomersManagement />} />
          <Route path="customers/:id" element={<CustomerDetail />} />
        </Route>
        <Route element={<PermissionRoute permission="reports.view" />}><Route path="reports" element={<ReportsAnalytics />} /></Route>
        <Route element={<PermissionRoute permission="users.manage" />}><Route path="users" element={<UsersRoles />} /></Route>
        <Route element={<PermissionRoute permission="pages.manage" />}><Route path="cms/pages" element={<CmsPageBuilder />} /></Route>
        <Route element={<PermissionRoute permission="navigation.manage" />}><Route path="cms/navigation" element={<NavigationManager />} /></Route>
        <Route element={<PermissionRoute permission="layout.manage" />}><Route path="cms/layout" element={<GlobalLayoutManager />} /></Route>
      </Route>
    </Route>
    <Route path="/:slug" element={<DynamicCmsPage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
