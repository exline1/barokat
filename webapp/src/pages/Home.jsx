import React from 'react';
import { 
  ChefHat, 
  Flame, 
  Soup, 
  Coffee, 
  Leaf, 
  UtensilsCrossed, 
  Utensils,
  Sparkles,
  Truck
} from 'lucide-react';
import { getFoodImage } from '../constants/foodImages';

const getCategoryIcon = (name) => {
  const nameLower = (name || '').toLowerCase();
  if (nameLower.includes('osh') || nameLower.includes('palov')) return <ChefHat size={24} className="text-gold" />;
  if (nameLower.includes('kabob') || nameLower.includes('shashlik')) return <Flame size={24} style={{ color: '#E05545' }} />;
  if (nameLower.includes('sho\'rva') || nameLower.includes('soup') || nameLower.includes('shorva')) return <Soup size={24} style={{ color: '#38BDF8' }} />;
  if (nameLower.includes('manti') || nameLower.includes('chuchvara') || nameLower.includes('somsa') || nameLower.includes('non')) return <UtensilsCrossed size={24} className="text-gold" />;
  if (nameLower.includes('salat') || nameLower.includes('achichuk')) return <Leaf size={24} style={{ color: '#4ADE80' }} />;
  if (nameLower.includes('ichimlik') || nameLower.includes('choy') || nameLower.includes('sharbat')) return <Coffee size={24} style={{ color: '#FB923C' }} />;
  return <Utensils size={24} />;
};

const getCategoryKeywords = (name) => {
  const nameLower = (name || '').toLowerCase();
  if (nameLower.includes('osh') || nameLower.includes('palov')) return 'palov';
  if (nameLower.includes('kabob') || nameLower.includes('shashlik')) return 'kabob';
  if (nameLower.includes('sho\'rva') || nameLower.includes('soup') || nameLower.includes('shorva')) return 'shorva';
  if (nameLower.includes('manti') || nameLower.includes('chuchvara')) return 'manti';
  if (nameLower.includes('somsa')) return 'somsa';
  if (nameLower.includes('non')) return 'non';
  if (nameLower.includes('salat') || nameLower.includes('achichuk')) return 'salat';
  if (nameLower.includes('ichimlik') || nameLower.includes('choy')) return 'choy';
  return 'default';
};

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
          padding: '28px 16px',
          border: 'none',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(27, 107, 90, 0.15)'
        }}
      >
        <div style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '100px',
          height: '100px',
          borderRadius: '50%',
          border: '2px solid rgba(255, 255, 255, 0.08)',
          pointerEvents: 'none'
        }} />
        
        <h2 style={{ color: '#fff', fontSize: '28px', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>
          Barokat Restorani
        </h2>
        <p style={{ fontStyle: 'italic', fontSize: '13px', color: 'rgba(255, 255, 255, 0.85)', maxWidth: '80%', margin: '0 auto 16px' }}>
          «Lagan to'la lazzat, xonadoningizga baraka!»
        </p>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center',
          gap: '6px',
          padding: '6px 14px', 
          borderRadius: '20px', 
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          fontSize: '11px',
          fontWeight: '550'
        }}>
          <Truck size={14} /> Buyurtmalar taksi orqali yetkaziladi
        </div>
      </div>

      <h3 style={{ margin: '20px 0 14px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)' }}>
        <Sparkles size={18} className="text-gold" /> Taomlar Menyusi
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {categories.map((category) => {
          const keyword = getCategoryKeywords(category.name);
          const bgImage = getFoodImage(keyword);
          return (
            <div 
              key={category.id} 
              className="glass-card"
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                padding: '0', 
                overflow: 'hidden',
                cursor: 'pointer',
                borderBottom: '4px solid var(--color-accent)',
                height: '150px',
                position: 'relative'
              }}
              onClick={() => {
                onSelectCategory(category.id);
                setScreen('category');
              }}
            >
              {/* Category thumbnail background */}
              <div style={{
                height: '80px',
                width: '100%',
                backgroundImage: `url(${bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative'
              }}>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.4))'
                }} />
                
                {/* Icon wrapper badge */}
                <div style={{ 
                  position: 'absolute',
                  bottom: '-16px',
                  left: '12px',
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '50%', 
                  backgroundColor: 'var(--color-bg)', 
                  border: '2px solid var(--color-accent)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                  zIndex: 2
                }}>
                  {getCategoryIcon(category.name)}
                </div>
              </div>

              {/* Title & Info */}
              <div style={{ 
                padding: '20px 12px 10px', 
                flex: 1, 
                display: 'flex', 
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'transparent'
              }}>
                <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--color-text-primary)' }}>
                  {category.name}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Home;
