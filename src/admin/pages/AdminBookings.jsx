import { useEffect, useState } from 'react';
import { FiCalendar, FiClock, FiCompass } from 'react-icons/fi';

const STATUS_COLORS = {
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedDate, setSelectedDate] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setBookings(
            data.map((b) => ({
              id: b._id ? `BK-${b._id.slice(-4).toUpperCase()}` : b.id || 'BK-LIVE',
              _id: b._id,
              name: b.name,
              email: b.email,
              phone: b.phone,
              package: b.package,
              jeep: b.jeep || b.package || 'Safari Jeep',
              timeSlot: b.timeSlot || b.package || 'Safari',
              date: b.date,
              guests: b.guests,
              hotel: b.hotel,
              message: b.message,
              totalAmount: Number(b.totalAmount) || 0,
              status: b.status || 'Pending',
              rejectionReason: b.rejectionReason || '',
            }))
          );
        }
      })
      .catch((err) => console.error('Failed to fetch bookings:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (id, newStatus, mongoId, rejectionReason = '') => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: newStatus, rejectionReason: newStatus === 'Cancelled' ? rejectionReason : '' }
          : b
      )
    );
    if (mongoId) {
      try {
        await fetch(`/api/bookings/${mongoId}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus, rejectionReason }),
        });
      } catch (err) {
        console.error('Failed to update status on server:', err);
      }
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    await handleStatusChange(rejectTarget.id, 'Cancelled', rejectTarget._id, rejectReason.trim());
    setRejectTarget(null);
    setRejectReason('');
  };

  // Extract all unique dates from bookings for date dropdown selection
  const availableDates = Array.from(
    new Set(bookings.map((b) => b.date).filter(Boolean))
  ).sort();

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = filter === 'All' || b.status === filter;
    const matchesDate = selectedDate === 'All' || b.date === selectedDate;
    return matchesStatus && matchesDate;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0d2b0d] tracking-tight">Safari Jeep Bookings</h1>
          <p className="text-sm text-[#4a7a4a] mt-1">
            {filteredBookings.length} of {bookings.length} reservations recorded
          </p>
        </div>

        {/* Filters: Dropdown to select date + Status buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Selection Dropdown */}
          <div className="flex items-center gap-2 bg-white border border-emerald-200 rounded-xl px-3 py-1.5 shadow-sm">
            <FiCalendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="text-xs text-[#4a7a4a] font-medium whitespace-nowrap">Safari Date:</span>
            <select
              id="admin-date-dropdown"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-semibold text-emerald-700 outline-none cursor-pointer pr-2"
            >
              <option value="All" className="bg-white text-[#0d2b0d]">
                All Dates ({bookings.length})
              </option>
              {availableDates.map((date) => (
                <option key={date} value={date} className="bg-white text-[#0d2b0d]">
                  {date} ({bookings.filter((b) => b.date === date).length} bookings)
                </option>
              ))}
            </select>
          </div>

          {/* Status buttons */}
          <div className="flex gap-1.5 flex-wrap">
            {['All', 'Confirmed', 'Pending', 'Cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  filter === s
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                    : 'bg-white text-[#4a7a4a] border-emerald-200 hover:bg-emerald-50 hover:text-[#0d2b0d]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-emerald-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[850px]">
            <thead>
              <tr className="border-b border-emerald-100 bg-[#f0faf0]/60">
                {['ID', 'Customer', 'Assigned Jeep', 'Safari Day & Slot', 'Guests', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-[#4a7a4a] uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-xs text-neutral-500">
                    Loading bookings...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-xs text-neutral-500">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#f0faf0]/50 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-[#4a7a4a]">{b.id}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#0d2b0d]">{b.name}</p>
                    <p className="text-[11px] text-[#4a7a4a] mt-0.5">{b.email}</p>
                    {b.phone && <p className="text-[11px] text-emerald-700 font-medium">{b.phone}</p>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <FiCompass className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div>
                        <p className="font-medium text-emerald-700 text-xs">{b.package || b.jeep}</p>
                        {b.totalAmount > 0 && (
                          <p className="text-[10px] text-[#4a7a4a]">LKR {b.totalAmount.toLocaleString()}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <p className="text-[#0d2b0d] font-medium text-xs flex items-center gap-1.5">
                      <FiCalendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>{b.date}</span>
                    </p>
                    <p className="text-[11px] text-[#4a7a4a] mt-0.5 flex items-center gap-1.5">
                      <FiClock className="w-3 h-3 text-[#6b9e6b] shrink-0" />
                      <span>{b.timeSlot}</span>
                    </p>
                  </td>
                  <td className="px-5 py-4 text-[#0d2b0d] text-center font-medium">
                    {b.guests}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${STATUS_COLORS[b.status] || STATUS_COLORS.Pending}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {b.status !== 'Confirmed' && (
                        <button
                          onClick={() => handleStatusChange(b.id, 'Confirmed', b._id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-medium transition-all"
                        >
                          Confirm
                        </button>
                      )}
                      {b.status !== 'Cancelled' && (
                        <button
                          onClick={() => {
                            setRejectTarget(b);
                            setRejectReason('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-medium transition-all"
                        >
                          Reject
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="px-2.5 py-1 rounded-lg bg-[#f0faf0] hover:bg-emerald-100 border border-emerald-200 text-[#0d2b0d] text-xs font-medium transition-all"
                      >
                        Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-emerald-200 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-emerald-100">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">{selectedBooking.id}</span>
                <h3 className="text-lg font-bold text-[#0d2b0d]">Booking Overview</h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="w-8 h-8 rounded-full bg-[#f0faf0] hover:bg-emerald-100 flex items-center justify-center text-[#4a7a4a] hover:text-[#0d2b0d]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-[#f0faf0] border border-emerald-200/70 p-4 rounded-2xl">
                <div>
                  <span className="text-xs text-[#4a7a4a] block">Safari Date</span>
                  <strong className="text-[#0d2b0d] inline-flex items-center gap-1.5 mt-0.5">
                    <FiCalendar className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{selectedBooking.date}</span>
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#4a7a4a] block">Session</span>
                  <strong className="text-[#0d2b0d] inline-flex items-center gap-1.5 mt-0.5">
                    <FiClock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{selectedBooking.timeSlot}</span>
                  </strong>
                </div>
                <div className="pt-2 border-t border-emerald-200/70">
                  <span className="text-xs text-[#4a7a4a] block">Selected Package</span>
                  <strong className="text-emerald-700 inline-flex items-center gap-1.5 mt-0.5">
                    <FiCompass className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{selectedBooking.package || selectedBooking.jeep}</span>
                  </strong>
                </div>
                <div className="pt-2 border-t border-emerald-200/70">
                  <span className="text-xs text-[#4a7a4a] block">Total Amount</span>
                  <strong className="text-[#0d2b0d]">
                    {selectedBooking.totalAmount > 0
                      ? `LKR ${selectedBooking.totalAmount.toLocaleString()}`
                      : '—'}
                  </strong>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-[#4a7a4a] block">Customer Information</span>
                <p className="text-[#0d2b0d] font-semibold">{selectedBooking.name}</p>
                <p className="text-xs text-[#4a7a4a]">Email: {selectedBooking.email}</p>
                <p className="text-xs text-[#4a7a4a]">Phone: {selectedBooking.phone || 'Not provided'}</p>
                <p className="text-xs text-[#4a7a4a]">Party Size: {selectedBooking.guests} Guests</p>
                <p className="text-xs text-[#4a7a4a]">Hotel Pickup: {selectedBooking.hotel || 'None specified'}</p>
                {selectedBooking.message && (
                  <div className="mt-2 p-3 bg-[#f0faf0] rounded-xl border border-emerald-200/70">
                    <span className="text-[11px] text-[#4a7a4a] block">Special Requests:</span>
                    <p className="text-xs text-[#0d2b0d] italic">{selectedBooking.message}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-emerald-100 flex justify-end gap-3">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-[#f0faf0] hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-[#0d2b0d] transition-all"
              >
                Close
              </button>
              {selectedBooking.status !== 'Cancelled' && (
                <button
                  onClick={() => {
                    const target = selectedBooking;
                    setSelectedBooking(null);
                    setRejectTarget(target);
                    setRejectReason('');
                  }}
                  className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-semibold text-red-700 transition-all"
                >
                  Reject
                </button>
              )}
              {selectedBooking.status !== 'Confirmed' && (
                <button
                  onClick={() => {
                    handleStatusChange(selectedBooking.id, 'Confirmed', selectedBooking._id);
                    setSelectedBooking(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white transition-all shadow-sm"
                >
                  Confirm Reservation
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setRejectTarget(null)}
        >
          <div
            className="bg-white border border-emerald-200 rounded-2xl p-6 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0d2b0d] mb-1">Reject Reservation</h3>
            <p className="text-xs text-[#4a7a4a] mb-4">
              Provide a reason for rejecting <strong>{rejectTarget.name}</strong>&apos;s booking ({rejectTarget.date}).
            </p>
            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                required
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. All jeeps are fully booked for this date..."
                className="w-full bg-[#f0faf0]/70 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm text-[#0d2b0d] placeholder-neutral-400 outline-none focus:border-emerald-500 resize-none"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 rounded-xl bg-[#f0faf0] hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-[#0d2b0d]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
                >
                  Reject Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
