import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const [location, setLocation] = useState('Detecting location...');

  useEffect(() => {
    let active = true;

    const fetchIpLocation = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/');
        if (!res.ok) throw new Error('IP geo failed');
        const data = await res.json();
        if (active && data && data.city) {
          setLocation(`${data.city}, ${data.country_name || 'India'}`);
        }
      } catch (err) {
        if (active) setLocation('Himachal Pradesh, India');
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            if (!res.ok) throw new Error('OSM geocoding failed');
            const data = await res.json();
            if (active && data && data.address) {
              const addr = data.address;
              const city = addr.city || addr.town || addr.village || addr.suburb || '';
              const country = addr.country || '';
              setLocation(city ? `${city}, ${country}` : data.display_name);
            } else {
              await fetchIpLocation();
            }
          } catch (err) {
            await fetchIpLocation();
          }
        },
        async () => {
          await fetchIpLocation();
        },
        { timeout: 5000 }
      );
    } else {
      fetchIpLocation();
    }

    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="bg-slate-900 text-slate-300 dark:bg-slate-950 dark:border-t dark:border-slate-900 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & About */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2 text-xl font-black text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500 text-white">
                C
              </span>
              <span>CareSync</span>
            </Link>
            <p className="text-sm text-slate-400">
              Connecting patients with qualified healthcare professionals securely, offering seamless booking and convenient digital tools.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-primary-400 transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-primary-400 transition-colors">About Us</Link></li>
              <li><Link to="/doctors" className="hover:text-primary-400 transition-colors">Specialist Search</Link></li>
              <li><Link to="/contact" className="hover:text-primary-400 transition-colors">Contact Support</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Medical Specialties</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Cardiology Care</li>
              <li>Dermatology Clinic</li>
              <li>Pediatric Care</li>
              <li>General Health Screening</li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact Info</h3>
            <ul className="space-y-3 text-sm text-slate-450">
              <li className="flex items-center">
                <MapPin size={16} className="mr-2 text-primary-450" />
                <span>{location}</span>
              </li>
              <li className="flex items-center">
                <Phone size={16} className="mr-2 text-primary-450" />
                <span>+91 62309-65689</span>
              </li>
              <li className="flex items-center">
                <Mail size={16} className="mr-2 text-primary-450" />
                <span>sahilattri169@gmail.com</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-12 border-t border-slate-800 pt-8 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CareSync Health Portal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
