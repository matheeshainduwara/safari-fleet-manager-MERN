import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { FiX, FiCalendar, FiClock, FiUsers, FiMapPin, FiRefreshCw } from 'react-icons/fi';

const STATUS_BADGE = {
  Confirmed: {
    label: 'Approved',
    cls: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  },
  Pending: {
    label: 'Pending',
    cls: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  },
  Cancelled: {
    label: 'Rejected',
    cls: 'bg-red-500/15 text-red-500 border-red-500/30',
  },
};

export default function MyReservationsModal({ open, onClose }) {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMyBookings = () => {
    if (!user?.email) return;
    setLoading(true);
    fetch(`/api/bookings/user?email=${encodeURIComponent(user.email)}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBookings(data);
      })
      .catch((err) => console.error('Failed to load reservations:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (open && user?.email) {
      fetchMyBookings();
    }
  }, [open, user?.email]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-[#0e1612] border-white/10 text-white'
            : 'bg-white border-emerald-200 text-[#0d2b0d]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isDark ? 'border-white/10' : 'border-emerald-100 bg-[#f0faf0]/60'
          }`}
        >
          <div>
            <h3 className="text-lg font-bold tracking-tight">My Reservations</h3>
            <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
              Signed in as {user?.email}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchMyBookings}
              disabled={loading}
              aria-label="Refresh reservations"
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isDark
                  ? 'bg-white/5 border-white/10 hover:bg-white/10 text-neutral-300'
                  : 'bg-white border-emerald-200 hover:bg-emerald-50 text-[#0d2b0d]'
              }`}
            >
              <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-500' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isDark
                  ? 'bg-white/5 border-white/10 hover:bg-white/10 text-neutral-300'
                  : 'bg-white border-emerald-200 hover:bg-emerald-50 text-[#0d2b0d]'
              }`}
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <p className={`text-center py-12 text-sm ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
              Loading your reservations...
            </p>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm font-semibold mb-1">No reservations yet</p>
              <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
                Your safari bookings will appear here once submitted.
              </p>
            </div>
          ) : (
            bookings.map((b) => {
              const statusInfo = STATUS_BADGE[b.status] || STATUS_BADGE.Pending;
              return (
                <div
                  key={b._id}
                  className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                    isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#f0faf0]/60 border-emerald-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-base">{b.package || b.jeep}</h4>
                      {b.totalAmount > 0 && (
                        <span className="text-xs font-bold text-emerald-500">
                          LKR {Number(b.totalAmount).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusInfo.cls}`}>
                      {statusInfo.label}
                    </span>
                  </div>

                  <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs ${isDark ? 'text-neutral-300' : 'text-[#2e622e]'}`}>
                    <span className="inline-flex items-center gap-1.5">
                      <FiCalendar className="w-3.5 h-3.5 text-emerald-500" />
                      {b.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FiClock className="w-3.5 h-3.5 text-emerald-500" />
                      {b.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FiUsers className="w-3.5 h-3.5 text-emerald-500" />
                      {b.guests} {b.guests === 1 ? 'Person' : 'Persons'}
                    </span>
                  </div>

                  {b.hotel && (
                    <p className={`text-xs flex items-center gap-1.5 ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
                      <FiMapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Pickup: {b.hotel}</span>
                    </p>
                  )}

                  {b.status === 'Cancelled' && b.rejectionReason && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-400">
                      <span className="font-semibold block mb-0.5">Rejection Reason:</span>
                      <span>{b.rejectionReason}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
