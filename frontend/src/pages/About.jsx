import React from 'react';
import { Shield, Users, Clock, ThumbsUp } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-16">
      
      {/* Intro */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Connecting Patients with Trusted Healthcare Providers
          </h1>
          <p className="text-slate-650 text-base dark:text-slate-400">
            CareSync was founded with a clear vision: to remove the friction of scheduling medical consultations. We believe that booking a health appointment should be as simple as booking a ride, without sacrificing patient choice or data security.
          </p>
          <p className="text-slate-650 text-base dark:text-slate-400">
            Our platform bridges the gap between patient needs and clinical availability, providing automated notifications, digital transactions, and clear role-specific portals for administrators and doctors alike.
          </p>
        </div>
        <div className="rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-900 h-96 shadow-lg relative border border-slate-200/50 dark:border-slate-800">
          <img
            src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=85"
            alt="Doctors consulting"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Grid Values */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Why CareSync?</h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto dark:text-slate-450">
            We hold ourselves to a premium standard of convenience, reliability, and security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-500 dark:bg-primary-950/20">
              <Shield size={20} />
            </span>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Vetted Specialists</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">All registered doctors upload valid qualifications and hospital backgrounds for verification.</p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-500 dark:bg-rose-950/20">
              <Clock size={20} />
            </span>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Instant Bookings</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Time slots are verified in real time, preventing scheduling delays or overlapping records.</p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-500 dark:bg-emerald-950/20">
              <ThumbsUp size={20} />
            </span>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Signature Payments</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Secure transaction logs verify order checkouts and update statuses immediately.</p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-500 dark:bg-indigo-950/20">
              <Users size={20} />
            </span>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Notification Centers</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Receive system-wide alerts, booking requests, cancellations, and status updates.</p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default About;
