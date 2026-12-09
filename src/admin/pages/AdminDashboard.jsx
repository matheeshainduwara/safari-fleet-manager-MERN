import { useState, useEffect } from 'react';
import { FiCalendar, FiImage, FiCompass, FiMail, FiUsers } from 'react-icons/fi';

const recentBookings = [
  { name: 'James Perera', package: 'Full Day Safari', date: '2026-10-02', guests: 4, status: 'Confirmed' },
  { name: 'Aisha Fernando', package: 'Morning Game Drive', date: '2026-10-03', guests: 2, status: 'Pending' },
  { name: 'Tom Nakamura', package: 'Evening Sunset Drive', date: '2026-10-04', guests: 6, status: 'Confirmed' },
  { name: 'Sara Wijesinghe', package: 'Full Day Safari', date: '2026-10-05', guests: 3, status: 'Pending' },
];

const statusColors = {
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function AdminDashboard() {
  const [galleryCount, setGalleryCount] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [packagesCount, setPackagesCount] = useState(null);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(null);
  const [usersCount, setUsersCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDateFilter, setSelectedDateFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;
    async function fetchDashboardData() {
      try {
        const [galleryRes, bookingsRes, packagesRes, messagesRes, usersRes] = await Promise.allSettled([
          fetch('/api/gallery/count'),
          fetch('/api/bookings'),
          fetch('/api/packages'),
          fetch('/api/messages'),
          fetch('/api/auth/users'),
        ]);

        if (isMounted && galleryRes.status === 'fulfilled' && galleryRes.value.ok) {
          const gData = await galleryRes.value.json();
          if (typeof gData.count === 'number') {
            setGalleryCount(gData.count);
          }
        }

        if (isMounted && bookingsRes.status === 'fulfilled' && bookingsRes.value.ok) {
          const bData = await bookingsRes.value.json();
          if (Array.isArray(bData)) {
            setBookings(bData);
          }
        }

        if (isMounted && packagesRes.status === 'fulfilled' && packagesRes.value.ok) {
          const pData = await packagesRes.value.json();
          if (Array.isArray(pData)) {
            setPackagesCount(pData.length);
          }
        }

        if (isMounted && messagesRes.status === 'fulfilled' && messagesRes.value.ok) {
          const mData = await messagesRes.value.json();
          if (Array.isArray(mData)) {
            setUnreadMessagesCount(mData.filter((m) => !m.read).length);
          }
        }

        if (isMounted && usersRes.status === 'fulfilled' && usersRes.value.ok) {
          const uData = await usersRes.value.json();
          if (Array.isArray(uData)) {
            setUsersCount(uData.length);
          }
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, []);

  const stats = [
    {
      label: 'Total Bookings',
      value: loading ? '...' : String(bookings.length),
      change: loading ? 'Syncing' : 'Live',
      up: true,
      icon: <FiCalendar className="w-4 h-4 text-emerald-700" />,
      href: '/admin/bookings',
    },
    {
      label: 'Gallery Images',
      value: loading ? '...' : String(galleryCount ?? 0),
      change: loading ? 'Syncing' : 'Live',
      up: true,
      icon: <FiImage className="w-4 h-4 text-emerald-700" />,
      href: '/admin/gallery',
    },
    {
      label: 'Jeep Packages',
      value: loading ? '...' : String(packagesCount ?? 0),
      change: loading ? 'Syncing' : 'Live',
      up: true,
      icon: <FiCompass className="w-4 h-4 text-emerald-700" />,
      href: '/admin/jeeps',
    },
    {
      label: 'New Messages',
      value: loading ? '...' : String(unreadMessagesCount ?? 0),
      change: loading ? 'Syncing' : 'Unread',
      up: false,
      icon: <FiMail className="w-4 h-4 text-amber-700" />,
      href: '/admin/messages',
    },
    {
      label: 'Registered Users',
      value: loading ? '...' : String(usersCount ?? 0),
      change: loading ? 'Syncing' : 'Live',
      up: true,
      icon: <FiUsers className="w-4 h-4 text-emerald-700" />,
      href: '/admin/users',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-[#0d2b0d] tracking-tight">Dashboard</h1>
        <p className="text-sm text-[#4a7a4a] mt-1">Welcome back. Here's what's happening at Yala Safari.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {stats.map((s) => {
          const CardTag = s.href ? 'a' : 'div';
          return (
            <CardTag
              key={s.label}
              href={s.href}
              className="bg-white border border-emerald-200/70 rounded-xl p-4 hover:border-emerald-400 transition-all group block shadow-sm"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${s.up ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                  {s.icon}
                </div>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${s.up ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                  {s.change}
                </span>
              </div>
              <p className="text-2xl font-black text-[#0d2b0d] tracking-tight">{s.value}</p>
              <p className="text-xs text-[#4a7a4a] mt-0.5 font-medium">{s.label}</p>
            </CardTag>
          );
        })}
      </div>

      {/* Recent bookings table */}
      <div className="bg-white border border-emerald-200/70 rounded-2xl overflow-hidden shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 border-b border-emerald-100 gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <h2 className="text-sm font-semibold text-[#0d2b0d]">Recent Bookings</h2>
            {/* Date filter dropdown */}
            <div className="flex items-center gap-2 bg-[#f0faf0] border border-emerald-200 rounded-lg px-2.5 py-1">
              <FiCalendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="text-[11px] text-[#4a7a4a]">Date:</span>
              <select
                id="dashboard-date-filter"
                value={selectedDateFilter}
                onChange={(e) => setSelectedDateFilter(e.target.value)}
                className="bg-transparent text-[11px] font-semibold text-emerald-700 outline-none cursor-pointer pr-1"
              >
                <option value="All" className="bg-white text-[#0d2b0d]">All Dates</option>
                {Array.from(new Set(bookings.map((b) => b.date).filter(Boolean))).sort().map((d) => (
                  <option key={d} value={d} className="bg-white text-[#0d2b0d]">{d}</option>
                ))}
              </select>
            </div>
          </div>
          <a href="/admin/bookings" className="text-xs text-emerald-700 hover:text-emerald-800 transition-colors font-semibold">View all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-[#f0faf0]/60">
                {['Customer', 'Package', 'Date', 'Guests', 'Status'].map((h) => (
                  <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-[#4a7a4a] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-[#4a7a4a]">
                    Loading bookings...
                  </td>
                </tr>
              ) : bookings.filter((b) => selectedDateFilter === 'All' || b.date === selectedDateFilter).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-[#4a7a4a]">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                bookings
                  .filter((b) => selectedDateFilter === 'All' || b.date === selectedDateFilter)
                  .slice(0, 8)
                  .map((b) => (
                    <tr key={b._id || b.name + b.date} className="hover:bg-[#f0faf0]/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#0d2b0d]">{b.name}</td>
                      <td className="px-6 py-4 text-[#4a7a4a]">{b.package}</td>
                      <td className="px-6 py-4 text-[#4a7a4a]">{b.date}</td>
                      <td className="px-6 py-4 text-[#4a7a4a]">{b.guests}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusColors[b.status] || statusColors.Pending}`}>
                          {b.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <a href="/admin/gallery"
          className="group bg-white border border-emerald-200/70 hover:border-emerald-400 rounded-2xl p-4 flex items-center gap-4 transition-all hover:bg-emerald-50/40 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center group-hover:scale-110 transition-transform">
            <FiImage className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <p className="font-semibold text-[#0d2b0d] text-sm">Manage Gallery</p>
            <p className="text-xs text-[#4a7a4a] mt-0.5">Upload or remove safari photos</p>
          </div>
          <svg className="w-4 h-4 text-[#6b9e6b] ml-auto group-hover:text-emerald-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </a>
        <a href="/admin/jeeps"
          className="group bg-white border border-emerald-200/70 hover:border-emerald-400 rounded-2xl p-4 flex items-center gap-4 transition-all hover:bg-emerald-50/40 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center group-hover:scale-110 transition-transform">
            <FiCompass className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <p className="font-semibold text-[#0d2b0d] text-sm">Manage Jeep Packages</p>
            <p className="text-xs text-[#4a7a4a] mt-0.5">Add, edit or remove safari packages</p>
          </div>
          <svg className="w-4 h-4 text-[#6b9e6b] ml-auto group-hover:text-emerald-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </div>
  );
}
