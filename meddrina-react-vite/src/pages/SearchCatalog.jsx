import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { Search, Filter } from 'lucide-react';

export default function SearchCatalog({ initialCategory, onNavigate }) {
  const { medicines } = useCart();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [prescriptionFilter, setPrescriptionFilter] = useState('all');

  const categories = ['all', 'Fever & Pain Relief', 'Cold & Allergy', 'Antibiotics', 'Digestion & Stomach', 'Diabetes & Heart Care', 'Vitamins & Supplements', 'First Aid & Skin Care'];

  const filtered = medicines.filter(m => {
    const matchesQuery = query.trim() === '' || 
      m.name.toLowerCase().includes(query.toLowerCase()) || 
      m.generic_name.toLowerCase().includes(query.toLowerCase()) ||
      m.manufacturer.toLowerCase().includes(query.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;
    const matchesRx = prescriptionFilter === 'all' || 
      (prescriptionFilter === 'rx' && m.is_prescription_required) ||
      (prescriptionFilter === 'otc' && !m.is_prescription_required);

    return matchesQuery && matchesCategory && matchesRx;
  });

  return (
    <div className="container" style={{ marginTop: 24, marginBottom: 48 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0f172a' }}>Browse Regional & Master Medicine DB</h1>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>500,000+ medicines with generic salt alternatives and real-time pharmacy inventory</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            className={`demo-pill-btn ${prescriptionFilter === 'all' ? 'active' : ''}`}
            style={{ background: prescriptionFilter === 'all' ? 'var(--blinkit-green)' : '#f1f5f9', color: prescriptionFilter === 'all' ? '#fff' : '#000' }}
            onClick={() => setPrescriptionFilter('all')}
          >
            All Medicines
          </button>
          <button 
            className={`demo-pill-btn ${prescriptionFilter === 'otc' ? 'active' : ''}`}
            style={{ background: prescriptionFilter === 'otc' ? 'var(--blinkit-green)' : '#f1f5f9', color: prescriptionFilter === 'otc' ? '#fff' : '#000' }}
            onClick={() => setPrescriptionFilter('otc')}
          >
            OTC Only
          </button>
          <button 
            className={`demo-pill-btn ${prescriptionFilter === 'rx' ? 'active' : ''}`}
            style={{ background: prescriptionFilter === 'rx' ? 'var(--blinkit-green)' : '#f1f5f9', color: prescriptionFilter === 'rx' ? '#fff' : '#000' }}
            onClick={() => setPrescriptionFilter('rx')}
          >
            Rx Required
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 260, position: 'relative' }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 14, top: 14 }} />
          <input
            type="text"
            className="search-bar"
            style={{ paddingLeft: 38 }}
            placeholder="Filter by medicine name, salt composition, or brand..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6 }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '8px 14px',
                borderRadius: 20,
                border: '1px solid #e2e8f0',
                background: selectedCategory === cat ? 'var(--blinkit-green-bg)' : '#ffffff',
                color: selectedCategory === cat ? 'var(--blinkit-green)' : '#334155',
                borderColor: selectedCategory === cat ? 'var(--blinkit-green)' : '#e2e8f0',
                fontWeight: 700,
                fontSize: 12,
                whiteSpace: 'nowrap',
                cursor: 'pointer'
              }}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid Results */}
      <div style={{ fontSize: 13, fontWeight: 700, color: '#64748b', marginBottom: 14 }}>
        Showing {filtered.length} matching medicines
      </div>

      <div className="product-grid">
        {filtered.map(med => (
          <ProductCard key={med.id} medicine={med} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}
