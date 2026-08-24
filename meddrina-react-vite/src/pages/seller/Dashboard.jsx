import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Store, TrendingUp, Package, ShieldCheck, ArrowRight, Printer, Database, Sparkles } from 'lucide-react';

export default function Dashboard({ onNavigate }) {
  const { user, login } = useAuth();
  const { medicines, posBills, orders } = useCart();

  const totalMedicines = medicines.length;
  const inStockCount = medicines.filter(m => m.stock_quantity > 0).length;
  const totalBills = posBills.length;
  const totalPosRevenue = posBills.reduce((sum, b) => sum + b.total_amount, 0);

  const isSeller = user && user.role === 'seller';

  return (
    <div className="container" style={{ marginTop: 24, marginBottom: 48 }}>
      
      {/* Demo helper banner if guest or buyer */}
      {!isSeller && (
        <div style={{ background: '#e8f7ea', border: '1.5px solid #86efac', borderRadius: 14, padding: '12px 18px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#14532d', fontWeight: 700 }}>
            <Sparkles size={18} color="#0c831f" /> You are previewing the Pharmacy Partner Store Portal.
          </div>
          <button 
            className="demo-pill-btn" 
            style={{ background: '#0c831f', color: '#ffffff', fontWeight: 800 }}
            onClick={() => login('apollo@medexpress.com', 'seller123')}
          >
            Switch to Apollo Chemist Account
          </button>
        </div>
      )}

      {/* Store Header */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 20, padding: 28, marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, boxShadow: 'var(--shadow-card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 54, height: 54, background: '#e8f7ea', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0c831f' }}>
            <Store size={28} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#0f172a' }}>
              {user?.store_name || 'Apollo Pharmacy - Indiranagar'}
            </h1>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
              Govt. Drug License: <strong>{user?.license_number || 'DL-KA-2026-998811'}</strong> • Bengaluru 560001
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button 
            className="cart-pill-btn"
            style={{ background: '#0c831f' }}
            onClick={() => onNavigate('seller_import_csv')}
          >
            <Database size={16} /> Bulk DB Importer
          </button>
          <button 
            className="cart-pill-btn"
            style={{ background: '#2563eb' }}
            onClick={() => onNavigate('seller_pos')}
          >
            <Printer size={16} /> Open POS Cashier Counter
          </button>
          <button 
            className="cart-pill-btn"
            style={{ background: '#334155' }}
            onClick={() => onNavigate('seller_inventory')}
          >
            <Package size={16} /> Manage Inventory
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18, marginBottom: 32 }}>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow-card)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Active Catalog</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#0f172a', margin: '4px 0' }}>{totalMedicines} Items</div>
          <div style={{ fontSize: 12, color: '#166534', fontWeight: 700 }}>{inStockCount} currently in stock</div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow-card)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>POS Counter Bills</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#2563eb', margin: '4px 0' }}>{totalBills} Bills</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>₹{totalPosRevenue.toFixed(2)} in-store revenue</div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow-card)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Online 10-Min Orders</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#0c831f', margin: '4px 0' }}>{orders.length} Orders</div>
          <div style={{ fontSize: 12, color: '#166534', fontWeight: 700 }}>Auto-dispatched via Meddrina Express</div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow-card)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Compliance Status</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#166534', margin: '4px 0' }}>Verified Partner</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>GST & Thermal invoice compliant</div>
        </div>
      </div>

      {/* Recent POS Bills Table */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow-card)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>Recent POS Cashier Transactions</h2>
          <button 
            style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
            onClick={() => onNavigate('seller_pos')}
          >
            + Create New Bill →
          </button>
        </div>

        {posBills.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
            No in-store cashier bills recorded yet. Use the <strong>Open POS Cashier Counter</strong> button above to create live counter bills!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="pos-table">
              <thead>
                <tr>
                  <th>Bill ID</th>
                  <th>Date & Time</th>
                  <th>Customer</th>
                  <th>Payment</th>
                  <th>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {posBills.map(bill => (
                  <tr key={bill.bill_number}>
                    <td style={{ fontWeight: 800, color: '#0c831f' }}>{bill.bill_number}</td>
                    <td style={{ fontSize: 12, color: '#64748b' }}>{bill.created_at}</td>
                    <td>{bill.customer_name} ({bill.customer_phone})</td>
                    <td><span className="delivery-pill">{bill.payment_mode}</span></td>
                    <td style={{ fontWeight: 800, fontSize: 15 }}>₹{bill.total_amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
