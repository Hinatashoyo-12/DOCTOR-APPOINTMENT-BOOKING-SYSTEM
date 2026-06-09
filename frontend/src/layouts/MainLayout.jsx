import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/**
 * MainLayout wraps all public & authenticated pages with a sticky Navbar and Footer.
 * It also scrolls the window back to the top whenever the route changes.
 *
 * Usage (two forms):
 *   1) As a Route element – child pages rendered via <Outlet />
 *   2) As a wrapper – child passed via `children` prop (for ProtectedRoute usage)
 */
const MainLayout = ({ children }) => {
  const { pathname } = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      {/* Page content grows to fill remaining height */}
      <main className="flex-grow">
        {/* Render either outlet children (Route) or prop children (wrapper) */}
        {children ?? <Outlet />}
      </main>

      <Footer />
    </div>
  );
};

export default MainLayout;
