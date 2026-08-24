import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import SearchCatalog from './pages/SearchCatalog';
import MedicineDetail from './pages/MedicineDetail';
import CartCheckout from './pages/CartCheckout';
import Login from './pages/Login';
import BuyerSignup from './pages/BuyerSignup';
import PharmacySignup from './pages/PharmacySignup';
import PosBilling from './pages/seller/PosBilling';
import Inventory from './pages/seller/Inventory';
import Dashboard from './pages/seller/Dashboard';
import BulkDbImport from './pages/seller/BulkDbImport';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [pageParam, setPageParam] = useState(null);

  const handleNavigate = (page, param = null) => {
    setCurrentPage(page);
    setPageParam(param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'search':
        return <SearchCatalog initialCategory={pageParam} onNavigate={handleNavigate} />;
      case 'medicine_detail':
        return <MedicineDetail medId={pageParam} onNavigate={handleNavigate} />;
      case 'cart':
        return <CartCheckout onNavigate={handleNavigate} />;
      case 'login':
        return <Login onNavigate={handleNavigate} nextParam={pageParam} />;
      case 'buyer_signup':
        return <BuyerSignup onNavigate={handleNavigate} />;
      case 'pharmacy_signup':
        return <PharmacySignup onNavigate={handleNavigate} />;
      case 'seller_pos':
        return <PosBilling onNavigate={handleNavigate} />;
      case 'seller_inventory':
        return <Inventory onNavigate={handleNavigate} />;
      case 'seller_dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'seller_import_csv':
        return <BulkDbImport onNavigate={handleNavigate} />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  // Hide global marketing footer when on the full-screen POS cashier billing screen
  const hideFooter = currentPage === 'seller_pos';

  return (
    <AuthProvider>
      <CartProvider>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
          <Navbar onNavigate={handleNavigate} currentPage={currentPage} />
          <main style={{ flex: '1 0 auto', width: '100%' }}>
            {renderPage()}
          </main>
          {!hideFooter && <Footer onNavigate={handleNavigate} />}
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
