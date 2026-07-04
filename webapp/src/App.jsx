import React, { useState, useEffect } from 'react';
import axios from 'axios';
import WebApp from '@twa-dev/sdk';

// Import Pages
import Home from './pages/Home';
import Category from './pages/Category';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import OrderStatus from './pages/OrderStatus';
import AdminPanel from './pages/AdminPanel';

// Configure Axios
axios.defaults.baseURL = 'http://localhost:8000';

const App = () => {
  // Navigation screen state: home | category | cart | checkout | payment | status | admin
  const [screen, setScreen] = useState('home');
  
  // Menu items data
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  
  // Shopping Cart state
  const [cart, setCart] = useState([]);
  
  // Order context
  const [orderId, setOrderId] = useState(null);
  
  // App states
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Browser vs Telegram mock states
  const tg = window.Telegram?.WebApp || WebApp;
  const isInsideTelegram = !!window.Telegram?.WebApp?.initData;
  
  const [devUserType, setDevUserType] = useState('admin'); // 'client' or 'admin'
  const [initData, setInitData] = useState('');

  // 1. Initialize Telegram WebApp or local developer session
  useEffect(() => {
    tg.ready();
    tg.expand();

    let queryStr = '';
    if (isInsideTelegram) {
      queryStr = tg.initData;
    } else {
      // Mock session for desktop browser testing
      const mockUserId = devUserType === 'admin' ? 7715140982 : 987654321;
      const mockUserName = devUserType === 'admin' ? 'barokat_admin' : 'mijoz_barokat';
      const mockFullName = devUserType === 'admin' ? 'Aliyor Admin' : 'Hasan Mijoz';
      
      const mockUser = {
        id: mockUserId,
        first_name: mockFullName,
        username: mockUserName,
        language_code: 'uz'
      };
      
      queryStr = `query_id=AAH_mock&user=${encodeURIComponent(JSON.stringify(mockUser))}&auth_date=1625000000&hash=mock_hash`;
    }
    setInitData(queryStr);
  }, [isInsideTelegram, devUserType]);

  // 2. Fetch menu details and check administrative privileges
  useEffect(() => {
    if (!initData) return;

    const loadAppData = async () => {
      setLoading(true);
      try {
        // Fetch Categories
        const catRes = await axios.get('/api/menu/categories');
        setCategories(catRes.data);
        if (catRes.data.length > 0 && !selectedCategoryId) {
          setSelectedCategoryId(catRes.data[0].id);
        }

        // Fetch Products
        const prodRes = await axios.get('/api/menu/products');
        setProducts(prodRes.data);

        // Check if user is an admin by probing the admin orders endpoint
        try {
          await axios.get('/api/admin/orders', {
            headers: { 'X-Telegram-Init-Data': initData }
          });
          setIsAdmin(true);
        } catch {
          setIsAdmin(false);
          // If they were on the admin screen but are no longer admin, redirect home
          if (screen === 'admin') setScreen('home');
        }
      } catch (err) {
        console.error("Error loading app data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadAppData();
  }, [initData]);

  // Cart operations
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prevCart, { product, qty: 1 }];
    });
  };

  const removeFromCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product.id === product.id);
      if (!existingItem) return prevCart;
      if (existingItem.qty === 1) {
        return prevCart.filter((item) => item.product.id !== product.id);
      }
      return prevCart.map((item) =>
        item.product.id === product.id ? { ...item, qty: item.qty - 1 } : item
      );
    });
  };

  const clearCart = () => setCart([]);
  
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Render the current screen
  const renderScreen = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column' }}>
          <div style={{ fontSize: '40px', animation: 'spin 2s linear infinite' }}>🍛</div>
          <p style={{ marginTop: '12px', color: 'var(--text-muted)', fontWeight: '550' }}>
            Barokat dasturxoni yuklanmoqda...
          </p>
        </div>
      );
    }

    switch (screen) {
      case 'home':
        return (
          <Home 
            categories={categories} 
            onSelectCategory={setSelectedCategoryId} 
            setScreen={setScreen} 
          />
        );
      case 'category':
        return (
          <Category
            categories={categories}
            products={products}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={setSelectedCategoryId}
            cart={cart}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
            setScreen={setScreen}
          />
        );
      case 'cart':
        return (
          <Cart
            cart={cart}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
            cartTotal={cartTotal}
            setScreen={setScreen}
          />
        );
      case 'checkout':
        return (
          <Checkout
            cart={cart}
            cartTotal={cartTotal}
            setScreen={setScreen}
            setOrderId={setOrderId}
            clearCart={clearCart}
            initData={initData}
          />
        );
      case 'payment':
        return (
          <Payment 
            orderId={orderId} 
            setScreen={setScreen} 
            initData={initData} 
          />
        );
      case 'status':
        return (
          <OrderStatus 
            initData={initData} 
            setScreen={setScreen} 
            setOrderId={setOrderId}
          />
        );
      case 'admin':
        return isAdmin ? (
          <AdminPanel initData={initData} />
        ) : (
          <div style={{ padding: '20px', textAlign: 'center' }}>Ruxsat berilmagan!</div>
        );
      default:
        return <Home categories={categories} onSelectCategory={setSelectedCategoryId} setScreen={setScreen} />;
    }
  };

  return (
    <div className="app-container">
      {/* Dev Mode Banner toolbar (only outside Telegram) */}
      {!isInsideTelegram && (
        <div style={{ 
          backgroundColor: '#2D3748', 
          color: '#fff', 
          padding: '8px 12px', 
          fontSize: '12px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '2px solid var(--color-gold)'
        }}>
          <div>⚙️ <strong>DEV TOOLBAR:</strong> Browser rejim</div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button 
              onClick={() => setDevUserType('client')} 
              style={{
                backgroundColor: devUserType === 'client' ? 'var(--color-primary)' : '#4A5568',
                color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '10px'
              }}
            >
              Mijoz
            </button>
            <button 
              onClick={() => setDevUserType('admin')} 
              style={{
                backgroundColor: devUserType === 'admin' ? 'var(--color-primary)' : '#4A5568',
                color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '10px'
              }}
            >
              Admin
            </button>
          </div>
        </div>
      )}

      {/* Ornament strip */}
      <div className="national-ornament" />

      {/* Sticky Header */}
      <header className="app-header">
        <div className="header-brand">
          <div style={{ fontSize: '24px' }}>🍛</div>
          <div className="header-title">Barokat</div>
        </div>
        
        {isAdmin && screen !== 'admin' && (
          <button 
            onClick={() => setScreen('admin')}
            style={{
              backgroundColor: 'rgba(0, 107, 118, 0.1)',
              border: '1px solid var(--color-primary)',
              color: 'var(--color-primary)',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🛡 Admin
          </button>
        )}
      </header>

      {/* Main Screen Content */}
      <main style={{ flex: 1 }}>
        {renderScreen()}
      </main>

      {/* Bottom Navigation Navbar */}
      {screen !== 'checkout' && screen !== 'payment' && (
        <nav className="bottom-nav">
          <button className={`nav-item ${screen === 'home' || screen === 'category' ? 'active' : ''}`} onClick={() => setScreen('home')}>
            <span className="nav-icon">🏡</span>
            <span>Menyu</span>
          </button>
          
          <button className={`nav-item ${screen === 'cart' ? 'active' : ''}`} onClick={() => setScreen('cart')}>
            <span className="nav-icon">🛒</span>
            <span>Savat</span>
            {cartCount > 0 && <span className="badge">{cartCount}</span>}
          </button>
          
          <button className={`nav-item ${screen === 'status' ? 'active' : ''}`} onClick={() => setScreen('status')}>
            <span className="nav-icon">🚗</span>
            <span>Buyurtmalarim</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;
