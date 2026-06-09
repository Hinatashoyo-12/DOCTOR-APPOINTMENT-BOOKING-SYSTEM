import React from 'react';
import { Link } from 'react-router-dom';
import { Award, DollarSign, MapPin, Star, Sparkles } from 'lucide-react';
import RatingStars from './RatingStars';

const DoctorCard = ({ doctor }) => {
  // Use a high-quality professional initials avatar if doctor has no image uploaded
  const imageUrl = doctor.image
    ? `http://localhost:5000${doctor.image}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(doctor.name)}&radius=50&backgroundColor=f0f5ff&textColor=2563eb`;

  return (
    <div className="group overflow-hidden rounded-3xl bg-white border border-slate-100/90 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-slate-100/80 dark:bg-slate-900 dark:border-slate-800/70 dark:shadow-none animate-fade-in">
      <div className="relative h-60 w-full overflow-hidden bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <img
          src={imageUrl}
          alt={doctor.name}
          className="h-full w-full object-cover object-center rounded-2xl transition-transform duration-500 group-hover:scale-[1.02]"
          onError={(e) => {
            e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(doctor.name)}&radius=50`;
          }}
        />
        <div className="absolute right-6 top-6 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-primary-700 shadow-sm backdrop-blur-sm border border-slate-100 dark:bg-slate-900/90 dark:border-slate-800 dark:text-primary-450">
          {doctor.specialty}
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {doctor.name}
          </h3>
          <p className="text-xs font-bold text-teal-600 dark:text-teal-400 mt-1 uppercase tracking-wider">
            {doctor.qualification}
          </p>
        </div>

        <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
            <Award size={16} className="mr-2 text-primary-500" />
            <span>{doctor.experience} Years Experience</span>
          </div>

          {doctor.hospital && (
            <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
              <MapPin size={16} className="mr-2 text-rose-500" />
              <span className="truncate">{doctor.hospital}</span>
            </div>
          )}

          <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
            <span className="mr-2 text-emerald-500 font-bold">₹</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              ₹{doctor.fees} Consultation Fee
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <RatingStars rating={doctor.rating} size={14} />
          
          <Link
            to={`/doctor/${doctor._id}`}
            className="rounded-xl bg-primary-50 px-4 py-2.5 text-xs font-bold text-primary-700 hover:bg-primary-600 hover:text-white transition-all duration-200 dark:bg-primary-950/40 dark:text-primary-400 dark:hover:bg-primary-600 dark:hover:text-white"
          >
            Book Appointment
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
