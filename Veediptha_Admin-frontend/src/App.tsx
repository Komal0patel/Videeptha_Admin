import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import PageList from './pages/PageList';
import PageEditor from './pages/PageEditor';
import ProductList from './pages/ProductList';
import ProductEditor from './pages/ProductEditor';
import CouponList from './pages/CouponList';
import CouponEditor from './pages/CouponEditor';
import Dashboard from './pages/Dashboard';
import ThemeSettings from './pages/ThemeSettings';
import Settings from './pages/Settings';
import StoryList from './pages/StoryList';
import StoryEditor from './pages/StoryEditor';
import HeroEditor from './pages/HeroEditor';
import AdminManagement from './pages/AdminManagement';
import NavigationEditor from './pages/NavigationEditor';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import PoliciesEditor from './pages/PoliciesEditor';
import OrderList from './pages/OrderList';
import BulkOrderList from './pages/BulkOrderList';
import StockManagement from './pages/StockManagement';
import PromotionList from './pages/PromotionList';
import PromotionEditor from './pages/PromotionEditor';
import MainCategoryList from './pages/MainCategoryList';
import SubCategoryList from './pages/SubCategoryList';
import BulkProductManager from './pages/BulkProductManager';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider, useAuth } from './context/AuthContext';

const InactivityHandler: React.FC = () => {
  const { logout, user } = useAuth();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const INACTIVITY_LIMIT = 10 * 60 * 1000; // 10 minutes

  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (user) {
      timerRef.current = setTimeout(() => {
        console.log('Inactivity logout triggered');
        logout();
      }, INACTIVITY_LIMIT);
    }
  };

  useEffect(() => {
    if (!user) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => window.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      events.forEach(event => window.removeEventListener(event, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [user]);

  return null;
};

function AppContent() {
  return (
    <>
      <InactivityHandler />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="*" element={
            <ProtectedRoute>
              <Routes>
                {/* Editor has its own layout or no sidebar */}
                <Route path="/pages/edit/:id" element={<PageEditor />} />
                <Route path="/pages/new" element={<PageEditor />} />
                <Route path="/stories/edit/:id" element={<StoryEditor />} />
                <Route path="/stories/new" element={<StoryEditor />} />

                <Route path="*" element={
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/pages" element={<PageList />} />
                      <Route path="/stories" element={<StoryList />} />
                      <Route path="/products" element={<ProductList />} />
                      <Route path="/products/new" element={<ProductEditor />} />
                      <Route path="/products/edit/:id" element={<ProductEditor />} />
                      <Route path="/orders" element={<OrderList />} />
                      <Route path="/bulk-orders" element={<BulkOrderList />} />
                      <Route path="/stock" element={<StockManagement />} />
                      <Route path="/coupons" element={<CouponList />} />
                      <Route path="/coupons/new" element={<CouponEditor />} />
                      <Route path="/coupons/edit/:id" element={<CouponEditor />} />
                      <Route path="/hero" element={<HeroEditor />} />
                      <Route path="/theme" element={<ThemeSettings />} />
                      <Route path="/navigation" element={<NavigationEditor />} />
                      <Route path="/policies" element={<PoliciesEditor />} />
                      <Route path="/promotions" element={<PromotionList />} />
                      <Route path="/promotions/new" element={<PromotionEditor />} />
                      <Route path="/promotions/edit/:id" element={<PromotionEditor />} />
                      <Route path="/main-categories" element={<MainCategoryList />} />
                      <Route path="/sub-categories" element={<SubCategoryList />} />
                      <Route path="/bulk-products" element={<BulkProductManager />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/admins" element={<AdminManagement />} />
                    </Routes>
                  </Layout>
                } />
              </Routes>
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </>
  );
}

import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <StoreProvider>
          <AppContent />
        </StoreProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
