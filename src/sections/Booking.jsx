import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  FiCalendar,
  FiClock,
  FiUsers,
  FiCheckCircle,
  FiLoader,
  FiArrowRight,
  FiShield,
} from 'react-icons/fi';

const SESSIONS = [
  {
    id: 'morning',
    name: 'Morning Safari',
    time: '5:30 AM – 9:30 AM',
    price: 7500,
  },
  {
    id: 'evening',
    name: 'Evening Safari',
    time: '2:30 PM – 6:30 PM',
    price: 7000,
  },
];

export default function Booking() {
  const sectionRef = useRef(null);
  const { isDark } = useTheme();
  const { user } = useAuth();

  const todayStr = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    date: todayStr,
    session: 'morning',
    guests: '2',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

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

  const activeSession = SESSIONS.find((s) => s.id === form.session) || SESSIONS[0];
  const totalAmount = activeSession.price;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      package: activeSession.name,
      timeSlot: `${activeSession.name} (${activeSession.time})`,
      date: form.date,
      guests: Number(form.guests) || 1,
      message: form.message.trim(),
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
        totalAmount,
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
      session: 'morning',
      guests: '2',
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
      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold tracking-widest uppercase text-emerald-500">
              Safari Reservation
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
            Book Your <span className="gradient-text">Yala Safari</span>
          </h2>
          <p className={`text-sm sm:text-base font-light ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
            Fill in your details below to reserve a private 4×4 safari jeep.
          </p>
        </div>

        {/* Card */}
        <div
          className={`rounded-3xl p-6 sm:p-10 border shadow-2xl backdrop-blur-xl ${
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
                  <span className="opacity-60 block uppercase text-[10px]">Session</span>
                  <strong className="mt-0.5 block">{submittedData.package}</strong>
                </div>
                <div>
                  <span className="opacity-60 block uppercase text-[10px]">Persons</span>
                  <strong className="mt-0.5 block">{submittedData.guests}</strong>
                </div>
                <div>
                  <span className="opacity-60 block uppercase text-[10px]">Total Amount</span>
                  <strong className="mt-0.5 block text-emerald-500">
                    LKR {submittedData.totalAmount.toLocaleString()}
                  </strong>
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
                  <label className={labelCls}>
                    <span className="inline-flex items-center gap-1.5">
                      <FiClock className="w-3.5 h-3.5 text-emerald-500" />
                      Morning or Evening *
                    </span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SESSIONS.map((s) => {
                      const active = form.session === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, session: s.id }))}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500/40'
                              : isDark
                                ? 'border-white/10 bg-[#0a0f0d]/60 hover:border-white/25'
                                : 'border-emerald-200 bg-[#f0faf0]/60 hover:border-emerald-400'
                          }`}
                        >
                          <span className="block text-xs font-bold">{s.name}</span>
                          <span className="block text-[11px] opacity-70 mt-0.5">{s.time}</span>
                        </button>
                      );
                    })}
                  </div>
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
                    Total Amount ({activeSession.name})
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-black text-emerald-500">
                      LKR {totalAmount.toLocaleString()}
                    </span>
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
