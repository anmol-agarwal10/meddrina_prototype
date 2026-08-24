import React from 'react';
import { Bolt, FileText, ArrowRight } from 'lucide-react';

export default function HeroBanner({ onNavigate }) {
  return (
    <div className="top-hero-banner">
      <div className="banner-left-text">
        <div className="banner-pill-tag">
          <Bolt size={14} fill="#000000" /> 10 MIN MEDICINE DELIVERY
        </div>
        <h1 className="banner-headline">
          Express Medicine Delivery From Licensed Local Pharmacies
        </h1>
        <p className="banner-subhead">
          Flat <strong style={{ color: '#f7e114' }}>20% OFF</strong> on your first order with code <strong style={{ color: '#f7e114' }}>MED20</strong> • 100% genuine guaranteed medicines delivered in minutes.
        </p>
        <div className="banner-cta-group">
          <button 
            className="btn-banner-main"
            onClick={() => onNavigate('cart')}
          >
            <FileText size={16} color="#0c831f" />
            <span>Upload Doctor Prescription</span>
          </button>
          <button 
            className="btn-banner-ghost"
            onClick={() => onNavigate('search')}
          >
            <span>Browse 500k+ Medicines</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className="banner-right-photo-frame">
        <img 
          src="/images/meddrina_hero_banner.jpg" 
          alt="Meddrina 10 Min Medicine Delivery to Doorstep" 
        />
      </div>
    </div>
  );
}
