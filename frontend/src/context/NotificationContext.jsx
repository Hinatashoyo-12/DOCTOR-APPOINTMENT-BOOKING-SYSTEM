import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const pollingRef = useRef(null);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        const list = res.data.data;
        
        // Find if there are any new unread notifications compared to current state
        const prevUnreadIds = new Set(
          notifications.filter(n => !n.isRead).map(n => n._id)
        );
        
        const newUnreads = list.filter(n => !n.isRead && !prevUnreadIds.has(n._id));
        
        // Trigger Toast notifications for brand-new alerts
        newUnreads.forEach(n => {
          toast.info(n.message, {
            position: 'top-right',
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true
          });
        });

        setNotifications(list);
        setUnreadCount(list.filter(n => !n.isRead).length);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  // Start polling when user logs in, clear on logout
  useEffect(() => {
    if (user) {
      fetchNotifications();
      pollingRef.current = setInterval(fetchNotifications, 12000); // Poll every 12 seconds
    } else {
      setNotifications([]);
      setUnreadCount(0);
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [user]);

  // Mark all or single as read
  const markAsRead = async (id = null) => {
    try {
      const res = await api.put('/notifications/read', { id });
      if (res.data.success) {
        if (id) {
          setNotifications(prev =>
            prev.map(n => (n._id === id ? { ...n, isRead: true } : n))
          );
        } else {
          setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        }
        // Recalculate unread count
        setUnreadCount(prev => (id ? Math.max(0, prev - 1) : 0));
      }
    } catch (err) {
      console.error('Failed to mark notification(s) as read:', err);
    }
  };

  // Clear all notifications
  const clearNotifications = async () => {
    try {
      const res = await api.delete('/notifications');
      if (res.data.success) {
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        clearNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
export default NotificationContext;
