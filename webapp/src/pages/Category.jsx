import React from 'react';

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
      <div className="categories-scroll" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h2 style={{ fontSize: '20px' }}>{currentCategory?.name || "Taomlar"}</h2>
          <button 
            onClick={() => setScreen('home')} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--color-primary)', 
              fontWeight: '600', 
              fontSize: '13px', 
              cursor: 'pointer' 
            }}
          >
            ↩ Bosh sahifa
          </button>
        </div>

        {categoryProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
            Bu bo'limda hozircha taomlar mavjud emas.
          </div>
        ) : (
          categoryProducts.map((prod) => {
            const qty = getCartItemQty(prod.id);
            return (
              <div key={prod.id} className="menu-card" style={{ opacity: prod.is_available ? 1 : 0.6 }}>
                <img 
                  src={prod.image_url || 'https://raw.githubusercontent.com/barokat-restaurant/assets/main/food-placeholder.jpg'} 
                  alt={prod.name} 
                  className="menu-card-img"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&auto=format&fit=crop&q=60';
                  }}
                />
                
                <div className="menu-card-content">
                  <div>
                    <div className="menu-card-title">{prod.name}</div>
                    <div className="menu-card-desc">{prod.description}</div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <div className="menu-card-price">{prod.price.toLocaleString()} so'm</div>
                    
                    {!prod.is_available ? (
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', backgroundColor: '#E2E8F0', padding: '3px 8px', borderRadius: '10px', fontWeight: '600' }}>
                        Tugagan
                      </span>
                    ) : qty > 0 ? (
                      <div className="qty-selector">
                        <button className="qty-btn" onClick={() => removeFromCart(prod)}>−</button>
                        <span style={{ fontWeight: '700', fontSize: '14px', minWidth: '16px', textAlign: 'center' }}>{qty}</span>
                        <button className="qty-btn" onClick={() => addToCart(prod)}>+</button>
                      </div>
                    ) : (
                      <button className="add-btn" onClick={() => addToCart(prod)}>+</button>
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
