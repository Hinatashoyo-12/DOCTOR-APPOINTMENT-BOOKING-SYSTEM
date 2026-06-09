import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, Lock, UserPlus, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';

const Register = () => {
  const navigate = useNavigate();
  const { register: registerPatient } = useAuth();
  
  const [submitting, setSubmitting] = useState(false);

  // Form hook
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm();

  // Watch password field to validate confirmPassword matches
  const password = watch('password');

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const res = await registerPatient(data.name, data.email, data.phone, data.password, data.confirmPassword);
      if (res.success) {
        toast.success('Account created successfully!');
        navigate('/dashboard'); // Redirect to patient dashboard
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      toast.error('An unexpected error occurred during registration');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gradient-to-br from-primary-50/20 via-white to-primary-100/10 py-12 px-4 sm:px-6 lg:px-8 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl animate-fade-in">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center space-x-1.5 text-2xl font-black text-slate-800 dark:text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">C</span>
            <span>CareSync</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-950 dark:text-white flex items-center justify-center gap-1.5">
            Create Account <Sparkles size={16} className="text-primary-500" />
          </h2>
          <p className="text-xs text-slate-450">Join CareSync today and manage consultations easily.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Full Name */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-450" />
              <input
                type="text"
                placeholder="John Doe"
                {...register('name', { required: 'Full name is required' })}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
              />
            </div>
            {errors.name && <p className="text-xs text-rose-500 font-medium">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-455" />
              <input
                type="email"
                placeholder="john@example.com"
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

          {/* Phone Number */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-455" />
              <input
                type="tel"
                placeholder="e.g. 9876543210"
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: 'Must be a 10 digit number'
                  }
                })}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
              />
            </div>
            {errors.phone && <p className="text-xs text-rose-500 font-medium">{errors.phone.message}</p>}
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-455" />
              <input
                type="password"
                placeholder="Min 6 characters"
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

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-455" />
              <input
                type="password"
                placeholder="Re-enter password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (val) => val === password || 'Passwords do not match'
                })}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
              />
            </div>
            {errors.confirmPassword && <p className="text-xs text-rose-500 font-medium">{errors.confirmPassword.message}</p>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 mt-2 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all flex items-center justify-center space-x-2 disabled:bg-slate-200"
          >
            <UserPlus size={16} />
            <span>{submitting ? 'Creating Account...' : 'Sign Up'}</span>
          </button>
        </form>

        {/* Footer link */}
        <div className="text-center text-xs text-slate-450 border-t border-slate-100 dark:border-slate-800 pt-4">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-primary-500 hover:underline">
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
