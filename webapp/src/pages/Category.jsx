import React, { useState } from 'react';
import { ArrowLeft, Plus, Minus, ChefHat } from 'lucide-react';
import { getFoodImage } from '../constants/foodImages';

function ProductImage({ src, alt }) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div 
        className="menu-card-img" 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          backgroundColor: 'rgba(27, 107, 90, 0.1)', 
          color: 'var(--color-primary)',
          width: '90px',
          height: '90px',
          borderRadius: 'var(--radius-md)',
          border: '2px solid var(--color-accent)'
        }}
      >
        <ChefHat size={32} className="loader-spinner" style={{ animation: 'none' }} />
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className="menu-card-img"
      onError={() => setHasError(true)}
    />
  );
}

const Category = ({ 
  categories, 
  products, 
  selectedCategoryId, 
  onSelectCategory, 
  cart, 
  addToCart, 
  removeFromCart,
  setScreen
}) => {
  const currentCategory = categories.find(c => c.id === selectedCategoryId);
  const categoryProducts = products.filter(p => p.category_id === selectedCategoryId);

  // Helper to find item quantity in cart
  const getCartItemQty = (productId) => {
    const item = cart.find(i => i.product.id === productId);
    return item ? item.qty : 0;
  };

  return (
    <div>
      {/* Horizontal categories scroll */}
      <div className="categories-scroll" style={{ borderBottom: '1px solid var(--glass-border)' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`category-badge ${cat.id === selectedCategoryId ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '20px', color: 'var(--color-primary)' }}>{currentCategory?.name || "Taomlar"}</h2>
          <button 
            onClick={() => setScreen('home')} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--color-primary)', 
              fontWeight: '600', 
              fontSize: '13px', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <ArrowLeft size={16} /> Bosh sahifa
          </button>
        </div>

        {categoryProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--color-text-muted)' }}>
            Bu bo'limda hozircha taomlar mavjud emas.
          </div>
        ) : (
          categoryProducts.map((prod) => {
            const qty = getCartItemQty(prod.id);
            const imageUrl = getFoodImage(prod.name, prod.image_url);
            
            return (
              <div 
                key={prod.id} 
                className="menu-card" 
                style={{ 
                  opacity: prod.is_available ? 1 : 0.6,
                  borderBottom: qty > 0 ? '2px solid var(--color-primary)' : 'var(--glass-border)'
                }}
              >
                <ProductImage src={imageUrl} alt={prod.name} />
                
                <div className="menu-card-content">
                  <div>
                    <div className="menu-card-title">{prod.name}</div>
                    <div className="menu-card-desc">{prod.description}</div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <div className="menu-card-price">{prod.price.toLocaleString('uz-UZ')} so'm</div>
                    
                    {!prod.is_available ? (
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-bg-secondary)', padding: '3px 8px', borderRadius: '10px', fontWeight: '600' }}>
                        Tugagan
                      </span>
                    ) : qty > 0 ? (
                      <div className="qty-selector">
                        <button className="qty-btn" onClick={() => removeFromCart(prod)}>
                          <Minus size={14} />
                        </button>
                        <span style={{ fontWeight: '700', fontSize: '14px', minWidth: '16px', textAlign: 'center', color: 'var(--color-text-primary)' }}>{qty}</span>
                        <button className="qty-btn" onClick={() => addToCart(prod)}>
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button className="add-btn" onClick={() => addToCart(prod)}>
                        <Plus size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Category;
