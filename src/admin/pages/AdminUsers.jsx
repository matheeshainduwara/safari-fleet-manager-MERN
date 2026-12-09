import { useEffect, useState } from 'react';
import { FiSearch, FiUsers, FiMail, FiPhone, FiCalendar } from 'react-icons/fi';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/auth/users')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setUsers(data);
        }
      })
      .catch((err) => console.error('Failed to fetch users:', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0d2b0d] tracking-tight flex items-center gap-2.5">
            <span>Registered Users</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
              {users.length}
            </span>
          </h1>
          <p className="text-sm text-[#4a7a4a] mt-1">
            All customers registered on the safari booking portal
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <FiSearch className="w-4 h-4 text-[#6b9e6b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or phone..."
            className="w-full bg-white border border-emerald-200 rounded-xl pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#0d2b0d] placeholder-neutral-400 outline-none focus:border-emerald-500 shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white border border-emerald-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[650px]">
            <thead>
              <tr className="border-b border-emerald-100 bg-[#f0faf0]/60">
                {['User', 'Email', 'WhatsApp / Phone', 'Role', 'Joined'].map((h) => (
                  <th
                    key={h}
                    className="text-left px-5 py-3.5 text-xs font-semibold text-[#4a7a4a] uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-xs text-[#4a7a4a]">
                    Loading registered users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-xs text-[#4a7a4a]">
                    No registered users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-[#f0faf0]/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center text-xs font-bold shrink-0">
                          {u.name ? u.name.charAt(0).toUpperCase() : <FiUsers className="w-3.5 h-3.5" />}
                        </div>
                        <span className="font-semibold text-[#0d2b0d]">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#4a7a4a]">
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <FiMail className="w-3.5 h-3.5 text-[#6b9e6b]" />
                        {u.email}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[#0d2b0d]">
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <FiPhone className="w-3.5 h-3.5 text-emerald-700" />
                        {u.phone || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
                        {u.role || 'user'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[#4a7a4a] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <FiCalendar className="w-3.5 h-3.5 text-[#6b9e6b]" />
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
