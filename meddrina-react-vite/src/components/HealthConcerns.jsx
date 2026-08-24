import React from 'react';

const CONCERNS = [
  { id: 'all', name: 'All Medicines', badge: '16 In-Stock', isAll: true },
  { id: 'Fever & Pain Relief', name: 'Fever & Pain', badge: '10 Min Relief', img: '/images/cat_fever.jpg' },
  { id: 'Cold & Allergy', name: 'Cold & Cough', badge: 'Syrups & Lozenges', img: '/images/cat_cold.jpg' },
  { id: 'Vitamins & Supplements', name: 'Vitamins & Care', badge: 'Daily Immunity', img: '/images/cat_vitamins.jpg' },
  { id: 'First Aid & Skin Care', name: 'First Aid & Pain', badge: 'Sprays & Bandages', img: '/images/cat_firstaid.jpg' },
  { id: 'Digestion & Stomach', name: 'Stomach & Gas', badge: 'Antacids & Gels', img: '/images/digene.jpg' },
  { id: 'Antibiotics', name: 'Antibiotics (Rx)', badge: 'Rx Required', img: '/images/amoxyclav.jpg' },
  { id: 'Diabetes & Heart Care', name: 'Cardiac & Diabetes', badge: 'Maintenance', img: '/images/glycomet.jpg' }
];

export default function HealthConcerns({ activeCategory, onSelectCategory }) {
  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-heading">Shop by Health Concern</h2>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
            Curated therapeutic categories with instant 10-min delivery
          </div>
        </div>
        <span style={{ fontSize: 13, color: '#0c831f', fontWeight: 700 }}>
          Click to filter instantly →
        </span>
      </div>

      <div className="health-concern-grid">
        {CONCERNS.map((c) => (
          <div
            key={c.id}
            className={`concern-tile ${activeCategory === c.id ? 'active' : ''}`}
            onClick={() => onSelectCategory(c.id)}
          >
            {c.isAll ? (
              <div 
                className="concern-img" 
                style={{ background: '#e8f7ea', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}
              >
                🟢
              </div>
            ) : (
              <img src={c.img} alt={c.name} className="concern-img" />
            )}
            <div className="concern-name">{c.name}</div>
            <div className="concern-badge">{c.badge}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
