import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import RatingStars from '../components/RatingStars';
import Spinner from '../components/Spinner';
import { Calendar as CalendarIcon, Clock, Award, Landmark, AlertCircle, CheckCircle, MessageSquare } from 'lucide-react';
import { toast } from 'react-toastify';

const DoctorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking states
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [isDayAvailable, setIsDayAvailable] = useState(true);
  const [dayOfWeek, setDayOfWeek] = useState('');

  // Get tomorrow's date string as the default min date for bookings
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      try {
        const docRes = await api.get(`/doctors/${id}`);
        if (docRes.data.success) {
          setDoctor(docRes.data.data);
        }

        const reviewRes = await api.get(`/reviews/doctor/${id}`);
        if (reviewRes.data.success) {
          setReviews(reviewRes.data.data);
        }
      } catch (err) {
        console.error('Error fetching doctor details:', err);
        toast.error('Failed to load doctor profile');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctorDetails();
  }, [id]);

  // Load booked slots when date changes
  useEffect(() => {
    if (!selectedDate || !doctor) return;

    // 1. Calculate day of the week
    const [year, month, day] = selectedDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    setDayOfWeek(dayName);

    const available = doctor.availability.days.includes(dayName);
    setIsDayAvailable(available);
    setSelectedSlot(''); // Reset selected slot

    if (available) {
      // 2. Fetch booked slots from backend
      api.get(`/doctors/${id}/booked-slots?date=${selectedDate}`)
        .then(res => {
          if (res.data.success) {
            setBookedSlots(res.data.bookedSlots);
          }
        })
        .catch(err => {
          console.error('Failed to load booked slots:', err);
        });
    } else {
      setBookedSlots([]);
    }
  }, [selectedDate, doctor, id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning('Please sign in to book an appointment');
      navigate('/login', { state: { from: `/doctor/${id}` } });
      return;
    }

    if (user.role !== 'patient') {
      toast.error('Only patients can book appointments');
      return;
    }

    if (!selectedDate || !selectedSlot) {
      toast.warning('Please select a date and an available time slot');
      return;
    }

    setBookingLoading(true);
    try {
      const res = await api.post('/appointments', {
        doctorId: id,
        date: selectedDate,
        time: selectedSlot,
        notes
      });

      if (res.data.success) {
        toast.success('Appointment booked successfully! Redirecting to pay fees...');
        navigate('/dashboard'); // Redirect to dashboard to checkout
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Doctor Profile Not Found</h2>
        <Link to="/doctors" className="inline-block px-6 py-2.5 bg-primary-500 text-white rounded-xl">
          Back to Search
        </Link>
      </div>
    );
  }

  const imageUrl = doctor.image
    ? `http://localhost:5000${doctor.image}`
    : `https://api.dicebear.com/7.x/adventurer/svg?seed=${doctor.name}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      
      {/* Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Left column: Doctor Bio info */}
        <div className="lg:col-span-2 space-y-8 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="h-40 w-40 rounded-2xl bg-slate-105 overflow-hidden border border-slate-100 dark:border-slate-850 shadow-sm flex-shrink-0">
              <img
                src={imageUrl}
                alt={doctor.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.target.src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${doctor.name}`;
                }}
              />
            </div>
            
            <div className="space-y-4 text-center sm:text-left flex-grow">
              <div>
                <span className="px-3 py-1 bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400 rounded-full text-xs font-bold">
                  {doctor.specialty}
                </span>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                  {doctor.name}
                </h1>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                  {doctor.qualification}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6 pt-2">
                <RatingStars rating={doctor.rating} size={18} />
                <span className="text-xs text-slate-450 dark:text-slate-500 font-semibold">
                  ({doctor.totalRatings} ratings)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm">
                <div className="flex items-center text-slate-600 dark:text-slate-400">
                  <Award size={18} className="mr-2 text-primary-500" />
                  <span>{doctor.experience} Years of Practice</span>
                </div>
                {doctor.hospital && (
                  <div className="flex items-center text-slate-600 dark:text-slate-400">
                    <Landmark size={18} className="mr-2 text-rose-500" />
                    <span>{doctor.hospital}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-850 dark:text-white">About the Practitioner</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
              {doctor.about || `${doctor.name} is a highly committed specialist in the field of ${doctor.specialty}, offering comprehensive clinical evaluations and custom treatments for patients.`}
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-850 dark:text-white">Regular Clinic Hours</h3>
            <div className="flex flex-wrap gap-2">
              {doctor.availability.days.map((day) => (
                <span key={day} className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {day}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Scheduling widget */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl self-start space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Book Appointment</h2>
            <div className="flex items-center mt-2 text-slate-600 dark:text-slate-400 text-sm">
              <span className="font-bold text-emerald-500 mr-1.5 text-base">₹</span>
              <span>Consultation fee: <span className="font-extrabold text-slate-850 dark:text-white text-base">₹{doctor.fees}</span></span>
            </div>
          </div>

          <form onSubmit={handleBooking} className="space-y-6">
            
            {/* 1. Date select */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                <CalendarIcon size={14} className="mr-1.5 text-primary-500" /> Select Date
              </label>
              <input
                type="date"
                required
                min={todayStr}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
              />
            </div>

            {/* Availability Warning */}
            {selectedDate && !isDayAvailable && (
              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-xl flex items-start text-xs font-medium space-x-2">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>Dr. Connor is not available on {dayOfWeek}s. She is only available on: {doctor.availability.days.join(', ')}.</span>
              </div>
            )}

            {/* 2. Slot selection */}
            {selectedDate && isDayAvailable && (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                  <Clock size={14} className="mr-1.5 text-primary-500" /> Select Time Slot
                </label>
                
                <div className="grid grid-cols-2 gap-2">
                  {doctor.availability.slots.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-3 px-2 rounded-xl text-xs font-semibold border text-center transition-all ${
                          isBooked
                            ? 'bg-slate-100 border-slate-200 text-slate-400 dark:bg-slate-850 dark:border-slate-800 cursor-not-allowed line-through'
                            : selectedSlot === slot
                            ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/20'
                            : 'bg-white border-slate-250 hover:border-primary-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {slot} {isBooked && '(Booked)'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Notes */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Reason / Health Notes (Optional)</label>
              <textarea
                placeholder="Briefly explain the reason for consultation..."
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-transparent text-sm focus:outline-none dark:text-white focus:border-primary-500"
              ></textarea>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={bookingLoading || (selectedDate && !isDayAvailable)}
              className="w-full py-4 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all flex items-center justify-center space-x-2 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-800"
            >
              {bookingLoading ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <CheckCircle size={16} />
                  <span>{user ? 'Confirm Booking' : 'Sign in to Book'}</span>
                </>
              )}
            </button>
          </form>
        </div>

      </div>

      {/* Reviews Section */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
          <MessageSquare size={18} className="mr-2 text-primary-500" /> Patient Reviews
        </h3>

        {reviews.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            No reviews yet for this doctor. Be the first to leave a review after your completed appointment!
          </div>
        ) : (
          <div className="space-y-6 divide-y divide-slate-100 dark:divide-slate-800">
            {reviews.map((rev) => (
              <div key={rev._id} className="pt-6 first:pt-0 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-xs">
                      {rev.userId.profileImage ? (
                        <img
                          src={`http://localhost:5000${rev.userId.profileImage}`}
                          alt={rev.userId.name}
                          className="h-full w-full rounded-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      ) : null}
                      <span>{rev.userId.name.substring(0, 2).toUpperCase()}</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-850 dark:text-slate-205">{rev.userId.name}</h4>
                      <span className="text-[10px] text-slate-400 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <RatingStars rating={rev.rating} size={14} />
                </div>
                <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed italic pl-12">
                  "{rev.comment}"
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default DoctorDetails;
