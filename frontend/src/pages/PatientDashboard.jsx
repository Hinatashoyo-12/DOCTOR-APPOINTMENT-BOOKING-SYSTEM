import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Calendar, History, ShieldAlert, CheckCircle2, Star, Trash2, Camera, Info, DollarSign, Wallet } from 'lucide-react';
import { toast } from 'react-toastify';
import RatingStars from '../components/RatingStars';
import Spinner from '../components/Spinner';

const PatientDashboard = () => {
  const { user, updateUserProfile } = useAuth();

  // Active tab state
  const [activeTab, setActiveTab] = useState('appointments');

  // Loading states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Data states
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);

  // Profile Form States
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [age, setAge] = useState(user?.age || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [address, setAddress] = useState(user?.address || '');
  const [medicalHistory, setMedicalHistory] = useState(user?.medicalHistory || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Review Modal States
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Mock Payment Modal States (for Sandbox fallback)
  const [showMockPaymentModal, setShowMockPaymentModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/patient');
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    }
  };

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments/history');
      if (res.data.success) {
        setPayments(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load payments history:', err);
    }
  };

  useEffect(() => {
    if (!user) return;
    
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchAppointments(), fetchPayments()]);
      setLoading(false);
    };

    loadData();
  }, [user]);

  // Profile picture selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Profile update submission
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      formData.append('age', age);
      formData.append('gender', gender);
      formData.append('address', address);
      formData.append('medicalHistory', medicalHistory);
      
      if (selectedFile) {
        formData.append('profileImage', selectedFile);
      }

      const res = await api.put('/patients/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        updateUserProfile(res.data.data);
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setActionLoading(false);
    }
  };

  // Appointment cancellation
  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      const res = await api.patch(`/appointments/${id}/cancel`);
      if (res.data.success) {
        toast.success('Appointment cancelled');
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  // Razorpay Payment Handler
  const handlePayment = async (appointmentId) => {
    try {
      toast.info('Initializing secure payment transaction...');
      const orderRes = await api.post('/payments/order', { appointmentId });
      
      if (orderRes.data.success) {
        const { order, keyId, isSimulated } = orderRes.data;

        if (isSimulated) {
          // Trigger mock window modal for sandbox testing
          setPaymentOrder({ order, appointmentId });
          setShowMockPaymentModal(true);
          return;
        }

        // Live checkout configuration
        const options = {
          key: keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'CareSync Medical Portal',
          description: 'Consultation Fee Payment',
          order_id: order.id,
          handler: async function (response) {
            try {
              const verifyRes = await api.post('/payments/verify', {
                appointmentId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              });

              if (verifyRes.data.success) {
                toast.success('Payment verified! Appointment confirmed.');
                fetchAppointments();
                fetchPayments();
              }
            } catch (err) {
              toast.error('Payment verification failed.');
            }
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone
          },
          theme: {
            color: '#0ea5e9'
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      toast.error('Failed to initiate checkout order.');
    }
  };

  // Sandbox simulated verification
  const handleMockPaymentVerify = async (status) => {
    if (status === 'fail') {
      toast.error('Simulated checkout failed.');
      setShowMockPaymentModal(false);
      return;
    }

    try {
      const res = await api.post('/payments/verify', {
        appointmentId: paymentOrder.appointmentId,
        razorpay_order_id: paymentOrder.order.id,
        razorpay_payment_id: `pay_mock_${Date.now()}_${Math.random().toString(36).substring(5)}`,
        razorpay_signature: 'mock_signature_verified'
      });

      if (res.data.success) {
        toast.success('Simulated payment verified! Appointment confirmed.');
        setShowMockPaymentModal(false);
        fetchAppointments();
        fetchPayments();
      }
    } catch (err) {
      toast.error('Simulated verification check failed.');
    }
  };

  // Open Review Dialog
  const openReviewModal = (appointment) => {
    setSelectedAppointment(appointment);
    setReviewRating(5);
    setReviewComment('');
    setShowReviewModal(true);
  };

  // Submit Review Feedback
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.warning('Please enter a review comment');
      return;
    }

    try {
      const res = await api.post('/reviews', {
        doctorId: selectedAppointment.doctorId._id,
        appointmentId: selectedAppointment._id,
        rating: reviewRating,
        comment: reviewComment
      });

      if (res.data.success) {
        toast.success('Feedback submitted! Thank you.');
        setShowReviewModal(false);
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="h-14 w-14 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-650 dark:bg-primary-950/30">
            {user.profileImage ? (
              <img
                src={`http://localhost:5000${user.profileImage}`}
                alt={user.name}
                className="h-full w-full rounded-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : null}
            <span>{user.name.substring(0, 2).toUpperCase()}</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
            <p className="text-xs text-slate-400">Patient Dashboard</p>
          </div>
        </div>
        <div className="flex items-center text-xs font-bold text-slate-500 bg-slate-50 px-3.5 py-1.5 rounded-xl dark:bg-slate-850 dark:text-slate-400">
          <Info size={14} className="mr-1.5 text-primary-500" /> Complete profile to help doctors during consultations.
        </div>
      </div>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar Tabs */}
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
            <span>My Appointments</span>
          </button>
          
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'profile'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <User size={16} />
            <span>Manage Profile</span>
          </button>
          
          <button
            onClick={() => setActiveTab('history')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'history'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <History size={16} />
            <span>Billing & Payments</span>
          </button>
        </div>

        {/* Tab content area */}
        <div className="md:col-span-3 space-y-6">
          {loading ? (
            <div className="flex h-48 items-center justify-center"><Spinner /></div>
          ) : activeTab === 'appointments' ? (
            
            /* My Appointments */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Appointments History</h2>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 bg-primary-100 text-primary-700 rounded-full dark:bg-primary-950/20 dark:text-primary-450">
                  Total: {appointments.length}
                </span>
              </div>

              {appointments.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-sm">
                  You have not scheduled any appointments yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {appointments.map((app) => {
                    const docImg = app.doctorId.image
                      ? `http://localhost:5000${app.doctorId.image}`
                      : `https://api.dicebear.com/7.x/adventurer/svg?seed=${app.doctorId.name}`;
                    
                    return (
                      <div key={app._id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                        <div className="flex items-center space-x-4">
                          <img
                            src={docImg}
                            alt={app.doctorId.name}
                            className="h-14 w-14 rounded-2xl object-cover border border-slate-100 dark:border-slate-800 shadow-sm"
                            onError={(e) => { e.target.src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${app.doctorId.name}`; }}
                          />
                          <div>
                            <h4 className="font-bold text-slate-800 dark:text-slate-150">{app.doctorId.name}</h4>
                            <p className="text-xs text-slate-400">{app.doctorId.specialty} • {app.doctorId.hospital}</p>
                            <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-extrabold text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400">
                              {app.date} at {app.time}
                            </span>
                          </div>
                        </div>

                        {/* Status & Actions */}
                        <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
                          <div className="flex gap-2 items-center">
                            {/* Status badge */}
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
                            
                            {/* Payment Status badge */}
                            <span className={`px-2.5 py-1 text-[10px] font-black rounded-full uppercase ${
                              app.paymentStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450'
                                : 'bg-amber-100 text-amber-750 dark:bg-amber-950/20 dark:text-amber-400'
                            }`}>
                              {app.paymentStatus === 'Paid' ? 'Paid' : 'Unpaid'}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2 w-full justify-start sm:justify-end">
                            {/* 1. Pay now button */}
                            {app.status === 'Pending' && app.paymentStatus === 'Pending' && (
                              <button
                                onClick={() => handlePayment(app._id)}
                                className="px-4 py-2 bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-md shadow-emerald-500/10 hover:bg-emerald-600 transition-all flex items-center space-x-1"
                              >
                                <Wallet size={12} />
                                <span>Pay ₹{app.amount}</span>
                              </button>
                            )}

                            {/* 2. Write review button */}
                            {app.status === 'Completed' && (
                              <button
                                onClick={() => openReviewModal(app)}
                                className="px-4 py-2 bg-primary-100 text-primary-600 font-bold text-xs rounded-lg hover:bg-primary-500 hover:text-white transition-all dark:bg-primary-950/30 dark:text-primary-400 dark:hover:bg-primary-600 dark:hover:text-white"
                              >
                                Write Review
                              </button>
                            )}

                            {/* 3. Cancel button */}
                            {app.status !== 'Cancelled' && app.status !== 'Completed' && (
                              <button
                                onClick={() => handleCancelAppointment(app._id)}
                                className="px-4 py-2 bg-rose-50 text-rose-500 font-bold text-xs rounded-lg hover:bg-rose-500 hover:text-white transition-all dark:bg-rose-955/20 dark:text-rose-400 dark:hover:bg-rose-500 dark:hover:text-white flex items-center space-x-1"
                              >
                                <Trash2 size={12} />
                                <span>Cancel</span>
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
            
            /* Profile Management Form */
            <form onSubmit={handleProfileUpdate} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
                Manage Profile Details
              </h2>

              {/* Photo Upload */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative h-24 w-24 rounded-full bg-slate-100 overflow-hidden border border-slate-200 shadow-sm">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                  ) : user.profileImage ? (
                    <img src={`http://localhost:5000${user.profileImage}`} alt="Profile" className="h-full w-full object-cover" />
                  ) : null}
                  <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer text-white">
                    <Camera size={18} />
                    <input type="file" onChange={handleFileChange} className="hidden" accept="image/*" />
                  </label>
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Upload profile image</p>
                  <p className="text-xs text-slate-400">Accepts JPEG, PNG, GIF, WEBP up to 5MB.</p>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Age (Years)</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Mailing Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Medical History</label>
                <textarea
                  placeholder="Allergies, chronic conditions, regular prescriptions..."
                  rows={4}
                  value={medicalHistory}
                  onChange={(e) => setMedicalHistory(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="px-6 py-3.5 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all disabled:bg-slate-200"
              >
                {actionLoading ? 'Updating Profile...' : 'Save Profile Settings'}
              </button>
            </form>
          ) : (
            
            /* Billing / Payment History */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Transaction Logs</h2>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full dark:bg-emerald-950/20 dark:text-emerald-450">
                  Total Transactions: {payments.length}
                </span>
              </div>

              {payments.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-sm">
                  No billing transactions logged.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase dark:bg-slate-850 dark:border-slate-800">
                        <th className="p-4">Transaction ID</th>
                        <th className="p-4">Doctor</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4 text-right">Payment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {payments.map((pay) => (
                        <tr key={pay._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/10">
                          <td className="p-4 font-mono text-xs text-slate-600 dark:text-slate-400">{pay.transactionId}</td>
                          <td className="p-4">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {pay.appointmentId?.doctorId?.name || 'Doctor Profile'}
                            </span>
                            <span className="block text-[10px] text-slate-400">{pay.appointmentId?.doctorId?.specialty}</span>
                          </td>
                          <td className="p-4 text-slate-500 dark:text-slate-450 text-xs">
                            {new Date(pay.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4 font-extrabold text-slate-700 dark:text-slate-300">₹{pay.amount}</td>
                          <td className="p-4 text-right">
                            <span className="inline-block px-2.5 py-1 text-[9px] font-extrabold text-emerald-750 bg-emerald-100 rounded-full dark:bg-emerald-950/20 dark:text-emerald-400 uppercase">
                              {pay.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Review & Rating Modal */}
      {showReviewModal && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl space-y-6 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Leave Practitioner Feedback</h3>
              <button onClick={() => setShowReviewModal(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400">Consultation with</span>
              <h4 className="font-bold text-slate-800 dark:text-white text-base">{selectedAppointment.doctorId.name}</h4>
              <p className="text-xs text-slate-500">{selectedAppointment.doctorId.specialty} • {selectedAppointment.date}</p>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Select Rating</label>
                <div className="p-2 bg-slate-50 dark:bg-slate-850 rounded-xl inline-block">
                  <RatingStars rating={reviewRating} onRatingChange={setReviewRating} size={26} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Comment Review</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Share your experience with this doctor..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-primary-500 text-white font-bold rounded-xl shadow-lg hover:bg-primary-600 transition-all"
              >
                Submit Feedback
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sandbox Mock Payment Modal */}
      {showMockPaymentModal && paymentOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 max-w-sm w-full p-8 rounded-3xl border-2 border-primary-500 shadow-2xl space-y-6 animate-fade-in relative overflow-hidden">
            
            {/* Ribbon */}
            <div className="absolute top-0 right-0 bg-primary-500 text-white text-[9px] font-black uppercase px-6 py-1 transform rotate-45 translate-x-5 translate-y-3 shadow-sm">
              Sandbox
            </div>

            <div className="text-center space-y-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 mx-auto dark:bg-primary-950/20">
                <Wallet size={28} />
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">CareSync Payment Simulator</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                You are running the application without custom Razorpay credentials configured in backend `.env` variables. We have initialized the local checkout simulator.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl dark:bg-slate-850/50 space-y-2 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-xs font-semibold text-slate-550 dark:text-slate-400">
                <span>Order ID:</span>
                <span className="font-mono text-[10px] text-slate-500">{paymentOrder.order.id}</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-white pt-1.5 border-t border-slate-100 dark:border-slate-800">
                <span>Amount:</span>
                <span className="text-base text-primary-500">₹{paymentOrder.order.amount / 100}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => handleMockPaymentVerify('fail')}
                className="flex-grow py-3 border border-slate-205 dark:border-slate-800 text-slate-650 hover:bg-slate-50 rounded-xl text-xs font-bold dark:text-slate-450 dark:hover:bg-slate-850/50"
              >
                Simulate Failure
              </button>
              
              <button
                onClick={() => handleMockPaymentVerify('success')}
                className="flex-grow py-3 bg-emerald-500 text-white hover:bg-emerald-600 rounded-xl text-xs font-bold shadow-md shadow-emerald-500/10"
              >
                Simulate Success
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PatientDashboard;
