import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Search, Heart, UserCheck, ShieldCheck, Star, ArrowRight, 
  Activity, Calendar, Sparkles, Baby, Stethoscope, Award, 
  Building, ShieldAlert, BadgeCheck, Compass
} from 'lucide-react';
import api from '../services/api';
import DoctorCard from '../components/DoctorCard';
import Spinner from '../components/Spinner';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // High-end medical specialties
  const specialties = [
    { 
      name: 'Cardiology', 
      icon: Heart, 
      desc: 'Advanced cardiovascular diagnostics, structural heart therapy, and vascular medicine.',
      color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30' 
    },
    { 
      name: 'Dermatology', 
      icon: Sparkles, 
      desc: 'Clinical, surgical, and cosmetic dermatology utilizing state-of-the-art laser technology.',
      color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/20 border-teal-100 dark:border-teal-900/30' 
    },
    { 
      name: 'Pediatrics', 
      icon: Baby, 
      desc: 'Comprehensive developmental screening, immunizations, and pediatric subspecialties.',
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30' 
    },
    { 
      name: 'General Medicine', 
      icon: Stethoscope, 
      desc: 'Internal medicine, preventive physicals, chronic disease management, and primary care.',
      color: 'text-primary-500 bg-primary-50 dark:bg-primary-950/20 border-primary-100 dark:border-primary-900/30' 
    }
  ];

  useEffect(() => {
    const fetchTopDoctors = async () => {
      try {
        const res = await api.get('/doctors?limit=3');
        if (res.data.success) {
          const sorted = res.data.data
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3);
          setFeaturedDoctors(sorted);
        }
      } catch (err) {
        console.error('Failed to load featured doctors', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTopDoctors();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/doctors?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/doctors');
    }
  };

  const selectSpecialty = (specialtyName) => {
    navigate(`/doctors?specialty=${encodeURIComponent(specialtyName)}`);
  };

  return (
    <div className="space-y-28 pb-24 animate-fade-in">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white py-24 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-100 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center gap-16">
          
          {/* Left Hero Details */}
          <div className="flex-1 space-y-8 text-left">
            <span className="inline-flex items-center rounded-full bg-primary-50 px-4 py-1.5 text-xs font-bold text-primary-700 dark:bg-primary-950/40 dark:text-primary-350 border border-primary-100 dark:border-primary-900/30">
              <Award size={14} className="mr-1.5 text-primary-500" /> JCI Accredited Medical Center
            </span>
            
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl dark:text-white leading-[1.12]">
              Precision Medicine.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-primary-500 to-teal-500 dark:from-primary-450 dark:to-teal-400">
                World-Class Specialists.
              </span>
            </h1>
            
            <p className="max-w-xl text-base text-slate-500 sm:text-lg dark:text-slate-400 leading-relaxed">
              CareSync provides direct access to credentialed Tier-1 clinical professionals. Experience streamlined, double-booking protected appointment scheduling and real-time medical directory coordination.
            </p>

            {/* Premium Search Bar */}
            <form
              onSubmit={handleSearch}
              className="w-full max-w-xl flex flex-col sm:flex-row items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-lg shadow-slate-100/50 dark:bg-slate-900 dark:border-slate-800 dark:shadow-none"
            >
              <div className="relative flex-grow w-full">
                <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search specialists, clinical departments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border-0 bg-transparent text-sm focus:outline-none dark:text-white placeholder-slate-400"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-xl shadow-md shadow-primary-500/10 transition-all active:scale-[0.98]"
              >
                Search Directory
              </button>
            </form>

            {/* Bullet Quality Anchors */}
            <div className="flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center"><BadgeCheck size={16} className="text-teal-500 mr-1.5" /> 100% Board Certified</span>
              <span className="flex items-center"><BadgeCheck size={16} className="text-teal-500 mr-1.5" /> Real-time Slot Sync</span>
              <span className="flex items-center"><BadgeCheck size={16} className="text-teal-500 mr-1.5" /> Integrated Clinical Records</span>
            </div>
          </div>

          {/* Right Hero Stats/Card Grid */}
          <div className="flex-1 w-full grid grid-cols-2 gap-6 relative">
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-md shadow-slate-100/30 dark:shadow-none transition-all hover:scale-[1.02]">
                <Building size={32} className="text-primary-500 mb-4" />
                <span className="block text-4xl font-extrabold text-slate-900 dark:text-white">12+</span>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Super Specialties</span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-md shadow-slate-100/30 dark:shadow-none transition-all hover:scale-[1.02] translate-y-2">
                <Heart size={32} className="text-rose-500 mb-4" />
                <span className="block text-4xl font-extrabold text-slate-900 dark:text-white">99.2%</span>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Success Rate</span>
              </div>
            </div>
            <div className="space-y-6 pt-8">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-md shadow-slate-100/30 dark:shadow-none transition-all hover:scale-[1.02]">
                <UserCheck size={32} className="text-teal-500 mb-4" />
                <span className="block text-4xl font-extrabold text-slate-900 dark:text-white">150+</span>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Consultants</span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-md shadow-slate-100/30 dark:shadow-none transition-all hover:scale-[1.02] translate-y-2">
                <Compass size={32} className="text-amber-500 mb-4" />
                <span className="block text-4xl font-extrabold text-slate-900 dark:text-white">24/7</span>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Clinical Care</span>
              </div>
            </div>

            {/* Glowing orb behind grids */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-72 w-72 rounded-full bg-primary-100/50 dark:bg-primary-950/20 blur-3xl"></div>
          </div>
          
        </div>
      </section>

      {/* 2. Specialties Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Clinical Departments & Specialties</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto">
            Choose from our primary clinical fields to connect with credentialed healthcare consultants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {specialties.map((specialty, index) => {
            const IconComponent = specialty.icon;
            return (
              <div
                key={index}
                onClick={() => selectSpecialty(specialty.name)}
                className="group cursor-pointer flex flex-col p-8 rounded-3xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/60 shadow-sm hover:shadow-xl hover:shadow-slate-100/40 dark:hover:shadow-none hover:-translate-y-1 transition-all duration-300"
              >
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${specialty.color} mb-6 transition-transform group-hover:scale-105 duration-300`}>
                  <IconComponent size={24} />
                </span>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-150 group-hover:text-primary-600 transition-colors">
                  {specialty.name}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 leading-relaxed flex-grow">
                  {specialty.desc}
                </p>
                <div className="mt-6 flex items-center text-xs font-bold text-primary-600 group-hover:text-primary-700 transition-colors">
                  <span>Consult Specialist</span>
                  <ArrowRight size={14} className="ml-1.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Doctors */}
      <section className="bg-slate-50/50 py-20 dark:bg-slate-900/20 border-y border-slate-100 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="space-y-3">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Vetted Clinical Practitioners</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Schedule consultations with board-certified healthcare professionals holding high patient feedback scores.
              </p>
            </div>
            <Link
              to="/doctors"
              className="flex items-center text-sm font-bold text-primary-600 hover:text-primary-700 hover:underline shrink-0 transition-colors"
            >
              View Full Directory <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>

          {loading ? (
            <div className="py-16"><Spinner /></div>
          ) : featuredDoctors.length === 0 ? (
            <div className="text-center py-16 text-slate-400 dark:text-slate-500">No doctors currently indexed in database. Run seed file to populate.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredDoctors.map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Tier 1 Hospital Features & Accreditations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="flex items-start space-x-5 p-2">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30">
            <Heart size={22} />
          </span>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Patient-Centric Outcomes</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Every consultant goes through rigorous quality reviews. Experience patient surveys, credential verification and review records before confirming.
            </p>
          </div>
        </div>
        
        <div className="flex items-start space-x-5 p-2">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-950/20 border border-primary-100 dark:border-primary-900/30">
            <ShieldCheck size={22} />
          </span>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Interconnected Health Records</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Your details and booking histories are shared directly with checking staff and consultants, reducing intake waiting time upon hospital check-in.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-5 p-2">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/30">
            <UserCheck size={22} />
          </span>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Professional Panels</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Isolated clinician dashboards facilitate slot scheduling, patient tracking, status notifications, and real-time consultation coordination.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
