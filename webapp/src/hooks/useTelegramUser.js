import { useEffect, useState } from 'react';

export function useTelegramUser() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    const isInsideTelegram = !!(tg && tg.initData);

    if (isInsideTelegram) {
      tg.ready();
      const userData = tg.initDataUnsafe?.user;
      setUser(userData);
      const adminIds = (import.meta.env.VITE_ADMIN_IDS || '').split(',').map(id => parseInt(id.trim()));
      setIsAdmin(adminIds.includes(userData?.id));
    } else {
      const checkDevUser = () => {
        const devUser = localStorage.getItem('dev_user_type') || 'admin';
        if (devUser === 'admin') {
          setUser({ id: 7715140982, first_name: 'Aliyor Admin', username: 'barokat_admin' });
          setIsAdmin(true);
        } else {
          setUser({ id: 987654321, first_name: 'Hasan Mijoz', username: 'mijoz_barokat' });
          setIsAdmin(false);
        }
      };

      checkDevUser();
      
      window.addEventListener('devUserChanged', checkDevUser);
      return () => window.removeEventListener('devUserChanged', checkDevUser);
    }
  }, []);
  
  return { user, isAdmin };
}
