import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Contexts
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import DoctorsListing from './pages/DoctorsListing';
import DoctorDetails from './pages/DoctorDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Dashboards
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="flex flex-col min-h-screen mesh-gradient-bg text-slate-900 dark:text-slate-100 relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-10 left-[-15%] w-[45vw] h-[45vw] rounded-full bg-primary-200/20 dark:bg-primary-950/15 blur-[120px] pointer-events-none animate-float z-0"></div>
            <div className="absolute bottom-20 right-[-15%] w-[45vw] h-[45vw] rounded-full bg-teal-200/20 dark:bg-teal-950/15 blur-[120px] pointer-events-none animate-float z-0" style={{ animationDelay: '-4s' }}></div>
            <div className="absolute top-1/2 left-[30%] w-[35vw] h-[35vw] rounded-full bg-indigo-200/10 dark:bg-indigo-950/5 blur-[100px] pointer-events-none animate-float z-0" style={{ animationDelay: '-8s' }}></div>

            {/* Header */}
            <Navbar />
            
            {/* Main viewports */}
            <main className="flex-grow relative z-10">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/doctors" element={<DoctorsListing />} />
                <Route path="/doctor/:id" element={<DoctorDetails />} />
                
                {/* Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                {/* Role-Protected Dashboards */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['patient']}>
                      <PatientDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/doctor"
                  element={
                    <ProtectedRoute allowedRoles={['doctor']}>
                      <DoctorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all fallback */}
                <Route path="*" element={<Home />} />
              </Routes>
            </main>

            {/* Footer */}
            <Footer />

            {/* Notification alert container */}
            <ToastContainer
              position="top-right"
              autoClose={4000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
