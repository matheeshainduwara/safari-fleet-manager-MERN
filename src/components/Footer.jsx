import { useTheme } from '../context/ThemeContext';
import { FiArrowUp } from 'react-icons/fi';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { isDark } = useTheme();
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer
      className={`border-t font-sans transition-colors duration-300 ${
        isDark
          ? 'bg-[#0a0f0d] border-white/10 text-white'
          : 'bg-[#f0faf0] border-emerald-200 text-[#0d2b0d]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white text-sm font-bold shadow-sm"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            YS
          </div>
          <div>
            <span className="font-bold text-base tracking-wide block" style={{ fontFamily: 'Playfair Display, serif' }}>
              Yala Safari
            </span>
            <span className={`text-[11px] font-light ${isDark ? 'text-neutral-400' : 'text-[#4a7a4a]'}`}>
              © {currentYear} Tissamaharama, Sri Lanka · All rights reserved.
            </span>
          </div>
        </div>

        {/* Go to Top */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Go to top"
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer hover:scale-105 ${
            isDark
              ? 'bg-white/5 border-white/15 text-white hover:bg-emerald-600 hover:border-emerald-600'
              : 'bg-white border-emerald-300 text-[#0d2b0d] hover:bg-emerald-700 hover:text-white hover:border-emerald-700 shadow-sm'
          }`}
        >
          <span>Go to Top</span>
          <FiArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
}
