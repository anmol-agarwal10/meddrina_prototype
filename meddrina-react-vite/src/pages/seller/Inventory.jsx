import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { Plus, Search, Edit3, ArrowLeft, Check } from 'lucide-react';

export default function Inventory({ onNavigate }) {
  const { medicines, setMedicines } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState(0);
  const [editPrice, setEditPrice] = useState(0);

  const [newName, setNewName] = useState('');
  const [newGeneric, setNewGeneric] = useState('');
  const [newCategory, setNewCategory] = useState('Fever & Pain Relief');
  const [newMrp, setNewMrp] = useState('');
  const [newStock, setNewStock] = useState('');

  const filtered = medicines.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.generic_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.batch_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartEdit = (med) => {
    setEditingId(med.id);
    setEditStock(med.stock_quantity);
    setEditPrice(med.default_mrp);
  };

  const handleSaveEdit = (medId) => {
    setMedicines(prev => prev.map(m => {
      if (m.id === medId) {
        return {
          ...m,
          stock_quantity: Number(editStock),
          default_mrp: Number(editPrice)
        };
      }
      return m;
    }));
    setEditingId(null);
  };

  const handleAddMedicine = (e) => {
    e.preventDefault();
    if (!newName || !newMrp) return;

    const newMed = {
      id: Date.now(),
      name: newName,
      generic_name: newGeneric || 'Generic Medicine',
      manufacturer: 'Local Pharma Distributor',
      category: newCategory,
      dosage_form: 'Tablet',
      default_mrp: Number(newMrp),
      is_prescription_required: false,
      image_icon: '/images/dolo650.jpg',
      stock_quantity: Number(newStock) || 50,
      batch_number: `AP-2024-${Date.now().toString().slice(-4)}`,
      description: 'Newly added store inventory stock item.'
    };

    setMedicines(prev => [newMed, ...prev]);
    setNewName('');
    setNewGeneric('');
    setNewMrp('');
    setNewStock('');
    alert(`Successfully added ${newMed.name} to pharmacy inventory!`);
  };

  return (
    <div className="container" style={{ marginTop: 24, marginBottom: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <button 
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, cursor: 'pointer' }}
          onClick={() => onNavigate('seller_dashboard')}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <button 
          className="cart-pill-btn"
          style={{ background: '#2563eb' }}
          onClick={() => onNavigate('seller_pos')}
        >
          Open Cloud POS Counter →
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        
        {/* Left Side: Inventory Table */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 900, color: '#0f172a' }}>Pharmacy Inventory Manager</h1>
              <span style={{ fontSize: 12, color: '#64748b' }}>Live stock synced across in-store POS and 10-minute online orders</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#0c831f' }}>{medicines.length} Medicines</span>
          </div>

          <input 
            type="text"
            className="search-bar"
            style={{ marginBottom: 16 }}
            placeholder="Search your inventory by name, salt, or batch..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div style={{ maxHeight: 600, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 10 }}>
            <table className="pos-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Stock Qty</th>
                  <th>Selling Price (₹)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(med => (
                  <tr key={med.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{med.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{med.generic_name} • {med.batch_number}</div>
                    </td>
                    <td><span className="otc-pill">{med.category}</span></td>
                    <td>
                      {editingId === med.id ? (
                        <input 
                          type="number" 
                          value={editStock} 
                          onChange={(e) => setEditStock(e.target.value)}
                          style={{ width: 60, padding: 4, borderRadius: 4, border: '1px solid #0c831f' }}
                        />
                      ) : (
                        <strong style={{ color: med.stock_quantity > 0 ? '#166534' : '#dc2626' }}>
                          {med.stock_quantity}
                        </strong>
                      )}
                    </td>
                    <td>
                      {editingId === med.id ? (
                        <input 
                          type="number" 
                          value={editPrice} 
                          onChange={(e) => setEditPrice(e.target.value)}
                          style={{ width: 70, padding: 4, borderRadius: 4, border: '1px solid #0c831f' }}
                        />
                      ) : (
                        <strong>₹{med.default_mrp}</strong>
                      )}
                    </td>
                    <td>
                      {editingId === med.id ? (
                        <button 
                          className="demo-pill-btn" 
                          style={{ background: 'var(--blinkit-green)', color: '#fff' }}
                          onClick={() => handleSaveEdit(med.id)}
                        >
                          <Check size={12} style={{ display: 'inline', marginRight: 2 }} /> Save
                        </button>
                      ) : (
                        <button 
                          className="demo-pill-btn" 
                          style={{ background: '#f1f5f9', color: '#0f172a', borderColor: '#cbd5e1' }}
                          onClick={() => handleStartEdit(med)}
                        >
                          <Edit3 size={12} style={{ display: 'inline', marginRight: 2 }} /> Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Quick Add Medicine Form */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow-card)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>
            + Add Stock Item
          </h2>

          <form onSubmit={handleAddMedicine}>
            <div className="form-group">
              <label className="form-label">Brand Medicine Name</label>
              <input type="text" className="form-input" placeholder="e.g. Dolo 650" value={newName} onChange={(e) => setNewName(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label">Generic Salt Composition</label>
              <input type="text" className="form-input" placeholder="e.g. Paracetamol 650mg" value={newGeneric} onChange={(e) => setNewGeneric(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Therapeutic Category</label>
              <select className="form-input" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                <option value="Fever & Pain Relief">Fever & Pain Relief</option>
                <option value="Cold & Allergy">Cold & Allergy</option>
                <option value="Antibiotics">Antibiotics</option>
                <option value="Digestion & Stomach">Digestion & Stomach</option>
                <option value="Diabetes & Heart Care">Diabetes & Heart Care</option>
                <option value="Vitamins & Supplements">Vitamins & Supplements</option>
                <option value="First Aid & Skin Care">First Aid & Skin Care</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Selling MRP (₹)</label>
                <input type="number" step="0.1" className="form-input" placeholder="30.00" value={newMrp} onChange={(e) => setNewMrp(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Stock Qty</label>
                <input type="number" className="form-input" placeholder="100" value={newStock} onChange={(e) => setNewStock(e.target.value)} required />
              </div>
            </div>

            <button type="submit" className="cart-pill-btn" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}>
              <Plus size={16} /> Add to Live Inventory
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
