import React from 'react';

const Home = ({ categories, onSelectCategory, setScreen }) => {
  return (
    <div style={{ padding: '16px' }}>
      {/* Hero Welcome banner */}
      <div 
        className="card" 
        style={{ 
          background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)', 
          color: '#fff',
          textAlign: 'center',
          padding: '24px 16px',
          border: 'none',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '100px',
          height: '100px',
          borderRadius: '50%',
          border: '2px solid rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none'
        }} />
        
        <h2 style={{ color: '#fff', fontSize: '28px', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>
          Barokat Restorani
        </h2>
        <p style={{ fontStyle: 'italic', fontSize: '13px', color: 'rgba(255, 255, 255, 0.85)', maxWidth: '80%', margin: '0 auto 16px' }}>
          «Lagan to'la lazzat, xonadoningizga baraka!»
        </p>
        <div style={{ 
          display: 'inline-block', 
          padding: '4px 12px', 
          borderRadius: '12px', 
          backgroundColor: 'rgba(255, 255, 255, 0.15)',
          fontSize: '11px',
          fontWeight: '550'
        }}>
          🚕 Buyurtmalar taksi orqali yetkaziladi
        </div>
      </div>

      <h3 style={{ margin: '16px 0 12px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>✨</span> Taomlar Menyusi
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {categories.map((category) => (
          <div 
            key={category.id} 
            className="card"
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'center', 
              alignItems: 'center', 
              padding: '20px 12px', 
              textAlign: 'center', 
              cursor: 'pointer',
              borderBottom: '4px solid var(--color-accent)'
            }}
            onClick={() => {
              onSelectCategory(category.id);
              setScreen('category');
            }}
          >
            <div style={{ 
              width: '56px', 
              height: '56px', 
              borderRadius: '50%', 
              backgroundColor: 'rgba(0, 107, 118, 0.08)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '24px',
              marginBottom: '10px'
            }}>
              {category.name.includes("Osh") ? "🍛" : 
               category.name.includes("Shashlik") ? "🍢" : 
               category.name.includes("Manti") ? "🥟" : 
               category.name.includes("Sho'rva") ? "🥣" : 
               category.name.includes("Ichimlik") ? "🍵" : "🍰"}
            </div>
            <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-main)' }}>
              {category.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
