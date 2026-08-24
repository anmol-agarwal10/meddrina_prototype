import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Bolt, MapPin, Search, ShoppingCart, LogOut, Store, ShieldCheck, User, X } from 'lucide-react';

export default function Navbar({ onNavigate, currentPage }) {
  const { user, logout } = useAuth();
  const { cartCount, pincode, setPincode, medicines } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);

  const filteredMedicines = searchTerm.trim()
    ? medicines.filter(m => 
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        m.generic_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.category.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 6)
    : [];

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePincodePrompt = () => {
    const val = prompt('Enter your 6-digit delivery pincode:', pincode);
    if (val && val.trim().length >= 6) {
      setPincode(val.trim());
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      setShowDropdown(false);
      onNavigate('search');
    }
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        
        {/* Brand Logo */}
        <div 
          className="brand-wrapper" 
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('home')}
        >
          <div className="brand-logo-icon">
            <Bolt size={22} fill="var(--blinkit-yellow)" color="var(--blinkit-yellow)" />
          </div>
          <div>
            <div className="brand-title">meddrina</div>
            <div className="brand-tagline">Largest Regional Medicine DB & 10 Min Delivery</div>
          </div>
        </div>

        {/* Location / Pincode Selector */}
        <div className="location-btn" onClick={handlePincodePrompt}>
          <MapPin size={18} color="#0c831f" />
          <div>
            <div className="delivery-timer">
              Delivery in 10 mins <Bolt size={14} fill="#eab308" color="#eab308" />
            </div>
            <div className="location-address">
              Bengaluru, Pincode {pincode} ▾
            </div>
          </div>
        </div>

        {/* Global Search Bar Container */}
        <div className="search-container" ref={searchRef}>
          <Search className="search-icon-pos" size={16} />
          <input
            type="text"
            className="search-bar"
            placeholder='Search 500,000+ medicines, salts "dolo 650", "paracetamol"...'
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={handleKeyDown}
          />

          {searchTerm && (
            <button 
              className="search-clear-btn" 
              onClick={() => {
                setSearchTerm('');
                setShowDropdown(false);
              }}
            >
              <X size={16} />
            </button>
          )}

          {showDropdown && searchTerm.trim() && (
            <div className="autocomplete-box">
              {filteredMedicines.length === 0 ? (
                <div style={{ padding: '20px 16px', textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                  No regional medicine matches for "<strong>{searchTerm}</strong>".<br />
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Try searching generic salt names like "Paracetamol" or "Cetirizine"</span>
                </div>
              ) : (
                <>
                  {filteredMedicines.map(med => (
                    <div 
                      key={med.id} 
                      className="ac-row"
                      onClick={() => {
                        setShowDropdown(false);
                        setSearchTerm('');
                        onNavigate('medicine_detail', med.id);
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
                        <img src={med.image_icon} alt={med.name} className="ac-thumb" />
                        <div style={{ overflow: 'hidden' }}>
                          <div className="ac-name">{med.name}</div>
                          <div className="ac-meta">{med.generic_name} • {med.dosage_form}</div>
                        </div>
                      </div>
                      <div className="ac-price">₹{med.default_mrp}</div>
                    </div>
                  ))}
                  
                  <div 
                    className="ac-footer-btn"
                    onClick={() => {
                      setShowDropdown(false);
                      onNavigate('search');
                    }}
                  >
                    View All Matching Results in 500k+ Master DB →
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* User Navigation Actions */}
        <div className="nav-actions">
          {user ? (
            <>
              {user.role === 'seller' && (
                <>
                  <button className="btn-nav-link" style={{ color: '#0c831f' }} onClick={() => onNavigate('seller_dashboard')}>
                    <Store size={16} /> Store Portal
                  </button>
                  <button className="btn-nav-link" style={{ color: '#2563eb' }} onClick={() => onNavigate('seller_pos')}>
                    <Bolt size={16} /> Live POS
                  </button>
                </>
              )}
              {user.role === 'admin' && (
                <button className="btn-nav-link" style={{ color: '#dc2626' }} onClick={() => onNavigate('admin_dashboard')}>
                  <ShieldCheck size={16} /> Admin
                </button>
              )}
              {user.role === 'buyer' && (
                <button className="btn-nav-link" onClick={() => onNavigate('orders')}>
                  <User size={16} /> My Orders
                </button>
              )}

              <span style={{ fontWeight: 700, fontSize: 13, color: '#4b5563' }}>
                Hi, {user.name.split(' ')[0]}
              </span>
              <button 
                className="btn-nav-link" 
                style={{ color: '#ef4444', padding: '6px 10px' }} 
                onClick={logout}
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <button className="btn-nav-link" onClick={() => onNavigate('login')}>
                Login
              </button>
              <button className="btn-nav-link" onClick={() => onNavigate('buyer_signup')}>
                Sign Up
              </button>
              <button 
                className="btn-nav-link" 
                style={{ background: '#f1f5f9', borderRadius: 8 }}
                onClick={() => onNavigate('pharmacy_signup')}
              >
                <Store size={15} color="#0c831f" /> Pharmacy Sign Up
              </button>
            </>
          )}

          {/* Cart Button Pill */}
          <button className="cart-pill-btn" onClick={() => onNavigate('cart')}>
            <ShoppingCart size={17} />
            <span>My Cart</span>
            <span className="cart-counter">{cartCount}</span>
          </button>
        </div>

      </div>
    </header>
  );
}
