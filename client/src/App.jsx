import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import SiteLayout from './components/SiteLayout.jsx';
import PortalLayout from './components/PortalLayout.jsx';
import { Spinner } from './components/ui.jsx';
import { Home, ProductsPage, IndustriesPage, CapabilitiesPage, ContactPage } from './pages/site/SitePages.jsx';

const Inventory = lazy(() => import('./pages/portal/Inventory.jsx'));
const AddStock = lazy(() => import('./pages/portal/AddStock.jsx'));
const CutTape = lazy(() => import('./pages/portal/CutTape.jsx'));
const History = lazy(() => import('./pages/portal/History.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const ProductManagement = lazy(() => import('./pages/admin/ProductManagement.jsx'));
const Rolls = lazy(() => import('./pages/admin/Rolls.jsx'));
const VendorManagement = lazy(() => import('./pages/admin/VendorManagement.jsx'));

export default function App() {
  return (
    <Suspense fallback={<Spinner full />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/industries" element={<IndustriesPage />} />
          <Route path="/capabilities" element={<CapabilitiesPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        <Route path="/employee" element={<PortalLayout role="employee" />}>
          <Route index element={<Inventory />} />
          <Route path="add-stock" element={<AddStock />} />
          <Route path="cut-tape" element={<CutTape />} />
          <Route path="history" element={<History />} />
        </Route>

        <Route path="/admin" element={<PortalLayout role="admin" />}>
          <Route index element={<Dashboard />} />
          <Route path="inventory" element={<Inventory admin />} />
          <Route path="add-stock" element={<AddStock />} />
          <Route path="cut-tape" element={<CutTape />} />
          <Route path="history" element={<History />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="rolls" element={<Rolls />} />
          <Route path="vendors" element={<VendorManagement />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
