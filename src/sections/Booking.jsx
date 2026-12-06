import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  FiCalendar,
  FiUsers,
  FiMapPin,
  FiCheckCircle,
  FiLoader,
  FiArrowRight,
  FiShield,
  FiCheck,
} from 'react-icons/fi';

const PICKUP_AREAS = [
  { id: 'Tissamaharama', label: 'Tissamaharama', query: 'Tissamaharama, Sri Lanka' },
  { id: 'Kirinda', label: 'Kirinda', query: 'Kirinda, Sri Lanka' },
  { id: 'Kataragama', label: 'Kataragama', query: 'Kataragama, Sri Lanka' },
];

const FALLBACK_PACKAGES = [
  {
    _id: 'default-1',
    name: 'Morning Game Drive',
    duration: '3–4 Hours',
    price: 'LKR 7,500',
    badge: 'Most Popular',
    description: 'The best time to spot leopards and elephants as they head to waterholes at dawn in Yala Block 1.',
    features: ['5:30 AM – 9:30 AM', 'Max 6 passengers', 'Licensed tracker & driver'],
    active: true,
  },
  {
    _id: 'default-2',
    name: 'Full Day Safari',
    duration: '8–9 Hours',
    price: 'LKR 14,500',
    badge: 'Best Value',
    description: 'Full park access from dawn to dusk — maximum wildlife sightings including leopard, sloth bear, and crocodile.',
    features: ['5:30 AM – 2:30 PM', 'Max 6 passengers', 'Senior tracker'],
    active: true,
  },
  {
    _id: 'default-3',
    name: 'Evening Sunset Drive',
    duration: '3–4 Hours',
    price: 'LKR 7,000',
    badge: 'Scenic Choice',
    description: "Golden hour through Yala's lagoons — perfect for elephant herds, birds, and stunning Menik River sunsets.",
    features: ['2:30 PM – 6:30 PM', 'Max 6 passengers', 'Sunset lagoon route'],
    active: true,
  },
];

function parseNumericPrice(priceStr) {
  if (typeof priceStr === 'number') return priceStr;
  const digits = String(priceStr || '').replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 0;
}

export default function Booking() {
  const sectionRef = useRef(null);
  const { isDark } = useTheme();
  const { user } = useAuth();

  const todayStr = new Date().toISOString().split('T')[0];
  const [packages, setPackages] = useState(FALLBACK_PACKAGES);
  const [selectedPackageId, setSelectedPackageId] = useState(FALLBACK_PACKAGES[0]._id);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    date: todayStr,
    guests: '2',
    pickupArea: 'Tissamaharama',
    pickupDetails: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    fetch('/api/packages')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const activePackages = data.filter((p) => p.active !== false);
          if (activePackages.length > 0) {
            setPackages(activePackages);
            setSelectedPackageId(activePackages[0]._id || activePackages[0].id);
          }
        }
      })
      .catch((err) => console.warn('Could not fetch packages, using fallback:', err));
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const selectedPackage =
    packages.find((p) => (p._id || p.id) === selectedPackageId) || packages[0] || FALLBACK_PACKAGES[0];

  const totalAmount = parseNumericPrice(selectedPackage.price);
  const displayPrice = selectedPackage.price || `LKR ${totalAmount.toLocaleString()}`;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const pickupLocation = form.pickupDetails.trim()
      ? `${form.pickupArea} — ${form.pickupDetails.trim()}`
      : form.pickupArea;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      package: selectedPackage.name,
      jeep: selectedPackage.name,
      timeSlot: selectedPackage.duration || selectedPackage.name,
      date: form.date,
      guests: Number(form.guests) || 1,
      hotel: pickupLocation,
      message: form.message.trim(),
      totalAmount,
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to submit reservation. Please try again.');
      }

      setSubmittedData({
        ...payload,
        displayPrice,
        bookingRef: `YALA-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
      });
    } catch (err) {
      setError(err.message || 'Unable to submit reservation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setError('');
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      date: todayStr,
      guests: '2',
      pickupArea: 'Tissamaharama',
      pickupDetails: '',
      message: '',
    });
  };

  const inputCls = `w-full rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 ${
    isDark
      ? 'bg-[#0a0f0d]/80 border border-white/10 text-white placeholder-neutral-500'
      : 'bg-[#f0faf0]/70 border border-emerald-300/50 text-[#0d2b0d] placeholder-neutral-400'
  }`;

  const labelCls = `block text-xs font-semibold mb-2 tracking-wider uppercase ${
    isDark ? 'text-neutral-300' : 'text-[#2e622e]'
  }`;

  return (
    <section
      id="booking"
      ref={sectionRef}
      className={`py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans transition-colors duration-300 ${
        isDark ? 'bg-[#0a0f0d] text-white' : 'bg-[#f0faf0] text-[#0d2b0d]'
      }`}
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-12 grid lg:grid-cols-[0.95fr_1fr] gap-6 lg:gap-12 items-end">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold tracking-widest uppercase text-emerald-500">
                Safari Reservation
              </span>
            </div>
            <h2 className="text-[2.2rem] sm:text-[2.8rem] md:text-[3.2rem] font-black tracking-tight leading-[1.08]">
              Book Your <br />
              <span className="gradient-text">Yala Safari.</span>
            </h2>
          </div>

          <p className={`text-[15px] sm:text-[16px] leading-relaxed font-normal ${isDark ? 'text-white/85' : 'text-emerald-950/85'}`}>
            Choose a safari package below and fill in your details to reserve your private 4×4 jeep with a licensed park tracker.
          </p>
        </div>

        {/* Small Package Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {packages.map((pkg) => {
            const pkgId = pkg._id || pkg.id;
            const isSelected = pkgId === (selectedPackage._id || selectedPackage.id);

            return (
              <button
                key={pkgId}
                type="button"
                onClick={() => setSelectedPackageId(pkgId)}
                className={`text-left rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? isDark
                      ? 'border-emerald-500 bg-emerald-950/30 ring-1 ring-emerald-500/50 shadow-[0_0_24px_rgba(16,185,129,0.18)]'
                      : 'border-emerald-500 bg-white ring-2 ring-emerald-500/30 shadow-md'
                    : isDark
                      ? 'border-white/10 bg-[#0e1612]/70 hover:border-white/25'
                      : 'border-emerald-200 bg-white/80 hover:border-emerald-400'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-bold text-base leading-snug">{pkg.name}</h3>
                      <span className="text-[11px] opacity-65">{pkg.duration}</span>
                    </div>
                    {isSelected ? (
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <FiCheck className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      pkg.badge && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 uppercase tracking-wider shrink-0">
                          {pkg.badge}
                        </span>
                      )
                    )}
                  </div>

                  <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
                    {pkg.description}
                  </p>
                </div>

                <div className={`pt-3 border-t flex items-center justify-between text-xs ${isDark ? 'border-white/10' : 'border-emerald-100'}`}>
                  <span className="text-[11px] uppercase opacity-60">Package Rate</span>
                  <strong className="text-emerald-500 font-bold text-sm">{pkg.price}</strong>
                </div>
              </button>
            );
          })}
        </div>

        {/* Reservation Form Card */}
        <div
          className={`max-w-3xl mx-auto rounded-3xl p-6 sm:p-10 border shadow-2xl backdrop-blur-xl ${
            isDark
              ? 'border-white/10 bg-[#0e1612]/85'
              : 'border-emerald-300/40 bg-white/95'
          }`}
        >
          {submittedData ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-semibold mb-3">
                REF: {submittedData.bookingRef}
              </span>
              <h3 className="text-2xl font-extrabold mb-2">Reservation Confirmed!</h3>
              <p className={`text-sm mb-6 ${isDark ? 'text-neutral-300' : 'text-[#4a7a4a]'}`}>
                Thank you, <strong className="text-emerald-500">{submittedData.name}</strong>. Your{' '}
                <strong>{submittedData.package}</strong> on <strong>{submittedData.date}</strong> is booked.
              </p>

              <div
                className={`rounded-2xl p-5 text-left border mb-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs ${
                  isDark ? 'bg-white/5 border-white/10' : 'bg-emerald-50/70 border-emerald-200'
                }`}
              >
                <div>
                  <span className="opacity-60 block uppercase text-[10px]">Date</span>
                  <strong className="mt-0.5 block">{submittedData.date}</strong>
                </div>
                <div>
                  <span className="opacity-60 block uppercase text-[10px]">Package</span>
                  <strong className="mt-0.5 block">{submittedData.package}</strong>
                </div>
                <div>
                  <span className="opacity-60 block uppercase text-[10px]">Persons</span>
                  <strong className="mt-0.5 block">{submittedData.guests}</strong>
                </div>
                <div>
                  <span className="opacity-60 block uppercase text-[10px]">Total Amount</span>
                  <strong className="mt-0.5 block text-emerald-500">{submittedData.displayPrice}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-2.5 rounded-full text-xs font-semibold border border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10 transition-colors cursor-pointer"
              >
                Book Another Safari
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="booking-name" className={labelCls}>Full Name *</label>
                  <input
                    id="booking-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. David Miller"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="booking-email" className={labelCls}>Email Address *</label>
                  <input
                    id="booking-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="david@example.com"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="booking-phone" className={labelCls}>WhatsApp Number *</label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+94 77 123 4567"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="booking-date" className={labelCls}>
                    <span className="inline-flex items-center gap-1.5">
                      <FiCalendar className="w-3.5 h-3.5 text-emerald-500" />
                      Select Date *
                    </span>
                  </label>
                  <input
                    id="booking-date"
                    name="date"
                    type="date"
                    required
                    min={todayStr}
                    value={form.date}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="booking-package" className={labelCls}>Select Package *</label>
                  <select
                    id="booking-package"
                    value={selectedPackage._id || selectedPackage.id}
                    onChange={(e) => setSelectedPackageId(e.target.value)}
                    className={inputCls}
                  >
                    {packages.map((pkg) => {
                      const pkgId = pkg._id || pkg.id;
                      return (
                        <option
                          key={pkgId}
                          value={pkgId}
                          className={isDark ? 'bg-[#0a0f0d] text-white' : 'bg-white text-black'}
                        >
                          {pkg.name} ({pkg.price})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label htmlFor="booking-guests" className={labelCls}>
                    <span className="inline-flex items-center gap-1.5">
                      <FiUsers className="w-3.5 h-3.5 text-emerald-500" />
                      Number of Persons *
                    </span>
                  </label>
                  <select
                    id="booking-guests"
                    name="guests"
                    required
                    value={form.guests}
                    onChange={handleChange}
                    className={inputCls}
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option
                        key={n}
                        value={n}
                        className={isDark ? 'bg-[#0a0f0d] text-white' : 'bg-white text-black'}
                      >
                        {n} {n === 1 ? 'Person' : 'Persons'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pickup Area (Tissamaharama, Kirinda, Kataragama) + Google Map Marking */}
              <div
                className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                  isDark ? 'bg-white/[0.02] border-white/10' : 'bg-[#f0faf0]/60 border-emerald-200'
                }`}
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="booking-pickup-area" className={labelCls}>
                      <span className="inline-flex items-center gap-1.5">
                        <FiMapPin className="w-3.5 h-3.5 text-emerald-500" />
                        Pickup Area * (Allowed Zones)
                      </span>
                    </label>
                    <select
                      id="booking-pickup-area"
                      name="pickupArea"
                      required
                      value={form.pickupArea}
                      onChange={handleChange}
                      className={inputCls}
                    >
                      {PICKUP_AREAS.map((area) => (
                        <option
                          key={area.id}
                          value={area.id}
                          className={isDark ? 'bg-[#0a0f0d] text-white' : 'bg-white text-black'}
                        >
                          {area.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="booking-pickup-details" className={labelCls}>
                      Hotel / Pickup Point in {form.pickupArea}
                    </label>
                    <input
                      id="booking-pickup-details"
                      name="pickupDetails"
                      type="text"
                      value={form.pickupDetails}
                      onChange={handleChange}
                      placeholder={`e.g. Hotel or landmark in ${form.pickupArea}`}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="booking-message" className={labelCls}>Note / Special Requests</label>
                <textarea
                  id="booking-message"
                  name="message"
                  rows={3}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Hotel pickup location, wildlife interests, or any special requests..."
                  className={`${inputCls} resize-none`}
                />
              </div>

              {/* Total Amount Display + Submit */}
              <div
                className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isDark
                    ? 'bg-emerald-950/25 border-emerald-500/30'
                    : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-semibold opacity-70 block">
                    Total Amount ({selectedPackage.name})
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-black text-emerald-500">{displayPrice}</span>
                    <span className="text-xs opacity-65">per private jeep (up to 6 persons)</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-3.5 rounded-full font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 text-white transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <FiLoader className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm Reservation</span>
                      <FiArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <p className={`text-xs flex items-center gap-2 font-light ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
                <FiShield className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>No advance payment required. Confirmation will be sent via WhatsApp.</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
