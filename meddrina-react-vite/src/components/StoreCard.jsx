import React from 'react';
import { Bolt, CheckCircle2 } from 'lucide-react';

export default function StoreCard({ store, onNavigate }) {
  return (
    <div className="store-card">
      <div className="store-cover-wrap">
        <img src={store.banner_url} alt={store.store_name} className="store-cover-img" />
        <div className="store-dist-badge">
          <Bolt size={12} color="#f7e114" style={{ display: 'inline', marginRight: 2 }} />
          {store.delivery_time_mins} MINS ({store.distance_km} km)
        </div>
      </div>

      <div className="store-body">
        <div className="store-title-row">
          <div>
            <div className="store-name-text">{store.store_name}</div>
            <div className="store-sub-text">
              License: <strong>{store.license_number}</strong> • {store.address}
            </div>
          </div>
          <div className="store-rating-badge">
            ⭐ {store.rating}
          </div>
        </div>

        <div className="store-footer-row">
          <span className="verified-seal">
            <CheckCircle2 size={12} style={{ display: 'inline', marginRight: 3 }} />
            GOVT LICENSE VERIFIED
          </span>
          <button 
            style={{ background: 'transparent', border: 'none', fontSize: 12, fontWeight: 700, color: '#0c831f', cursor: 'pointer' }}
            onClick={() => onNavigate('search')}
          >
            Browse Store Stock →
          </button>
        </div>
      </div>
    </div>
  );
}
