import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { Calendar, User, Settings, TrendingUp, CheckCircle, XCircle, FileText, Info, Award, DollarSign, BarChart2 } from 'lucide-react';
import { toast } from 'react-toastify';
import Spinner from '../components/Spinner';

// Import ChartJS modules
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const DoctorDashboard = () => {
  const { user, updateUserProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('appointments');

  // Loading states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Data states
  const [appointments, setAppointments] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Patient medical record modal
  const [activePatientRecord, setActivePatientRecord] = useState(null);

  // Profile Edit fields
  const [fees, setFees] = useState(0);
  const [hospital, setHospital] = useState('');
  const [about, setAbout] = useState('');
  const [selectedDays, setSelectedDays] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeSlotsPreset = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/doctor');
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load doctor appointments:', err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics/doctor');
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load doctor analytics:', err);
    }
  };

  useEffect(() => {
    if (!user) return;
    
    // Load doctor detail fields
    api.get(`/doctors/${user.id}`).then(res => {
      if (res.data.success) {
        const doc = res.data.data;
        setFees(doc.fees);
        setHospital(doc.hospital || '');
        setAbout(doc.about || '');
        setSelectedDays(doc.availability.days || []);
        setSelectedSlots(doc.availability.slots || []);
      }
    });

    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchAppointments(), fetchAnalytics()]);
      setLoading(false);
    };
    loadData();
  }, [user]);

  // Handle slot checkbox toggle
  const toggleDay = (day) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleSlot = (slot) => {
    setSelectedSlots(prev =>
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    );
  };

  // Submit profile updates
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await api.put(`/doctors/${user.id}`, {
        fees: Number(fees),
        hospital,
        about,
        availability: {
          days: selectedDays,
          slots: selectedSlots
        }
      });
      if (res.data.success) {
        toast.success('Doctor schedule and profile updated!');
        updateUserProfile({ fees, hospital, image: res.data.data.image });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update schedule');
    } finally {
      setActionLoading(false);
    }
  };

  // Manage appointment status
  const handleStatusChange = async (id, status) => {
    try {
      let res;
      if (status === 'Cancelled') {
        res = await api.patch(`/appointments/${id}/cancel`);
      } else {
        res = await api.patch(`/appointments/${id}/status`, { status });
      }

      if (res.data.success) {
        toast.success(`Appointment marked as ${status.toLowerCase()}`);
        fetchAppointments();
        fetchAnalytics();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update appointment');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="h-14 w-14 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-650 dark:bg-primary-955/35">
            {user.image ? (
              <img
                src={`http://localhost:5000${user.image}`}
                alt={user.name}
                className="h-full w-full rounded-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : null}
            <span>{user.name.substring(0, 2).toUpperCase()}</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
            <p className="text-xs text-slate-400">Doctor Portal • {user.specialty}</p>
          </div>
        </div>
      </div>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-2 self-start">
          <button
            onClick={() => setActiveTab('appointments')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'appointments'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <Calendar size={16} />
            <span>Consultation Schedule</span>
          </button>
          
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'profile'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <Settings size={16} />
            <span>Profile & Timings</span>
          </button>
          
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'analytics'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <TrendingUp size={16} />
            <span>Earnings Analytics</span>
          </button>
        </div>

        {/* Tab content area */}
        <div className="md:col-span-3 space-y-6">
          {loading ? (
            <div className="flex h-48 items-center justify-center"><Spinner /></div>
          ) : activeTab === 'appointments' ? (
            
            /* Appointments list */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Active Bookings</h2>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 bg-primary-100 text-primary-700 rounded-full dark:bg-primary-950/20 dark:text-primary-450">
                  Total: {appointments.length}
                </span>
              </div>

              {appointments.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-sm">
                  No appointments registered for your profile.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {appointments.map((app) => {
                    const patImg = app.patientId?.profileImage
                      ? `http://localhost:5000${app.patientId.profileImage}`
                      : `https://api.dicebear.com/7.x/adventurer/svg?seed=${app.patientId?.name || 'Patient'}`;
                    
                    return (
                      <div key={app._id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                        
                        {/* Patient info */}
                        <div className="flex items-center space-x-4">
                          <img
                            src={patImg}
                            alt={app.patientId?.name}
                            className="h-14 w-14 rounded-2xl object-cover border border-slate-100 dark:border-slate-800 shadow-sm"
                            onError={(e) => { e.target.src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${app.patientId?.name || 'Patient'}`; }}
                          />
                          <div>
                            <h4 className="font-bold text-slate-805 dark:text-slate-150">{app.patientId?.name || 'Deleted Account'}</h4>
                            <p className="text-xs text-slate-400">Phone: {app.patientId?.phone || 'N/A'} • Age: {app.patientId?.age || 'N/A'} • {app.patientId?.gender || 'N/A'}</p>
                            
                            <div className="flex flex-wrap gap-2 items-center mt-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold text-slate-550 bg-slate-100 dark:bg-slate-800 dark:text-slate-400">
                                {app.date} at {app.time}
                              </span>
                              {app.notes && (
                                <button
                                  onClick={() => setActivePatientRecord(app)}
                                  className="text-[10px] font-extrabold text-primary-500 hover:underline flex items-center"
                                >
                                  <FileText size={10} className="mr-1" /> View Notes
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Status / Controls */}
                        <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
                          <div className="flex gap-2 items-center">
                            <span className={`px-2.5 py-1 text-[10px] font-black rounded-full uppercase ${
                              app.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450'
                                : app.status === 'Confirmed'
                                ? 'bg-blue-105 text-blue-700 dark:bg-blue-950/20 dark:text-blue-450'
                                : app.status === 'Cancelled'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450'
                                : 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-450'
                            }`}>
                              {app.status}
                            </span>
                            <span className={`px-2.5 py-1 text-[10px] font-black rounded-full uppercase ${
                              app.paymentStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450'
                                : 'bg-amber-100 text-amber-750 dark:bg-amber-950/20 dark:text-amber-400'
                            }`}>
                              {app.paymentStatus === 'Paid' ? 'Paid' : 'Unpaid'}
                            </span>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2 w-full justify-start sm:justify-end">
                            {/* Accept appointment */}
                            {app.status === 'Pending' && (
                              <button
                                onClick={() => handleStatusChange(app._id, 'Confirmed')}
                                className="px-3 py-1.5 bg-emerald-500 text-white font-bold text-xs rounded-lg hover:bg-emerald-600 transition-colors flex items-center space-x-1"
                              >
                                <CheckCircle size={12} />
                                <span>Accept</span>
                              </button>
                            )}

                            {/* Mark complete */}
                            {app.status === 'Confirmed' && (
                              <button
                                onClick={() => handleStatusChange(app._id, 'Completed')}
                                className="px-3 py-1.5 bg-primary-500 text-white font-bold text-xs rounded-lg hover:bg-primary-600 transition-colors flex items-center space-x-1"
                              >
                                <CheckCircle size={12} />
                                <span>Complete</span>
                              </button>
                            )}

                            {/* Reject / Cancel */}
                            {app.status !== 'Cancelled' && app.status !== 'Completed' && (
                              <button
                                onClick={() => handleStatusChange(app._id, 'Cancelled')}
                                className="px-3 py-1.5 bg-rose-50 text-rose-500 font-bold text-xs rounded-lg hover:bg-rose-500 hover:text-white transition-all dark:bg-rose-955/20 dark:text-rose-400"
                              >
                                <XCircle size={12} />
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'profile' ? (
            
            /* Profile & Availability Settings */
            <form onSubmit={handleProfileUpdate} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
                Clinic and Schedule Timings
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={fees}
                    onChange={(e) => setFees(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Associated Hospital Name</label>
                  <input
                    type="text"
                    required
                    value={hospital}
                    onChange={(e) => setHospital(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Biography</label>
                <textarea
                  required
                  rows={3}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                ></textarea>
              </div>

              {/* Day selection */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-850">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Available Schedule Days</label>
                <div className="flex flex-wrap gap-3">
                  {daysOfWeek.map((day) => {
                    const isChecked = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          isChecked
                            ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/20'
                            : 'bg-white border-slate-200 text-slate-655 hover:border-primary-400 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slot selection */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-850">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Available Hour Slots</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {timeSlotsPreset.map((slot) => {
                    const isChecked = selectedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        className={`py-3 px-2 rounded-xl text-xs font-semibold border text-center transition-all ${
                          isChecked
                            ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/20'
                            : 'bg-white border-slate-200 text-slate-655 hover:border-primary-400 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-450'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="px-6 py-3.5 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all disabled:bg-slate-200"
              >
                {actionLoading ? 'Saving changes...' : 'Save Profile and Availability'}
              </button>
            </form>
          ) : (
            
            /* Analytics Dashboard */
            analytics && (
              <div className="space-y-8 animate-fade-in">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Earnings</span>
                      <span className="block text-3xl font-black text-slate-850 dark:text-white mt-1">₹{analytics.stats.totalEarnings}</span>
                    </div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-500 dark:bg-emerald-950/20">
                      ₹
                    </span>
                  </div>
                  
                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Booked Consultations</span>
                      <span className="block text-3xl font-black text-slate-850 dark:text-white mt-1">{analytics.stats.totalAppointments}</span>
                    </div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-500 dark:bg-primary-950/20">
                      <Calendar size={20} />
                    </span>
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Sessions</span>
                      <span className="block text-3xl font-black text-slate-850 dark:text-white mt-1">{analytics.stats.completedAppointments}</span>
                    </div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-500 dark:bg-indigo-950/20">
                      <CheckCircle size={20} />
                    </span>
                  </div>
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Revenue Chart */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                      <BarChart2 size={16} className="text-primary-500" /> Revenue Growth (Monthly)
                    </h3>
                    <div className="h-64">
                      {analytics.monthlyTrends.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-slate-405">No monthly data logged.</div>
                      ) : (
                        <Bar
                          data={{
                            labels: analytics.monthlyTrends.map(item => item.month),
                            datasets: [{
                              label: 'Earnings (₹)',
                              data: analytics.monthlyTrends.map(item => item.earnings),
                              backgroundColor: 'rgba(14, 165, 233, 0.75)',
                              borderColor: '#0ea5e9',
                              borderWidth: 1,
                              borderRadius: 8
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } }
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Appointments Chart */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                      <Calendar size={16} className="text-primary-500" /> Bookings Frequency
                    </h3>
                    <div className="h-64">
                      {analytics.monthlyTrends.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-slate-405">No monthly data logged.</div>
                      ) : (
                        <Line
                          data={{
                            labels: analytics.monthlyTrends.map(item => item.month),
                            datasets: [{
                              label: 'Bookings Count',
                              data: analytics.monthlyTrends.map(item => item.appointments),
                              fill: true,
                              backgroundColor: 'rgba(99, 102, 241, 0.15)',
                              borderColor: '#6366f1',
                              tension: 0.3,
                              pointRadius: 4
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } }
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </div>

      </div>

      {/* Patient details & consultation reason modal */}
      {activePatientRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl space-y-5 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Appointment Details</h3>
              <button onClick={() => setActivePatientRecord(null)} className="text-slate-450 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-bold block">Patient Name:</span>
                <span className="font-semibold text-slate-800 dark:text-white">{activePatientRecord.patientId?.name || 'User Account'}</span>
              </div>
              
              <div className="space-y-1">
                <span className="text-xs text-slate-405 font-bold block">Date & Time Slot:</span>
                <span className="font-semibold text-slate-800 dark:text-white">{activePatientRecord.date} at {activePatientRecord.time}</span>
              </div>

              {activePatientRecord.patientId?.medicalHistory && (
                <div className="space-y-1 bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-xs text-slate-405 font-bold block mb-1">Patient Medical History:</span>
                  <span className="text-slate-700 dark:text-slate-300 text-xs block whitespace-pre-line leading-relaxed">
                    {activePatientRecord.patientId.medicalHistory}
                  </span>
                </div>
              )}

              {activePatientRecord.notes && (
                <div className="space-y-1 bg-primary-50/20 dark:bg-primary-955/10 p-3.5 rounded-xl border border-primary-100/30">
                  <span className="text-xs text-primary-605 font-bold block mb-1">Reason for consultation:</span>
                  <span className="text-slate-750 dark:text-slate-300 text-xs block whitespace-pre-line leading-relaxed italic">
                    "{activePatientRecord.notes}"
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setActivePatientRecord(null)}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-white font-bold rounded-xl text-xs"
            >
              Close Window
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default DoctorDashboard;
