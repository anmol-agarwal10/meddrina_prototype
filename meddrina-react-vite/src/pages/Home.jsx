import React, { useState } from 'react';
import HeroBanner from '../components/HeroBanner';
import AboutContainer from '../components/AboutContainer';
import HealthConcerns from '../components/HealthConcerns';
import ProductCard from '../components/ProductCard';
import StoreCard from '../components/StoreCard';
import TrustBanner from '../components/TrustBanner';
import { useCart } from '../context/CartContext';

export default function Home({ onNavigate }) {
  const { medicines, stores, pincode } = useCart();
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredMedicines = activeCategory === 'all'
    ? medicines
    : medicines.filter(m => m.category.toLowerCase().includes(activeCategory.toLowerCase()));

  return (
    <div className="container">
      {/* 1. SINGLE TOP HERO BANNER */}
      <HeroBanner onNavigate={onNavigate} />

      {/* 2. ABOUT MEDDRINA CONTAINER */}
      <AboutContainer />

      {/* 3. SHOP BY HEALTH CONCERN */}
      <HealthConcerns 
        activeCategory={activeCategory} 
        onSelectCategory={(catId) => setActiveCategory(catId)} 
      />

      {/* 4. POPULAR IN-STOCK MEDICINES */}
      <div className="section-header" style={{ marginTop: 36 }}>
        <div>
          <h2 className="section-heading">
            {activeCategory === 'all' 
              ? 'Popular In-Stock Medicines (10 Min Express Delivery)' 
              : `${activeCategory} (10 Min Express Delivery)`}
          </h2>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
            Real-time inventory synced with local chemist POS
          </div>
        </div>
        <button 
          className="section-link" 
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          onClick={() => onNavigate('search')}
        >
          View Full Catalog →
        </button>
      </div>

      <div className="product-grid">
        {filteredMedicines.map(med => (
          <ProductCard key={med.id} medicine={med} onNavigate={onNavigate} />
        ))}
      </div>

      {/* 5. VERIFIED NEIGHBORHOOD PHARMACIES */}
      <div className="section-header">
        <h2 className="section-heading">Verified Neighborhood Pharmacies (Delivering to {pincode})</h2>
        <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>
          {stores.length} licensed dispensaries
        </span>
      </div>

      <div className="store-grid">
        {stores.map(store => (
          <StoreCard key={store.id} store={store} onNavigate={onNavigate} />
        ))}
      </div>

      {/* 6. WHY MILLIONS TRUST MEDDRINA */}
      <TrustBanner />
    </div>
  );
}
