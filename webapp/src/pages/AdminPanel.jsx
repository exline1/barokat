import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = ({ initData }) => {
  const [activeTab, setActiveTab] = useState('new'); // new, active, history, users, menu
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_BASE = 'http://localhost:8000';

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = { 'X-Telegram-Init-Data': initData };
      
      if (activeTab === 'users') {
        const res = await axios.get('/api/admin/users', { headers });
        setUsers(res.data);
      } else if (activeTab === 'menu') {
        const res = await axios.get('/api/menu/products', { headers });
        setProducts(res.data);
      } else {
        // Fetch orders based on tab filter
        let filter = '';
        if (activeTab === 'new') filter = 'new';
        // Active orders: we will fetch all and filter in frontend or request multiple
        const res = await axios.get('/api/admin/orders', { headers });
        
        if (activeTab === 'new') {
          setOrders(res.data.filter(o => o.status === 'new'));
        } else if (activeTab === 'active') {
          setOrders(res.data.filter(o => ['accepted', 'preparing', 'delivering'].includes(o.status)));
        } else if (activeTab === 'history') {
          setOrders(res.data.filter(o => ['delivered', 'cancelled'].includes(o.status)));
        }
      }
    } catch (err) {
      console.error(err);
      setError("Ma'lumotlarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleUpdateStatus = async (orderId, newStatus, newPaymentStatus = null) => {
    try {
      await axios.post(`/api/admin/orders/${orderId}/status`, {
        status: newStatus,
        payment_status: newPaymentStatus
      }, {
        headers: { 'X-Telegram-Init-Data': initData }
      });
      alert(`Buyurtma holati o'zgartirildi: ${newStatus}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Holatni yangilab bo'lmadi.");
    }
  };

  const handleToggleBlock = async (userId, isBlocked) => {
    try {
      await axios.post(`/api/admin/users/${userId}/block?is_blocked=${isBlocked}`, {}, {
        headers: { 'X-Telegram-Init-Data': initData }
      });
      alert(isBlocked ? "Foydalanuvchi bloklandi." : "Foydalanuvchi blokdan chiqarildi.");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Foydalanuvchi holatini o'zgartirib bo'lmadi.");
    }
  };

  const handleToggleProduct = async (product) => {
    try {
      const updatedProduct = { ...product, is_available: !product.is_available };
      await axios.patch(`/api/menu/products/${product.id}`, updatedProduct, {
        headers: { 'X-Telegram-Init-Data': initData }
      });
      alert("Mahsulot holati yangilandi.");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Mahsulot holatini yangilab bo'lmadi.");
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ fontSize: '22px', marginBottom: '14px' }}>🛡 Admin Panel</h2>

      {/* Tabs */}
      <div className="admin-tabs">
        <button className={`admin-tab ${activeTab === 'new' ? 'active' : ''}`} onClick={() => setActiveTab('new')}>
          Yangi {orders.filter(o => o.status === 'new').length > 0 && `(${orders.filter(o => o.status === 'new').length})`}
        </button>
        <button className={`admin-tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>
          Faol
        </button>
        <button className={`admin-tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
          Tarix
        </button>
        <button className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          Mijozlar
        </button>
        <button className={`admin-tab ${activeTab === 'menu' ? 'active' : ''}`} onClick={() => setActiveTab('menu')}>
          Menyu
        </button>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(169, 50, 38, 0.1)', color: 'var(--color-red)', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
          Yuklanmoqda...
        </div>
      ) : (
        <div>
          {/* ORDERS TABS (new, active, history) */}
          {['new', 'active', 'history'].includes(activeTab) && (
            orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                Buyurtmalar mavjud emas.
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="card" style={{ borderLeft: '4px solid var(--color-primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '10px' }}>
                    <strong>BUYURTMA #{order.id}</strong>
                    <span style={{ fontSize: '11px', backgroundColor: 'var(--bg-primary)', padding: '2px 8px', borderRadius: '10px', fontWeight: '600' }}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', marginBottom: '10px' }}>
                    <div>👤 <strong>Mijoz ID:</strong> {order.user_id}</div>
                    <div>📞 <strong>Telefon:</strong> {order.phone}</div>
                    <div>📍 <strong>Manzil:</strong> {order.address}</div>
                    {order.comment && <div>📝 <strong>Izoh:</strong> {order.comment}</div>}
                    <div>💰 <strong>Jami:</strong> {order.total_price.toLocaleString()} so'm ({order.payment_method})</div>
                    <div>💳 <strong>To'lov holati:</strong> {order.payment_status}</div>
                  </div>

                  {/* Order items */}
                  <div style={{ backgroundColor: 'var(--bg-primary)', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', marginBottom: '12px' }}>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{item.name} x {item.qty}</span>
                        <span>{(item.price * item.qty).toLocaleString()} so'm</span>
                      </div>
                    ))}
                  </div>

                  {/* Receipt Photo */}
                  {order.payment_confirmation_photo && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>📸 To'lov cheki:</div>
                      <img 
                        src={order.payment_confirmation_photo.startsWith('/static') ? `${API_BASE}${order.payment_confirmation_photo}` : order.payment_confirmation_photo} 
                        alt="Chek rasmi" 
                        style={{ maxWidth: '100%', maxHeight: '180px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                        onClick={() => window.open(order.payment_confirmation_photo.startsWith('/static') ? `${API_BASE}${order.payment_confirmation_photo}` : `https://api.telegram.org/file/bot${initData}/${order.payment_confirmation_photo}`)}
                      />
                    </div>
                  )}

                  {/* Actions buttons */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {order.status === 'new' && (
                      <>
                        <button 
                          className="btn btn-primary" 
                          style={{ flex: 1, padding: '8px 16px', fontSize: '12px' }}
                          onClick={() => handleUpdateStatus(order.id, 'accepted', 'paid')}
                        >
                          ✅ Tasdiqlash (Qabul)
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ flex: 1, padding: '8px 16px', fontSize: '12px', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}
                          onClick={() => handleUpdateStatus(order.id, 'cancelled', 'failed')}
                        >
                          ❌ Rad etish (Bekor qilish)
                        </button>
                      </>
                    )}

                    {order.status === 'accepted' && (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '12px' }}
                        onClick={() => handleUpdateStatus(order.id, 'preparing')}
                      >
                        👨🍳 Tayyorlanmoqda
                      </button>
                    )}

                    {order.status === 'preparing' && (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '12px' }}
                        onClick={() => handleUpdateStatus(order.id, 'delivering')}
                      >
                        🚗 Yetkazilmoqda (Taksiga berish)
                      </button>
                    )}

                    {order.status === 'delivering' && (
                      <button 
                        className="btn btn-success" 
                        style={{ backgroundColor: 'var(--color-success)', color: '#fff', padding: '8px 16px', fontSize: '12px', border: 'none', borderRadius: '20px' }}
                        onClick={() => handleUpdateStatus(order.id, 'delivered')}
                      >
                        ✅ Yetkazildi (Yakunlash)
                      </button>
                    )}

                    {['accepted', 'preparing', 'delivering'].includes(order.status) && (
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '8px 16px', fontSize: '12px', borderColor: 'var(--color-red)', color: 'var(--color-red)', width: 'auto' }}
                        onClick={() => handleUpdateStatus(order.id, 'cancelled', 'failed')}
                      >
                        Bekor qilish
                      </button>
                    )}
                  </div>
                </div>
              ))
            )
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            users.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                Foydalanuvchilar yo'q.
              </div>
            ) : (
              users.map((u) => (
                <div key={u.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: '700' }}>{u.full_name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      ID: {u.id} {u.username && `| @${u.username}`}
                    </div>
                    <div style={{ fontSize: '12px', color: u.is_blocked ? 'var(--color-red)' : 'var(--color-success)', fontWeight: '600' }}>
                      {u.is_blocked ? '🛑 Bloklangan' : '✅ Faol'}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Soxta cheklar soni (Fraud): <strong style={{ color: u.fraud_count > 0 ? 'var(--color-red)' : 'inherit' }}>{u.fraud_count}</strong>
                    </div>
                  </div>

                  <button 
                    className="btn btn-outline"
                    style={{ 
                      width: 'auto', 
                      padding: '6px 12px', 
                      fontSize: '11px', 
                      borderColor: u.is_blocked ? 'var(--color-success)' : 'var(--color-red)',
                      color: u.is_blocked ? 'var(--color-success)' : 'var(--color-red)'
                    }}
                    onClick={() => handleToggleBlock(u.id, !u.is_blocked)}
                  >
                    {u.is_blocked ? 'Blokdan ochish' : 'Bloklash'}
                  </button>
                </div>
              ))
            )
          )}

          {/* MENU MANAGEMENT TAB */}
          {activeTab === 'menu' && (
            products.map((prod) => (
              <div key={prod.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
                <div>
                  <div style={{ fontWeight: '600' }}>{prod.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{prod.price.toLocaleString()} so'm</div>
                  <div style={{ fontSize: '12px', color: prod.is_available ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: '500' }}>
                    {prod.is_available ? '🟢 Sotuvda bor' : '🔴 Tugagan'}
                  </div>
                </div>

                <button 
                  className="btn btn-outline" 
                  style={{ width: 'auto', padding: '6px 12px', fontSize: '11px' }}
                  onClick={() => handleToggleProduct(prod)}
                >
                  {prod.is_available ? "Sotuvdan olish" : "Sotuvga qo'shish"}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
