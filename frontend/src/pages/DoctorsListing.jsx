import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import DoctorCard from '../components/DoctorCard';
import { CardSkeleton } from '../components/SkeletonLoader';
import { SlidersHorizontal, Search, RefreshCw } from 'lucide-react';

const DoctorsListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State for doctors and loading
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states loaded from URL or default
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') || '');
  const [minFees, setMinFees] = useState(searchParams.get('minFees') || '');
  const [maxFees, setMaxFees] = useState(searchParams.get('maxFees') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');

  // Specialty options
  const specialtyOptions = ['Cardiology', 'Dermatology', 'Pediatrics', 'General Medicine'];

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      // Build query string
      const params = {};
      if (search) params.search = search;
      if (specialty) params.specialty = specialty;
      if (minFees) params.minFees = minFees;
      if (maxFees) params.maxFees = maxFees;
      if (experience) params.experience = experience;

      // Update URL search parameters
      setSearchParams(params);

      const res = await api.get('/doctors', { params });
      if (res.data.success) {
        setDoctors(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load doctors list:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch when URL params or values change
  useEffect(() => {
    fetchDoctors();
  }, [specialty, experience]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const clearFilters = () => {
    setSearch('');
    setSpecialty('');
    setMinFees('');
    setMaxFees('');
    setExperience('');
    setSearchParams({});
    setDoctors([]);
    // Fetch with empty params
    setLoading(true);
    api.get('/doctors').then(res => {
      if (res.data.success) setDoctors(res.data.data);
      setLoading(false);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      
      {/* Headings */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Find Medical Specialists</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Book clinical appointments with vetted professionals based on ratings, schedules, and specialties.
        </p>
      </div>

      {/* Main Search & Filters Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Filters */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 self-start">
          <div className="flex justify-between items-center pb-4 border-b border-slate-150 dark:border-slate-800">
            <span className="font-bold text-slate-800 dark:text-white flex items-center">
              <SlidersHorizontal size={16} className="mr-2 text-primary-500" /> Filters
            </span>
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center"
            >
              <RefreshCw size={10} className="mr-1" /> Reset
            </button>
          </div>

          {/* Specialty */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Specialty</label>
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none dark:text-white"
            >
              <option value="">All Specialties</option>
              {specialtyOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* Experience */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Experience</label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none dark:text-white"
            >
              <option value="">Any Experience</option>
              <option value="5">5+ Years</option>
              <option value="10">10+ Years</option>
              <option value="15">15+ Years</option>
            </select>
          </div>

          {/* Fees range */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Consultation Fee (Max)</label>
            <input
              type="number"
              placeholder="e.g. 500"
              value={maxFees}
              onChange={(e) => setMaxFees(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none dark:text-white"
            />
          </div>
        </div>

        {/* Search Results Panel */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search doctors by name, specialty, hospital..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-white border border-slate-100 rounded-xl text-sm focus:outline-none dark:bg-slate-900 dark:border-slate-850 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-colors"
            >
              Find
            </button>
          </form>

          {/* Listing Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl">
              <span className="text-3xl">📭</span>
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-350 mt-4">No Doctors Found</h3>
              <p className="text-sm text-slate-400 mt-1">Try modifying your filters or search terms.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default DoctorsListing;
