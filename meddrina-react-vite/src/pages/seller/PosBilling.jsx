import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Search, Plus, Trash2, Printer, CheckCircle, ArrowLeft, UploadCloud, User, Phone, CreditCard } from 'lucide-react';

export default function PosBilling({ onNavigate }) {
  const { medicines, generatePosBill } = useCart();
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [billItems, setBillItems] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [lastGeneratedBill, setLastGeneratedBill] = useState(null);

  const filteredMedicines = medicines.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.generic_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.batch_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addItemToBill = (medicine) => {
    if (medicine.stock_quantity <= 0) {
      alert('This medicine is currently out of stock!');
      return;
    }

    setBillItems(prev => {
      const existing = prev.find(item => item.medicine_id === medicine.id);
      if (existing) {
        if (existing.quantity >= medicine.stock_quantity) {
          alert(`Cannot add more than available in-store stock (${medicine.stock_quantity})!`);
          return prev;
        }
        return prev.map(item => 
          item.medicine_id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          medicine_id: medicine.id,
          name: medicine.name,
          batch: medicine.batch_number,
          unit_price: medicine.default_mrp,
          quantity: 1
        }
      ];
    });
  };

  const removeItemFromBill = (medId) => {
    setBillItems(prev => prev.filter(i => i.medicine_id !== medId));
  };

  const updateBillQty = (medId, delta) => {
    setBillItems(prev => {
      return prev.map(i => {
        if (i.medicine_id === medId) {
          const med = medicines.find(m => m.id === medId);
          const newQty = i.quantity + delta;
          if (newQty <= 0) return null;
          if (med && newQty > med.stock_quantity) {
            alert(`Maximum available stock is ${med.stock_quantity}!`);
            return i;
          }
          return { ...i, quantity: newQty };
        }
        return i;
      }).filter(Boolean);
    });
  };

  const handleGenerateBill = (e) => {
    e.preventDefault();
    if (billItems.length === 0) {
      alert('Please add at least 1 medicine to generate the bill!');
      return;
    }

    const bill = generatePosBill({
      items: billItems,
      customerName,
      customerPhone,
      paymentMode
    });

    setLastGeneratedBill(bill);
    setBillItems([]);
    setCustomerName('');
    setCustomerPhone('');
  };

  return (
    <div className="container" style={{ marginTop: 20, marginBottom: 40 }}>
      
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button 
            style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            onClick={() => onNavigate('seller_dashboard')}
          >
            <ArrowLeft size={16} /> Portal
          </button>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 900, color: '#0f172a' }}>
              Cloud POS Cashier Billing Counter
            </h1>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              Live in-store counter billing with instant online inventory stock deduction
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            className="demo-pill-btn" 
            style={{ background: '#e8f7ea', color: '#0c831f', borderColor: '#86efac', fontWeight: 800 }}
            onClick={() => onNavigate('seller_import_csv')}
          >
            <UploadCloud size={14} style={{ display: 'inline', marginRight: 4 }} /> Bulk DB Import
          </button>
          <button 
            className="demo-pill-btn" 
            style={{ background: '#f1f5f9', color: '#0c831f', borderColor: '#cbd5e1', fontWeight: 700 }}
            onClick={() => onNavigate('seller_inventory')}
          >
            Manage Inventory
          </button>
        </div>
      </div>

      {/* POS Screen Split */}
      <div className="pos-wrapper">
        
        {/* Left Side: Real-time Catalog Search & Quick Select Table */}
        <div className="pos-catalog-panel">
          <div className="pos-search-box">
            <input 
              type="text" 
              className="search-bar"
              placeholder="Type to search medicine name, salt, or batch AP-2024-..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="pos-table-scroll">
            <table className="pos-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Batch</th>
                  <th>In-Stock</th>
                  <th>MRP</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map(med => (
                  <tr key={med.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{med.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{med.generic_name}</div>
                    </td>
                    <td style={{ fontSize: 12, fontFamily: 'monospace' }}>{med.batch_number}</td>
                    <td>
                      <span style={{ 
                        fontWeight: 800, 
                        color: med.stock_quantity > 20 ? '#166534' : med.stock_quantity > 0 ? '#b45309' : '#dc2626' 
                      }}>
                        {med.stock_quantity}
                      </span>
                    </td>
                    <td style={{ fontWeight: 800 }}>₹{med.default_mrp}</td>
                    <td>
                      <button 
                        className="btn-blinkit-add" 
                        disabled={med.stock_quantity <= 0}
                        onClick={() => addItemToBill(med)}
                      >
                        + ADD
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Active POS Cashier Bill */}
        <div className="pos-billing-panel">
          <h2 style={{ fontSize: 16, fontWeight: 800, borderBottom: '1px solid #f1f5f9', paddingBottom: 10, marginBottom: 14 }}>
            Current In-Store Bill
          </h2>

          <form onSubmit={handleGenerateBill}>
            
            {/* Bill items list */}
            <div style={{ maxHeight: 220, overflowY: 'auto', marginBottom: 14, borderBottom: '1px solid #f1f5f9' }}>
              {billItems.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                  Click <strong>+ ADD</strong> on medicines to build the customer's counter bill.
                </div>
              ) : (
                billItems.map(item => (
                  <div key={item.medicine_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f8fafc' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>₹{item.unit_price} x {item.quantity}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="btn-qty-control">
                        <button type="button" onClick={() => updateBillQty(item.medicine_id, -1)}>-</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateBillQty(item.medicine_id, 1)}>+</button>
                      </div>
                      <button type="button" style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }} onClick={() => removeItemFromBill(item.medicine_id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Customer Information (Styled Modern Inputs) */}
            <div style={{ position: 'relative', marginBottom: 10 }}>
              <User size={15} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 14 }} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: 36 }}
                placeholder="Customer Name (Optional)" 
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div style={{ position: 'relative', marginBottom: 10 }}>
              <Phone size={15} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 14 }} />
              <input 
                type="tel" 
                className="form-input" 
                style={{ paddingLeft: 36 }}
                placeholder="Customer Phone (Optional)" 
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            <div style={{ position: 'relative', marginBottom: 14 }}>
              <CreditCard size={15} color="#94a3b8" style={{ position: 'absolute', left: 12, top: 14 }} />
              <select className="form-input" style={{ paddingLeft: 36 }} value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                <option value="Cash">💵 Cash Payment</option>
                <option value="UPI">⚡ UPI / QR Code</option>
                <option value="Card">💳 Credit / Debit Card</option>
              </select>
            </div>

            {/* Total Display */}
            <div className="pos-total-display">
              <div style={{ fontSize: 11, fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>
                Total Bill Amount
              </div>
              <div className="pos-total-val">
                ₹{billItems.reduce((sum, i) => sum + (i.unit_price * i.quantity), 0).toFixed(2)}
              </div>
            </div>

            <button 
              type="submit" 
              className="cart-pill-btn" 
              style={{ width: '100%', justifyContent: 'center', background: '#2563eb', padding: 14, fontSize: 14 }}
            >
              <Printer size={16} /> Generate Bill & Sync Online Stock
            </button>
          </form>

          {/* Receipt Modal / Last Bill Summary */}
          {lastGeneratedBill && (
            <div style={{ background: '#f0faf1', border: '1px solid #86efac', borderRadius: 12, padding: 14, marginTop: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: '#14532d', fontSize: 13 }}>
                <CheckCircle size={16} color="#0c831f" /> Bill {lastGeneratedBill.bill_number} Printed!
              </div>
              <div style={{ fontSize: 12, color: '#166534', marginTop: 4 }}>
                Online stock automatically deducted in real time. Total: ₹{lastGeneratedBill.total_amount.toFixed(2)} ({lastGeneratedBill.payment_mode})
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
