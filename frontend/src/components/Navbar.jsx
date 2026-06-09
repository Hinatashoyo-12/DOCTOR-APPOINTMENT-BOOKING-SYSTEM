import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import useDarkMode from '../hooks/useDarkMode';
import { Bell, Menu, X, LogOut, Sun, Moon, User, Stethoscope } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, clearNotifications } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDark, toggleDark] = useDarkMode();

  const [isOpen, setIsOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const handleNotificationClick = async (id) => {
    await markAsRead(id);
    setShowNotifications(false);
  };

  const isActiveLink = (path) => {
    return location.pathname === path ? 'text-primary-600 dark:text-primary-400 font-bold' : 'text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-primary-400';
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 border-b border-slate-100 backdrop-blur-md dark:bg-slate-900/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 text-xl font-black text-slate-800 dark:text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500 text-white shadow-md shadow-primary-500/20">
                C
              </span>
              <span>
                Care<span className="text-primary-500">Sync</span>
              </span>
            </Link>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className={`text-sm font-semibold transition-colors ${isActiveLink('/')}`}>
              Home
            </Link>
            <Link to="/about" className={`text-sm font-semibold transition-colors ${isActiveLink('/about')}`}>
              About
            </Link>
            <Link to="/doctors" className={`text-sm font-semibold transition-colors ${isActiveLink('/doctors')}`}>
              Find Doctors
            </Link>
            <Link to="/contact" className={`text-sm font-semibold transition-colors ${isActiveLink('/contact')}`}>
              Contact
            </Link>

            {user && user.role === 'patient' && (
              <Link to="/dashboard" className={`text-sm font-semibold transition-colors ${isActiveLink('/dashboard')}`}>
                Dashboard
              </Link>
            )}
            {user && user.role === 'doctor' && (
              <Link to="/doctor" className={`text-sm font-semibold transition-colors ${isActiveLink('/doctor')}`}>
                Doctor Portal
              </Link>
            )}
            {user && user.role === 'admin' && (
              <Link to="/admin" className={`text-sm font-semibold transition-colors ${isActiveLink('/admin')}`}>
                Admin Portal
              </Link>
            )}
          </div>

          {/* Desktop Right Side */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDark}
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {user ? (
              <>
                {/* Notifications Panel */}
                <div className="relative">
                  <button
                    onClick={toggleNotifications}
                    className="relative p-2 text-slate-500 rounded-full hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-extrabold text-white animate-bounce">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-white border border-slate-100 shadow-xl overflow-hidden dark:bg-slate-900 dark:border-slate-800 animate-fade-in z-50">
                      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100 dark:bg-slate-850 dark:border-slate-800">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center">
                          <Bell size={14} className="mr-1 text-primary-500" />
                          Notifications ({unreadCount})
                        </span>
                        {notifications.length > 0 && (
                          <button
                            onClick={() => clearNotifications()}
                            className="text-[10px] font-extrabold text-rose-500 hover:underline"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n._id}
                              onClick={() => handleNotificationClick(n._id)}
                              className={`p-3 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors ${!n.isRead ? 'bg-primary-50/30 dark:bg-primary-950/10' : ''}`}
                            >
                              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                                {n.message}
                              </p>
                              <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block">
                                {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Widget */}
                <div className="flex items-center space-x-3 pl-2 border-l border-slate-200 dark:border-slate-800">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-600 font-bold text-xs uppercase dark:bg-primary-950 dark:text-primary-400">
                    {user.profileImage || user.image ? (
                      <img
                        src={user.profileImage ? `http://localhost:5000${user.profileImage}` : `http://localhost:5000${user.image}`}
                        alt={user.name}
                        className="h-full w-full rounded-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : null}
                    <span>{user.name.substring(0, 2)}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-rose-500 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                    title="Logout"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-bold text-slate-700 hover:text-primary-500 dark:text-slate-300 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary-500/20 hover:bg-primary-600 transition-all hover:scale-[1.02]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden gap-1">
            {/* Dark mode toggle (mobile) */}
            <button
              onClick={toggleDark}
              className="p-2 text-slate-500 rounded-full hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user && (
              <button
                onClick={toggleNotifications}
                className="relative p-2 mr-1 text-slate-500 rounded-full hover:bg-slate-50 dark:text-slate-400"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-3.5 w-3.5 rounded-full bg-rose-500 text-[8px] font-extrabold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-800"
            >
              Home
            </Link>
            <Link
              to="/about"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-800"
            >
              About
            </Link>
            <Link
              to="/doctors"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-800"
            >
              Find Doctors
            </Link>
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-800"
            >
              Contact
            </Link>

            {user ? (
              <>
                {user.role === 'patient' && (
                  <Link
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-semibold text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-950/20"
                  >
                    Patient Dashboard
                  </Link>
                )}
                {user.role === 'doctor' && (
                  <Link
                    to="/doctor"
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-semibold text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-950/20"
                  >
                    Doctor Portal
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-semibold text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-950/20"
                  >
                    Admin Portal
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left block px-3 py-2 rounded-xl text-base font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/25"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="pt-4 pb-2 border-t border-slate-100 dark:border-slate-800 px-3 flex flex-col space-y-2">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl text-sm font-bold text-slate-700 border border-slate-200 dark:text-slate-300 dark:border-slate-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl text-sm font-bold text-white bg-primary-500 shadow-md shadow-primary-500/20"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
