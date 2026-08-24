import React from 'react';
import { Database, Bolt, ShieldCheck, Store, UserCheck } from 'lucide-react';

export default function AboutContainer() {
  return (
    <div className="meddrina-about-container">
      <div className="about-header-row">
        <div className="about-title-badge">
          <Database size={18} color="#0c831f" />
          <span>Welcome to Meddrina</span>
        </div>
        <span className="about-tagline-pill">
          India's Largest Database of Regional Medicines
        </span>
      </div>

      <p className="about-desc-paragraph">
        <strong>Meddrina</strong> connects licensed neighborhood pharmacies with patients for lightning-fast <strong>10-minute medicine delivery</strong>. Powered by our proprietary master pharmaceutical database of over <strong>500,000+ regional medicines</strong>, generic salt compositions, and real-time cloud POS cashier synchronization, Meddrina ensures you receive genuine, temperature-controlled medications exactly when you need them.
      </p>

      <div className="about-trust-metrics">
        <div className="metric-pill-item">
          <Bolt size={16} color="var(--blinkit-green)" />
          <span className="metric-pill-text">10 Min Express Delivery</span>
        </div>
        <div className="metric-pill-item">
          <ShieldCheck size={16} color="var(--blinkit-green)" />
          <span className="metric-pill-text">100% Genuine Guaranteed</span>
        </div>
        <div className="metric-pill-item">
          <Store size={16} color="var(--blinkit-green)" />
          <span className="metric-pill-text">Verified Govt. Drug Licenses</span>
        </div>
        <div className="metric-pill-item">
          <UserCheck size={16} color="var(--blinkit-green)" />
          <span className="metric-pill-text">Pharmacist Rx Verification</span>
        </div>
      </div>
    </div>
  );
}
