import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Store, User, Mail, Phone, FileBadge, MapPin, Lock, ArrowRight } from 'lucide-react';

export default function PharmacySignup({ onNavigate }) {
  const { signupPharmacy } = useAuth();
  const [name, setName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [storePincode, setStorePincode] = useState('560001');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    signupPharmacy({
      name,
      store_name: storeName,
      email,
      phone,
      license_number: licenseNumber,
      store_address: storeAddress,
      store_pincode: storePincode,
      password
    });
    onNavigate('seller_dashboard');
  };

  return (
    <div className="container" style={{ marginTop: 36, marginBottom: 48 }}>
      <div className="auth-split-wrapper">
        
        {/* Left Side: Pharmacy Partner Value Props */}
        <div className="auth-brand-sidebar" style={{ background: 'linear-gradient(145deg, #0f4a1e 0%, #032b0a 100%)' }}>
          <div>
            <div className="auth-brand-header">
              <div className="auth-brand-icon" style={{ background: '#22c55e', color: '#ffffff' }}>
                <Store size={24} />
              </div>
              <div className="auth-brand-name">meddrina</div>
            </div>
            <div style={{ fontSize: 11, color: '#86efac', fontWeight: 800, textTransform: 'uppercase', marginTop: 4, letterSpacing: 0.5 }}>
              Pharmacy Partner Network
            </div>

            <div className="auth-value-props">
              <div className="auth-prop-item">
                <div className="auth-prop-icon" style={{ background: 'rgba(34, 197, 94, 0.25)' }}>💻</div>
                <div>
                  <div className="auth-prop-title">100% Free Cloud POS Billing</div>
                  <div className="auth-prop-desc">Modern cashier billing counter for your physical store with thermal GST receipts.</div>
                </div>
              </div>

              <div className="auth-prop-item">
                <div className="auth-prop-icon" style={{ background: 'rgba(34, 197, 94, 0.25)' }}>⚡</div>
                <div>
                  <div className="auth-prop-title">Automatic Online Inventory Sync</div>
                  <div className="auth-prop-desc">Selling in-store automatically updates your online stock so you never oversell.</div>
                </div>
              </div>

              <div className="auth-prop-item">
                <div className="auth-prop-icon" style={{ background: 'rgba(34, 197, 94, 0.25)' }}>🚀</div>
                <div>
                  <div className="auth-prop-title">Zero Setup Cost & Instant Onboarding</div>
                  <div className="auth-prop-desc">Import your medicine stock from CSV in 1-click or choose from 500,000+ master DB medicines.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-demo-box">
            <div className="auth-demo-label">
              Looking to buy medicine?
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', marginBottom: 8 }}>
              Get express 10-minute medicine delivery directly to your home.
            </div>
            <button 
              className="demo-pill-btn" 
              style={{ background: '#ffffff', color: '#0c831f', fontWeight: 800, width: '100%' }}
              onClick={() => onNavigate('buyer_signup')}
            >
              Create Customer Account →
            </button>
          </div>
        </div>

        {/* Right Side: Pharmacy Store Sign Up Form */}
        <div className="auth-form-card">
          <div className="auth-form-header">
            <h1 className="auth-form-title">Register Pharmacy Store</h1>
            <p className="auth-form-subtitle">Join Meddrina's verified neighborhood chemist network</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-icon-group">
                <label>Pharmacist / Owner Name</label>
                <User className="input-icon" size={15} />
                <input 
                  type="text" 
                  placeholder="e.g. Dr. Rajesh Kumar" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              </div>

              <div className="form-icon-group">
                <label>Pharmacy Store Name</label>
                <Store className="input-icon" size={15} />
                <input 
                  type="text" 
                  placeholder="e.g. Apollo Chemist" 
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-icon-group">
                <label>Business Email</label>
                <Mail className="input-icon" size={15} />
                <input 
                  type="email" 
                  placeholder="e.g. store@apollo.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>

              <div className="form-icon-group">
                <label>Contact Phone</label>
                <Phone className="input-icon" size={15} />
                <input 
                  type="tel" 
                  placeholder="e.g. 080-22334455" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="form-icon-group">
              <label>Govt. Drug License Number (DL No.)</label>
              <FileBadge className="input-icon" size={15} />
              <input 
                type="text" 
                placeholder="e.g. DL-KA-2026-98124" 
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                required 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
              <div className="form-icon-group">
                <label>Store Physical Address</label>
                <MapPin className="input-icon" size={15} />
                <input 
                  type="text" 
                  placeholder="Shop #12, 100ft Road, Indiranagar" 
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  required 
                />
              </div>

              <div className="form-icon-group">
                <label>Store Pincode</label>
                <input 
                  type="text" 
                  value={storePincode}
                  onChange={(e) => setStorePincode(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="form-icon-group">
              <label>Create Account Password</label>
              <Lock className="input-icon" size={15} />
              <input 
                type="password" 
                placeholder="Min. 6 characters" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <button type="submit" className="btn-auth-submit" style={{ background: '#15803d' }}>
              <span>Submit Pharmacy Registration</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-footer-text">
            Already a registered pharmacy?{' '}
            <button 
              style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, cursor: 'pointer' }}
              onClick={() => onNavigate('login')}
            >
              Sign In to Store Portal
            </button><br />
            Looking to order medicine?{' '}
            <button 
              style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 800, cursor: 'pointer' }}
              onClick={() => onNavigate('buyer_signup')}
            >
              Create Customer Account
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
