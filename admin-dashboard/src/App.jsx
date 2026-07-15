import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Brands from './pages/Brands';
import Categories from './pages/Categories';
import AuditLogs from './pages/AuditLogs';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Recommendations from './pages/Recommendations';
import Banners from './pages/Banners';
import SystemSettings from './pages/SystemSettings';
import Vouchers from './pages/Vouchers';
import Orders from './pages/Orders';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import Payments from './pages/Payments';
import SupportChat from './pages/SupportChat';
import Blogs from './pages/Blogs';
import AdminGuard from './components/AdminGuard';
import useSettingsStore from './store/settingsStore';
import useAuthStore from './store/authStore';
import { useEffect } from 'react';

function App() {
  const fetchSettings = useSettingsStore(state => state.fetchSettings);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings, isAuthenticated]); // Refetch if authentication status changes (login)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Protected Routes */}
        <Route element={<AdminGuard />}>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="banners" element={<Banners />} />
            <Route path="products" element={<Products />} />
            <Route path="brands" element={<Brands />} />
            <Route path="categories" element={<Categories />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="vouchers" element={<Vouchers />} />
            <Route path="blogs" element={<Blogs />} />
            <Route path="orders" element={<Orders />} />
            <Route path="customers" element={<Customers />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="payments" element={<Payments />} />
            <Route path="support-chat" element={<SupportChat />} />
            <Route path="recommendations" element={<Recommendations />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="system-settings" element={<SystemSettings />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
