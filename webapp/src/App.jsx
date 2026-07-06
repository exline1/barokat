import React, { useState, useEffect } from 'react';
import WebApp from '@twa-dev/sdk';
import { 
  Home as HomeIcon, 
  ShoppingCart, 
  ClipboardList, 
  UtensilsCrossed, 
  ShieldAlert, 
  Loader2,
  Sun, 
  Moon
} from 'lucide-react';

// Import Context & Hook
import { useTheme } from './context/ThemeContext';
import { useTelegramUser } from './hooks/useTelegramUser';
import apiClient from './api/client';

// Import Pages
import Home from './pages/Home';
import Category from './pages/Category';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import OrderStatus from './pages/OrderStatus';
import AdminPanel from './pages/AdminPanel';

// Theme Toggle sub-component
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button onClick={toggleTheme} className="theme-toggle" aria-label="Mavzuni o'zgartirish">
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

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
  const [initData, setInitData] = useState('');

  // 1. Initialize Telegram WebApp or local developer session
  useEffect(() => {
    tg.ready();
    tg.expand();

    let queryStr = '';
    if (isInsideTelegram) {
      queryStr = tg.initData;
    } else {
      const devType = localStorage.getItem('dev_user_type') || 'admin';
      const mockUserId = devType === 'admin' ? 7715140982 : 987654321;
      const mockUserName = devType === 'admin' ? 'barokat_admin' : 'mijoz_barokat';
      const mockFullName = devType === 'admin' ? 'Aliyor Admin' : 'Hasan Mijoz';
      
      const mockUser = {
        id: mockUserId,
        first_name: mockFullName,
        username: mockUserName,
        language_code: 'uz'
      };
      
      queryStr = `query_id=AAH_mock&user=${encodeURIComponent(JSON.stringify(mockUser))}&auth_date=1625000000&hash=mock_hash`;
    }
    setInitData(queryStr);
  }, [isInsideTelegram]);

  // Dev mode change listener
  useEffect(() => {
    if (isInsideTelegram) return;
    const updateMockData = () => {
      const devType = localStorage.getItem('dev_user_type') || 'admin';
      const mockUserId = devType === 'admin' ? 7715140982 : 987654321;
      const mockUserName = devType === 'admin' ? 'barokat_admin' : 'mijoz_barokat';
      const mockFullName = devType === 'admin' ? 'Aliyor Admin' : 'Hasan Mijoz';
      
      const mockUser = {
        id: mockUserId,
        first_name: mockFullName,
        username: mockUserName,
        language_code: 'uz'
      };
      const queryStr = `query_id=AAH_mock&user=${encodeURIComponent(JSON.stringify(mockUser))}&auth_date=1625000000&hash=mock_hash`;
      setInitData(queryStr);
    };
    window.addEventListener('devUserChanged', updateMockData);
    return () => window.removeEventListener('devUserChanged', updateMockData);
  }, [isInsideTelegram]);

  // Hook-based user role detection
  const { isAdmin: hookIsAdmin } = useTelegramUser();

  // 2. Fetch menu details and check administrative privileges
  useEffect(() => {
    if (!initData) return;

    const loadAppData = async () => {
      setLoading(true);
      try {
        // Fetch Categories
        const catRes = await apiClient.get('/api/menu/categories');
        setCategories(catRes.data);
        if (catRes.data.length > 0 && !selectedCategoryId) {
          setSelectedCategoryId(catRes.data[0].id);
        }

        // Fetch Products
        const prodRes = await apiClient.get('/api/menu/products');
        setProducts(prodRes.data);

        // Double check admin role via endpoint authorization
        try {
          await apiClient.get('/api/admin/orders', {
            headers: { 'X-Telegram-Init-Data': initData }
          });
          setIsAdmin(true);
        } catch {
          setIsAdmin(false);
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

  // Sync role hook changes to state
  useEffect(() => {
    setIsAdmin(hookIsAdmin);
  }, [hookIsAdmin]);

  // 3. Routing Guard
  useEffect(() => {
    if (!loading) {
      if (isAdmin) {
        setScreen('admin');
      } else {
        if (screen === 'admin') {
          setScreen('home');
        }
      }
    }
  }, [isAdmin, loading]);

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

  const handleDevToggle = (type) => {
    localStorage.setItem('dev_user_type', type);
    window.dispatchEvent(new Event('devUserChanged'));
  };

  // Render the current screen
  const renderScreen = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column' }}>
          <Loader2 size={48} className="loader-spinner" />
          <p style={{ marginTop: '16px', color: 'var(--color-text-secondary)', fontWeight: '550', fontSize: '14px' }}>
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
          <div style={{ padding: '40px 16px', textAlign: 'center' }}>Ruxsat berilmagan!</div>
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
          backgroundColor: '#1E293B', 
          color: '#fff', 
          padding: '8px 12px', 
          fontSize: '12px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '2px solid var(--color-accent)'
        }}>
          <div>⚙️ <strong>DEV TOOLBAR:</strong> Browser rejim</div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button 
              onClick={() => handleDevToggle('client')} 
              style={{
                backgroundColor: !isAdmin ? 'var(--color-primary)' : '#475569',
                color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '10px'
              }}
            >
              Mijoz
            </button>
            <button 
              onClick={() => handleDevToggle('admin')} 
              style={{
                backgroundColor: isAdmin ? 'var(--color-primary)' : '#475569',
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
          <UtensilsCrossed size={22} className="text-gold" />
          <div className="header-title">Barokat</div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ThemeToggle />
          
          {isAdmin && screen !== 'admin' && (
            <button 
              onClick={() => setScreen('admin')}
              style={{
                backgroundColor: 'rgba(27, 107, 90, 0.1)',
                border: '1px solid var(--color-primary)',
                color: 'var(--color-primary)',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <ShieldAlert size={12} /> Admin
            </button>
          )}
        </div>
      </header>

      {/* Main Screen Content */}
      <main style={{ flex: 1 }}>
        {renderScreen()}
      </main>

      {/* Bottom Navigation Navbar */}
      {!isAdmin && screen !== 'checkout' && screen !== 'payment' && (
        <nav className="bottom-nav">
          <button 
            className={`nav-item ${screen === 'home' ? 'active' : ''}`} 
            onClick={() => setScreen('home')}
          >
            <span className="nav-icon"><HomeIcon size={20} /></span>
            <span>Bosh sahifa</span>
          </button>
          
          <button 
            className={`nav-item ${screen === 'category' ? 'active' : ''}`} 
            onClick={() => {
              if (categories.length > 0) {
                setSelectedCategoryId(categories[0].id);
              }
              setScreen('category');
            }}
          >
            <span className="nav-icon"><UtensilsCrossed size={20} /></span>
            <span>Menyu</span>
          </button>
          
          <button 
            className={`nav-item ${screen === 'cart' ? 'active' : ''}`} 
            onClick={() => setScreen('cart')}
          >
            <span className="nav-icon"><ShoppingCart size={20} /></span>
            <span>Savat</span>
            {cartCount > 0 && <span className="badge">{cartCount}</span>}
          </button>
          
          <button 
            className={`nav-item ${screen === 'status' ? 'active' : ''}`} 
            onClick={() => setScreen('status')}
          >
            <span className="nav-icon"><ClipboardList size={20} /></span>
            <span>Buyurtmalar</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;
