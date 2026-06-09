import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Mail, CheckCircle2, User, Stethoscope, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'doctor' ? 'doctor' : 'patient';

  const [email, setEmail] = useState('');
  const [role, setRole] = useState(defaultRole);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Developer test box
  const [devResetToken, setDevResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password', { email, role });
      if (res.data.success) {
        setSuccess(true);
        toast.success('Password reset email simulated!');
        if (res.data.resetToken) {
          setDevResetToken(res.data.resetToken);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request password reset');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-50/20 via-white to-primary-100/10 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl animate-fade-in">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center space-x-1.5 text-2xl font-black text-slate-850 dark:text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">C</span>
            <span>CareSync</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">Recover Password</h2>
          <p className="text-xs text-slate-450">We will verify your email and send a password reset URL.</p>
        </div>

        {success ? (
          <div className="space-y-6 text-center">
            <div className="flex justify-center text-emerald-500">
              <CheckCircle2 size={56} className="animate-bounce" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Recovery Email Dispatched</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                A simulated password reset link has been dispatched to <strong>{email}</strong>. 
                Check your backend server logs or click below to proceed.
              </p>
            </div>

            {/* Developer testing link */}
            {devResetToken && (
              <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100 text-left dark:bg-primary-950/20 dark:border-primary-900 space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary-600 dark:text-primary-400 flex items-center gap-1">
                  <Sparkles size={10} /> Developer Notice (Sandbox)
                </span>
                <p className="text-[11px] text-slate-605 dark:text-slate-400">
                  Since you are running in sandbox, you can reset your password immediately by clicking here:
                </p>
                <Link
                  to={`/reset-password/${devResetToken}`}
                  className="inline-block text-xs font-bold text-primary-500 hover:underline"
                >
                  Reset Password Now &rarr;
                </Link>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link to="/login" className="text-xs font-bold text-primary-500 hover:underline">
                Back to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Role select */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Account Role</label>
              <div className="flex gap-4">
                <label className="flex items-center space-x-2 text-sm text-slate-700 dark:text-slate-350 cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="patient"
                    checked={role === 'patient'}
                    onChange={() => setRole('patient')}
                    className="text-primary-500 focus:ring-primary-500"
                  />
                  <User size={16} className="text-slate-400" />
                  <span>Patient / Admin</span>
                </label>
                
                <label className="flex items-center space-x-2 text-sm text-slate-700 dark:text-slate-350 cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="doctor"
                    checked={role === 'doctor'}
                    onChange={() => setRole('doctor')}
                    className="text-primary-500 focus:ring-primary-500"
                  />
                  <Stethoscope size={16} className="text-slate-400" />
                  <span>Doctor</span>
                </label>
              </div>
            </div>

            {/* Email input */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-450" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all disabled:bg-slate-200"
            >
              {submitting ? 'Requesting...' : 'Send Recovery Link'}
            </button>

            <div className="text-center text-xs text-slate-450 border-t border-slate-100 dark:border-slate-800 pt-4">
              Remember credentials?{' '}
              <Link to="/login" className="font-bold text-primary-500 hover:underline">
                Sign In
              </Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

export default ForgotPassword;
