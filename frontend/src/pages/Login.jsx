import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import { Mail, Lock, LogIn, Sparkles, User, Stethoscope } from 'lucide-react';
import { toast } from 'react-toastify';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, doctorLogin } = useAuth();
  
  const [isDoctor, setIsDoctor] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form hook
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  // Redirect path
  const from = location.state?.from?.pathname || '/';

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      let res;
      if (isDoctor) {
        res = await doctorLogin(data.email, data.password);
      } else {
        res = await login(data.email, data.password);
      }

      if (res.success) {
        toast.success('Successfully logged in!');
        
        // Retrieve newly logged in user from localStorage to check role
        const savedUser = JSON.parse(localStorage.getItem('user'));
        
        if (savedUser.role === 'admin') {
          navigate('/admin');
        } else if (savedUser.role === 'doctor') {
          navigate('/doctor');
        } else {
          // If we had a redirect path, go there (e.g. back to book appointment)
          navigate(from === '/' ? '/dashboard' : from, { replace: true });
        }
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      toast.error('An unexpected error occurred during login');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gradient-to-br from-primary-50/20 via-white to-primary-100/10 py-12 px-4 sm:px-6 lg:px-8 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl animate-fade-in">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center space-x-1.5 text-2xl font-black text-slate-800 dark:text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">C</span>
            <span>CareSync</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-950 dark:text-white flex items-center justify-center gap-1.5">
            Welcome back! <Sparkles size={16} className="text-primary-500" />
          </h2>
          <p className="text-xs text-slate-400">Please authenticate to manage appointments.</p>
        </div>

        {/* Role Switcher */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl dark:bg-slate-850">
          <button
            type="button"
            onClick={() => setIsDoctor(false)}
            className={`flex-grow py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              !isDoctor
                ? 'bg-white text-primary-600 shadow-sm dark:bg-slate-900 dark:text-primary-400'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-355'
            }`}
          >
            <User size={14} />
            <span>Patient / Admin</span>
          </button>
          
          <button
            type="button"
            onClick={() => setIsDoctor(true)}
            className={`flex-grow py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              isDoctor
                ? 'bg-white text-primary-600 shadow-sm dark:bg-slate-900 dark:text-primary-400'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-355'
            }`}
          >
            <Stethoscope size={14} />
            <span>Doctor Portal</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          
          {/* Email */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="email"
                placeholder="name@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
              />
            </div>
            {errors.email && <p className="text-xs text-rose-500 font-medium">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
              <Link
                to={`/forgot-password?role=${isDoctor ? 'doctor' : 'patient'}`}
                className="text-xs font-bold text-primary-500 hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
                  }
                })}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
              />
            </div>
            {errors.password && <p className="text-xs text-rose-500 font-medium">{errors.password.message}</p>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all flex items-center justify-center space-x-2 disabled:bg-slate-200"
          >
            <LogIn size={16} />
            <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
          </button>
        </form>

        {/* Footer link */}
        {!isDoctor && (
          <div className="text-center text-xs text-slate-450 border-t border-slate-100 dark:border-slate-800 pt-4">
            New to CareSync?{' '}
            <Link to="/register" className="font-bold text-primary-500 hover:underline">
              Create an Account
            </Link>
          </div>
        )}

      </div>
    </div>
  );
};

export default Login;
