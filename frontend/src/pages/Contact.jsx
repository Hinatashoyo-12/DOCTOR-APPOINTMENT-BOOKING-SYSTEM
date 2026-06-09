import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

const Contact = () => {
  const [location, setLocation] = useState('Detecting location...');
  const [isDetecting, setIsDetecting] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchIpLocation = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/');
        if (!res.ok) throw new Error('IP geo failed');
        const data = await res.json();
        if (active && data && data.city) {
          const locStr = `${data.city}, ${data.region || ''}, ${data.country_name || ''}`.replace(/,\s*,/g, ',');
          setLocation(locStr);
          setIsDetecting(false);
        }
      } catch (err) {
        if (active) {
          setLocation('Himachal Pradesh, India');
          setIsDetecting(false);
        }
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
              const state = addr.state || '';
              const country = addr.country || '';
              const parts = [city, state, country].filter(Boolean);
              setLocation(parts.length > 0 ? parts.join(', ') : data.display_name);
              setIsDetecting(false);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Your message has been sent! We will contact you soon.');
    e.target.reset();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-12 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">Contact CareSync Support</h1>
        <p className="text-slate-500 max-w-lg mx-auto dark:text-slate-400">
          Have questions about billing, account setups, or booking features? Drop us a line.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        
        {/* Info */}
        <div className="space-y-8 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">Get in Touch</h2>
          
          <div className="space-y-6">
            <div className="flex items-start">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-500 dark:bg-primary-950/20 mr-4">
                <MapPin size={20} className={isDetecting ? 'animate-bounce' : ''} />
              </span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">Our Office</h4>
                <div className="text-sm text-slate-550 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                  <span>{location}</span>
                  {isDetecting && <Loader2 size={12} className="animate-spin text-primary-500" />}
                </div>
              </div>
            </div>

            <div className="flex items-start">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-500 dark:bg-emerald-950/20 mr-4">
                <Phone size={20} />
              </span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">Phone Support</h4>
                <p className="text-sm text-slate-550 dark:text-slate-400 mt-0.5">
                  +91 62309-65689 (Mon-Fri, 9am - 6pm)
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-500 dark:bg-indigo-950/20 mr-4">
                <Mail size={20} />
              </span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">Email Support</h4>
                <p className="text-sm text-slate-550 dark:text-slate-400 mt-0.5">
                  sahilattri169@gmail.com
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm"
        >
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">Send Inquiry</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none focus:border-primary-500 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none focus:border-primary-500 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Subject</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none focus:border-primary-500 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Message</label>
            <textarea
              required
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none focus:border-primary-500 dark:text-white"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-primary-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all flex items-center justify-center space-x-2"
          >
            <Send size={16} />
            <span>Send Message</span>
          </button>
        </form>

      </div>
    </div>
  );
};

export default Contact;
