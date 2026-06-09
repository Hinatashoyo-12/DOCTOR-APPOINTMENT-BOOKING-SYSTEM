import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, Stethoscope, Calendar, Settings, TrendingUp, Plus, Edit, Trash2, ShieldAlert, CheckCircle, Search, DollarSign, BarChart2 } from 'lucide-react';
import { toast } from 'react-toastify';
import Spinner from '../components/Spinner';
import { Bar, Line } from 'react-chartjs-2';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  
  // Loading indicators
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Data collections
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Searching & Filtering
  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');

  // Doctor Form Modal States
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  
  // Doctor form fields
  const [docName, setDocName] = useState('');
  const [docEmail, setDocEmail] = useState('');
  const [docPassword, setDocPassword] = useState('');
  const [docSpecialty, setDocSpecialty] = useState('General Medicine');
  const [docQual, setDocQual] = useState('');
  const [docExp, setDocExp] = useState('');
  const [docFees, setDocFees] = useState('');
  const [docHospital, setDocHospital] = useState('');
  const [docAbout, setDocAbout] = useState('');
  const [docImage, setDocImage] = useState(null);

  const specialtyOptions = ['Cardiology', 'Dermatology', 'Pediatrics', 'General Medicine'];

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [docRes, patRes, appRes, anaRes] = await Promise.all([
        api.get('/doctors?all=true'), // We'll handle this in backend to get active + inactive
        api.get('/patients'),
        api.get('/appointments'),
        api.get('/analytics/admin')
      ]);

      if (docRes.data.success) setDoctors(docRes.data.data);
      if (patRes.data.success) setPatients(patRes.data.data);
      if (appRes.data.success) setAppointments(appRes.data.data);
      if (anaRes.data.success) setAnalytics(anaRes.data.data);
    } catch (err) {
      console.error('Failed to load admin collections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Filtered lists
  const filteredPatients = patients.filter(pat =>
    pat.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    pat.email.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const filteredDoctors = doctors.filter(doc =>
    doc.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
    doc.specialty.toLowerCase().includes(doctorSearch.toLowerCase())
  );

  // Block/Unblock Patient
  const handleTogglePatientBlock = async (id) => {
    try {
      const res = await api.patch(`/patients/${id}/status`);
      if (res.data.success) {
        toast.success(res.data.message);
        loadAllData();
      }
    } catch (err) {
      toast.error('Failed to update patient block status');
    }
  };

  // Delete Patient
  const handleDeletePatient = async (id) => {
    if (!window.confirm('Delete this patient account permanently? All booking records will lose user refs.')) return;
    try {
      const res = await api.delete(`/patients/${id}`);
      if (res.data.success) {
        toast.success('Patient deleted');
        loadAllData();
      }
    } catch (err) {
      toast.error('Failed to delete patient');
    }
  };

  // Toggle Doctor Active status
  const handleToggleDoctorStatus = async (id) => {
    try {
      const res = await api.patch(`/doctors/${id}/status`);
      if (res.data.success) {
        toast.success(res.data.message);
        loadAllData();
      }
    } catch (err) {
      toast.error('Failed to toggle doctor active state');
    }
  };

  // Delete Doctor
  const handleDeleteDoctor = async (id) => {
    if (!window.confirm('Delete this doctor profile?')) return;
    try {
      const res = await api.delete(`/doctors/${id}`);
      if (res.data.success) {
        toast.success('Doctor profile deleted');
        loadAllData();
      }
    } catch (err) {
      toast.error('Failed to delete doctor profile');
    }
  };

  // Open Add Doctor Modal
  const openAddDoctorModal = () => {
    setEditingDoctor(null);
    setDocName('');
    setDocEmail('');
    setDocPassword('');
    setDocSpecialty('General Medicine');
    setDocQual('');
    setDocExp('');
    setDocFees('');
    setDocHospital('');
    setDocAbout('');
    setDocImage(null);
    setShowDoctorModal(true);
  };

  // Open Edit Doctor Modal
  const openEditDoctorModal = (doctor) => {
    setEditingDoctor(doctor);
    setDocName(doctor.name);
    setDocEmail(doctor.email);
    setDocPassword(''); // Don't expose password
    setDocSpecialty(doctor.specialty);
    setDocQual(doctor.qualification);
    setDocExp(doctor.experience);
    setDocFees(doctor.fees);
    setDocHospital(doctor.hospital || '');
    setDocAbout(doctor.about || '');
    setDocImage(null);
    setShowDoctorModal(true);
  };

  // Submit Doctor Creation/Modification
  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', docName);
      formData.append('email', docEmail);
      if (docPassword) formData.append('password', docPassword);
      formData.append('specialty', docSpecialty);
      formData.append('qualification', docQual);
      formData.append('experience', docExp);
      formData.append('fees', docFees);
      formData.append('hospital', docHospital);
      formData.append('about', docAbout);
      
      if (docImage) {
        formData.append('image', docImage);
      }

      let res;
      if (editingDoctor) {
        res = await api.put(`/doctors/${editingDoctor._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        // Password is required for new doctor
        if (!docPassword) {
          toast.warning('Password is required for a new doctor account');
          setActionLoading(false);
          return;
        }
        res = await api.post('/doctors', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.success) {
        toast.success(editingDoctor ? 'Doctor profile modified!' : 'Doctor registered successfully!');
        setShowDoctorModal(false);
        loadAllData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit doctor data');
    } finally {
      setActionLoading(false);
    }
  };

  // Admin cancels appointment
  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      const res = await api.patch(`/appointments/${id}/cancel`);
      if (res.data.success) {
        toast.success('Appointment cancelled');
        loadAllData();
      }
    } catch (err) {
      toast.error('Failed to cancel appointment');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-105 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Admin Management Panel</h1>
          <p className="text-xs text-slate-400">Manage doctor credentials, patient accounts, system configurations, and statistics.</p>
        </div>
      </div>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-2 self-start">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'analytics'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <TrendingUp size={16} />
            <span>Analytical Metrics</span>
          </button>

          <button
            onClick={() => setActiveTab('doctors')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'doctors'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <Stethoscope size={16} />
            <span>Manage Doctors ({doctors.length})</span>
          </button>
          
          <button
            onClick={() => setActiveTab('patients')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'patients'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <Users size={16} />
            <span>Manage Patients ({patients.length})</span>
          </button>
          
          <button
            onClick={() => setActiveTab('appointments')}
            className={`w-full px-4 py-3 rounded-xl text-left text-xs font-bold flex items-center space-x-2 transition-all ${
              activeTab === 'appointments'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'text-slate-655 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850'
            }`}
          >
            <Calendar size={16} />
            <span>Manage Bookings ({appointments.length})</span>
          </button>
        </div>

        {/* Tab contents */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="flex h-48 items-center justify-center"><Spinner /></div>
          ) : activeTab === 'analytics' ? (
            
            /* Analytics Dashboard */
            analytics && (
              <div className="space-y-8 animate-fade-in">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue</span>
                    <span className="block text-2xl font-black text-slate-850 dark:text-white mt-1">₹{analytics.stats.totalRevenue}</span>
                  </div>
                  
                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Doctors Panel</span>
                    <span className="block text-2xl font-black text-slate-850 dark:text-white mt-1">{analytics.stats.totalDoctors}</span>
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Patients Portal</span>
                    <span className="block text-2xl font-black text-slate-850 dark:text-white mt-1">{analytics.stats.totalUsers}</span>
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Bookings</span>
                    <span className="block text-2xl font-black text-slate-850 dark:text-white mt-1">{analytics.stats.totalAppointments}</span>
                  </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Revenue Chart */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-slate-750 dark:text-slate-300 flex items-center gap-1">
                      <BarChart2 size={16} className="text-primary-500" /> Revenue Growth (Monthly)
                    </h3>
                    <div className="h-64">
                      {analytics.monthlyTrends.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-slate-405">No transaction history.</div>
                      ) : (
                        <Bar
                          data={{
                            labels: analytics.monthlyTrends.map(item => item.month),
                            datasets: [{
                              label: 'Revenue (₹)',
                              data: analytics.monthlyTrends.map(item => item.revenue),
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
                    <h3 className="text-sm font-bold text-slate-750 dark:text-slate-350 flex items-center gap-1">
                      <Calendar size={16} className="text-primary-500" /> Appointment Frequencies
                    </h3>
                    <div className="h-64">
                      {analytics.monthlyTrends.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-slate-405">No bookings logged.</div>
                      ) : (
                        <Line
                          data={{
                            labels: analytics.monthlyTrends.map(item => item.month),
                            datasets: [{
                              label: 'Bookings',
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

                {/* Top Booked Doctors */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-105 dark:border-slate-800 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Most Scheduled Doctors</h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-850">
                    {analytics.topDoctors.map((item, index) => (
                      <div key={index} className="py-4 first:pt-0 flex justify-between items-center text-sm">
                        <div className="flex items-center space-x-3">
                          <span className="font-extrabold text-slate-400">#{index + 1}</span>
                          <div>
                            <h4 className="font-bold text-slate-800 dark:text-white">{item.doctor?.name || 'Deleted Doctor'}</h4>
                            <span className="text-xs text-slate-450">{item.doctor?.specialty}</span>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-primary-100 text-primary-750 text-xs font-bold rounded-lg dark:bg-primary-950/20 dark:text-primary-400">
                          {item.bookingsCount} bookings
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          ) : activeTab === 'doctors' ? (
            
            /* Doctors Management List */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center flex-wrap gap-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Doctor Panel Accounts</h2>
                <button
                  onClick={openAddDoctorModal}
                  className="px-4 py-2 bg-primary-500 text-white font-bold text-xs rounded-xl shadow-md shadow-primary-500/10 hover:bg-primary-600 transition-colors flex items-center space-x-1"
                >
                  <Plus size={14} />
                  <span>Register Doctor</span>
                </button>
              </div>

              {/* Search */}
              <div className="p-4 border-b border-slate-50 dark:border-slate-850">
                <div className="relative">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search doctors by name or specialty..."
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-205 dark:border-slate-800 rounded-xl text-xs bg-transparent focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              {filteredDoctors.length === 0 ? (
                <div className="p-10 text-center text-slate-450 text-sm">No doctor profiles found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase dark:bg-slate-850 dark:border-slate-800">
                        <th className="p-4">Doctor</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Specialty</th>
                        <th className="p-4">Fees</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredDoctors.map((doc) => (
                        <tr key={doc._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/10">
                          <td className="p-4">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{doc.name}</span>
                            <span className="block text-[10px] text-slate-400">{doc.qualification}</span>
                          </td>
                          <td className="p-4 text-slate-600 dark:text-slate-400">{doc.email}</td>
                          <td className="p-4 text-slate-650 dark:text-slate-350">{doc.specialty}</td>
                          <td className="p-4 font-semibold text-slate-750 dark:text-slate-300">₹{doc.fees}</td>
                          <td className="p-4">
                            <button
                              onClick={() => handleToggleDoctorStatus(doc._id)}
                              className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase transition-all ${
                                doc.isActive
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-955/20 dark:text-rose-400'
                              }`}
                            >
                              {doc.isActive ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td className="p-4 text-right flex justify-end space-x-2">
                            <button
                              onClick={() => openEditDoctorModal(doc)}
                              className="p-1.5 text-primary-500 hover:bg-primary-50 rounded-lg dark:hover:bg-primary-950/20"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteDoctor(doc._id)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg dark:hover:bg-rose-950/20"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : activeTab === 'patients' ? (
            
            /* Patients Management List */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-sans">Patients Directory</h2>
              </div>

              {/* Search */}
              <div className="p-4 border-b border-slate-50 dark:border-slate-850">
                <div className="relative">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search patients by name, email or phone..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-205 dark:border-slate-800 rounded-xl text-xs bg-transparent focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              {filteredPatients.length === 0 ? (
                <div className="p-10 text-center text-slate-450 text-sm">No patients registered.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase dark:bg-slate-855 dark:border-slate-800">
                        <th className="p-4">Patient</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Phone</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredPatients.map((pat) => (
                        <tr key={pat._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/10">
                          <td className="p-4">
                            <span className="font-bold text-slate-805 dark:text-slate-200">{pat.name}</span>
                            <span className="block text-[10px] text-slate-400">Age: {pat.age || 'N/A'} • {pat.gender || 'N/A'}</span>
                          </td>
                          <td className="p-4 text-slate-600 dark:text-slate-400">{pat.email}</td>
                          <td className="p-4 text-slate-600 dark:text-slate-450 text-xs">{pat.phone || 'N/A'}</td>
                          <td className="p-4">
                            <button
                              onClick={() => handleTogglePatientBlock(pat._id)}
                              className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase transition-all ${
                                pat.isBlocked
                                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-955/20 dark:text-rose-400'
                                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450'
                              }`}
                            >
                              {pat.isBlocked ? 'Blocked' : 'Active'}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleDeletePatient(pat._id)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg dark:hover:bg-rose-950/20"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            
            /* Appointments Management List */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Active Booking Logs</h2>
              </div>

              {appointments.length === 0 ? (
                <div className="p-10 text-center text-slate-450 text-sm">No scheduled appointments exist.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase dark:bg-slate-855 dark:border-slate-800">
                        <th className="p-4">Patient</th>
                        <th className="p-4">Doctor</th>
                        <th className="p-4">Date & Slot</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {appointments.map((app) => (
                        <tr key={app._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/10">
                          <td className="p-4">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{app.patientId?.name || 'Deleted User'}</span>
                            <span className="block text-[10px] text-slate-400">{app.patientId?.email}</span>
                          </td>
                          <td className="p-4">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{app.doctorId?.name || 'Deleted Doctor'}</span>
                            <span className="block text-[10px] text-slate-400">{app.doctorId?.specialty}</span>
                          </td>
                          <td className="p-4 text-xs">
                            <span className="font-semibold text-slate-800 dark:text-slate-300">{app.date}</span>
                            <span className="block text-[10px] text-slate-400">{app.time}</span>
                          </td>
                          <td className="p-4 font-bold text-slate-700 dark:text-slate-300">₹{app.amount}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase ${
                              app.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450'
                                : app.status === 'Confirmed'
                                ? 'bg-blue-105 text-blue-700 dark:bg-blue-955/20 dark:text-blue-450'
                                : app.status === 'Cancelled'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-955/20 dark:text-rose-455'
                                : 'bg-amber-100 text-amber-700 dark:bg-amber-955/20 dark:text-amber-455'
                            }`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {app.status !== 'Cancelled' && app.status !== 'Completed' && (
                              <button
                                onClick={() => handleCancelAppointment(app._id)}
                                className="px-2.5 py-1 bg-rose-50 text-rose-500 font-bold text-xs rounded-lg hover:bg-rose-500 hover:text-white transition-all dark:bg-rose-955/20 dark:text-rose-400"
                              >
                                Cancel
                              </button>
                            )}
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

      {/* Doctor Modal (Register / Edit) */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl space-y-6 my-8 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-850">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingDoctor ? 'Edit Doctor Profile' : 'Register New Doctor'}
              </h3>
              <button onClick={() => setShowDoctorModal(false)} className="text-slate-450 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>

            <form onSubmit={handleDoctorSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    disabled={!!editingDoctor}
                    value={docEmail}
                    onChange={(e) => setDocEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500 disabled:bg-slate-100 dark:disabled:bg-slate-850"
                  />
                </div>
              </div>

              {!editingDoctor && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Account Password</label>
                  <input
                    type="password"
                    required
                    value={docPassword}
                    onChange={(e) => setDocPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Specialty</label>
                  <select
                    value={docSpecialty}
                    onChange={(e) => setDocSpecialty(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  >
                    {specialtyOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Qualifications</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MD, MBBS"
                    value={docQual}
                    onChange={(e) => setDocQual(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Experience (Yrs)</label>
                  <input
                    type="number"
                    required
                    value={docExp}
                    onChange={(e) => setDocExp(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={docFees}
                    onChange={(e) => setDocFees(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Hospital</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. City Clinic"
                    value={docHospital}
                    onChange={(e) => setDocHospital(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Biography</label>
                <textarea
                  required
                  rows={2}
                  value={docAbout}
                  onChange={(e) => setDocAbout(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
                ></textarea>
              </div>

              {/* File upload */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Profile Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setDocImage(e.target.files[0])}
                  className="w-full text-xs text-slate-500 dark:text-slate-400"
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-3.5 bg-primary-500 text-white font-bold rounded-xl shadow-lg hover:bg-primary-600 transition-all"
              >
                {actionLoading ? 'Saving...' : editingDoctor ? 'Update Doctor Details' : 'Register Doctor Profile'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
